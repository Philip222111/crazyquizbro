#!/usr/bin/env bash
set -o pipefail
output="$(mktemp)"
trap 'rm -f "$output"' EXIT
"$@" 2>&1 | tee "$output" || {
  awk '/^not ok [0-9]+ -/ || /^  location:/ || /^  (actual|expected): [0-9]+$/ || /at .*tests\/[^ ]+:[0-9]+:[0-9]+/ {
    gsub(/%/, "%25"); gsub(/\r/, "%0D"); print "::error::" $0
  }' "$output"
  exit 1
}
