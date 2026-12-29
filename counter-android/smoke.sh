#!/usr/bin/env bash
set -euo pipefail
pkg=com.meaningfulplushies.counter
adb install counter-android/out/MP-Counter.apk
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell am start -W -n "$pkg/.CounterActivity"
adb shell dumpsys appwidget | grep -F "$pkg" | grep -F CounterWidget
for attempt in 1 2 3 4; do
  adb shell uiautomator dump /sdcard/counter-test.xml
  adb shell cat /sdcard/counter-test.xml > counter-test.xml
  if grep -Fiq 'sign in' counter-test.xml && grep -Fq "$pkg" counter-test.xml; then break; fi
  grep -o -E '(text|package)="[^"]+"' counter-test.xml | sort -u | head -30 || true
  adb logcat -d -b crash | tail -45
  if adb logcat -d -b crash | grep -F "Process: $pkg,"; then exit 1; fi
  adb shell am start -W -n "$pkg/.CounterActivity"
  sleep 2
done
grep -Fi 'sign in' counter-test.xml >/dev/null
grep -F "$pkg" counter-test.xml >/dev/null
adb shell dumpsys activity activities | grep -F "$pkg/.CounterActivity" | head -5
echo "APK launched, sign-in visible, and the home screen provider is registered."
