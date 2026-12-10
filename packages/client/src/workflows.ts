import { ApiError, type Client } from "./request.js"

type Row = Record<string, unknown>

export function workflowNotFoundMessage(id: string | number): string {
  return `Workflow ${id} was not found in this company. Take the id from sendsquared workflows list; a workflow from another company cannot be read or edited.`
}

/*
  GET /workflows/{id} answers a bare 500 when the id is not a workflow of the
  signed-in company, because the API dereferences the missing row before it
  checks for one. A 500 on that call is checked against the list endpoint,
  which does take an id filter, so the caller gets "not found" instead of
  "Unexpected Error Occured".
*/
export async function getWorkflow(api: Client, id: string | number): Promise<Row> {
  const workflow = await api.get<Row | undefined>(`/workflows/${encodeURIComponent(String(id))}`).catch(async (err: unknown) => {
    if (!(err instanceof ApiError) || err.status !== 500) {
      throw err
    }
    const page = await api.list<Row>("/workflows", { limit: 1, filter: [`id:eq:${id}`] })
    if (page.data.length === 0) {
      throw new Error(workflowNotFoundMessage(id))
    }
    throw err
  })
  if (workflow === undefined || workflow === null || workflow["id"] === undefined) {
    throw new Error(workflowNotFoundMessage(id))
  }
  return workflow
}
