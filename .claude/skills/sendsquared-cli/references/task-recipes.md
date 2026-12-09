# sendsquared task recipes

Multi-step flows and the platform rules behind them. Flags are abbreviated here; the
exact set for any command is in `command-digest.md` or `sendsquared <group> <command> --help`.

## Decision trees

### "I want to find a contact"
1. Know the id: `contacts get <id>`
2. Know an email, phone or name: `contacts search <query>`
3. Members of a group: `contacts list --group <id>`
4. Carrying a tag: `contacts list --tag <id>`
5. Know a reservation confirmation code: `reservations find <code>`, then use `contact_id`
6. Browse newest first: `contacts list`, then `--before <lowest id>` to page

### "I want to create a segment"
1. `groups condition-config` for the condition types the company has
2. `groups condition-format` for the JSON shape
3. `groups create-segment --name <name> --conditions '<json>' [--folder <id>]`
4. Verify: `groups get <id>` and `contacts list --group <id>`

### "I want to send a message"
1. Email to an audience: the campaign flow below
2. One text to one contact: `sms send --to <contactId> --message <text> [--from <phoneId>]`
3. Something that keeps running: a workflow
4. Find what already runs: `workflows list`, `campaigns list`

### "I want to build a drip"
1. Create the audience segment
2. `workflows create --name <name> --trigger-type group --trigger-value group.join --steps '<json>'`
3. Wait steps between messages, conditions on steps to branch
4. `workflows run-existing <id>` to process members who are already in the group

### "I want to see performance"
1. Call dashboard: `reports analytics`
2. One campaign: `campaigns report <id> [--stat open|click|bounce|link]`
3. Email or SMS totals over a period: `reports email`, `reports sms --from --to`
4. Contact growth: `reports growth [--days N]`
5. Anything the web Reports screen runs: `reports types`, then `reports run <type> --from --to`

## Campaigns

Flow: `campaigns create` → fix everything `campaigns check <id>` lists → `campaigns test-send <id> --to me@x.com` → confirm with the user → `campaigns send <id> --at <time>|now`.

```
campaigns create --name <name> [--type email|sms|postcard] --template <id> --from-address <id> --groups 1,2 \
  [--exclude-groups 3] [--from-name X] [--reply-to a@b.co] [--smart-send true] [--brand-id ID] \
  [--send-at 2026-10-05T14:00:00-04:00|now] [--resend-unopens-at <time>|none] [--subject X] [--preview-line X]
campaigns update <id> [same flags]            draft only; only the flags you pass change
campaigns check <id>                          every problem the API would reject the send for
campaigns test-send <id> --to a@b.co[,..]     phone numbers for SMS
campaigns send <id> --at <time>|now [--force] runs check first; a future time schedules
campaigns unschedule <id>                     only before the audience is built (send time minus 30 min)
campaigns build <id> / stop-build <id>        build progress; stop sends nothing from an unreleased build
campaigns duplicate <id> --name <name>        template, sender, groups and brand copied; send time is not
campaigns archive <id> [--undo]; delete <id>  delete is draft only
campaigns from-numbers                        SMS senders. Email senders: email-templates from-addresses
campaigns report <id> [--type] [--stat open|click|bounce|...|link] [--errors]
```

- Statuses are `draft` and `send` only. "Scheduled" is `send` with a future time. Nothing can be pulled back once the audience is built, 30 minutes before the send time.
- Email templates are attached as a hidden per-campaign copy, so the original is untouched. SMS and postcard templates always get a copy. `--attach-original` points at the template itself.
- `--from-address` is checked against the company's verified senders or SMS numbers first. An unknown id would otherwise fail with a 500 at the API.
- The API requires: at least one group, a verified sender with a display name, a template with content, an unsubscribe token plus the campaign unsubscribe link plus `{{company.address_1}}`, a subject of 3 to 70 characters, a UTM name of letters, numbers and dashes, and no "untitled" in the name.
- Before `send`, show the user the groups, the excluded groups, the sender and the send time, and wait for a yes.

## Groups and segments

```
groups list [--type standard|segment] [--folder <id>]      --folder 0 means unfiled
groups create --name <name> [--folder <id>]                 a manual list
groups create-segment --name <name> --conditions '<json>'   a dynamic segment
groups update-conditions <id> --conditions '<json>'
groups add-contact <groupId> --contact <id>; remove-contact
groups set-folder <folderId> <groupId...>; unset-folder     folders list --type group
groups duplicate <id>; delete <id>
```

Segment conditions are blocks with AND/OR logic. Conditions inside a block share the block's logic. Blocks combine with AND. Condition types: property, reservation, segment, tag, lead, campaign, sms, survey, airbnb. Operators: equal, notEqual, in, notIn, greater, less, like, isNull and the rest listed by `groups condition-config`. Companies have a cap of 50 segments.

## Contact imports (CSV)

```
imports columns                                  valid --columns values, including custom fields
imports upload <file.csv>                        sample rows and suggestedColumns; nothing imported yet
imports start --file <storedFileName> --columns <list> (--new-group <name> | --group <id>) \
  [--duplicate-add-groups true] [--duplicate-add-tags true] [--duplicate-update true]
imports run <file.csv> --columns <list> (--new-group <name> | --group <id>) [same flags]
imports list [--limit 10]; imports get <id>
```

- `--columns` names one target per CSV column, in order. Use `skip` for columns to ignore. One must be `email`.
- The first row is always treated as a header and is not imported.
- Every imported contact goes into the new or existing group. Existing contacts count as duplicates and are left alone unless a `--duplicate-*` flag is set. `--duplicate-update` overwrites from the file and blank cells keep stored values.
- Show the user the column mapping before `start` or `run`. An import cannot be undone.

## Workflows (automations)

```
workflows list; get <id>                         get includes the full action tree
workflows create --name <name> --trigger-type <type> --trigger-value <value> --steps '<json>'
workflows update <id> [--name X] [--active true|false] [--steps '<json>']
workflows add-step <workflowId> --type <type> --value <val> [--label X] [--parent <actionId>]
workflows remove-step <workflowId> <actionId>
workflows duplicate <id>; run-existing <id>; delete <id>; set-folder
workflows action-types; trigger-types; step-format
```

- Action types: Email, Sms, Whatsapp, PostCard, Webhook, Survey, Wait, Tag, Task.
- Wait values: 30s, 5m, 2h, 1d, 1w.
- Steps may carry a condition (property, tag, segment, campaign opens and so on) and children for nested branches.
- Triggers include group.join, tag.join, time based, reservation events and property changes. Lead triggers fire on every edit of the lead, with no dedupe.

Example six-month drip:

```json
[
  { "type": "Email", "value": 42, "label": "Welcome email" },
  { "type": "Wait", "value": "7d" },
  { "type": "Email", "value": 55, "label": "Week 1 follow-up",
    "condition": { "type": "campaign", "operator": "equal", "operand": "opened", "value": "false", "valueType": "boolean" } },
  { "type": "Wait", "value": "30d" },
  { "type": "Sms", "value": 12, "label": "Month 1 check-in" },
  { "type": "Wait", "value": "150d",
    "children": [ { "type": "Email", "value": 88, "label": "6-month re-engagement" } ] }
]
```

## Templates

```
email-templates list; get <id>; content <id>; create --name; duplicate <id> [--name]; update <id>
email-templates preview <id>; from-addresses; send-test <id> --to <email...> [--from-address] [--subject] [--preview]
email-templates archive <id>; delete <id>; set-folder
sms-templates list; get; create; set-folder
postcard-templates list; get; create; set-folder
```

Email templates are only ever archived from the web app's point of view; prefer `archive` over `delete`. Merge tokens in guidebook blocks need `units.0.*`, and a token whose value may contain a double quote needs triple braces.

## Leads, tasks and taxonomy

```
leads list [--page] [--limit] [--status <id>] [--category <id>]; get; create; update; archive; unarchive; delete
leads create --contact <id> --subject "Company - Person" [--type] [--status] [--source] [--value <cents>] [--followup <datetime>] [--agent <idOrName>]
leads send-email <id> ...                         send a saved template from the lead
tasks list; get; create --label <text> [--type] [--priority] [--due] [--contact] [--agent]; update; complete; delete; purge
lead-types, lead-status, lead-sources, lead-source-details, lead-categories, task-types, lost-reasons, lost-reason-details: list, get, create, update, delete
```

Keep lead subjects short, "Company - Person". Detail belongs in a note, which the CLI does not create; the API path is `POST /v1/notes/` with `source_type` lead. The API requires a subject on create.

## Reservations and units

Money fields (`total_revenue`, `room_revenue`, `extra_revenue`, `taxes`, `deposit`, `total_paid`) are integer cents. For Visual One accounts `confirmation_code` is the RRL or RSHL code and `reservation_number` is the stay id.

```
reservations find <code>                         exact match on confirmation code or reservation number
reservations get <id>; contact <contactId>; latest <contactId>; count; types
reservations list [--limit] [--before <id> | --after <id>] [--sort attr:dir]
  [--contact ID | --without-guest] [--confirmation-code X] [--reservation-number X]
  [--status X] [--type X] [--channel X] [--booking-channel X] [--agent X] [--rate-plan X]
  [--connector ID] [--unit ID,ID] [--property-name X] [--guest-name X]
  [--cancelled | --not-cancelled] [--tag ID...]
  [--arrival-from/--arrival-to D] [--departure-from/--departure-to D] [--booked-from/--booked-to D]
  [--created-from/--created-to D] [--modified-from/--modified-to D]
  [--filter attr:op:value[:and|:or]...]
reservations gap-nights --start D --end D --timezone TZ [--min-gap N] [--gap-side arrival|departure]
reservations tags <id>; tags-set <id> [tagIds...]
units list; units get <id>                       a combinable room is one unit per PMS record
contacts units <contactId>                       the units a contact owns or is linked to
```

## AI knowledge, agents and sessions

Knowledge is what the SendSquared AI answers guests from over SMS and voice. One type and one scope per entry. The most specific active entry per type wins: company, then brand, then group, then property, then unit. Plain text only.

```
knowledge types list|get|create|update|delete          topic buckets; the AI reads each type's description
knowledge categories list|get|create|update|delete     organising tags only
knowledge list [--type] [--category a,b] [--search] [--active] [--unit <id>|--property <code>|--group <code>|--brand <id>|--level company]
knowledge create --type <idOrName> (--content <text>|--content-file <path>) [--title] [--categories] [scope flag]
knowledge update <id> [same flags]                     a scope flag moves the entry
knowledge enable|disable|delete <id>; set-categories <id> <idsOrNames...>
knowledge effective [scope flags] [--type]             exactly what the AI sees for that context
knowledge by-unit <unitId>                             every layer that lands on a unit, winner marked
ai agents list|get|create|update|delete                --name --escalation-threshold 0-100 --active --max-steps --max-turns --voice --personality[-file] --greeting --system-prompt[-file] --context-types
ai contexts config; list|get|create|update|delete      --label --slug --system-prompt[-file] --requirements[-file] --verifications[-file] --constraints
ai sessions list [--escalated] [--complete] [--resolved] [--handled] [--contact] [--unit] [--since] [--until]; get <id>; stats
```

- Write content as the answer the AI should give, at the narrowest scope that is true.
- `knowledge by-unit` reads the first 1000 entries and warns if the company has more.
- Agent and context updates read the record first and send it back whole, because the API replaces every field. The CLI does that for you.
- Context constraints: requireReservation, validateReservation, requireLead, requireTask, jsonOutput, topicAlign, requirements, escalate.

## Reports

```
reports types [--category automation|survey|lead|call|sms|email|guidebook|...]   the report types
reports run <type> --from YYYY-MM-DD --to YYYY-MM-DD [--workflow-id --survey-id --campaign-id --brand-ids 1,2 ...]
reports run daily_snapshot --date YYYY-MM-DD                                      one-day reports take --date
reports saved                                                                     saved reports and their filters
reports automation-activity --workflow-id <id> --from --to                        per day: sent, delivered, opened, surveys
reports automation-steps --workflow-id <id> --from --to                           per step totals, max 31 days
reports automation-detail --workflow-id <id> --from --to [--status-filter sent|errored|pending] [--action-id]
reports contact-journey --workflow-id <id> --contact-id <id> (--trigger-task-id <id> | --from --to)
reports campaigns|email|sms --from --to; analytics; growth [--days]; rollups; kpi-goals <year> <month>
reports analytics-popups|analytics-automations [--search]; analytics-popup|analytics-automation|analytics-calls <id>
reports guidebook-overview --from --to; guidebook <guidebook_*> --from --to
```

## Conversation scoring

Mirrors Call Center, Conversation Scoring and Settings, Scoring.

```
scoring-templates list|get|create|update|delete; set-criteria <id> --criteria 1 2 3; reorder --ids 4 2 7
scoring-criteria list [--channel voice|voicemail|sms|email|airbnb|whatsapp] [--template <id>] [--include-global]
scoring-criteria get|create|update|delete; reorder --ids 3 1 2
conversation-scores list [--agent] [--brand-id] [--contact] [--channel] [--scored all|scored|unscored] [--from --to]
conversation-scores conversation <conversationId>; channels <conversationId>
conversation-scores score <conversationId> --message "voice:1016493 12=8 13=yes" --message "sms:1017491 12=10 13=no" [--template <id>] [--score-id <id>]
conversation-scores for-conversation <conversationId>; get <id> [--with-channel-scores]; delete <id>
```

- Flow: `list --scored unscored`, then `channels <id>` for the related ids, then `scoring-criteria list --channel <ch> [--template <id>]`, then `score`.
- Every criterion that applies to a message needs a score. Pass or fail criteria take yes or no and store max_score or 0.
- A message score is the weighted average of its criteria, each normalised to its max_score. The overall score averages message scores with voice and voicemail weighted 1.5x. Same math as the web app.
- `--score-id` re-scores an existing score in place. `conversation-scores` is also available as `call-scores`.

## KPI goals

```
kpi-goals list <year> <month> [--brand-id] [--agent]                company row (user_id null) plus agent rows
kpi-goals set <year> <month> [--brand-id] --conversion-percent 25 --lead-won-percent 95 ...
kpi-goals set <year> <month> --agent <id|name> --conversion-percent 30 --lead-revenue 50000
kpi-goals agents <year> <month> --agents 4 5 6 --conversion-percent 30 --lead-revenue 50000
kpi-goals get <id>; update <id> --<metric> <n>
kpi report <year> <month> [--brand-id] [--no-compare]                 month, last month, same month last year, goals
kpi dashboard-stats <year> <month>                                    the logged-in agent's own numbers
```

- Metrics: conversion-percent, lead-won-percent, lead-revenue, customer-service-time-percent, queue-hangup-percent, average-speed-to-answer-seconds, average-handle-time-minutes, conversation-scoring-average, conversations-scored-count, lost-opportunity, first-response-time-minutes, outbound-contacts-count, task-completion-percent, lead-follow-up-minutes, max-lead-age-days, nps-score-target, survey-response-percent. The last two accept "none".
- Agent rows carry only conversion-percent and lead-revenue. Without `--brand-id` the goals are the All Brands set; a brand row overrides it for that brand.

## Surveys

```
surveys list --stats                                      active, send_method, total / complete / error per survey
surveys get; create; update; duplicate; question-format
surveys add-question; update-question; remove-question; reorder-questions; set-end-links; set-task-configs
surveys audit <id> --start-date --end-date                which automations send it, sent to started to completed per day and step
surveys responses-report <id> --start-date --end-date [--status completed|pending|expired|...]
surveys assignments --contact-id <id>; cancel-assignment
surveys nps; task-report; rollup-report; rating-trends
```

- Assignment statuses: pending, sending, completed, errored, cancelled, expired, paused.
- Nothing records which automation sent a survey. The audit matches a send to an assignment by contact and survey within a day of the step firing, as the web app does. Page views are not recorded, so "opened" is inferred.
- A malformed merge tag such as `{{{` in a survey email template silently stops that survey from sending. "Sent" in automation reports only means the send task was created.

## Guidebooks

```
guidebooks list; get; create; update; delete; duplicate
guidebooks unit-assignments <id>; assign-units; unassign-units
guidebooks add-blocks; remove-blocks; reorder-blocks; block-type-order; block-types
guidebooks conditions <id>; set-conditions
guidebooks blocks list|get|create|update|delete; blocks set-images; blocks guidebooks; blocks conditions; blocks set-conditions
guidebooks themes list|get|create|update|delete
```

Blocks need a description on create or the API fails with a bare 500. Block merge tokens use `units.0.*`; `unit.*` only works inside themes. Block visibility windows are days before arrival and days after departure; 0 and 0 hides a block before arrival.

## Calls, events, webhooks, connector maps, custom fields

```
calls list; get <id>; download-recordings
events triggers; events connectors                        what fires automations and which PMS connectors exist
webhooks list; get; create --url <url> --event <event>; delete
connector-maps list; get; create (--target <t> | --custom-field-id <id> | --add-custom); update; delete
custom-fields list; create --label <text> --field-name <name> --object-type <type> --data-type <type>
brands list; get; create; update; delete
```

A connector map takes exactly one destination: `--target`, or a custom field by id, or `--add-custom` to create the field as part of the map.

## Organizations

An organization is a group of contacts: a company, agency, family, book club. The type is free text and joins the spelling already in use in the company (`family` becomes `Family` if that exists). Each organization declares the relation types it offers (`member`, `owner`, `decision maker`), and a contact is linked with exactly one of them per relation, so a contact can appear twice with two types.

```
organizations types                                        types in use, most used first; check before inventing a new one
organizations list [--search <text>] [--type <type>] [--after-id <id>]
organizations get <id>
organizations create --name <n> --type <t> --relation-types a,b [address, phones, --custom-fields <json>]
organizations update <id> [field flags] [--clear email,website]
organizations contacts <id> [--contacts 5,6]              one row per relation with relation_id; --contacts answers "are these linked?"
organizations add-contacts <id> --contacts 5,6 --relation member
organizations remove-relation <id> <relationId>           relationId from `organizations contacts`
organizations delete <id>
contacts organizations <contactId>                        the other direction
```

Rules:

- `--relation-types` on update replaces the whole list. `--custom-fields` is the full set and replaces what is stored; only organization custom fields (`custom-fields list --object-type organization`) are accepted.
- `add-contacts` returns how many relations were new. Already-linked contacts are skipped, not an error. At most 500 ids per call.
- Removing a contact from an organization takes the relation id, not the contact id. Read it from `organizations contacts` first.
- Deleting an organization keeps the contacts. Creating, editing, deleting and linking each need their own permission (`edit_organizations`, `delete_organizations`, `link_organizations`); a 403 means the user lacks it, not that the id is wrong.
