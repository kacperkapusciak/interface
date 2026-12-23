#!/usr/bin/env bash
# Builds the app both tools test: the Dev configuration with its JS bundled, for the simulator.
# Needs the installed monorepo, its codegen, the pods and apps/mobile/.env (see MIGRATION.md).
set -euo pipefail
root="$(cd "$(dirname "$0")/../../../.." && pwd)"
build="$root/.build"
mkdir -p "$build"

export NODE_ENV=production IS_E2E_TEST=true EXPO_LOCAL_NO_BUILD_CACHE=1
export SKIP_DATADOG_UPLOAD=true RCT_NO_LAUNCH_PACKAGER=1 LANG=en_US.UTF-8
cd "$root/apps/mobile/ios"
xcodebuild -workspace Uniswap.xcworkspace -scheme Uniswap -configuration Dev -sdk iphonesimulator \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$build/ios" ARCHS=arm64 \
  ONLY_ACTIVE_ARCH=NO CODE_SIGN_IDENTITY=- CODE_SIGNING_REQUIRED=NO CODE_SIGN_STYLE=Manual \
  DEVELOPMENT_TEAM= COMPILER_INDEX_STORE_ENABLE=NO build

# iOS 27 stops apps linked against SDK 27 that have not adopted the scene lifecycle.
rm -rf "$build/app" && mkdir -p "$build/app"
cp -R "$build/ios/Build/Products/Dev-iphonesimulator/Uniswap.app" "$build/app/"
app="$build/app/Uniswap.app"
xcrun vtool -set-build-version iossim 16.4 26.4 -replace -output "$app/Uniswap.new" "$app/Uniswap"
mv "$app/Uniswap.new" "$app/Uniswap"
chmod +x "$app/Uniswap"
codesign -f -s - --preserve-metadata=entitlements,identifier "$app"
