#!/usr/bin/env bash
set -euo pipefail

app=$(find "$RUNNER_TEMP/sim-app" -name '*.app' -type d -prune | head -1)
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist")" == com.partybot ]]
device=$(xcrun simctl list devices available -j | python3 -c '
import json, os, re, sys
groups = json.load(sys.stdin)["devices"]
phone = os.environ["FORM_FACTOR"] == "iPhone"
pattern = r"iPad Pro 13-inch"
if phone:
    suffix = " Pro$" if os.environ.get("DISPLAY_SET") == "medium-iphone" else " Pro Max$"
    pattern = r"iPhone (?:18|17|16)" + suffix
for runtime, devices in reversed(sorted(groups.items())):
    if ".iOS-" not in runtime:
        continue
    for item in devices:
        if item["isAvailable"] and re.search(pattern, item["name"]):
            print(item["udid"])
            sys.exit(0)
sys.exit("Required simulator unavailable: " + str([d["name"] for ds in groups.values() for d in ds]))')
xcrun simctl bootstatus "$device" -b
xcrun simctl status_bar "$device" override --time 9:41 --batteryState charged --batteryLevel 100
xcrun simctl install "$device" "$app"
mkdir -p store-captures store-diagnostics
output="$RUNNER_TEMP/maestro-shots"
mkdir -p "$output"
collect_screens() {
  local status=$?
  for shot in 01-games 02-tools 03-memory-grid onboarding-intro; do
    file=$(find "$output" -type f -name "$shot.png" -print -quit)
    if [[ -n "$file" ]]; then
      case "$shot" in
        onboarding-intro) cp "$file" "store-captures/04-introduction.png" ;;
        *) cp "$file" "store-captures/$shot.png" ;;
      esac
    fi
  done
  if [[ "$status" != 0 ]]; then
    # iPad system sheets are sometimes outside the accessibility hierarchy.
    # Only emit matches from a fixed vocabulary on a clean simulator.
    xcrun simctl io "$device" screenshot "$RUNNER_TEMP/capture-last.png" >/dev/null 2>&1 || true
    swift scripts/store/screen-markers.swift "$RUNNER_TEMP/capture-last.png" || true
    # Restrict logs to allowlisted markers, lengths and geometry for form
    # controls. UI trees can include credentials; keep them on the runner.
    maestro --device "$device" hierarchy > "$RUNNER_TEMP/store-hierarchy.txt" 2>/dev/null || true
    python3 - "$RUNNER_TEMP/store-hierarchy.txt" <<'PY'
from pathlib import Path
import os
import json
import re
import sys
tree = Path(sys.argv[1]).read_text(errors="replace")
markers = ("auth-submit", "Create Account", "Sign Up", "Sign In", "Save Password",
           "Not Now", "library-scroll", "tab-btn-tools", "tools-scroll", "memory-tile-",
           "Password must be at least", "username is already taken", "Verify your",
           "Wrong username or password", "No account found", "network request", "Firebase:",
           "Username or email", "Allow Paste", "AutoFill", "iCloud", "Strong Password")
print("Visible screen markers:", [item for item in markers if item in tree])
if os.environ.get("QA_USER"):
    print("Temporary username entered:", os.environ["QA_USER"] in tree)
print("Password field has masked characters:", bool(re.search(r"[•●]{3,}", tree)))
print("Firebase error codes:", sorted(set(re.findall(r"auth/[a-z-]{3,50}", tree))))
def inspect(item):
    if isinstance(item, dict):
        attrs = item.get('attributes', {})
        rid = attrs.get('resource-id', '')
        if rid in ('auth-submit', 'auth-username', 'auth-password'):
            print("Form control:", rid, attrs.get('bounds'), "enabled", attrs.get('enabled'),
                  "value length", len(str(attrs.get('value', ''))))
        for child in item.values():
            inspect(child)
    elif isinstance(item, list):
        for child in item:
            inspect(child)
try:
    inspect(json.loads(tree))
except ValueError:
    pass
PY
  fi
}
trap collect_screens EXIT
args=()
if [[ -n "${QA_USER:-}" && -n "${QA_PASS:-}" ]]; then
  args=(-e QA_USER="$QA_USER" -e QA_PASS="$QA_PASS")
fi
maestro --device "$device" test --test-output-dir "$output" "${args[@]}" scripts/store/native-gameplay.yaml
