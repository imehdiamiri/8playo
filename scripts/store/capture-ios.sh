#!/usr/bin/env bash
set -euo pipefail

app=$(find "$RUNNER_TEMP/sim-app" -name '*.app' -type d -prune | head -1)
[[ "$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app/Info.plist")" == com.partybot ]]
device=$(xcrun simctl list devices available -j | python3 -c '
import json, os, re, sys
groups = json.load(sys.stdin)["devices"]
phone = os.environ["FORM_FACTOR"] == "iPhone"
pattern = r"iPhone (?:18|17|16) Pro$" if phone else r"iPad Pro 13-inch"
for runtime, devices in reversed(sorted(groups.items())):
    if ".iOS-" not in runtime:
        continue
    for item in devices:
        if item["isAvailable"] and re.search(pattern, item["name"]):
            print(item["udid"])
            sys.exit(0)
sys.exit("Required simulator unavailable: " + str([d["name"] for ds in groups.values() for d in ds]))')
xcrun simctl boot "$device"
xcrun simctl bootstatus "$device" -b
xcrun simctl status_bar "$device" override --time 9:41 --batteryState charged --batteryLevel 100
xcrun simctl install "$device" "$app"
mkdir -p store-captures store-diagnostics
output="$RUNNER_TEMP/maestro-shots"
mkdir -p "$output"
collect_screens() {
  for shot in 01-games 02-tools 03-memory-grid onboarding-intro onboarding-name-step; do
    file=$(find "$output" -type f -name "$shot.png" -print -quit)
    if [[ -n "$file" ]]; then
      case "$shot" in
        onboarding-*) cp "$file" "store-diagnostics/$shot.png" ;;
        *) cp "$file" "store-captures/$shot.png" ;;
      esac
    fi
  done
}
trap collect_screens EXIT
export QA_USER="capture$(openssl rand -hex 7)"
export QA_PASS="$(openssl rand -hex 18)"
echo "::add-mask::$QA_PASS"
maestro --device "$device" test --test-output-dir "$output" -e QA_USER="$QA_USER" -e QA_PASS="$QA_PASS" scripts/store/native-gameplay.yaml
