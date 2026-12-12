#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APK="${ROOT}/dist/disney-reveal.apk"
OUT="${ROOT}/dist"

adb install -r "${APK}"
adb logcat -c
adb shell am start -n com.family.secretsurprise/.MainActivity
sleep 12

adb exec-out screencap -p > "${OUT}/emulator-welcome.png"
adb shell uiautomator dump /sdcard/ui.xml
adb pull /sdcard/ui.xml "${OUT}/emulator-ui-welcome.xml" >/dev/null

if ! grep -qiE 'Confirm|FaceTiming|Welcome' "${OUT}/emulator-ui-welcome.xml"; then
  echo "FAIL: welcome screen has no visible button text"
  adb logcat -d | grep -E 'SecretSurprise|chromium|Console' | tail -40 || true
  exit 1
fi

adb shell input tap 540 1600
sleep 3
adb exec-out screencap -p > "${OUT}/emulator-password.png"
adb shell uiautomator dump /sdcard/ui2.xml
adb pull /sdcard/ui2.xml "${OUT}/emulator-ui-password.xml" >/dev/null

if ! grep -qiE 'password|Submit|secret word' "${OUT}/emulator-ui-password.xml"; then
  echo "FAIL: password screen not reached"
  exit 1
fi

echo "Emulator verify OK"