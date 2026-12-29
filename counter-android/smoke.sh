#!/usr/bin/env bash
set -euo pipefail
pkg=com.meaningfulplushies.counter.live
adb install counter-android/build/outputs/apk/debug/*-debug.apk
adb install counter-android/build/outputs/apk/androidTest/debug/*-debug-androidTest.apk
adb shell am instrument -w "$pkg.test/androidx.test.runner.AndroidJUnitRunner" | tee validation.txt
grep -F 'OK (5 tests)' validation.txt
adb exec-out run-as "$pkg" cat files/preview.png > preview.png
base64 -w 244 preview.png | sed 's/^/SAMPLEPNG /'
adb exec-out run-as "$pkg" cat files/editor.png > editor.png
base64 -w 244 editor.png | sed 's/^/EDITORPNG /'
adb uninstall "$pkg.test"
adb uninstall "$pkg"
