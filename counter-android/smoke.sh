#!/usr/bin/env bash
set -euo pipefail
pkg=com.meaningfulplushies.counter.live
adb install counter-android/build/outputs/apk/debug/*-debug.apk
adb install counter-android/build/outputs/apk/androidTest/debug/*-debug-androidTest.apk
adb shell am instrument -w "$pkg.test/androidx.test.runner.AndroidJUnitRunner" | tee validation.txt
grep -F 'OK (1 test)' validation.txt
adb exec-out run-as "$pkg" cat files/preview.png > preview.png
base64 -w 244 preview.png | sed 's/^/SAMPLEPNG /'
adb uninstall "$pkg.test"
adb uninstall "$pkg"
adb install counter-android/out/MP-Counter-Live.apk
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell am start -W -n "$pkg/com.meaningfulplushies.counter.CounterActivity"
adb shell dumpsys appwidget | grep -F "$pkg" | grep -F CounterWidget
for attempt in 1 2 3 4; do
  adb shell uiautomator dump /sdcard/counter-test.xml
  adb shell cat /sdcard/counter-test.xml > counter-test.xml
  if grep -Fiq 'sign in' counter-test.xml && grep -Fq "$pkg" counter-test.xml; then break; fi
  grep -o -E '(text|package)="[^"]+"' counter-test.xml | sort -u | head -30 || true
  adb logcat -d -b crash | tail -45
  if adb logcat -d -b crash | grep -F "Process: $pkg,"; then exit 1; fi
  adb shell am start -W -n "$pkg/com.meaningfulplushies.counter.CounterActivity"
  sleep 2
done
grep -Fi 'sign in' counter-test.xml >/dev/null
grep -F "$pkg" counter-test.xml >/dev/null
adb shell dumpsys activity activities | grep -F "$pkg" | grep -F CounterActivity | head -5
echo "APK launched, sign-in visible, and the home screen provider is registered."
