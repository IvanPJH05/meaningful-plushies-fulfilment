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
# The standalone counter has its own identity. No other MP app or signing key is used.
if [[ -z "${MP_SIGNING_FILE:-}" ]]; then
  export MP_SIGNING_FILE="$(mktemp -d)/widget.p12"
  export MP_SIGNING_PASSWORD="$(openssl rand -hex 32)"
  keytool -genkeypair -noprompt -storetype PKCS12 -keyalg RSA -keysize 3072 -validity 10000 \
    -alias counter -keystore "$MP_SIGNING_FILE" -storepass:env MP_SIGNING_PASSWORD \
    -dname "CN=MP Counter Live, O=Meaningful Plushies"
  trap 'rm -f "$MP_SIGNING_FILE"' EXIT
  # Keep the recovery copy sealed to the owner's Windows-protected key.
  (printf '%s\n' "$MP_SIGNING_PASSWORD"; cat "$MP_SIGNING_FILE") | \
    openssl cms -encrypt -binary -aes-256-cbc -outform DER -recip release-backup.pem \
      -keyopt rsa_padding_mode:oaep -out "$RUNNER_TEMP/counter-backup.cms"
  base64 -w 224 "$RUNNER_TEMP/counter-backup.cms" | sed 's/^/MPSEALED /'
fi
"$sdk/apksigner" sign --ks "$MP_SIGNING_FILE" --ks-pass env:MP_SIGNING_PASSWORD --ks-key-alias counter \
    --out out/MP-Counter-Live.apk out/aligned.apk
"$sdk/apksigner" verify --verbose --print-certs out/MP-Counter-Live.apk
"$sdk/aapt2" dump badging out/MP-Counter-Live.apk | grep -E 'package:|sdkVersion:|targetSdkVersion:|launchable-activity:'
sha256sum out/MP-Counter-Live.apk
