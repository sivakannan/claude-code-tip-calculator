#!/usr/bin/env bash
set -uo pipefail # Run this file with bash.

input=$(cat) # Turn on stricter error checks.
cmd=$(jq -r '.tool_input.command // empty' <<<"$input") # Read the JSON that Claude Code sends.
[[ -z "$cmd" ]] && exit 0 # Take the command text out of the JSON.

deny() { echo "Blocked: $1" >&2; exit 2; } # If there is no command, let it through.

# Check whether the command is a git push with a force flag.
# "push" must be its own word (not "pre-push"), in the same command as the flag, and -f is case-sensitive (not -F).
continued=$'\\\n'
joined=${cmd//"$continued"/ } # Join lines that end with a backslash.
same=$'[^;&|\n]*' # Any text up to the end of this one command.
force_push="[Gg][Ii][Tt][[:blank:]](${same}[[:blank:]])?push[[:blank:]](${same}[[:blank:]])?(--force|-[a-zA-Z]*f[a-zA-Z]*([^[:alnum:]-]|\$))"
[[ "$joined" =~ $force_push ]] \
  && deny "force push. Push a new branch instead." # If it is, block it and suggest a new branch.

shopt -s nocasematch # Ignore uppercase and lowercase.

# Check whether the command tries to skip git hooks.
[[ "$cmd" =~ (--no-verify|SKIP_VERIFY) ]] \
  && deny "skipping the git hooks is a human decision." # If it does, block it.

exit 0