import express, { type Request, type Response, type NextFunction } from "express"
import rateLimit from "express-rate-limit"
import { buildMcpServer, SERVER_NAME, SERVER_VERSION, SERVER_CAPABILITIES } from "./server.js"
import { createMcpHandlers } from "./mcpHandlers.js"
import type { RequestContext } from "./context.js"
import { extractBearer, validateToken, invalidateJwt } from "./auth.js"
import { perTokenRateLimit } from "./rateLimit.js"
import { oauthRouter } from "./oauth/routes.js"
import { buildAuthServerMetadata, buildProtectedResourceMetadata } from "./oauth/metadata.js"
import { asyncRoute } from "./asyncRoute.js"

const PORT = Number(process.env["PORT"] ?? 8080)
const SENDSQUARED_API_URL = process.env["SENDSQUARED_API_URL"] ?? "https://api.sendsquared.com"
const PUBLIC_BASE_URL = process.env["PUBLIC_BASE_URL"] ?? "https://mcp.sendsquared.com"
const CLI_BASE_URL = process.env["CLI_BASE_URL"] ?? "https://cli.sendsquared.com"

const app = express()
app.use(express.json({ limit: "4mb" }))
app.use(express.urlencoded({ extended: false, limit: "1mb" }))

app.set("trust proxy", 1)

app.use((_req, res, next) => {
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
  res.setHeader("X-Content-Type-Options", "nosniff")
  next()
})

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Global rate limit exceeded (300 req/min per IP)" },
})

app.get("/healthz", (_req, res) => {
  res.status(200).json({ ok: true })
})

/*
  The CLI is distributed from cli.sendsquared.com now. These redirects keep
  older installs working: their self-update still fetches the bundle from the
  MCP host, and any docs that point at the old installer still resolve.
*/
app.get("/install.sh", (_req, res) => {
  res.redirect(301, `${CLI_BASE_URL}/install.sh`)
})

app.get("/cli/sendsquared", (_req, res) => {
  res.redirect(301, `${CLI_BASE_URL}/sendsquared`)
})

/*
  OpenAI verifies ownership of the MCP hostname for the ChatGPT app directory
  by fetching this path and expecting the bare challenge token they issue in
  their developer portal. Set OPENAI_APPS_CHALLENGE in the service env.
*/
app.get("/.well-known/openai-apps-challenge", (_req, res) => {
  const token = process.env["OPENAI_APPS_CHALLENGE"]
  if (!token) {
    res.status(404).send("not configured")
    return
  }
  res.setHeader("Content-Type", "text/plain; charset=utf-8")
  res.send(token)
})

app.get("/.well-known/oauth-authorization-server", (_req, res) => {
  res.json(buildAuthServerMetadata(PUBLIC_BASE_URL))
})

app.get("/.well-known/oauth-protected-resource", (_req, res) => {
  res.json(buildProtectedResourceMetadata(PUBLIC_BASE_URL))
})

app.use("/oauth", oauthRouter)

async function authenticate(req: Request): Promise<
  { ok: true; ctx: RequestContext } | { ok: false; status: number; message: string }
> {
  const bearer = extractBearer(req)
  if (!bearer) {
    return { ok: false, status: 401, message: "Missing Authorization: Bearer <token> header" }
  }
  const result = await validateToken(bearer, SENDSQUARED_API_URL)
  if (!result.ok) {
    return { ok: false, status: result.error.status, message: result.error.message }
  }
  return {
    ok: true,
    ctx: {
      token: result.effectiveJwt,
      userId: result.profile.userId,
      email: result.profile.email,
      companyId: result.profile.companyId,
      baseUrl: SENDSQUARED_API_URL,
    },
  }
}

/*
  Session bookkeeping, the stateless path for 2026-07-28 clients and the
  server/discover answer all live in mcpHandlers.ts. Auth stays here because
  it needs the upstream API URL.
*/
const mcp = createMcpHandlers({
  authenticate,
  buildServer: buildMcpServer,
  serverName: SERVER_NAME,
  serverVersion: SERVER_VERSION,
  capabilities: SERVER_CAPABILITIES,
  publicBaseUrl: PUBLIC_BASE_URL,
  onUpstreamUnauthorized: invalidateJwt,
})

app.post("/mcp", globalLimiter, perTokenRateLimit, asyncRoute(mcp.post))
app.get("/mcp", globalLimiter, perTokenRateLimit, asyncRoute(mcp.get))
app.delete("/mcp", globalLimiter, perTokenRateLimit, asyncRoute(mcp.delete))

/*
  The JSON body parser throws with status 400 on a malformed body, which
  scanners send on purpose. Those are answered as 400 and logged as a
  rejection; only a status-less error is a real server fault.
*/
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = typeof err.status === "number" && err.status >= 400 && err.status < 500 ? err.status : 500
  if (status === 500) {
    console.error("[sendsquared-mcp] unhandled error:", err.message)
  } else {
    console.log(`[http] REJECTED status=${status} message="${err.message.slice(0, 120)}"`)
  }
  if (!res.headersSent) {
    res.status(status).json({ error: status === 500 ? "Internal server error" : err.message })
  }
})

/*
  Last line of defence. A rejection that escapes every handler used to exit
  the process, which the load balancer reported as a 502 to every connected
  user while systemd restarted the service. Logging and carrying on is the
  better failure here: the one request that broke has already been lost.
*/
process.on("unhandledRejection", (reason) => {
  const detail = reason instanceof Error ? reason.stack ?? reason.message : String(reason)
  console.error(`[sendsquared-mcp] unhandled rejection: ${detail}`)
})
process.on("uncaughtException", (err) => {
  console.error(`[sendsquared-mcp] uncaught exception: ${err.stack ?? err.message}`)
})

const server = app.listen(PORT, () => {
  console.log(`[sendsquared-mcp] listening on port ${PORT}`)
  console.log(`[sendsquared-mcp] upstream: ${SENDSQUARED_API_URL}`)
})

/*
  The load balancer keeps idle connections for 60 seconds and reuses them.
  Node closes an idle socket after 5 seconds by default, so a request that
  arrives on a connection Node just dropped is answered 502 by the balancer.
  Keeping sockets open longer than the balancer does removes that race.
*/
server.keepAliveTimeout = 65_000
server.headersTimeout = 66_000
