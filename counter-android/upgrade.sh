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

for attempt in 1 2 3 4 5; do
  if adb logcat -d -b crash | grep -F "Process: $pkg,"; then
    adb logcat -d -b crash | tail -70
    exit 1
  fi
  adb shell uiautomator dump /sdcard/counter-editor.xml
  adb shell cat /sdcard/counter-editor.xml > counter-editor.xml
  grep -o -E '(text|package)="[^"]+"' counter-editor.xml | sort -u | head -40 || true
  if grep -Fq 'Colours' counter-editor.xml && grep -Fq 'Display' counter-editor.xml && grep -Fq 'Size' counter-editor.xml && grep -Fq 'Save' counter-editor.xml && grep -Fq "$pkg" counter-editor.xml; then
      echo "Customisation screen opened in the signed build."
      exit 0
  fi
  python3 - <<'PY'
import re,subprocess,xml.etree.ElementTree as ET
nodes=list(ET.parse("counter-editor.xml").iter("node"))
for n in nodes:
    if (n.get("text")=="Customise widget" and n.get("package")=="com.meaningfulplushies.counter.live") or (n.get("text")=="Wait" and any("Quickstep isn't responding" in x.get("text","") for x in nodes)):
        l,t,r,b=map(int,re.findall(r"[0-9]+",n.get("bounds")))
        print("Tap",n.get("text"),n.get("bounds"),flush=True)
        subprocess.run(["adb","shell","input","tap",str((l+r)//2),str((t+b)//2)],check=True)
        break
PY
  sleep 2
done
adb shell dumpsys activity activities | grep topResumedActivity || true
adb logcat -d -b crash | tail -50
exit 1
