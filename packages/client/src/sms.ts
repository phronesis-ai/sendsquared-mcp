import type { Client } from "./request.js"

export interface PhoneNumber {
  id: number
  phone_number: string
  is_sms: boolean
  is_mms: boolean
  is_primary: boolean
}

export interface SmsSendBody {
  contact_id: number
  from_number_id: number
  message: string
}

export const SMS_SEND_PATH = "/sms/send"
export const SMS_INBOX_PATH = "/sms"
export const SMS_FIND_PATH = "/sms/find"

export interface SmsListRequest {
  path: string
  query: Record<string, string | number | string[]>
}

function smsCapable(numbers: PhoneNumber[]): PhoneNumber[] {
  return numbers.filter((n) => n.is_sms === true || n.is_mms === true)
}

function describeNumbers(numbers: PhoneNumber[]): string {
  return numbers.map((n) => `${n.id} (${n.phone_number}${n.is_primary ? ", primary" : ""})`).join(", ")
}

/*
  POST /sms/send needs the company phone number to send from and rejects a
  missing one. A requested id is checked against the company's SMS-capable
  numbers; without one the single primary number is used when it can text,
  then the only texting number, otherwise the caller is shown the choices
  (the primaries when there are several, else every texting number).
*/
export async function resolveSmsFromNumber(api: Client, requested?: number): Promise<PhoneNumber> {
  const numbers = smsCapable(((await api.get<PhoneNumber[] | undefined>("/phone-numbers/")) ?? []))
  if (numbers.length === 0) {
    throw new Error("This company has no SMS-capable phone number, so texts cannot be sent.")
  }
  if (requested !== undefined) {
    const match = numbers.find((n) => n.id === requested)
    if (match === undefined) {
      throw new Error(`from number ${requested} is not one of this company's SMS-capable numbers: ${describeNumbers(numbers)}`)
    }
    return match
  }
  const primaries = numbers.filter((n) => n.is_primary)
  if (primaries.length === 1 && primaries[0] !== undefined) {
    return primaries[0]
  }
  if (numbers.length === 1 && numbers[0] !== undefined) {
    return numbers[0]
  }
  const choices = primaries.length > 1 ? primaries : numbers
  throw new Error(`Pick the number to send from; this company's SMS-capable numbers are ${describeNumbers(choices)}`)
}

export function smsSendBody(contactId: number, fromNumberId: number, message: string): SmsSendBody {
  return { contact_id: contactId, from_number_id: fromNumberId, message }
}

/*
  GET /sms is the inbox view: the latest message per contact, filterable only
  by a created_at window. The full message log with the generic filter grammar
  is GET /sms/find, so a contact's thread is read from there.
*/
export function smsListRequest(contactId?: number, limit: number = 100): SmsListRequest {
  if (contactId === undefined) {
    return { path: SMS_INBOX_PATH, query: { limit } }
  }
  return { path: SMS_FIND_PATH, query: { limit, filter: [`contact_id:eq:${contactId}`] } }
}
