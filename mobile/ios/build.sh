set -eu
cd "$(dirname "$0")"
mkdir -p Assets.xcassets/AppIcon.appiconset
echo '{"info":{"version":1,"author":"xcode"}}' > Assets.xcassets/Contents.json
echo '{"images":[{"filename":"Icon.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"version":1,"author":"xcode"}}' > Assets.xcassets/AppIcon.appiconset/Contents.json
sips -z 1024 1024 ../../icon.png --out Assets.xcassets/AppIcon.appiconset/Icon.png
xcodegen generate
xcodebuild -project Bhakti.xcodeproj -scheme Bhakti -configuration Debug -destination "generic/platform=iOS Simulator" -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
test -f build/Build/Products/Debug-iphonesimulator/Bhakti.app/dist/index.html
