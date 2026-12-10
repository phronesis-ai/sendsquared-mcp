import { refreshAuthToken, SessionExpiredError } from "./auth.js"

const DEFAULT_BASE_URL = "https://api.sendsquared.com"

export interface ClientContext {
  baseUrl?: string
  token: string
  refreshToken?: string
  onTokenRefresh?: (newToken: string) => void | Promise<void>
  retryDelayMs?: number
}

/*
  502/503/504 come from the load balancer in front of the API, not from the
  API itself: it reused an idle connection the API had already closed, or the
  target was mid-restart. The API side is not ours to change, so the client
  absorbs it: GET, PUT and DELETE are idempotent and are retried once after a
  short pause; POST and PATCH are not, since the first attempt may have landed.
  Either way the raw HTML error page is replaced with a sentence the model and
  the user can act on.
*/
const UPSTREAM_STATUSES = new Set([502, 503, 504])
const RETRYABLE_METHODS = new Set(["GET", "PUT", "DELETE"])
const DEFAULT_RETRY_DELAY_MS = 750

function upstreamMessage(status: number, body: string): string {
  const detail = /^\s*</.test(body) || body.length === 0 ? "" : `: ${body}`
  return `SendSquared API is temporarily unavailable (HTTP ${status})${detail}. Try again in a moment.`
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class ApiError extends Error {
  readonly status: number
  readonly method: string
  readonly path: string

  constructor(message: string, status: number, method: string, path: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.method = method
    this.path = path
  }
}

const PERMISSION_PATTERN = /Missing Permission: ([A-Za-z0-9_]+)/
const FILTER_HINT =
  "A filter value probably has the wrong type for its column: dates are YYYY-MM-DD, numbers are plain digits, and like/ilike/search only work on text columns."

function hasFilters(query?: QueryParams): boolean {
  if (!query) return false
  for (const key of ["filter", "filter[]"]) {
    const value = query[key]
    if (Array.isArray(value) ? value.length > 0 : value !== undefined) return true
  }
  return false
}

/*
  Two API answers are rewritten because the raw body sends an agent the wrong
  way. A 403 body says "Missing Permission: x", which is a company admin's job
  to fix, not a retry. A 500 on a filtered list almost always means a filter
  value Postgres could not cast, since the API validates the attribute and
  operator but not the value.
*/
function parseJson(body: string): Record<string, unknown> | undefined {
  if (!/^\s*\{/.test(body)) return undefined
  let parsed: unknown
  try {
    parsed = JSON.parse(body)
  } catch {
    return undefined
  }
  return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : undefined
}

/*
  A failed merge answers status (the template engine's error) and
  friendly_error, which is the raw line of template HTML the engine stopped on,
  not a message. Both are shown when present so the caller sees the error and
  where it sits.
*/
function mergeFailureDetail(parsed: Record<string, unknown>): string {
  const status = typeof parsed["status"] === "string" ? parsed["status"].trim() : ""
  const line = typeof parsed["friendly_error"] === "string" ? stripTags(parsed["friendly_error"]).slice(0, 200) : ""
  if (status !== "" && line !== "" && status !== line) {
    return `${status} (template line: ${line})`
  }
  if (status !== "") {
    return status
  }
  return line === "" ? "the template engine reported an error without detail" : line
}

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim()
}

function apiErrorMessage(status: number, body: string, query?: QueryParams): string {
  const permission = status === 403 ? PERMISSION_PATTERN.exec(body) : null
  if (permission !== null) {
    return `API error 403: your SendSquared user is missing the "${permission[1]}" permission. Ask a company admin to grant it, then retry.`
  }
  const parsed = status === 422 ? parseJson(body) : undefined
  if (parsed !== undefined && parsed["is_valid"] === false) {
    return `API error 422: the template cannot be merged: ${mergeFailureDetail(parsed)}`
  }
  const base = `API error ${status}: ${body.length > 200 ? body.slice(0, 200) : body}`
  if (status === 500 && hasFilters(query)) {
    return `${base}. ${FILTER_HINT}`
  }
  return base
}

export interface PageResult<T = unknown> {
  data: T[]
  total: number
}

export type QueryValue = string | number | string[] | number[] | undefined
export type QueryParams = Record<string, QueryValue>

export interface Client {
  get: <T = unknown>(path: string, query?: QueryParams) => Promise<T>
  list: <T = unknown>(path: string, query?: QueryParams) => Promise<PageResult<T>>
  post: <T = unknown>(path: string, body?: unknown) => Promise<T>
  put: <T = unknown>(path: string, body?: unknown) => Promise<T>
  patch: <T = unknown>(path: string, body?: unknown) => Promise<T>
  delete: <T = unknown>(path: string, body?: unknown) => Promise<T>
  postForm: <T = unknown>(path: string, form: FormData) => Promise<T>
}

/*
  FormData bodies go out as multipart and fetch must set the Content-Type
  itself so the boundary is included; everything else is JSON.
*/
function requestInit(method: string, token: string, body: unknown): RequestInit {
  if (body instanceof FormData) {
    return { method, headers: { Authorization: `Bearer ${token}` }, body }
  }
  return {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  }
}

export async function request<T = unknown>(
  ctx: ClientContext,
  method: string,
  path: string,
  body?: unknown,
  query?: QueryParams,
): Promise<T> {
  const baseUrl = ctx.baseUrl ?? DEFAULT_BASE_URL
  const url = new URL(`/v1${path}`, baseUrl)

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined) continue
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item !== undefined) url.searchParams.append(key, String(item))
        }
      } else {
        url.searchParams.append(key, String(value))
      }
    }
  }

  /*
    Fix URL-encoded brackets for array params (e.g. lead_status_ids[]).
    Node's URL encodes [] as %5B%5D but the SendSquared API expects literal brackets.
  */
  const urlString = url.toString().replace(/%5B/g, "[").replace(/%5D/g, "]")

  let token = ctx.token
  let res = await fetch(urlString, requestInit(method, token, body))

  if (res.status === 401 && ctx.refreshToken) {
    token = await refreshAuthToken(baseUrl, ctx.refreshToken)
    if (ctx.onTokenRefresh) await ctx.onTokenRefresh(token)
    res = await fetch(urlString, requestInit(method, token, body))
  }

  if (UPSTREAM_STATUSES.has(res.status) && RETRYABLE_METHODS.has(method)) {
    await sleep(ctx.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS)
    res = await fetch(urlString, requestInit(method, token, body))
  }

  if (res.status === 401) {
    const errBody = await res.text().catch(() => "")
    throw new SessionExpiredError(errBody.trim().slice(0, 200) || "HTTP 401", 401)
  }

  if (res.status === 429) {
    const retryAfter = res.headers.get("Retry-After")
    throw new Error(`Rate limited. Retry after ${retryAfter ?? "a few"} seconds.`)
  }

  if (!res.ok) {
    const errBody = await res.text().catch(() => "")
    if (UPSTREAM_STATUSES.has(res.status)) {
      throw new Error(upstreamMessage(res.status, errBody.length > 200 ? errBody.slice(0, 200) : errBody))
    }
    throw new ApiError(apiErrorMessage(res.status, errBody, query), res.status, method, path)
  }

  if (res.status === 204) return undefined as T

  /*
    A few legacy Express routes answer a successful mutation with a bare
    "OK" (sendStatus) rather than JSON. Treat any non-JSON success body as
    an empty result instead of failing the call after the server already
    applied the change.
  */
  const text = await res.text()
  if (text.length === 0) return undefined as T
  const contentType = res.headers.get("Content-Type") ?? ""
  if (!contentType.includes("json") && !/^\s*[[{"]/.test(text)) return undefined as T
  return JSON.parse(text) as T
}

/*
  Normalizes paginated API responses.
  The API may return either { data: [], total: N } or a raw array.
  This function ensures a consistent { data, total } shape regardless of source.
*/
function normalizePage<T>(raw: unknown): PageResult<T> {
  if (Array.isArray(raw)) {
    return { data: raw as T[], total: raw.length }
  }
  const obj = raw as Record<string, unknown>
  if (Array.isArray(obj["data"])) {
    return { data: obj["data"] as T[], total: (obj["total"] as number) ?? obj["data"].length }
  }
  if (Array.isArray(obj["rows"])) {
    return { data: obj["rows"] as T[], total: (obj["total"] as number) ?? obj["rows"].length }
  }
  return { data: [raw as T], total: 1 }
}

export function createClient(ctx: ClientContext): Client {
  return {
    get: <T = unknown>(path: string, query?: QueryParams) =>
      request<T>(ctx, "GET", path, undefined, query),

    list: async <T = unknown>(
      path: string,
      query?: QueryParams,
    ): Promise<PageResult<T>> => {
      const raw = await request<unknown>(ctx, "GET", path, undefined, query)
      return normalizePage<T>(raw)
    },

    post: <T = unknown>(path: string, body?: unknown) =>
      request<T>(ctx, "POST", path, body),

    put: <T = unknown>(path: string, body?: unknown) =>
      request<T>(ctx, "PUT", path, body),

    patch: <T = unknown>(path: string, body?: unknown) =>
      request<T>(ctx, "PATCH", path, body),

    delete: <T = unknown>(path: string, body?: unknown) =>
      request<T>(ctx, "DELETE", path, body),

    postForm: <T = unknown>(path: string, form: FormData) =>
      request<T>(ctx, "POST", path, form),
  }
}
