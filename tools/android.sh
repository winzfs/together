#!/usr/bin/env bash
# Local debug builds only. No upload or store key.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
test -n "$sdk" || { echo "Set ANDROID_SDK_ROOT to an Android SDK with platform 35." >&2; exit 1; }
bt="$sdk/build-tools/${BUILD_TOOLS_VERSION:-35.0.0}"
jar="$sdk/platforms/android-35/android.jar"
test -r "$jar" && test -x "$bt/aapt2" || { echo "Missing platform 35 or build tools." >&2; exit 1; }
node tools/build.mjs
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/classes" "$tmp/dex" "$tmp/res/drawable-nodpi"
cp -R android/res/. "$tmp/res/"
cp assets/art/icon-512.png "$tmp/res/drawable-nodpi/moro.png"
"$bt/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$bt/aapt2" link -o "$tmp/game.apk" -I "$jar" --manifest android/AndroidManifest.xml \
  -A dist/app --min-sdk-version 29 --target-sdk-version 35 -0 mp3 -0 webp "$tmp/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -Xlint:-options \
  -bootclasspath "$jar:$bt/core-lambda-stubs.jar" -d "$tmp/classes" android/src/kr/codeve/together/*.java
"$bt/d8" --min-api 29 --lib "$jar" --output "$tmp/dex" "$tmp"/classes/kr/codeve/together/*.class
(cd "$tmp/dex" && zip -q "$tmp/game.apk" classes.dex)
"$bt/zipalign" -f 4 "$tmp/game.apk" "$tmp/aligned.apk"
key="$HOME/.android/together-debug.jks"
if [ ! -e "$key" ]; then
  mkdir -p "$(dirname "$key")"
  (umask 077; keytool -genkeypair -keystore "$key" -storepass android -keypass android -alias togetherdebug \
    -dname "CN=Together Debug" -keyalg RSA -keysize 2048 -validity 10000)
fi
out="dist/Moro-0.2-debug.apk"
"$bt/apksigner" sign --ks "$key" --ks-key-alias togetherdebug --ks-pass pass:android --out "$out" "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose "$out"
"$bt/zipalign" -c 4 "$out"
unzip -tq "$out"
echo "$out"
