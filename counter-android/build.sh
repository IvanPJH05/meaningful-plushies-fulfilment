#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="$ANDROID_HOME/build-tools/36.0.0"
mkdir -p assets out
cp Grandstander-OFL.txt assets/Grandstander-OFL.txt
rm -f assets/wordmark.webp assets/Jingleberry.otf
python3 -m venv "$RUNNER_TEMP/counter-fonts"
"$RUNNER_TEMP/counter-fonts/bin/pip" install --quiet fonttools brotli
"$RUNNER_TEMP/counter-fonts/bin/python" - <<'PY'
from fontTools.ttLib import TTFont
font=TTFont('../public/charm-creators/assets/grandstander_n9.b71bbcfa45105bb5f4c79f0128ebbc2530c7fcd5-8fed55526.woff2')
if 'fvar' in font:
    from fontTools.varLib.instancer import instantiateVariableFont
    font=instantiateVariableFont(font,{'wght':900})
print('Number typeface:',font['name'].getDebugName(6),'weight',font['OS/2'].usWeightClass)
assert 'Grandstander' in font['name'].getDebugName(1)
assert font['OS/2'].usWeightClass == 900
assert all(ord(c) in font.getBestCmap() for c in '0123456789,')
font.flavor=None
font.save('assets/Grandstander-Black.ttf')
font=TTFont('../public/nfc-certificate/grandstander-bold.woff2')
font.flavor=None
font.save('assets/Grandstander.ttf')
PY
bash ../android/gradlew -p "$PWD" --no-daemon --console=plain assembleDebug assembleDebugAndroidTest assembleRelease
cp build/outputs/apk/release/*-release-unsigned.apk out/aligned.apk
"$sdk/zipalign" -c 4 out/aligned.apk
"$sdk/aapt2" dump badging out/aligned.apk | grep -E 'package:|sdkVersion:|targetSdkVersion:|launchable-activity:'
python3 apk_release.py out/aligned.apk
