import { ApiError, type Client } from "./request.js"

type Row = Record<string, unknown>

export function unitNotFoundMessage(id: string | number): string {
  return `Unit ${id} was not found in this company. Unit ids are SendSquared ids, not PMS ids or unit codes; take the id from a contact's units, a reservation's units or a guidebook's unit list.`
}

/*
  GET /units/{id} answers a bare 500 when the id is not a unit of the signed-in
  company, because the API serializes a missing row. A 500 on that call is
  checked against the list endpoint, which does take an id filter, so the
  caller gets "not found" instead of "Unexpected Error Occured".
*/
export async function getUnit(api: Client, id: string | number): Promise<Row> {
  const unit = await api.get<Row | undefined>(`/units/${encodeURIComponent(String(id))}`).catch(async (err: unknown) => {
    if (!(err instanceof ApiError) || err.status !== 500) {
      throw err
    }
    const page = await api.list<Row>("/units", { limit: 1, filter: [`id:eq:${id}`] })
    if (page.data.length === 0) {
      throw new Error(unitNotFoundMessage(id))
    }
    throw err
  })
  if (unit === undefined || unit === null || unit["id"] === undefined) {
    throw new Error(unitNotFoundMessage(id))
  }
  return unit
}
