#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="$ANDROID_HOME/build-tools/36.0.0"
mkdir -p assets out
tr -d '\r\n ' < ../assets/Jingleberry.otf.b64 | base64 -d > assets/Jingleberry.otf
cp ../public/shirt-test/assets/meaningful-plushies-logo.webp assets/wordmark.webp
python3 -m venv "$RUNNER_TEMP/counter-fonts"
"$RUNNER_TEMP/counter-fonts/bin/pip" install --quiet fonttools brotli
"$RUNNER_TEMP/counter-fonts/bin/python" - <<'PY'
from fontTools.ttLib import TTFont
font=TTFont('assets/Jingleberry.otf')
assert all(ord(c) in font.getBestCmap() for c in '0123456789,'), 'Check numeral coverage'
print('Number typeface:',font['name'].getDebugName(1))
font=TTFont('../public/nfc-certificate/grandstander-bold.woff2')
font.flavor=None
font.save('assets/Grandstander.ttf')
PY
bash ../android/gradlew -p "$PWD" --no-daemon --console=plain assembleDebug assembleDebugAndroidTest assembleRelease
cp build/outputs/apk/release/*-release-unsigned.apk out/aligned.apk
"$sdk/zipalign" -c 4 out/aligned.apk
"$sdk/aapt2" dump badging out/aligned.apk | grep -E 'package:|sdkVersion:|targetSdkVersion:|launchable-activity:'
python3 apk_release.py out/aligned.apk
