import { normalizeFilterOperators } from "./filters.js"

export const TASK_FILTER_ATTRIBUTES = [
  "id",
  "task_type_id",
  "priority",
  "label",
  "description",
  "due_date",
  "remind_at",
  "contact_id",
  "user_id",
  "queue_id",
  "brand_id",
  "action_id",
  "completed_at",
  "completed_by",
  "created_at",
  "modified_at",
]

const TRUE_VALUES = new Set(["true", "1", "yes"])
const FALSE_VALUES = new Set(["false", "0", "no"])

/*
  Tasks have no completed flag; done means completed_at is set. The flag
  callers reach for is translated to the null checks the API understands.
*/
export function normalizeTaskFilters(filters: string[]): string[] {
  return normalizeFilterOperators(filters).map((filter) => {
    const [attribute, operator, value, logic] = filter.split(":")
    if (attribute !== "completed" && attribute !== "is_completed" && attribute !== "is_complete") {
      return filter
    }
    const wanted = (value ?? "").toLowerCase()
    const truthy = TRUE_VALUES.has(wanted) ? true : FALSE_VALUES.has(wanted) ? false : undefined
    if (truthy === undefined || (operator !== "eq" && operator !== "ne")) {
      throw new Error(`filter "${filter}": tasks have no ${attribute} column; use completed_at:null for open tasks or completed_at:notNull for done ones`)
    }
    const done = operator === "eq" ? truthy : !truthy
    const check = done ? "completed_at:notNull" : "completed_at:null"
    return logic === undefined ? check : `${check}::${logic}`
  })
}
