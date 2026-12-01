# Build the mobile app as an Android APK

This guide packages the existing `MOBILE/` prototype as an Android app with Capacitor. The app's HTML, CSS, JavaScript, and icon are bundled into the APK, so **you do not need to host the app or run a server on the phone**.

Lists are stored locally in the installed app's browser storage. They are separate from the `WEB` and `CLI-Demo` data. Uninstalling the app or clearing its app data can remove its lists.

## Requirements

- Node.js and npm.
- Android Studio with an Android SDK.
- An Android emulator in Android Studio to test the APK on a PC, or an Android phone.

Capacitor's version requirements change over time. These steps use Capacitor 9; check the current [Capacitor environment setup](https://capacitorjs.com/docs/getting-started/environment-setup) before installing tools. Capacitor 9 requires Node.js 24 or newer, Android Studio 2026.1.4 or newer, and Android SDK API 26 or newer. Android Studio provides the JDK used by its Gradle projects.

## 1. Create the Android wrapper

From the repository root, copy the mobile app's files into a separate Capacitor web-assets folder:

```bash
mkdir -p MOBILE/apk/www
cp MOBILE/index.html MOBILE/styles.css MOBILE/app.js \
  MOBILE/manifest.json MOBILE/service-worker.js MOBILE/icon.svg \
  MOBILE/apk/www/
cd MOBILE/apk
npm init -y
npm install @capacitor/core@^9 @capacitor/android@^9
npm install --save-dev @capacitor/cli@^9
```

Create `MOBILE/apk/capacitor.config.json` with:

```json
{
  "appId": "com.example.listsaplenty",
  "appName": "ListsAPlenty",
  "webDir": "www"
}
```

Change `com.example.listsaplenty` to your own unique reverse-domain application ID before distributing the APK. Keep it the same for future updates to this app.

Add the Android project and sync the bundled web files:

```bash
npx cap add android
npx cap sync android
```

## 2. Test the app on your PC

Create an emulator in Android Studio's Device Manager, then open the Android project:

```bash
npx cap open android
```

Choose the emulator in Android Studio and press **Run**. This tests the packaged app, not just the browser version. You can also build a debug APK from the terminal:

```bash
cd android
./gradlew assembleDebug
```

On Windows, run `gradlew.bat assembleDebug` instead. The debug APK is normally created at:

```text
MOBILE/apk/android/app/build/outputs/apk/debug/app-debug.apk
```

You can install it on the running emulator using Android Studio or `adb`:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

An APK does not run directly on a regular PC; use an Android emulator or Android device to test it.

## 3. Include later changes

The Capacitor wrapper contains a copy of the `MOBILE/` source files. Whenever you update the mobile app, run this from the repository root to copy the files, sync, and rebuild:

```bash
cp MOBILE/index.html MOBILE/styles.css MOBILE/app.js \
  MOBILE/manifest.json MOBILE/service-worker.js MOBILE/icon.svg \
  MOBILE/apk/www/
cd MOBILE/apk
npx cap sync android
cd android
./gradlew assembleDebug
```

Install the newly generated APK to test your changes. The wrapper copy is kept in `MOBILE/apk/www/`; the normal browser demo remains in `MOBILE/`.

## 4. Create a release APK

The debug APK is for testing. To create a signed release APK, open the Android project in Android Studio and choose **Build → Generate Signed Bundle / APK → APK**. Follow the prompts to create or select a signing key.

Keep the keystore and its passwords backed up securely. Do not commit them to Git. You need the same signing key to distribute future updates to the same app. Test the release APK before sharing it.

## References

- [Capacitor: add Capacitor to an existing web app](https://capacitorjs.com/docs/getting-started)
- [Capacitor Android guide](https://capacitorjs.com/docs/android)
- [Capacitor environment setup](https://capacitorjs.com/docs/getting-started/environment-setup)
