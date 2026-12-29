#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="$ANDROID_HOME/build-tools/36.0.0"
android="$ANDROID_HOME/platforms/android-36/android.jar"
mkdir -p out/gen out/classes out/dex
"$sdk/aapt2" compile --dir res -o out/resources.zip
"$sdk/aapt2" link -I "$android" --manifest AndroidManifest.xml --java out/gen -o out/base.apk out/resources.zip
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$android" -d out/classes src/*.java out/gen/com/meaningfulplushies/counter/R.java
"$sdk/d8" --min-api 26 --lib "$android" --output out/dex out/classes/com/meaningfulplushies/counter/*.class
(cd out/dex && zip -0q ../base.apk classes.dex)
"$sdk/zipalign" -f 4 out/base.apk out/aligned.apk
# The standalone counter has its own identity. No other MP app or signing key is used.
if [[ -z "${MP_SIGNING_FILE:-}" ]]; then
  export MP_SIGNING_FILE="$(mktemp -d)/widget.p12"
  export MP_SIGNING_PASSWORD="$(openssl rand -hex 32)"
  keytool -genkeypair -noprompt -storetype PKCS12 -keyalg RSA -keysize 3072 -validity 10000 \
    -alias counter -keystore "$MP_SIGNING_FILE" -storepass:env MP_SIGNING_PASSWORD \
    -dname "CN=MP Counter, O=Meaningful Plushies"
  trap 'rm -f "$MP_SIGNING_FILE"' EXIT
fi
"$sdk/apksigner" sign --ks "$MP_SIGNING_FILE" --ks-pass env:MP_SIGNING_PASSWORD --ks-key-alias counter \
    --out out/MP-Counter.apk out/aligned.apk
"$sdk/apksigner" verify --verbose --print-certs out/MP-Counter.apk
"$sdk/aapt2" dump badging out/MP-Counter.apk | grep -E 'package:|sdkVersion:|targetSdkVersion:|launchable-activity:'
sha256sum out/MP-Counter.apk
