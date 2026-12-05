# Light Eye Training Prototype

This standalone Android demo recreates the exercise screen shown in the supplied recording. It lives in this folder so it can be reviewed and built without changing the existing Light Finance repository.

## Build

From this folder, run `gradle assembleDebug`. The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

The GitHub Actions workflow builds the APK and commits the generated `LightEyeTrainer.apk` to this branch.

The exercise runs locally in a WebView and stores no personal data. The controls switch between smooth tracking, circular movement, and focus modes.
