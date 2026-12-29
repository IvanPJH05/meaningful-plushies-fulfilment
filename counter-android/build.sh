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
from fontTools.varLib.instancer import instantiateVariableFont
for weight,filename in [(900,'Grandstander-Black.ttf'),(700,'Grandstander.ttf')]:
    font=TTFont('Grandstander.ttf')
    assert 'Grandstander' in font['name'].getDebugName(1)
    font=instantiateVariableFont(font,{'wght':weight},updateFontNames=True)
    print('Counter typeface:',font['name'].getDebugName(6),'weight',font['OS/2'].usWeightClass)
    assert font['OS/2'].usWeightClass == weight
    assert all(ord(c) in font.getBestCmap() for c in '0123456789,')
    font.save('assets/'+filename)
PY
bash ../android/gradlew -p "$PWD" --no-daemon --console=plain assembleDebug assembleDebugAndroidTest assembleRelease
cp build/outputs/apk/release/*-release-unsigned.apk out/aligned.apk
"$sdk/zipalign" -c 4 out/aligned.apk
"$sdk/aapt2" dump badging out/aligned.apk | grep -E 'package:|sdkVersion:|targetSdkVersion:|launchable-activity:'
python3 apk_release.py out/aligned.apk
