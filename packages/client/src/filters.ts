export enum FilterColumnType {
  Date = "date",
  Number = "number",
  Text = "text",
}

const TEXT_OPERATORS = new Set(["like", "ilike", "search"])
const VALUELESS_OPERATORS = new Set(["null", "notNull"])
export const FILTER_OPERATORS = ["eq", "ne", "in", "nin", "gt", "gte", "lt", "lte", "like", "ilike", "null", "notNull", "search"]
const FILTER_OPERATOR_ALIASES: Record<string, string> = {
  neq: "ne",
  notin: "nin",
  isnull: "null",
  isnotnull: "notNull",
  equal: "eq",
  notequal: "ne",
  greater: "gt",
  greaterorequal: "gte",
  less: "lt",
  lessorequal: "lte",
}
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/

/*
  The API checks a filter's attribute and operator but hands the value straight
  to Postgres, so "nights:gt:abc" or "arrival_date:gte:2026-13-45" comes back
  as a bare 500. The column types below let the client refuse those before the
  round trip with a message that says which filter is wrong and why.
*/
const LOGIC_OPERATORS = new Set(["and", "or"])

export const RESERVATION_FILTER_COLUMNS: Record<string, FilterColumnType> = {
  id: FilterColumnType.Number,
  contact_id: FilterColumnType.Number,
  adults: FilterColumnType.Number,
  children: FilterColumnType.Number,
  pets: FilterColumnType.Number,
  total_revenue: FilterColumnType.Number,
  room_revenue: FilterColumnType.Number,
  extra_revenue: FilterColumnType.Number,
  taxes: FilterColumnType.Number,
  deposit: FilterColumnType.Number,
  total_paid: FilterColumnType.Number,
  nights: FilterColumnType.Number,
  connector_id: FilterColumnType.Number,
  "units.id": FilterColumnType.Number,
  arrival_date: FilterColumnType.Date,
  arrival_local: FilterColumnType.Date,
  departure_date: FilterColumnType.Date,
  departure_local: FilterColumnType.Date,
  cancelled_at: FilterColumnType.Date,
  last_updated_at: FilterColumnType.Date,
  contract_date: FilterColumnType.Date,
  modified_at: FilterColumnType.Date,
  created_at: FilterColumnType.Date,
  uuid: FilterColumnType.Text,
  source: FilterColumnType.Text,
  status: FilterColumnType.Text,
  pms_status: FilterColumnType.Text,
  reservation_number: FilterColumnType.Text,
  confirmation_code: FilterColumnType.Text,
  channel_res_number: FilterColumnType.Text,
  pms_id: FilterColumnType.Text,
  external_id: FilterColumnType.Text,
  external_source: FilterColumnType.Text,
  source_of_business: FilterColumnType.Text,
  market_code: FilterColumnType.Text,
  booking_channel: FilterColumnType.Text,
  rate_plan: FilterColumnType.Text,
  reservation_type: FilterColumnType.Text,
  unit_type: FilterColumnType.Text,
  agent_name: FilterColumnType.Text,
  agent_email: FilterColumnType.Text,
  pms_first_name: FilterColumnType.Text,
  pms_last_name: FilterColumnType.Text,
}

export function isFilterDate(value: string): boolean {
  const match = DATE_PATTERN.exec(value.replace(/%3a/gi, ":"))
  if (match === null) {
    return false
  }
  const year = parseInt(match[1] ?? "", 10)
  const month = parseInt(match[2] ?? "", 10)
  const day = parseInt(match[3] ?? "", 10)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function isFilterNumber(value: string): boolean {
  return NUMBER_PATTERN.test(value)
}

function valueHint(type: FilterColumnType): string {
  switch (type) {
    case FilterColumnType.Date:
      return "use YYYY-MM-DD, or an ISO 8601 timestamp with its colons written as %3a (2026-12-09T05%3a00%3a00)"
    case FilterColumnType.Number:
      return "use a plain number"
    case FilterColumnType.Text:
      return "use text"
  }
}

export function validateFilterValues(filters: string[], columns: Record<string, FilterColumnType>): void {
  for (const filter of filters) {
    const parts = filter.split(":")
    const attribute = parts[0] ?? ""
    const operator = parts[1] ?? ""
    const type = columns[attribute]
    if (type === undefined || type === FilterColumnType.Text || VALUELESS_OPERATORS.has(operator)) {
      continue
    }
    if (TEXT_OPERATORS.has(operator)) {
      throw new Error(`filter "${filter}": ${attribute} is a ${type} column, so ${operator} does not apply; use eq, ne, gt, gte, lt, lte or in`)
    }
    const raw = parts[2] ?? ""
    const values = operator === "in" ? raw.split(",") : [raw]
    for (const value of values) {
      const fits = type === FilterColumnType.Date ? isFilterDate(value) : isFilterNumber(value)
      if (!fits) {
        throw new Error(`filter "${filter}": ${attribute} is a ${type} column; ${valueHint(type)}`)
      }
    }
  }
}

/*
  The API splits a filter on every colon, so a timestamp written plainly
  (contract_date:gte:2026-12-09T05:00:00) loses its minutes and seconds to the
  logic slot. When the pieces after the operator read back as one timestamp
  they are joined with the %3a escape the API decodes for date columns.
*/
function rejoinTimestamp(filter: string, columns: Record<string, FilterColumnType>): string {
  const parts = filter.split(":")
  const attribute = parts[0] ?? ""
  if (parts.length <= 3 || columns[attribute] !== FilterColumnType.Date) {
    return filter
  }
  const last = parts[parts.length - 1] ?? ""
  const logic = LOGIC_OPERATORS.has(last) ? parts.pop() : undefined
  if (parts.length <= 3) {
    return filter
  }
  const value = parts.slice(2).join("%3a")
  if (!isFilterDate(value)) {
    return filter
  }
  return [attribute, parts[1] ?? "", value, ...(logic === undefined ? [] : [logic])].join(":")
}

/*
  Operators are matched to the API's names regardless of case, and the names
  the segment grammar uses are accepted too. The API has no negated like;
  that one gets a pointer at ne and nin instead of a bare 422.
*/
export function normalizeFilterOperators(filters: string[]): string[] {
  return filters.map((filter) => {
    const parts = filter.split(":")
    const operator = parts[1] ?? ""
    const lowered = operator.toLowerCase().replace(/[_\s-]/g, "")
    const match = FILTER_OPERATORS.find((known) => known.toLowerCase() === lowered) ?? FILTER_OPERATOR_ALIASES[lowered]
    if (match !== undefined) {
      parts[1] = match
      return parts.join(":")
    }
    if (lowered === "notlike" || lowered === "nlike" || lowered === "notilike") {
      throw new Error(`filter "${filter}": the API has no ${operator} operator; exclude with ne (one value) or nin (comma-separated values)`)
    }
    throw new Error(`filter "${filter}": operator "${operator}" is not one of ${FILTER_OPERATORS.join(", ")}`)
  })
}

export function normalizeFilterValues(filters: string[], columns: Record<string, FilterColumnType>): string[] {
  const normalized = normalizeFilterOperators(filters).map((filter) => rejoinTimestamp(filter, columns))
  validateFilterValues(normalized, columns)
  return normalized
}

export function unknownFilterAttributeMessage(attribute: string, columns: Record<string, FilterColumnType>): string {
  return `filter attribute "${attribute}" does not exist; filterable attributes are ${Object.keys(columns).join(", ")}`
}

export function assertKnownFilterAttributes(filters: string[], columns: Record<string, FilterColumnType>): void {
  for (const filter of filters) {
    const attribute = filter.split(":")[0] ?? ""
    if (attribute.includes(".") || columns[attribute] !== undefined) {
      continue
    }
    throw new Error(unknownFilterAttributeMessage(attribute, columns))
  }
}
