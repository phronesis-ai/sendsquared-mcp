import { SMS_SEND_PATH, resolveSmsFromNumber, smsListRequest, smsSendBody } from "@sendsquared/client"
import { apiForRequest, envelope, asNumber, asOptNumber, asString } from "./shared.js"
import type { ToolDefinition } from "./types.js"

export const smsSend: ToolDefinition = {
  name: "sendsquared_sms_send",
  description:
    "Send a single SMS message to a SendSquared contact from one of the company's texting numbers. " +
    "High-impact: delivers a real text message that cannot be recalled. " +
    "fromPhoneNumberId defaults to the company's primary number when it can text, else its only texting number; " +
    "sendsquared_campaigns_from_numbers lists the choices.",
  inputSchema: {
    type: "object",
    required: ["contactId", "message"],
    properties: {
      contactId: { type: "number", description: "Recipient contact id" },
      message: { type: "string", description: "Plain-text message body" },
      fromPhoneNumberId: {
        type: "number",
        description: "Phone number id to send from (see sendsquared_campaigns_from_numbers). Optional when the company has an obvious texting number.",
      },
    },
  },
  handler: async (args) => {
    const contactId = asNumber(args["contactId"], "contactId")
    const message = asString(args["message"], "message")
    const api = apiForRequest()
    const from = await resolveSmsFromNumber(api, asOptNumber(args["fromPhoneNumberId"]))
    const data = await api.post(SMS_SEND_PATH, smsSendBody(contactId, from.id, message))
    return envelope(data, `SMS sent to contact ${contactId} from ${from.phone_number}`, [
      "sendsquared_contacts_get",
      "sendsquared_sms_list",
    ])
  },
}

export const smsList: ToolDefinition = {
  name: "sendsquared_sms_list",
  description: "List SMS messages: without contactId the inbox view (latest message per contact), with contactId that contact's full thread.",
  inputSchema: {
    type: "object",
    properties: {
      contactId: { type: "number", description: "Restrict to messages involving this contact" },
      limit: { type: "number", description: "Page size (default 100, max 1000)", default: 100 },
    },
  },
  handler: async (args) => {
    const contactId = asOptNumber(args["contactId"])
    const { path, query } = smsListRequest(contactId, asOptNumber(args["limit"]) ?? 100)
    const result = await apiForRequest().list(path, query)
    return envelope(
      { messages: result.data, total: result.total },
      `${result.total} SMS messages`,
      ["sendsquared_sms_send"],
    )
  },
}

export const smsTools: ToolDefinition[] = [smsSend, smsList]
