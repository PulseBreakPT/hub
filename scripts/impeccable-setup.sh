#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
# Pin the official release; project only, no automatic agent hooks.
npx --yes impeccable@4.13.1 install --providers=codex,github --scope=project --no-hooks -y
