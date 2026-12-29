#!/usr/bin/env bash
set -euo pipefail
pkg=com.meaningfulplushies.counter.live
adb install downloads/MP-Counter-Live-2.2.apk
adb shell dumpsys package "$pkg" | grep 'versionCode=4 '
adb install -r counter-android/out/MP-Counter-Live-2.3.apk
adb shell dumpsys package "$pkg" | grep 'versionCode=5 '
echo "MP Counter Live 2.2 upgraded in place to 2.3"
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell am start -W -n "$pkg/com.meaningfulplushies.counter.CounterActivity"
adb shell dumpsys appwidget | grep -F "$pkg" | grep -F CounterWidget
for attempt in 1 2 3 4 5 6; do
  adb shell uiautomator dump /sdcard/counter-test.xml
  adb shell cat /sdcard/counter-test.xml > counter-test.xml
  # Heavy emulator startups can leave a launcher-only ANR dialog over
  # the foreground activity. Dismiss that specific dialog and retry.
  if grep -Fq "Quickstep isn't responding" counter-test.xml; then
    python3 - <<'PY'
import re,subprocess,xml.etree.ElementTree as ET
for node in ET.parse("counter-test.xml").iter("node"):
    if node.get("text")=="Wait":
        l,t,r,b=map(int,re.findall(r"[0-9]+",node.get("bounds")))
        subprocess.run(["adb","shell","input","tap",str((l+r)//2),str((t+b)//2)],check=True)
        break
PY
    sleep 2
    continue
  fi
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

grep -Fi 'Customise widget' counter-test.xml >/dev/null
python3 - <<'PY'
import re,subprocess,xml.etree.ElementTree as ET
node=next(n for n in ET.parse("counter-test.xml").iter("node") if n.get("text")=="Customise widget")
l,t,r,b=map(int,re.findall(r"[0-9]+",node.get("bounds")))
subprocess.run(["adb","shell","input","tap",str((l+r)//2),str((t+b)//2)],check=True)
PY
sleep 1
adb shell uiautomator dump /sdcard/counter-editor.xml
adb shell cat /sdcard/counter-editor.xml > counter-editor.xml
grep -F 'Colours' counter-editor.xml >/dev/null
grep -F 'Display' counter-editor.xml >/dev/null
grep -F 'Size' counter-editor.xml >/dev/null
grep -F 'Save' counter-editor.xml >/dev/null
echo "Customisation screen opened in the signed build."
