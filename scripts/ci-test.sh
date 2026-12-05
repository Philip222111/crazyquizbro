#!/usr/bin/env bash
set -o pipefail
output="$(mktemp)"
trap 'rm -f "$output"' EXIT
NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--test-reporter=tap" "$@" 2>&1 | tee "$output" || {
  awk '/^not ok [0-9]+ -/ || /^  location:/ || /^  (actual|expected): [0-9]+$/ || /tests\/[^ )]+:[0-9]+:[0-9]+/ || /^  error: [[:alnum:]]/ {
    gsub(/%/, "%25"); gsub(/\r/, "%0D"); print "::error::" $0
  }' "$output"
  exit 1
}
