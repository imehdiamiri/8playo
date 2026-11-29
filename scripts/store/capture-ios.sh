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
export SHOT_DIR="$PWD/store-captures"
mkdir -p "$SHOT_DIR"
export QA_USER="capture$(openssl rand -hex 7)"
export QA_PASS="$(openssl rand -hex 18)"
echo "::add-mask::$QA_PASS"
maestro --device "$device" test -e QA_USER="$QA_USER" -e QA_PASS="$QA_PASS" -e SHOT_DIR="$SHOT_DIR" scripts/store/native-gameplay.yaml
