#!/usr/bin/env bash
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
status=0

run() {
  if ! "$@"; then
    status=1
  fi
}

echo "==> server"
cd "${root}/server"
run uvx ruff format .
run uvx ruff check --fix .

echo "==> web"
cd "${root}/web"
run pnpm lint:eslint
run pnpm lint:prettier

exit "${status}"
