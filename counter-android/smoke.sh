#!/usr/bin/env bash
set -euo pipefail
pkg=com.meaningfulplushies.counter
adb install counter-android/out/MP-Counter.apk
adb shell am start -W -n "$pkg/.CounterActivity" | grep -F 'Status: ok'
adb shell dumpsys appwidget | grep -F "$pkg" | grep -F CounterWidget
adb shell uiautomator dump /sdcard/counter-test.xml
adb shell cat /sdcard/counter-test.xml | grep -q 'Sign in'
adb shell am broadcast -a android.appwidget.action.APPWIDGET_UPDATE -n "$pkg/.CounterWidget"
adb shell am start -W -n "$pkg/.CounterActivity"
adb shell dumpsys activity activities | grep -F "$pkg/.CounterActivity" | head -5
if adb logcat -d -b crash | grep -F "Process: $pkg,"; then exit 1; fi
echo "APK launched and the home screen provider is registered."
