---
name: sendsquared-cli
description: >
  Operate SendSquared, the hospitality CRM and marketing platform, through the `sendsquared`
  command-line tool. Use this skill whenever the user asks to find, create, update, send or
  report on SendSquared contacts, tags, groups and segments, campaigns, automations
  (workflows), email, SMS or postcard templates, leads and tasks, reservations, guidebooks,
  surveys, AI knowledge and agents, call scoring or KPI goals, or mentions SendSquared, a
  SendSquared company, or marketing automation for a resort, hotel or vacation rental business.
license: MIT
compatibility:
  - claude-code
  - cursor
  - codex
---

# Using the SendSquared CLI

`sendsquared` is a command-line client for the SendSquared API. Every command prints
JSON, so read what came back instead of assuming. Two reference files sit next to
this one and are meant to be opened when a task needs more than the basics here:

- `references/command-digest.md`: every command with its arguments and flags, grouped
  as the CLI groups them. Generated from the binary, so it is the source of truth for
  what exists.
- `references/task-recipes.md`: the multi-step recipes and platform rules. Campaign send
  checks, segment conditions, workflow steps, imports, knowledge scoping, scoring math,
  KPI metrics, survey audits, and the "I want to..." decision trees.

## Resolve the binary

1. `command -v sendsquared`. It is normally installed at `/usr/local/bin/sendsquared`.
2. Not installed: ask the user, then `curl -fsSL https://cli.sendsquared.com/install.sh | bash`.
3. Inside the sendsquared-agent-cli repo you can run the source instead:
   `npx tsx packages/cli/src/index.ts <command>`.
4. `sendsquared upgrade` fetches the newest bundle. `sendsquared doctor` checks the
   install, the API connection and the session in one call.

## Preflight: check auth

```
sendsquared auth status
```

- Logged in: `data` names the user and the company every later command will act on.
  If the user means a different company, `sendsquared auth switch <companyId>` first.
  `sendsquared agents whoami` shows the agent record behind the session.
- Not logged in or expired: tell the user to run `sendsquared auth login` in their own
  terminal. It is interactive and handles MFA. Credentials are saved to
  `~/.config/sendsquared/credentials.json` on the machine running the CLI, so a login
  typed in a different sandbox does not count here. Use `auth login -u <email> -p <pw>`
  only when the user hands you credentials for exactly that purpose, and never store or
  echo them.
- `SENDSQUARED_API_URL` overrides the API host. The default is `https://api.sendsquared.com`.

## Core workflow: discover, mutate, verify

1. **Discover.** `sendsquared commands` lists all 323 commands with descriptions, and
   `sendsquared <group> <command> --help` explains flags. Format helpers tell you the
   shape of JSON arguments before you write them: `groups condition-config` and
   `groups condition-format`, `workflows action-types`, `workflows trigger-types` and
   `workflows step-format`, `surveys question-format`, `imports columns`,
   `reports types`, `guidebooks block-types`. Turn names into ids by listing:
   `tags list`, `lead-status list`, `email-templates list`, `groups list`,
   `brands list`, `agents list`.
2. **Mutate** with the ids you found. On every `update` command only the flags you pass
   change, so pass just the fields the user asked to change.
3. **Verify** by reading back: `get <id>` or re-list with the same filter, then report
   what the API returned, not what you intended.

Example, tag everyone with an arrival at one property this year:

```
sendsquared reservations list --property-name "Lake House" --arrival-from 2026-01-01 --arrival-to 2026-12-31 -o quiet
sendsquared tags create --name "Lake House 2026"
sendsquared contacts tag-add <contactId> <tagId>        # once per contact_id from the first call
sendsquared contacts list --tag <tagId>                 # verify the count matches
```

## JSON contract

Every command prints an envelope:

```json
{ "ok": true, "data": [...], "summary": "12 contacts", "breadcrumbs": ["sendsquared contacts get <id>"] }
```

- Failure is `"ok": false` with the message in `error` and `summary`, and exit code 1.
- `-o quiet` prints only `data`, which is what to use when piping into `jq`. Output is
  not switched automatically when piped. `-o md` is a readable summary for the user.
  `-o` works before or after the command.
- `breadcrumbs` are suggested next commands for the record you just touched. Follow
  them before searching the digest.
- Ids are strings in output and are passed back as-is. Money fields are integer cents.
  Dates are `YYYY-MM-DD`. Send and schedule times are ISO 8601 with an offset, or `now`.
- Paging differs by group. `contacts list` is newest-first and pages with
  `--before <lowest id seen>`. `reservations list` pages with `--before` or `--after`
  ids. Most other lists take `--page` and `--limit`. The API caps `--limit` at 1000.

## Safety rules

- Confirm with the user, showing exactly what will happen, before any of these:
  `campaigns send`, `campaigns stop-build`, `sms send`, `imports start` or `imports run`,
  `workflows run-existing`, `contacts merge`, and every `delete` or `purge`. For a
  campaign that means the groups, the excluded groups, the sender and the send time.
- Never guess an id, a confirmation code or a template number. Resolve it with a list
  or search first, and if two records match, ask.
- Explore read-only. Use list, get and report commands to understand an account. Do not
  create test records in a customer's company.
- Do not walk more than about 500 contacts to answer a question. Use a segment, a tag
  count or a report for aggregates, or ask before going wider.
- Account limits: 50 segments per company. When the cap is hit, reuse or
  `groups duplicate` and edit an existing segment, or tell the user to ask
  support@sendsquared.com to raise it.
- One company at a time. Check the company in `auth status` before writes, and switch
  when the user names another one.

## Intent interpretation

| The user says | Reach for |
|---|---|
| "everyone who..." (a rule-based audience) | `groups create-segment` after `groups condition-format` |
| "this list of people", "add them to a list" | `groups create` then `groups add-contact` |
| "send an email", "newsletter", "blast" | `campaigns create`, `check`, `test-send`, `send` (see recipes) |
| "drip", "sequence", "automation", "follow up automatically" | `workflows` with `--steps` JSON |
| "a text to one guest" | `sms send` |
| "who is arriving", "did they stay", a confirmation code | `reservations list`, `reservations find` |
| "import this spreadsheet" | `imports columns`, `imports upload`, `imports start` |
| "follow up on this lead", "to-do for an agent" | `leads`, `tasks` |
| "the Smith family", "everyone at that agency", "link these contacts to a company" | `organizations` (see recipes) |
| "what the AI tells guests", "door code", "check-in time" | `knowledge` (scoped entries) |
| "guest guide", "property page" | `guidebooks` |
| "how did the campaign do", "open rate" | `campaigns report`, `reports run` |
| "how did that call go", "QA the conversation" | `conversation-scores` |
| "goals", "KPI", "did we hit target" | `kpi-goals`, `kpi report` |
| "survey results", "NPS" | `surveys audit`, `surveys responses-report`, `surveys nps` |

## Error handling

| Error text | What it means | What to do |
|---|---|---|
| `session has expired`, `401` | Stored credentials are stale | Ask the user to run `sendsquared auth login` where the CLI runs, then retry |
| `API error 422: Limit cannot exceed 1000` | `--limit` too high | Lower it and page |
| `API error 422: Invalid sort attribute` | Wrong `--sort` form | Use `attr:asc` or `attr:desc` with an attribute from `--help` |
| `API error 422: You have reached the maximum number of segments (50)` | Account segment cap | Stop. Reuse or duplicate an existing segment, or route the user to support@sendsquared.com |
| `API error 422: Invalid From Address for this brand` | Sender not verified for that brand | `email-templates from-addresses`, pick one tied to the brand |
| `API error 422: Validation Error` with `details` | A field has the wrong type or is missing | Read `details`, fix the one field named, retry |
| `API error 404` | Wrong id, or the record belongs to another company | Re-list; check `auth status` |
| `API error 429` | Rate limited | Wait, then continue slowly. Do not loop |
| `SendSquared API is temporarily unavailable (HTTP 502/503/504)` | Load-balancer blip upstream | Reads are retried once already. Retry once more after a pause, then report it |
| `API error 500: Unexpected Error Occured` | API-side failure, usually a required field left out | Check the recipe for the required fields, then report the exact command if it persists |

When an error is not in this table, show the user the `error` text verbatim along with
the command that produced it.
