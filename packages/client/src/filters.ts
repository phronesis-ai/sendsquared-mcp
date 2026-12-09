export enum FilterColumnType {
  Date = "date",
  Number = "number",
  Text = "text",
}

const TEXT_OPERATORS = new Set(["like", "ilike", "search"])
const VALUELESS_OPERATORS = new Set(["null", "notNull"])
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/

/*
  The API checks a filter's attribute and operator but hands the value straight
  to Postgres, so "nights:gt:abc" or "arrival_date:gte:2026-13-45" comes back
  as a bare 500. The column types below let the client refuse those before the
  round trip with a message that says which filter is wrong and why.
*/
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
      return "use YYYY-MM-DD or an ISO 8601 timestamp"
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
