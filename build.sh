#!/bin/bash
# Offline build: apt install aapt apksigner zipalign dalvik-exchange libandroid-23-java
: "${KS_PASS:?set KS_PASS to the keystore password}"; set -e; cd "$(dirname "$0")"; AJ=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
[ -f release.jks ] || keytool -genkeypair -keystore release.jks -alias lebende -storepass "$KS_PASS" -keypass "$KS_PASS" -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=Muhammad Toffaha" 2>/dev/null
rm -rf out; mkdir -p out/c; javac -nowarn -source 8 -target 8 -encoding UTF-8 -bootclasspath $AJ -d out/c $(find src -name '*.java') 2>&1 | grep -v -E 'warning|Picked|Note' || true
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/c
aapt package -f -M AndroidManifest.xml -S res -A assets -I $AJ -0 webp -0 woff2 -F out/u.apk
(cd out && aapt add u.apk classes.dex >/dev/null); zipalign -f 4 out/u.apk out/a.apk
apksigner sign --ks release.jks --ks-pass pass:"$KS_PASS" --min-sdk-version 26 --out LebenInDE.apk out/a.apk; apksigner verify --min-sdk-version 26 --print-certs LebenInDE.apk | head -2; ls -la LebenInDE.apk
