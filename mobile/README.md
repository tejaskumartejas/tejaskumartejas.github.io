# Bhakti mobile
Branch bhakti-app. The Android and iPhone shells run the same Hindi UI and local speech packs. Search invokes the system speech recognizer, which may use a network connection. No microphone permission is needed on Android because recognition is delegated to the selected system app.

## Android
[Download test APK](https://bhakti-mobile-tejaslabs.vercel.app/Bhakti.apk) for Android 8 and later. SHA-256 for the first test build is 34a503618f94234b3bdfa82dfa271fbc47d5f61694435849965624c6783c8bf5. Test key only. A new signing identity requires uninstalling this test version first, which removes local favourites.

From the repository root with Node 22 and uv, run bash build.sh and node mobile/prepare.cjs. With Android SDK 35, JDK 17 and Gradle 8.13 run gradle -p mobile/android assembleDebug. The independent Linux test build runs bash mobile/apk.sh from a clean checkout. It uses a disposable signing key. Configure a stable private release signing key outside the repository for any Play Store build.

## iPhone
The installed web app is available via Safari at https://bhakti-tejaslabs.vercel.app/. Use Share, Add to Home Screen, Open as Web App, Add. Save the audio within the installed app.

On a Mac with Xcode, Node 22, uv and XcodeGen, run from repository root:
```sh
bash build.sh
node mobile/prepare.cjs
bash mobile/ios/build.sh
open mobile/ios/Bhakti.xcodeproj
```
The build command targets the simulator. For iPhone select the Bhakti target, choose your team under Signing & Capabilities and use a unique registered bundle ID. Select the connected device and run. Signing credentials stay outside Git.

## Checks before distribution
Test a fresh installation in airplane mode. Try all three reading modes, check audio progression and speed, verify that favourites survive reopening and that microphone denial leaves text search available. Confirm the home indicator and top controls clear the device insets. Test voice search with a Hindi phrase and check background pause. No store upload is configured.
