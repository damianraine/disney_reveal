#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APK="${ROOT}/dist/disney-reveal.apk"
OUT="${ROOT}/dist"

adb install -r "${APK}"
adb logcat -c
adb shell am start -n com.family.secretsurprise/.MainActivity
sleep 20

adb exec-out screencap -p > "${OUT}/emulator-tv-welcome.png"
adb shell uiautomator dump /sdcard/ui-tv.xml 2>/dev/null || true
adb pull /sdcard/ui-tv.xml "${OUT}/emulator-tv-ui.xml" 2>/dev/null || true

if ! grep -qiE 'FaceTiming|Welcome|Confirm|Secret' "${OUT}/emulator-tv-ui.xml" 2>/dev/null; then
  echo "ERROR: TV welcome UI not found"
  adb logcat -d | grep -E 'SecretSurprise|chromium' | tail -40
  exit 1
fi

echo "TV emulator welcome screen OK."