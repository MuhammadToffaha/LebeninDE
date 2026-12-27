# 📘 Leben in DE
German citizenship test app (Android 8+): 300 general questions + 10 for NRW, 16 topic sections (each shown whole, question + answer together), cards, quizzes, mock exam (33 questions, 60 min), German audio. Arabic interface. Works offline. Unofficial.

**Install:** from JAMA, or download `LebenInDE.apk` from Releases. Designed by Muhammad Toffaha

## Update
1. Raise `versionCode` N and `versionName` 1.0.N in `AndroidManifest.xml`
2. `KS_PASS=... bash build.sh` with `release.jks` in this folder (the key is private and NOT in this repo; apt: aapt apksigner zipalign dalvik-exchange libandroid-23-java)
3. Commit the new `LebenInDE.apk` to main. The workflow checks the signature and publishes release `vN`

Data: BAMF catalogue 07.05.2025 via leben-in-deutschland-app (MIT). Images via bitesinbyte/leben-in-deutschland; photo credits are shown on the pictures.
