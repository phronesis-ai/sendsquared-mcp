#!/usr/bin/env node
/*
  Regenerates references/command-digest.md from the CLI itself: one line per
  command with its positional arguments, flags and description, grouped the
  way `sendsquared commands` groups them. Run after adding or changing a
  command so the skill never drifts from the binary:

    npm run build --workspace=packages/cli
    node .claude/skills/sendsquared-cli/scripts/build-command-digest.mjs
*/
import { execFileSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, "../../../..")
const cli = resolve(root, "packages/cli/dist/index.js")
const out = resolve(here, "../references/command-digest.md")
const version = JSON.parse(readFileSync(resolve(root, "packages/cli/package.json"), "utf8")).version

function run(args) {
  return execFileSync("node", [cli, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] })
}

const commands = JSON.parse(run(["commands", "-o", "quiet"]))

function synopsis(command, help) {
  const usage = help.match(/^Usage: sendsquared (.+)$/m)?.[1] ?? command.replace(/^sendsquared /, "")
  const positional = usage.replace(/\[options\]\s*/, "").split(/\s+/).slice(command.split(" ").length - 1).join(" ")
  const flags = []
  const optionsBlock = help.split(/^Options:$/m)[1] ?? ""
  for (const line of optionsBlock.split("\n")) {
    const m = line.match(/^\s+(?:-\w, )?(--[\w-]+)((?: <[^>]+>| \[[^\]]+\])?)/)
    if (!m || m[1] === "--help") continue
    flags.push(`[${m[1]}${m[2]}]`)
  }
  return [command, positional, ...flags].filter(Boolean).join(" ")
}

const groups = new Map()
for (const { command, description } of commands) {
  const group = command.split(" ")[1]
  const help = run([...command.split(" ").slice(1), "--help"])
  const list = groups.get(group) ?? []
  list.push({ command, description: description.replace(/\s+/g, " ").trim(), synopsis: synopsis(command, help) })
  groups.set(group, list)
}

const lines = [
  "# sendsquared command digest",
  "",
  `Generated from \`sendsquared commands\` and each command's \`--help\` for CLI ${version}. Every flag is shown in brackets; \`<name>\` means a value is expected. Run \`sendsquared <group> <command> --help\` for flag descriptions and defaults. Regenerate with \`node .claude/skills/sendsquared-cli/scripts/build-command-digest.mjs\`.`,
  "",
  `${commands.length} commands in ${groups.size} groups: ${[...groups.keys()].join(", ")}.`,
  "",
]
for (const [group, list] of groups) {
  lines.push(`## ${group}`, "")
  for (const { synopsis, description } of list) {
    lines.push(`- \`${synopsis}\``, `  ${description}`)
  }
  lines.push("")
}
writeFileSync(out, lines.join("\n"))
console.log(`wrote ${out}: ${commands.length} commands, ${groups.size} groups`)
