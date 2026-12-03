#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")/.."
npx --yes impeccable@4.13.1 detect "$@" frontend/src
