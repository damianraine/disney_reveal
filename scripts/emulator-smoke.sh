#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APK="${ROOT}/dist/disney-reveal.apk"
OUT="${ROOT}/dist"

echo "Installing ${APK}"
adb install -r "${APK}"

echo "Starting MainActivity"
adb logcat -c
adb shell am start -n com.family.secretsurprise/.MainActivity

echo "Waiting for WebView to render…"
sleep 18

adb logcat -d > "${OUT}/emulator-logcat.txt" || true
grep -E 'SecretSurprise|chromium|Console' "${OUT}/emulator-logcat.txt" | tail -80 > "${OUT}/emulator-logcat-filtered.txt" || true

adb exec-out screencap -p > "${OUT}/emulator-phone-welcome.png"
echo "Wrote ${OUT}/emulator-phone-welcome.png"

if adb shell uiautomator dump /sdcard/ui.xml 2>/dev/null; then
  adb pull /sdcard/ui.xml "${OUT}/emulator-phone-ui.xml" >/dev/null
fi

if ! grep -qiE 'FaceTiming|Welcome|Confirm|Secret' "${OUT}/emulator-phone-ui.xml" 2>/dev/null; then
  echo "ERROR: welcome screen text not found in UI hierarchy"
  cat "${OUT}/emulator-logcat-filtered.txt" || true
  exit 1
fi

echo "Welcome screen detected on phone emulator."

# Tap Confirm (approximate center-bottom for Pixel profile)
adb shell input tap 540 1750
sleep 2
adb exec-out screencap -p > "${OUT}/emulator-phone-password.png"

echo "Phone emulator smoke test passed."