# sendsquared command digest

Generated from `sendsquared commands` and each command's `--help` for CLI 0.1.45. Every flag is shown in brackets; `<name>` means a value is expected. Run `sendsquared <group> <command> --help` for flag descriptions and defaults. Regenerate with `node .claude/skills/sendsquared-cli/scripts/build-command-digest.mjs`.

335 commands in 46 groups: auth, contacts, agents, campaigns, leads, tags, brands, lead-types, lead-sources, lead-source-details, lead-status, lead-categories, task-types, lost-reasons, lost-reason-details, connector-maps, custom-fields, calls, groups, workflows, email-templates, sms-templates, postcard-templates, folders, sms, reports, webhooks, surveys, guidebooks, reservations, imports, knowledge, ai, tasks, events, units, scoring-templates, scoring-criteria, conversation-scores, kpi-goals, kpi, organizations, upgrade, commands, version, doctor.

## auth

- `sendsquared auth login [--username <email>] [--password <password>]`
  Log in to SendSquared
- `sendsquared auth logout`
  Log out and clear stored credentials
- `sendsquared auth status`
  Show current authentication status (verifies the session against the API)
- `sendsquared auth token`
  Print the current JWT token (for scripting)
- `sendsquared auth connector-token`
  Print JSON {jwt, refreshToken} for pasting into the MCP connector consent page

## contacts

- `sendsquared contacts list [--limit <number>] [--before <id>] [--group <id>] [--tag <id>]`
  List contacts, newest first. To page through results, pass the lowest contact ID from the previous page as --before.
- `sendsquared contacts get <id>`
  Get a contact by ID
- `sendsquared contacts create [--email <email>] [--first-name <name>] [--last-name <name>] [--phone <phone>] [--home-phone <phone>] [--company-name <name>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>]`
  Create a new contact. Email is optional; pass at least one of email, name, company, or phone.
- `sendsquared contacts update <id> [--email <email>] [--first-name <name>] [--last-name <name>] [--phone <phone>] [--home-phone <phone>] [--company-name <name>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>] [--dont-send-email [reason]] [--dont-send-sms [reason]]`
  Update a contact
- `sendsquared contacts delete <id>`
  Delete a contact
- `sendsquared contacts search <query> [--offset <n>]`
  Search contacts by email, phone, or name
- `sendsquared contacts timeline <id>`
  Get contact timeline
- `sendsquared contacts units <id>`
  List the units (properties) associated with a contact, including addresses
- `sendsquared contacts organizations <id>`
  Organizations a contact is related to (company, agency, family, club)
- `sendsquared contacts tag-add <contactId> <tagId>`
  Add a tag to a contact (existing tags are kept)
- `sendsquared contacts tag-remove <contactId> <tagId>`
  Remove a tag from a contact (other tags are kept)
- `sendsquared contacts merge <primaryId> <secondaryId> [--first-name <name>] [--last-name <name>] [--email <email>] [--mobile-phone <phone>] [--home-phone <phone>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>]`
  Merge two contacts (primary is kept, secondary is removed)

## agents

- `sendsquared agents list`
  List agents (team members) with their user IDs
- `sendsquared agents whoami`
  Show the currently authenticated agent

## campaigns

- `sendsquared campaigns list [--limit <number>] [--after-id <id>] [--archived] [--brand-id <id>]`
  List campaigns
- `sendsquared campaigns get <id>`
  Get a campaign with its action, template, groups and schedule
- `sendsquared campaigns create [--name <name>] [--type <type>] [--utm-name <name>] [--template <id>] [--attach-original] [--from-address <id>] [--from-name <name>] [--reply-to <email>] [--reply-to-name <name>] [--smart-send <bool>] [--groups <ids>] [--exclude-groups <ids>] [--brand-id <id>] [--send-at <time>] [--resend-unopens-at <time>] [--subject <text>] [--preview-line <text>]`
  Create a draft campaign and configure it in one go (same steps as the web app)
- `sendsquared campaigns update <id> [--name <name>] [--type <type>] [--template] [--utm-name <name>] [--template <id>] [--attach-original] [--from-address <id>] [--from-name <name>] [--reply-to <email>] [--reply-to-name <name>] [--smart-send <bool>] [--groups <ids>] [--exclude-groups <ids>] [--brand-id <id>] [--send-at <time>] [--resend-unopens-at <time>] [--subject <text>] [--preview-line <text>]`
  Change a draft campaign (only the flags you pass are changed)
- `sendsquared campaigns check <id>`
  Run the send checks the API enforces and list everything that would block the send
- `sendsquared campaigns send <id> [--at <time>] [--force]`
  Send or schedule a campaign
- `sendsquared campaigns unschedule <id>`
  Pull a scheduled campaign back to draft (only before the audience is built, 30 minutes ahead of the send time)
- `sendsquared campaigns build <id>`
  Build progress of an email campaign: chunks by state, contacts built, released and skipped (with reasons), chunk errors, failure reason
- `sendsquared campaigns stop-build <id> [--cancel-unsent <bool>]`
  Stop a campaign's build: nothing from an unreleased build is sent
- `sendsquared campaigns test-send <id> [--to <list>]`
  Send the campaign's message to yourself (email addresses or phone numbers) using its sender and template
- `sendsquared campaigns duplicate <id> [--name <name>]`
  Copy a campaign (template, sender, groups, brand) into a new draft; the send time is not copied
- `sendsquared campaigns archive <id> [--undo]`
  Archive or unarchive a campaign
- `sendsquared campaigns delete <id>`
  Delete a draft campaign
- `sendsquared campaigns from-numbers`
  Phone numbers that can send SMS campaigns (use the id as --from-address)
- `sendsquared campaigns report <id> [--type <type>] [--stat <event>] [--errors]`
  Campaign delivery report

## leads

- `sendsquared leads list [--page <number>] [--limit <number>] [--status <id>] [--category <id>]`
  List leads
- `sendsquared leads get <id>`
  Get a lead by ID
- `sendsquared leads create [--contact <id>] [--subject <text>] [--category <id>] [--source <id>] [--source-detail <id>] [--status <id>] [--type <id>] [--value <cents>] [--followup <datetime>] [--agent <idOrName>]`
  Create a new lead
- `sendsquared leads update <id> [--status <id>] [--type <id>] [--agent <idOrName>] [--subject <text>] [--value <cents>] [--followup <datetime>] [--source <id>] [--source-detail <id>] [--closing-source <id>] [--closing-source-detail <id>] [--arrival <datetime>] [--departure <datetime>] [--adults <n>] [--children <n>] [--pets <n>] [--product-code <code>] [--origin-product <id>] [--final-product <id>] [--reservation <id>] [--lost-reason <id>] [--lost-reason-detail <id>] [--custom-fields <json>] [--contact <id>]`
  Update a lead. Only the fields you pass are changed.
- `sendsquared leads send-email <ids...> [--template <id>] [--from-address <id>] [--dry-run] [--send-at <datetime>]`
  Send an email template to each lead's contact, merged with that lead (the lead screen's Send Email)
- `sendsquared leads archive <id>`
  Archive a lead
- `sendsquared leads unarchive <id>`
  Unarchive a lead
- `sendsquared leads delete <id>`
  Delete a lead

## tags

- `sendsquared tags list`
  List all tags
- `sendsquared tags get <id>`
  Get a tag by ID
- `sendsquared tags create [--name <name>]`
  Create a new tag
- `sendsquared tags update <id> [--name <name>]`
  Update a tag
- `sendsquared tags delete <id>`
  Delete a tag

## brands

- `sendsquared brands list`
  List all brands
- `sendsquared brands get <id>`
  Get a brand by ID
- `sendsquared brands create [--name <name>] [--email <email>] [--phone <phone>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>] [--country <country>] [--locale <locale>] [--timezone <tz>] [--logo-asset-id <id>]`
  Create a new brand
- `sendsquared brands update <id> [--name <name>] [--email <email>] [--phone <phone>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>] [--country <country>] [--locale <locale>] [--timezone <tz>] [--logo-asset-id <id>]`
  Update a brand (only the flags you pass are changed)
- `sendsquared brands delete <id>`
  Delete a brand

## lead-types

- `sendsquared lead-types list`
  List all lead-types
- `sendsquared lead-types get <id>`
  Get one lead-types entry by ID
- `sendsquared lead-types create [--name <name>] [--default <bool>] [--category <id>] [--statuses <json>] [--profiles <json>]`
  Create a new lead-types entry
- `sendsquared lead-types update <id> [--name <name>] [--default <bool>] [--category <id>] [--statuses <json>] [--profiles <json>]`
  Update a lead-types entry (only the flags you pass change)
- `sendsquared lead-types delete <id>`
  Delete a lead-types entry

## lead-sources

- `sendsquared lead-sources list`
  List all lead-sources
- `sendsquared lead-sources get <id>`
  Get one lead-sources entry by ID
- `sendsquared lead-sources create [--name <name>] [--active <bool>]`
  Create a new lead-sources entry
- `sendsquared lead-sources update <id> [--name <name>] [--active <bool>]`
  Update a lead-sources entry (only the flags you pass change)
- `sendsquared lead-sources delete <id>`
  Delete a lead-sources entry

## lead-source-details

- `sendsquared lead-source-details list`
  List all lead-source-details
- `sendsquared lead-source-details get <id>`
  Get one lead-source-details entry by ID
- `sendsquared lead-source-details create [--name <name>] [--source <id>] [--active <bool>]`
  Create a new lead-source-details entry
- `sendsquared lead-source-details update <id> [--name <name>] [--source <id>] [--active <bool>]`
  Update a lead-source-details entry (only the flags you pass change)
- `sendsquared lead-source-details delete <id>`
  Delete a lead-source-details entry

## lead-status

- `sendsquared lead-status list`
  List all lead-status
- `sendsquared lead-status get <id>`
  Get one lead-status entry by ID
- `sendsquared lead-status create [--name <name>] [--default <bool>] [--followup <bool>] [--closed <bool>] [--won <bool>] [--lost <bool>]`
  Create a new lead-status entry
- `sendsquared lead-status update <id> [--name <name>] [--default <bool>] [--followup <bool>] [--closed <bool>] [--won <bool>] [--lost <bool>]`
  Update a lead-status entry (only the flags you pass change)
- `sendsquared lead-status delete <id>`
  Delete a lead-status entry

## lead-categories

- `sendsquared lead-categories list`
  List all lead-categories
- `sendsquared lead-categories get <id>`
  Get one lead-categories entry by ID
- `sendsquared lead-categories create [--name <name>] [--active <bool>]`
  Create a new lead-categories entry
- `sendsquared lead-categories update <id> [--name <name>] [--active <bool>]`
  Update a lead-categories entry (only the flags you pass change)
- `sendsquared lead-categories delete <id>`
  Delete a lead-categories entry

## task-types

- `sendsquared task-types list`
  List all task-types
- `sendsquared task-types get <id>`
  Get one task-types entry by ID
- `sendsquared task-types create [--name <name>] [--default <bool>]`
  Create a new task-types entry
- `sendsquared task-types update <id> [--name <name>] [--default <bool>]`
  Update a task-types entry (only the flags you pass change)
- `sendsquared task-types delete <id>`
  Delete a task-types entry

## lost-reasons

- `sendsquared lost-reasons list`
  List all lost-reasons
- `sendsquared lost-reasons get <id>`
  Get one lost-reasons entry by ID
- `sendsquared lost-reasons create [--name <name>] [--active <bool>] [--status <id>]`
  Create a new lost-reasons entry
- `sendsquared lost-reasons update <id> [--name <name>] [--active <bool>] [--status <id>]`
  Update a lost-reasons entry (only the flags you pass change)
- `sendsquared lost-reasons delete <id>`
  Delete a lost-reasons entry

## lost-reason-details

- `sendsquared lost-reason-details list`
  List all lost-reason-details
- `sendsquared lost-reason-details get <id>`
  Get one lost-reason-details entry by ID
- `sendsquared lost-reason-details create [--name <name>] [--reason <id>] [--active <bool>]`
  Create a new lost-reason-details entry
- `sendsquared lost-reason-details update <id> [--name <name>] [--reason <id>] [--active <bool>]`
  Update a lost-reason-details entry (only the flags you pass change)
- `sendsquared lost-reason-details delete <id>`
  Delete a lost-reason-details entry

## connector-maps

- `sendsquared connector-maps list`
  List all connector maps for this company
- `sendsquared connector-maps get <id>`
  Get a connector map by ID
- `sendsquared connector-maps create [--connector <id>] [--label <text>] [--object-type <type>] [--source <attribute>] [--target <column>] [--add-custom] [--no-add-custom] [--custom-field-id <id>] [--data-type <type>]`
  Create a new connector map. Pass --target for a built-in column or --custom-field-id for a custom field (exactly one).
- `sendsquared connector-maps update <id> [--connector <id>] [--label <text>] [--object-type <type>] [--source <attribute>] [--target <column>] [--add-custom] [--no-add-custom] [--custom-field-id <id>] [--data-type <type>]`
  Update a connector map (POST /connector-map/{id} — no PUT/PATCH route)
- `sendsquared connector-maps delete <id>`
  Delete a connector map

## custom-fields

- `sendsquared custom-fields list [--object-type <type>]`
  List custom field definitions
- `sendsquared custom-fields create [--label <text>] [--field-name <name>] [--object-type <type>] [--data-type <type>]`
  Create a custom field definition

## calls

- `sendsquared calls list [--limit <n>] [--after-id <id>] [--since <date>] [--until <date>] [--queue <id>] [--contact-name <name>]`
  List phone calls (oldest first by id; narrow with --since/--until). Paginate with --after-id from the previous page's last id.
- `sendsquared calls get <id>`
  Get a phone call by ID, including recordings and voicemail
- `sendsquared calls download-recordings [--since <date>] [--until <date>] [--output <dir>] [--page-size <n>] [--max <n>]`
  Download every call recording (and voicemail audio) in a date range to a local directory. Idempotent — already-downloaded files are skipped.

## groups

- `sendsquared groups list [--type <type>] [--folder <id>]`
  List all groups and segments
- `sendsquared groups get <id>`
  Get a group/segment by ID (includes conditions for segments)
- `sendsquared groups create [--name <name>] [--folder <id>]`
  Create a standard (manual) group
- `sendsquared groups create-segment [--name <name>] [--conditions <json>] [--folder <id>]`
  Create a dynamic segment with conditions
- `sendsquared groups update <id> [--name <name>]`
  Update a group/segment name
- `sendsquared groups update-conditions <id> [--conditions <json>]`
  Replace conditions on a segment
- `sendsquared groups duplicate <id>`
  Duplicate a group/segment
- `sendsquared groups delete <id>`
  Delete a group/segment
- `sendsquared groups add-contact <groupId> [--contact <id>]`
  Add a contact to a standard group
- `sendsquared groups remove-contact <groupId> [--contact <id>]`
  Remove a contact from a group
- `sendsquared groups set-folder <folderId> <groupId...>`
  File one or more groups/segments under a group folder (a group may be in several folders)
- `sendsquared groups unset-folder <folderId> <groupId...>`
  Remove one or more groups/segments from a group folder (the groups are kept)
- `sendsquared groups condition-config`
  List available condition types and operators for segments
- `sendsquared groups condition-format`
  Show the JSON format for defining segment conditions

## workflows

- `sendsquared workflows list [--page <number>] [--limit <number>]`
  List workflows
- `sendsquared workflows get <id>`
  Get a workflow by ID (includes full action tree)
- `sendsquared workflows create [--name <name>] [--description <text>] [--trigger-type <type>] [--trigger-value <value>] [--sync-interval <duration>] [--time-offset <duration>] [--steps <json>] [--from-address <id>] [--trigger-conditions <json>] [--change-value-filter <values>]`
  Create a workflow with trigger and action steps
- `sendsquared workflows update <id> [--name <name>] [--description <text>] [--active <bool>] [--trigger-type <type>] [--trigger-value <value>] [--sync-interval <duration>] [--time-offset <duration>] [--steps <json>] [--from-address <id>] [--trigger-conditions <json>] [--change-value-filter <values>] [--file <path>]`
  Update a workflow's metadata, trigger, or action tree
- `sendsquared workflows add-step <workflowId> [--type <type>] [--value <value>] [--label <label>] [--parent <actionId>] [--condition-type <type>] [--operator <op>] [--operand <field>] [--condition-value <val>] [--condition-value-type <type>]`
  Append an action step to a workflow
- `sendsquared workflows remove-step <workflowId> <actionId>`
  Remove an action step from a workflow
- `sendsquared workflows set-folder <folderId> <workflowId...>`
  File one or more workflows under an automations folder
- `sendsquared workflows duplicate <id> [--name <name>]`
  Duplicate a workflow
- `sendsquared workflows run-existing <id>`
  Run workflow for contacts already in the trigger group/segment. High-impact: can mass-send to a large audience. Do NOT use on survey-triggered workflows — it re-fires to every past respondent.
- `sendsquared workflows delete <id>`
  Delete a workflow
- `sendsquared workflows action-types`
  List available action types for workflow steps
- `sendsquared workflows trigger-types`
  List available trigger types and their valid values
- `sendsquared workflows step-format`
  Show the JSON format for defining workflow steps

## email-templates

- `sendsquared email-templates list [--limit <number>] [--after <id>] [--folder <id>] [--archived]`
  List email templates (active by default), cursor-paginated by id
- `sendsquared email-templates get <id>`
  Get an email template by ID
- `sendsquared email-templates content <id> [--output <file>] [--html-only]`
  Read the full Stripo HTML body of an email template (metadata `get` doesn't include the body — it lives in S3 behind a signed URL)
- `sendsquared email-templates create [--name <name>] [--subject <subject>] [--preview <preview>] [--body <html>] [--css <css>]`
  Create a Stripo email template with HTML content
- `sendsquared email-templates update <id> [--name <name>] [--subject <subject>] [--preview <preview>] [--body <html>] [--css <css>]`
  Replace an email template's body, subject, preview or name in place, keeping its id (fields not given keep their current value; the body and css are always re-uploaded)
- `sendsquared email-templates duplicate <id> [--name <name>]`
  Duplicate an email template
- `sendsquared email-templates preview <id>`
  Preview an email template
- `sendsquared email-templates from-addresses`
  List the company's email from-addresses (valid domains); ids feed send-test --from-address
- `sendsquared email-templates send-test <id> [--to <email...>] [--from-address <id>] [--subject <subject>] [--preview <preview>]`
  Send a [TEST] copy of an email template to raw addresses for proofing (matches the SPA's Send Test dialog)
- `sendsquared email-templates archive <id> [--undo]`
  Archive an email template (or restore it with --undo)
- `sendsquared email-templates set-folder <folderId> <templateId...>`
  Move one or more email templates into a folder
- `sendsquared email-templates delete <id>`
  Archive an email template; the API has no delete, so this is the same as `archive`

## sms-templates

- `sendsquared sms-templates list [--limit <number>] [--after <id>] [--archived]`
  List SMS templates (active by default), cursor-paginated by id
- `sendsquared sms-templates create [--name <name>] [--body <text>]`
  Create an SMS template (merge tags such as {{ contact.first_name }} are allowed)
- `sendsquared sms-templates set-folder <folderId> <templateId...>`
  Move one or more SMS templates into a folder
- `sendsquared sms-templates get <id>`
  Get an SMS template by ID

## postcard-templates

- `sendsquared postcard-templates list [--limit <number>] [--after <id>]`
  List postcard templates (active, non-system), cursor-paginated by id
- `sendsquared postcard-templates get <id>`
  Get a postcard template by ID
- `sendsquared postcard-templates create [--name <name>] [--front <path>] [--back <path>] [--size <size>] [--class <class>] [--qr-front <position>] [--qr-back <position>] [--folder <id>]`
  Create a postcard template from front and back JPEG artwork (300 dpi with bleed: 6x4 1875x1275, 9x6 2775x1875, 11x6 3375x1875). Keep the right 40% of the back and its top-left corner clear for the address and postage.
- `sendsquared postcard-templates update <id> [--name <name>] [--front <path>] [--back <path>] [--class <class>] [--qr-front <position>] [--qr-back <position>]`
  Replace a postcard template's artwork or settings in place (same id, so workflows and campaigns keep pointing at it)
- `sendsquared postcard-templates set-folder <folderId> <templateId...>`
  Move one or more postcard templates into a folder

## folders

- `sendsquared folders list [--type <type>]`
  List folders (defaults to email template folders)
- `sendsquared folders create [--name <name>] [--type <type>] [--parent <id>]`
  Create a folder
- `sendsquared folders rename <id> <name>`
  Rename a folder
- `sendsquared folders delete <id>`
  Delete a folder (its templates are unfiled, not deleted)

## sms

- `sendsquared sms send [--to <contactId>] [--message <text>] [--from <phoneId>]`
  Send an SMS message from one of the company's texting numbers (default: the primary number when it can text, else the only texting number)
- `sendsquared sms list [--contact <id>] [--limit <n>]`
  List SMS messages: the inbox view (latest message per contact), or one contact's full thread with --contact

## reports

- `sendsquared reports types [--category <name>]`
  List every report type and its category
- `sendsquared reports saved [--limit <number>] [--after-id <id>]`
  List saved reports (their report_params hold the filters the web app saved)
- `sendsquared reports run <type> [--from <date>] [--to <date>] [--timezone <tz>] [--report-id <id>] [--date <date>] [--workflow-id <id>] [--action-id <id>] [--campaign-id <id>] [--survey-id <id>] [--contact-id <id>] [--trigger-task-id <id>] [--custom-field <name>] [--group-by <field>] [--status <status>] [--status-filter <status>] [--res-types <ids>] [--lead-type-ids <ids>] [--queue-ids <ids>] [--brand-ids <ids>] [--connector-ids <ids>] [--source-ids <ids>] [--source-detail-ids <ids>] [--source-ids] [--filter-time <range>] [--after-id <id>] [--limit <n>] [--after-contact-id <id>] [--page-size <n>] [--guidebook-id <id>] [--trigger-value <value>] [--failure-type <type>]`
  Run any report type with the same filters the web app sends
- `sendsquared reports automation-activity [--workflow-id <id>] [--from <date>] [--to <date>] [--timezone <tz>]`
  Per-day sends, opens, and survey sent/started/completed for one automation
- `sendsquared reports automation-steps [--workflow-id <id>] [--from <date>] [--to <date>] [--timezone <tz>]`
  Per-step totals for one automation: sent, delivered, opened, clicked, survey started/completed, failed (max 31 days)
- `sendsquared reports automation-detail [--workflow-id <id>] [--from <date>] [--to <date>] [--timezone <tz>] [--action-id <id>] [--status-filter <status>] [--after-contact-id <id>] [--page-size <n>]`
  One row per message an automation sent, with status and error
- `sendsquared reports contact-journey [--workflow-id <id>] [--from <date>] [--to <date>] [--timezone <tz>] [--contact-id <id>] [--trigger-task-id <id>]`
  One contact's path through an automation
- `sendsquared reports campaigns [--from <date>] [--to <date>] [--timezone <tz>]`
  Email campaign overview for a date range (same as `run email_campaign_overview`)
- `sendsquared reports email [--from <date>] [--to <date>] [--timezone <tz>]`
  Email campaign revenue for a date range (same as `run email_campaign_revenue`)
- `sendsquared reports sms [--from <date>] [--to <date>] [--timezone <tz>]`
  SMS volume for a date range (same as `run sms_volume_stats`)
- `sendsquared reports analytics [--timezone <tz>]`
  Call dashboard metrics
- `sendsquared reports growth [--days <n>] [--list]`
  Contact growth over the last N days
- `sendsquared reports analytics-popups [--limit <number>] [--after-id <id>] [--search <text>]`
  Popup analytics list
- `sendsquared reports analytics-automations [--limit <number>] [--after-id <id>] [--search <text>]`
  Automation analytics list
- `sendsquared reports analytics-popup <popupId> [--from <date>] [--to <date>]`
  Popup analytics
- `sendsquared reports analytics-automation <automationId> [--from <date>] [--to <date>]`
  Automation analytics
- `sendsquared reports analytics-calls <userId> [--from <date>] [--to <date>]`
  Call analytics for an agent
- `sendsquared reports rollups [--limit <number>] [--after-id <id>]`
  List report rollups
- `sendsquared reports kpi-goals <year> <month> [--brand-id <id>]`
  KPI goals for a month
- `sendsquared reports guidebook-overview [--from <date>] [--to <date>] [--timezone <tz>] [--guidebook-id <id>]`
  Headline guidebook engagement numbers for a date range
- `sendsquared reports guidebook <report> [--from <date>] [--to <date>] [--timezone <tz>] [--guidebook-id <id>]`
  Run a guidebook report: guidebook_analytics, guidebook_load_detail, guidebook_saturation, guidebook_signed, guidebook_vehicles

## webhooks

- `sendsquared webhooks list`
  List webhooks
- `sendsquared webhooks get <id>`
  Get a webhook by ID
- `sendsquared webhooks create [--url <url>] [--event <event>]`
  Create a new webhook
- `sendsquared webhooks delete <id>`
  Delete a webhook

## surveys

- `sendsquared surveys list [--limit <number>] [--after-id <id>] [--stats]`
  List surveys
- `sendsquared surveys get <id>`
  Get a survey by ID, including its questions, end links and task configs
- `sendsquared surveys create [--name <name>] [--questions <json>] [--end-links <json>] [--task-configs <json>] [--active <bool>] [--send-method <method>] [--from-id <id>] [--template-id <id>] [--timeout <seconds>] [--brand-id <id>] [--background-color <hex>] [--primary-text-color <hex>] [--button-color <hex>] [--button-text-color <hex>] [--category-heading-color <hex>] [--category-heading-text-color <hex>] [--category-background-color <hex>] [--question-number-color <hex>] [--header-display-logo <bool>] [--header-alignment <align>] [--logo-alignment <align>] [--logo-width <px>] [--banner-header-asset-id <id>] [--banner-footer-asset-id <id>] [--banner-header-match-frame-width <bool>] [--banner-footer-match-frame-width <bool>] [--show-survey-name <bool>]`
  Create a survey with its questions
- `sendsquared surveys update <id> [--name <name>] [--questions <json>] [--end-links <json>] [--task-configs <json>] [--active <bool>] [--send-method <method>] [--from-id <id>] [--template-id <id>] [--timeout <seconds>] [--brand-id <id>] [--background-color <hex>] [--primary-text-color <hex>] [--button-color <hex>] [--button-text-color <hex>] [--category-heading-color <hex>] [--category-heading-text-color <hex>] [--category-background-color <hex>] [--question-number-color <hex>] [--header-display-logo <bool>] [--header-alignment <align>] [--logo-alignment <align>] [--logo-width <px>] [--banner-header-asset-id <id>] [--banner-footer-asset-id <id>] [--banner-header-match-frame-width <bool>] [--banner-footer-match-frame-width <bool>] [--show-survey-name <bool>]`
  Update a survey (only the flags you pass are changed)
- `sendsquared surveys add-question <id> [--question <text>] [--type <type>] [--required <bool>] [--position <n>] [--answers <json>] [--calculation-type <type>] [--placeholder-text <text>] [--rating-label-low <text>] [--rating-label-high <text>] [--user-id <id>]`
  Add one question to a survey, leaving the others untouched
- `sendsquared surveys update-question <id> <questionId> [--question <text>] [--type <type>] [--required <bool>] [--answers <json>] [--calculation-type <type>] [--placeholder-text <text>] [--rating-label-low <text>] [--rating-label-high <text>]`
  Edit one question on a survey in place
- `sendsquared surveys remove-question <id> <questionId>`
  Remove one question from a survey (soft delete: the question is retired and its recorded answers stay in reports)
- `sendsquared surveys reorder-questions <id> [--order <ids>]`
  Reorder a survey's questions
- `sendsquared surveys set-end-links <id> [--links <json>]`
  Replace the buttons shown on a survey's thank-you page
- `sendsquared surveys set-task-configs <id> [--configs <json>]`
  Replace the automatic task rules on a survey
- `sendsquared surveys duplicate <id>`
  Duplicate a survey (the copy starts inactive)
- `sendsquared surveys assign <id> [--contact-id <id>] [--related-type <type>] [--related-id <id>]`
  Assign a survey to a contact (mints their response token)
- `sendsquared surveys report <id> [--start-date <date>] [--end-date <date>] [--reservation-type <type>] [--status <status>]`
  Response rollup for a survey
- `sendsquared surveys nps <id> [--start-date <date>] [--end-date <date>]`
  Net Promoter Score for a survey
- `sendsquared surveys task-report <id> [--start-date <date>] [--end-date <date>] [--completed <filter>] [--limit <number>] [--offset <number>]`
  Task timeline for a survey's responses
- `sendsquared surveys rollup-report [--survey-ids <ids>] [--start-date <date>] [--end-date <date>] [--status <status>] [--task-assignee-user-id <id>]`
  Per-respondent rollup across surveys (window must be 30 days or less)
- `sendsquared surveys rating-trends [--survey-ids <ids>] [--start-date <date>] [--end-date <date>]`
  Day-by-day rating trends across surveys (window must be 31 days or less)
- `sendsquared surveys assignments [--contact-id <id>] [--survey-id <id>] [--status <status>] [--limit <number>] [--after-id <id>]`
  List a contact's survey assignments
- `sendsquared surveys responses <assignmentId>`
  Fetch one contact's answers to a survey, with z-score comparisons
- `sendsquared surveys cancel-assignment <assignmentId>`
  Cancel a contact's pending survey assignment
- `sendsquared surveys question-format`
  Show the JSON shape for --questions, --end-links and --task-configs
- `sendsquared surveys responses-report <id> [--start-date <date>] [--end-date <date>] [--status <status>] [--timezone <tz>]`
  Every assignment of a survey across all contacts in a window: status, completion date, answers per question
- `sendsquared surveys audit <id> [--start-date <date>] [--end-date <date>] [--timezone <tz>]`
  Survey funnel per sending automation: sent → started → completed, plus assignment status counts

## guidebooks

- `sendsquared guidebooks list [--limit <number>] [--after-id <id>] [--search <text>]`
  List guidebooks
- `sendsquared guidebooks get <id>`
  Get a guidebook with its blocks and units
- `sendsquared guidebooks create [--name <name>] [--description <text>] [--public-name <name>] [--active <bool>] [--theme <name>] [--theme-id <id>] [--brand-id <id>] [--primary-color <hex>] [--secondary-color <hex>] [--background-color <hex>] [--background-asset-id <id>] [--access-days-before <n>] [--access-days-after <n>] [--address-access-days-before <n>] [--address-access-days-after <n>] [--pdf-exportable <bool>] [--hide-price <bool>] [--hide-email <bool>] [--hide-phone-number <bool>] [--show-all-images <bool>] [--collapsible-headers <bool>] [--default-collapsed <bool>] [--trip-advisor-link <url>] [--google-local-link <url>] [--google-analytics-measurement-id <id>] [--verification-method <method>] [--public-unit-listing <bool>] [--public-listing <bool>] [--allow-guest-invites <bool>] [--guest-invite-limit <n>] [--logo-width <px>] [--logo-alignment <pos>] [--sms-chat-campaign-id <id>]`
  Create a guidebook
- `sendsquared guidebooks update <id> [--name <name>] [--description <text>] [--public-name <name>] [--active <bool>] [--theme <name>] [--theme-id <id>] [--brand-id <id>] [--primary-color <hex>] [--secondary-color <hex>] [--background-color <hex>] [--background-asset-id <id>] [--access-days-before <n>] [--access-days-after <n>] [--address-access-days-before <n>] [--address-access-days-after <n>] [--pdf-exportable <bool>] [--hide-price <bool>] [--hide-email <bool>] [--hide-phone-number <bool>] [--show-all-images <bool>] [--collapsible-headers <bool>] [--default-collapsed <bool>] [--trip-advisor-link <url>] [--google-local-link <url>] [--google-analytics-measurement-id <id>] [--verification-method <method>] [--public-unit-listing <bool>] [--public-listing <bool>] [--allow-guest-invites <bool>] [--guest-invite-limit <n>] [--logo-width <px>] [--logo-alignment <pos>] [--sms-chat-campaign-id <id>]`
  Update a guidebook (only the flags you pass are changed)
- `sendsquared guidebooks delete <id>`
  Delete a guidebook (blocks are reusable and are not deleted)
- `sendsquared guidebooks duplicate <id> [--name <name>]`
  Duplicate a guidebook under a new name
- `sendsquared guidebooks unit-assignments`
  Show which units are assigned to which guidebook
- `sendsquared guidebooks assign-units <id> <unitIds...> [--move]`
  Add units to a guidebook (keeps existing assignments)
- `sendsquared guidebooks unassign-units <id> <unitIds...>`
  Remove units from a guidebook
- `sendsquared guidebooks add-blocks <id> <blockIds...>`
  Attach existing blocks to a guidebook
- `sendsquared guidebooks remove-blocks <id> <blockIds...>`
  Detach blocks from a guidebook (the blocks themselves are kept)
- `sendsquared guidebooks reorder-blocks <id> <blockIds...>`
  Set the per-guidebook render order; list every block id in the order you want
- `sendsquared guidebooks block-type-order <id> <types...>`
  Set the order block-type sections render in; list the types in order
- `sendsquared guidebooks conditions <id>`
  Show the display conditions on a guidebook
- `sendsquared guidebooks set-conditions <id> [--file <path>] [--clear] [--dry-run]`
  Save a guidebook's full condition list (they decide when hide-price/email/phone apply), like the web editor does
- `sendsquared guidebooks block-types`
  List the available block types
- `sendsquared guidebooks blocks list [--limit <number>] [--after-id <id>] [--type <type>] [--search <text>]`
  List blocks
- `sendsquared guidebooks blocks get <id>`
  Get a block with its assets
- `sendsquared guidebooks blocks set-images <id> <files...>`
  Upload image files and make them the block's photos (replaces existing ones; the first is the card image)
- `sendsquared guidebooks blocks guidebooks <id>`
  List the guidebooks a block is attached to
- `sendsquared guidebooks blocks conditions <id>`
  Show the display conditions on a block
- `sendsquared guidebooks blocks set-conditions <id> [--unit-ids <ids>] [--file <path>] [--clear] [--dry-run]`
  Save a block's full condition list, like the web editor does. --unit-ids pins the block to those units (one OR units.pms_id condition each, replacing any earlier unit pin) and keeps its other conditions
- `sendsquared guidebooks blocks create [--name <name>] [--type <type>] [--guidebook-id <id>] [--public-name <name>] [--description <html>] [--description-file <path>] [--active <bool>] [--display-order <n>] [--access-days-before <n>] [--access-days-after <n>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal-code <code>] [--google-places-id <id>] [--location-name <name>] [--latitude <lat>] [--longitude <lng>] [--map-link <url>] [--external-link <url>] [--phone-number <phone>] [--rating <n>] [--verification-assets <n>] [--hide-when-verified <bool>] [--require-acceptance-first <bool>] [--require-email <bool>] [--require-cancellation-acknowledgement <bool>] [--require-signature <bool>] [--collect-party-members <bool>] [--collect-first-name <bool>] [--collect-last-name <bool>] [--collect-phone <bool>] [--collect-birthday <bool>] [--collect-checkin-time <bool>] [--collect-checkout-time <bool>] [--collect-marketing-consent <bool>]`
  Create a block. Pass --description or --description-file; the API rejects blocks without a body.
- `sendsquared guidebooks blocks update <id> [--name <name>] [--public-name <name>] [--type <type>] [--description <html>] [--description-file <path>] [--active <bool>] [--display-order <n>] [--access-days-before <n>] [--access-days-after <n>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal-code <code>] [--google-places-id <id>] [--location-name <name>] [--latitude <lat>] [--longitude <lng>] [--map-link <url>] [--external-link <url>] [--phone-number <phone>] [--rating <n>] [--verification-assets <n>] [--hide-when-verified <bool>] [--require-acceptance-first <bool>] [--require-email <bool>] [--require-cancellation-acknowledgement <bool>] [--require-signature <bool>] [--collect-party-members <bool>] [--collect-first-name <bool>] [--collect-last-name <bool>] [--collect-phone <bool>] [--collect-birthday <bool>] [--collect-checkin-time <bool>] [--collect-checkout-time <bool>] [--collect-marketing-consent <bool>]`
  Update a block (only the flags you pass are changed; every guidebook using it sees the edit)
- `sendsquared guidebooks blocks delete <id>`
  Delete a block from every guidebook that uses it
- `sendsquared guidebooks themes list`
  List themes
- `sendsquared guidebooks themes get <id>`
  Get a theme with its html and css
- `sendsquared guidebooks themes create [--name <name>] [--html <html>] [--html-file <path>] [--css <css>] [--css-file <path>]`
  Create a theme. The API sanitizes markup and reports what it stripped.
- `sendsquared guidebooks themes update <id> [--name <name>] [--html <html>] [--html-file <path>] [--css <css>] [--css-file <path>]`
  Update a theme (only the flags you pass are changed)
- `sendsquared guidebooks themes delete <id>`
  Delete a theme

## reservations

- `sendsquared reservations list [--limit <number>] [--before <id>] [--after <id>] [--sort <attr:dir>] [--before] [--contact <id>] [--without-guest] [--reservation-number <text>] [--confirmation-code <text>] [--status <status>] [--type <text>] [--channel <text>] [--booking-channel <value>] [--agent <name>] [--rate-plan <code>] [--connector <id>] [--unit <ids>] [--property-name <text>] [--guest-name <name>] [--cancelled] [--not-cancelled] [--arrival-from <date>] [--arrival-to <date>] [--departure-from <date>] [--departure-to <date>] [--booked-from <date>] [--booked-to <date>] [--created-from <date>] [--created-to <date>] [--modified-from <date>] [--modified-to <date>] [--tag <ids...>] [--filter <expr...>]`
  List reservations, newest first. Page with --before <lowest id from the previous page>.
- `sendsquared reservations get <id>`
  Get a reservation by its SendSquared ID
- `sendsquared reservations find <code>`
  Find reservations by PMS confirmation code or reservation number (exact, case-insensitive)
- `sendsquared reservations contact <contactId>`
  All reservations for a contact
- `sendsquared reservations latest <contactId>`
  The contact's most relevant reservation: in-house first, then next upcoming, then most recent past
- `sendsquared reservations count`
  Total reservations for the company
- `sendsquared reservations types`
  Reservation types seen on the company's reservations
- `sendsquared reservations gap-nights [--start <date>] [--end <date>] [--timezone <tz>] [--min-gap <nights>] [--gap-side <side>]`
  Reservations next to open gap nights (window up to 30 days, not in the past)
- `sendsquared reservations tags <id>`
  Tag IDs on a reservation
- `sendsquared reservations tags-set <id> [tagIds...]`
  Replace a reservation's tags (full replacement; fires tag join/leave automations)

## imports

- `sendsquared imports columns`
  List the values --columns accepts, including this company's contact custom fields
- `sendsquared imports upload <file>`
  Upload a CSV and get a sample plus a suggested column mapping (nothing is imported yet)
- `sendsquared imports start [--file <storedFileName>] [--columns <list>] [--new-group <name>] [--group <id>] [--duplicate-add-groups <bool>] [--duplicate-add-tags <bool>] [--duplicate-update <bool>]`
  Start importing a file from `imports upload`
- `sendsquared imports run <file> [--columns <list>] [--new-group <name>] [--group <id>] [--duplicate-add-groups <bool>] [--duplicate-add-tags <bool>] [--duplicate-update <bool>]`
  Upload a CSV and start importing it in one step
- `sendsquared imports list [--limit <number>]`
  List imports, newest first
- `sendsquared imports get <id>`
  Show one import's status and counts

## knowledge

- `sendsquared knowledge list [--type <idOrName>] [--category <idsOrNames>] [--search <text>] [--active <bool>] [--limit <number>] [--after-id <id>] [--level <level>] [--brand <id>] [--group <code>] [--property <code>] [--unit <id>]`
  List knowledge entries (scope flags filter to entries on exactly that scope)
- `sendsquared knowledge get <id>`
  Get a knowledge entry with its full content
- `sendsquared knowledge create [--level <level>] [--brand <id>] [--group <code>] [--property <code>] [--unit <id>] [--type <idOrName>] [--content <text>] [--content-file <path>] [--title <text>] [--categories <list>] [--active <bool>]`
  Add a knowledge entry (company level unless a scope flag is given)
- `sendsquared knowledge update <id> [--level <level>] [--brand <id>] [--group <code>] [--property <code>] [--unit <id>] [--type <idOrName>] [--content <text>] [--content-file <path>] [--title <text>] [--categories <list>] [--active <bool>]`
  Change a knowledge entry (only the flags you pass change; a scope flag moves it to that level)
- `sendsquared knowledge enable <id>`
  Make an entry active so the AI uses it
- `sendsquared knowledge disable <id>`
  Make an entry inactive; the AI stops using it but it is kept
- `sendsquared knowledge delete <id>`
  Delete a knowledge entry
- `sendsquared knowledge set-categories <id> <categories...>`
  Replace the categories on an entry
- `sendsquared knowledge effective [--type <idOrName>] [--level <level>] [--brand <id>] [--group <code>] [--property <code>] [--unit <id>]`
  What the AI will see for a context: the winning entry per knowledge type (pass any mix of --brand/--group/--property/--unit)
- `sendsquared knowledge by-unit <unitId>`
  Every policy that lands on a unit and which layer (unit, property, group, brand, company) it came from
- `sendsquared knowledge types list`
  List knowledge types
- `sendsquared knowledge types get <id>`
  Get a knowledge type
- `sendsquared knowledge types create [--name <name>] [--description <text>]`
  Create a knowledge type
- `sendsquared knowledge types update <id> [--name <name>] [--description <text>]`
  Update a knowledge type
- `sendsquared knowledge types delete <id>`
  Delete a knowledge type (entries using it are kept but no longer resolve)
- `sendsquared knowledge categories list`
  List knowledge categories
- `sendsquared knowledge categories get <id>`
  Get a knowledge category
- `sendsquared knowledge categories create [--name <name>] [--description <text>] [--color <hex>]`
  Create a knowledge category
- `sendsquared knowledge categories update <id> [--name <name>] [--description <text>] [--color <hex>]`
  Update a knowledge category
- `sendsquared knowledge categories delete <id>`
  Delete a knowledge category (removes it from every entry)

## ai

- `sendsquared ai agents list [--limit <number>] [--after-id <id>]`
  List AI agents
- `sendsquared ai agents get <id>`
  Get an AI agent with its full prompts
- `sendsquared ai agents create [--name <name>] [--escalation-threshold <0-100>] [--active <bool>] [--max-steps <n>] [--max-turns <n>] [--max-retries <n>] [--voice <id>] [--personality <text>] [--personality-file <path>] [--greeting <text>] [--system-prompt <text>] [--system-prompt-file <path>] [--context-types <list>]`
  Create an AI agent (defaults match the web form: threshold 50, 5 steps, 20 turns, 3 retries, active)
- `sendsquared ai agents update <id> [--name <name>] [--escalation-threshold <0-100>] [--active <bool>] [--max-steps <n>] [--max-turns <n>] [--max-retries <n>] [--voice <id>] [--personality <text>] [--personality-file <path>] [--greeting <text>] [--system-prompt <text>] [--system-prompt-file <path>] [--context-types <list>]`
  Change an AI agent (only the flags you pass change)
- `sendsquared ai agents delete <id>`
  Delete an AI agent
- `sendsquared ai sessions list [--limit <number>] [--after-id <id>] [--escalated <bool>] [--complete <bool>] [--resolved <bool>] [--handled <bool>] [--contact <id>] [--unit <id>] [--since <date>] [--until <date>]`
  List AI sessions, newest first
- `sendsquared ai sessions get <id>`
  Get one AI session
- `sendsquared ai sessions stats [--limit <number>] [--escalated <bool>] [--complete <bool>] [--resolved <bool>] [--handled <bool>] [--contact <id>] [--unit <id>] [--since <date>] [--until <date>]`
  Usage totals over matching sessions: counts, escalations, turns, tokens and spend
- `sendsquared ai contexts list [--search <text>] [--limit <number>] [--after-id <id>]`
  List this company's custom context types
- `sendsquared ai contexts config`
  Every context type an agent can use: the built-in ones (guest_service, maintenance, reservation, inquiry) plus this company's
- `sendsquared ai contexts get <id>`
  Get a custom context type
- `sendsquared ai contexts create [--label <text>] [--slug <context_type>] [--description <text>] [--system-prompt <text>] [--system-prompt-file <path>] [--requirements <markdown>] [--requirements-file <path>] [--verifications <markdown>] [--verifications-file <path>] [--constraints <list>]`
  Create a custom context type (label, slug, description and system prompt are required)
- `sendsquared ai contexts update <id> [--label <text>] [--slug <context_type>] [--description <text>] [--system-prompt <text>] [--system-prompt-file <path>] [--requirements <markdown>] [--requirements-file <path>] [--verifications <markdown>] [--verifications-file <path>] [--constraints <list>]`
  Change a custom context type (only the flags you pass change)
- `sendsquared ai contexts delete <id>`
  Delete a custom context type

## tasks

- `sendsquared tasks list [--limit <number>] [--after-id <id>] [--agent <idOrName>] [--contact <id>] [--open] [--completed] [--before <date>] [--after <date>] [--search <text>] [--filter <expr...>]`
  List tasks. Defaults to the 25 most recent; combine --open with --agent for a personal to-do list.
- `sendsquared tasks get <id>`
  Get a task by ID
- `sendsquared tasks create [--label <text>] [--description <text>] [--type <id>] [--priority <n>] [--due <date>] [--remind <date>] [--contact <id>] [--agent <idOrName>] [--users <ids>]`
  Create a task. Uses the company's default task type unless --type is given.
- `sendsquared tasks update <id> [--label <text>] [--description <text>] [--type <id>] [--priority <n>] [--due <date>] [--remind <date>] [--contact <id>] [--agent <idOrName>] [--users <ids>]`
  Update a task. Only the fields you pass are changed.
- `sendsquared tasks complete <id>`
  Mark a task completed
- `sendsquared tasks delete <id>`
  Delete a task (soft delete)
- `sendsquared tasks purge [--before <date>] [--after <date>] [--agent <idOrName>] [--contact <id>] [--open] [--completed] [--search <text>] [--filter <expr...>] [--yes]`
  Delete every task matching the filters. Prints the matches unless --yes is passed.

## events

- `sendsquared events triggers [--limit <number>] [--before <id>] [--after <id>] [--workflow <ids...>] [--trigger <ids...>] [--contact <id>] [--workflow] [--task <id>] [--outcome <outcome>] [--from <date>] [--to <date>] [--filter <expr...>]`
  Automation trigger evaluations (trigger_task_events), newest first: one row per automation checked against a contact event, with whether it fired. Page with --before <lowest id>.
- `sendsquared events connectors [--limit <number>] [--before <id>] [--after <id>] [--connector <ids...>] [--result <result>] [--from <date>] [--to <date>] [--with-result] [--filter <expr...>]`
  PMS connector sync runs (connector_logs), newest first: success, last error and per-section counts. Page with --before <lowest id>.

## units

- `sendsquared units list [--limit <number>] [--after-id <id>] [--all] [--connector <id>] [--search <text>] [--full]`
  List units, oldest first. --all walks every page; --connector keeps one PMS (read from external_id)
- `sendsquared units get <id>`
  Get a unit by its SendSquared id (includes owner contacts)

## scoring-templates

- `sendsquared scoring-templates list`
  List scoring templates
- `sendsquared scoring-templates get <id>`
  Get a scoring template
- `sendsquared scoring-templates create [--name <name>] [--description <text>] [--call-result-type <id>] [--order <n>]`
  Create a scoring template
- `sendsquared scoring-templates update <id> [--name <name>] [--description <text>] [--call-result-type <id>] [--order <n>]`
  Update a scoring template (unset fields keep their value)
- `sendsquared scoring-templates set-criteria <id> [--criteria <ids...>]`
  Replace the criteria attached to a template (criteria left out are detached)
- `sendsquared scoring-templates reorder [--ids <ids...>]`
  Set the display order of templates, first id first
- `sendsquared scoring-templates delete <id>`
  Delete a scoring template

## scoring-criteria

- `sendsquared scoring-criteria list [--channel <channel>] [--template <id>] [--include-global]`
  List criteria: all, those for a channel (optionally within a template), or those on a template
- `sendsquared scoring-criteria get <id>`
  Get a scoring criterion
- `sendsquared scoring-criteria create [--name <name>] [--description <text>] [--weight <n>] [--max-score <n>] [--order <n>] [--channel <channel>] [--type <type>] [--brands <ids...>] [--templates <ids...>]`
  Create a scoring criterion
- `sendsquared scoring-criteria update <id> [--name <name>] [--description <text>] [--weight <n>] [--max-score <n>] [--order <n>] [--channel <channel>] [--type <type>] [--brands <ids...>] [--templates <ids...>]`
  Update a scoring criterion (unset fields keep their value)
- `sendsquared scoring-criteria reorder [--ids <ids...>]`
  Set the display order of criteria, first id first
- `sendsquared scoring-criteria delete <id>`
  Delete a scoring criterion

## conversation-scores

- `sendsquared conversation-scores list [--agent <id|name>] [--brand-id <id>] [--contact <id>] [--channel <channel>] [--scored <filter>] [--from <date>] [--to <date>] [--limit <n>] [--offset <n>]`
  Conversations available for scoring, with their current score if any (Call Center → Conversation Scoring)
- `sendsquared conversation-scores conversation <conversationId>`
  One conversation as the scoring screen loads it: contact, agent, call result and current score
- `sendsquared conversation-scores channels <conversationId>`
  The scorable messages in a conversation, grouped by channel, with the related_id each score refers to
- `sendsquared conversation-scores for-conversation <conversationId>`
  Scores recorded against a conversation
- `sendsquared conversation-scores get <id> [--with-channel-scores]`
  Get a conversation score
- `sendsquared conversation-scores score <conversationId> [--message <spec...>] [--messages <json>] [--template <id>] [--agent <id|name>] [--score-id <id>]`
  Score a conversation the way the scoring screen does: each message is scored on its channel's criteria, the overall score weights calls and voicemails 1.5x
- `sendsquared conversation-scores delete <id>`
  Delete a conversation score

## kpi-goals

- `sendsquared kpi-goals list <year> <month> [--brand-id <id>] [--agent <id|name>]`
  Goals set for a month: the company row (user_id null) and any agent rows
- `sendsquared kpi-goals get <id>`
  Get a KPI goal row by id
- `sendsquared kpi-goals set <year> <month> [--brand-id <id>] [--conversion-percent <n>] [--lead-won-percent <n>] [--lead-revenue <n>] [--customer-service-time-percent <n>] [--queue-hangup-percent <n>] [--average-speed-to-answer-seconds <n>] [--average-handle-time-minutes <n>] [--conversation-scoring-average <n>] [--conversations-scored-count <n>] [--lost-opportunity <n>] [--first-response-time-minutes <n>] [--outbound-contacts-count <n>] [--task-completion-percent <n>] [--lead-follow-up-minutes <n>] [--max-lead-age-days <n>] [--nps-score-target <n>] [--survey-response-percent <n>] [--agent <id|name>]`
  Create or update the goals for a month, like the Save button: company goals take every metric, an agent's row takes conversion and revenue
- `sendsquared kpi-goals update <id> [--conversion-percent <n>] [--lead-won-percent <n>] [--lead-revenue <n>] [--customer-service-time-percent <n>] [--queue-hangup-percent <n>] [--average-speed-to-answer-seconds <n>] [--average-handle-time-minutes <n>] [--conversation-scoring-average <n>] [--conversations-scored-count <n>] [--lost-opportunity <n>] [--first-response-time-minutes <n>] [--outbound-contacts-count <n>] [--task-completion-percent <n>] [--lead-follow-up-minutes <n>] [--max-lead-age-days <n>] [--nps-score-target <n>] [--survey-response-percent <n>]`
  Change metrics on an existing goal row; unnamed metrics keep their value
- `sendsquared kpi-goals agents <year> <month> [--agents <ids...>] [--brand-id <id>] [--conversion-percent <n>] [--lead-revenue <n>]`
  Set conversion/revenue goals for several agents at once ("Save All"); each agent row is replaced

## kpi

- `sendsquared kpi report <year> <month> [--brand-id <id>] [--timezone <tz>] [--no-compare]`
  The KPI report for a month as the web viewer shows it: this month, last month, the same month last year, and the month's goals
- `sendsquared kpi dashboard-stats <year> <month>`
  The logged-in agent's own KPI numbers for a month (the agent dashboard cards)

## organizations

- `sendsquared organizations list [--limit <number>] [--after-id <id>] [--search <text>] [--type <type>] [--filter <expr>] [--sort <expr>]`
  List organizations, oldest first by id. Page with --after-id <last id seen>.
- `sendsquared organizations types [--search <text>] [--limit <number>]`
  Organization types in use, most used first, for suggestions
- `sendsquared organizations get <id>`
  Get an organization by id
- `sendsquared organizations create [--name <name>] [--type <type>] [--relation-types <types>] [--email <email>] [--website <url>] [--office-phone <phone>] [--mobile-phone <phone>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>] [--country <country>] [--locale <locale>] [--timezone <zone>] [--source-of-business <text>] [--custom-fields <json>] [--dont-send-email [reason]] [--dont-send-sms [reason]]`
  Create an organization. Name, type and at least one relation type are required; the type joins the spelling already in use.
- `sendsquared organizations update <id> [--name <name>] [--type <type>] [--relation-types <types>] [--clear <fields>] [--email <email>] [--website <url>] [--office-phone <phone>] [--mobile-phone <phone>] [--address1 <address>] [--address2 <address>] [--locality <city>] [--region <region>] [--postal <postal>] [--country <country>] [--locale <locale>] [--timezone <zone>] [--source-of-business <text>] [--custom-fields <json>] [--dont-send-email [reason]] [--dont-send-sms [reason]]`
  Update an organization. Only the flags given change; --clear nulls optional fields.
- `sendsquared organizations delete <id>`
  Delete an organization. Its contacts are kept, their relations to it are no longer listed.
- `sendsquared organizations contacts <id> [--limit <number>] [--offset <number>] [--contacts <ids>]`
  Contacts related to an organization, one row per relation. total and relation_counts cover every relation, not just this page.
- `sendsquared organizations add-contacts <id> [--contacts <ids>] [--relation <type>]`
  Relate contacts to an organization with one of its relation types. Existing relations are kept; returns the number added.
- `sendsquared organizations remove-relation <id> <relationId>`
  Remove one relation of an organization by relation id (from `organizations contacts`). The contact is kept.

## upgrade

- `sendsquared upgrade`
  Download and install the latest version of the sendsquared CLI

## commands

- `sendsquared commands [--json]`
  List all available commands (for agent discovery)

## version

- `sendsquared version`
  Show API version info

## doctor

- `sendsquared doctor`
  Check CLI configuration and connectivity
