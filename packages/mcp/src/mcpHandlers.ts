import type { Request, Response, NextFunction } from "express"
import { randomUUID } from "node:crypto"
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js"
import type { Server } from "@modelcontextprotocol/sdk/server/index.js"
import {
  isInitializeRequest,
  LATEST_PROTOCOL_VERSION,
  SUPPORTED_PROTOCOL_VERSIONS,
} from "@modelcontextprotocol/sdk/types.js"
import { requestContext, type RequestContext } from "./context.js"

export type AuthResult = { ok: true; ctx: RequestContext } | { ok: false; status: number; message: string }

export interface McpHandlerDeps {
  authenticate: (req: Request) => Promise<AuthResult>
  buildServer: () => Server
  serverName: string
  serverVersion: string
  capabilities: Record<string, unknown>
  publicBaseUrl: string
  onUpstreamUnauthorized: (token: string) => void
  sessionTtlMs?: number
}

export interface McpHandlers {
  post: (req: Request, res: Response, next: NextFunction) => Promise<void>
  get: (req: Request, res: Response) => Promise<void>
  delete: (req: Request, res: Response) => Promise<void>
  sessionCount: () => number
  stop: () => void
}

/*
  MCP revision 2026-07-28 removed sessions and the initialize handshake.
  Clients on it open with a server/discover call and then post tool calls with
  no Mcp-Session-Id at all. The installed SDK predates that revision, so this
  module serves those requests itself: discover is answered here, and every
  other session-less request gets a throwaway transport in the SDK's stateless
  mode. Older clients that still initialize keep their per-session transport.
*/
export const STATELESS_PROTOCOL_VERSION = "2026-07-28"
export const DISCOVER_METHOD = "server/discover"
export const DISCOVER_TTL_MS = 60 * 60 * 1000
export const SUPPORTED_VERSIONS = [STATELESS_PROTOCOL_VERSION, ...SUPPORTED_PROTOCOL_VERSIONS]

const DEFAULT_SESSION_TTL_MS = 30 * 60 * 1000

interface JsonRpcBody {
  jsonrpc?: string
  id?: unknown
  method?: string
  params?: { _meta?: Record<string, unknown> }
}

function bodyOf(req: Request): JsonRpcBody {
  return typeof req.body === "object" && req.body !== null && !Array.isArray(req.body) ? (req.body as JsonRpcBody) : {}
}

export function isDiscoverRequest(body: unknown): boolean {
  return typeof body === "object" && body !== null && (body as JsonRpcBody).method === DISCOVER_METHOD
}

export function buildDiscoverResult(deps: Pick<McpHandlerDeps, "serverName" | "serverVersion" | "capabilities">): Record<string, unknown> {
  return {
    resultType: "complete",
    supportedVersions: SUPPORTED_VERSIONS,
    capabilities: deps.capabilities,
    _meta: {
      "io.modelcontextprotocol/serverInfo": { name: deps.serverName, version: deps.serverVersion },
    },
    ttlMs: DISCOVER_TTL_MS,
    cacheScope: "public",
  }
}

/*
  The SDK transport rejects any MCP-Protocol-Version it does not know with a
  400, and it reads the header from the raw header list, not the parsed map.
  A stateless request is served by a transport that never negotiated a
  version, so the newest version the SDK knows is substituted in both places.
*/
export function normalizeProtocolHeader(req: Request): void {
  const version = req.headers["mcp-protocol-version"]
  if (typeof version !== "string" || SUPPORTED_PROTOCOL_VERSIONS.includes(version)) {
    return
  }
  req.headers["mcp-protocol-version"] = LATEST_PROTOCOL_VERSION
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    if (req.rawHeaders[i]?.toLowerCase() === "mcp-protocol-version") {
      req.rawHeaders[i + 1] = LATEST_PROTOCOL_VERSION
    }
  }
}

function respondJsonRpcError(res: Response, status: number, code: number, message: string, id: unknown): void {
  res.status(status).json({ jsonrpc: "2.0", error: { code, message }, id: id ?? null })
}

export function createMcpHandlers(deps: McpHandlerDeps): McpHandlers {
  const transports: Record<string, StreamableHTTPServerTransport> = {}
  const sessionLastSeen: Record<string, number> = {}
  const sessionTtlMs = deps.sessionTtlMs ?? DEFAULT_SESSION_TTL_MS

  const sessionSweep = setInterval(() => {
    const cutoff = Date.now() - sessionTtlMs
    for (const [id, lastSeen] of Object.entries(sessionLastSeen)) {
      if (lastSeen < cutoff) {
        delete transports[id]
        delete sessionLastSeen[id]
      }
    }
  }, 5 * 60 * 1000)
  sessionSweep.unref()

  function setAuthChallenge(res: Response): void {
    res.setHeader(
      "WWW-Authenticate",
      `Bearer realm="sendsquared-mcp", resource_metadata="${deps.publicBaseUrl}/.well-known/oauth-protected-resource"`,
    )
  }

  function rejectAuth(res: Response, auth: { status: number; message: string }, id: unknown, sessionId?: string): void {
    const where = sessionId ? ` session=${sessionId}` : ""
    console.log(`[auth] REJECTED${where} status=${auth.status} message="${auth.message.slice(0, 100)}"`)
    if (auth.status === 401) {
      setAuthChallenge(res)
    }
    respondJsonRpcError(res, auth.status, auth.status === 401 ? -32001 : -32603, auth.message, id)
  }

  function rejectSessionNotFound(res: Response, sessionId: string, id: unknown): void {
    console.log(`[mcp] REJECTED status=404 session=${sessionId} message="Session not found"`)
    respondJsonRpcError(res, 404, -32001, "Session not found", id)
  }

  function sessionIdOf(req: Request): string | undefined {
    const header = req.headers["mcp-session-id"]
    return typeof header === "string" && header.length > 0 ? header : undefined
  }

  function openSession(): StreamableHTTPServerTransport {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (id) => {
        transports[id] = transport
        sessionLastSeen[id] = Date.now()
      },
    })
    transport.onclose = () => {
      if (transport.sessionId) {
        delete transports[transport.sessionId]
        delete sessionLastSeen[transport.sessionId]
      }
    }
    return transport
  }

  async function serveStateless(req: Request, res: Response, ctx: RequestContext): Promise<void> {
    const server = deps.buildServer()
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    })
    res.on("close", () => {
      void transport.close()
      void server.close()
    })
    normalizeProtocolHeader(req)
    await server.connect(transport)
    await requestContext.run(ctx, () => transport.handleRequest(req, res, req.body))
  }

  async function post(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body = bodyOf(req)
    const auth = await deps.authenticate(req)
    if (!auth.ok) {
      rejectAuth(res, auth, body.id)
      return
    }

    if (isDiscoverRequest(body)) {
      const clientInfo = body.params?._meta?.["io.modelcontextprotocol/clientInfo"] as { name?: string } | undefined
      console.log(`[mcp] discover client=${clientInfo?.name ?? "unknown"} version=${String(body.params?._meta?.["io.modelcontextprotocol/protocolVersion"] ?? "")}`)
      res.status(200).json({ jsonrpc: "2.0", id: body.id ?? null, result: buildDiscoverResult(deps) })
      return
    }

    const sessionId = sessionIdOf(req)
    const initialize = isInitializeRequest(req.body)

    if (!sessionId && !initialize) {
      await serveStateless(req, res, auth.ctx)
      return
    }

    let transport: StreamableHTTPServerTransport
    if (sessionId && transports[sessionId]) {
      transport = transports[sessionId]
      sessionLastSeen[sessionId] = Date.now()
    } else if (initialize) {
      transport = openSession()
      await deps.buildServer().connect(transport)
    } else {
      rejectSessionNotFound(res, sessionId as string, body.id)
      return
    }

    await requestContext.run(auth.ctx, () =>
      transport.handleRequest(req, res, req.body).catch((err: unknown) => {
        if (err instanceof Error && err.message.includes("401")) {
          deps.onUpstreamUnauthorized(auth.ctx.token)
        }
        next(err)
      }),
    )
  }

  async function handleSessionRequest(req: Request, res: Response): Promise<void> {
    const sessionId = sessionIdOf(req)
    if (!sessionId) {
      console.log(`[mcp] REJECTED status=400 method=${req.method} message="Mcp-Session-Id header is required"`)
      respondJsonRpcError(res, 400, -32600, "Bad Request: Mcp-Session-Id header is required", null)
      return
    }
    const transport = transports[sessionId]
    if (!transport) {
      rejectSessionNotFound(res, sessionId, null)
      return
    }
    const auth = await deps.authenticate(req)
    if (!auth.ok) {
      rejectAuth(res, auth, null, sessionId)
      return
    }
    sessionLastSeen[sessionId] = Date.now()
    await requestContext.run(auth.ctx, () => transport.handleRequest(req, res))
  }

  return {
    post,
    get: handleSessionRequest,
    delete: handleSessionRequest,
    sessionCount: () => Object.keys(transports).length,
    stop: () => clearInterval(sessionSweep),
  }
}
