set -eu
mkdir -p release tools
base=https://dl.google.com/android/repository
curl -fsSL --retry 2 https://corretto.aws/downloads/latest/amazon-corretto-17-x64-linux-jdk.tar.gz -o tools/java.tgz &
javaid=$!
curl -fsSL --retry 2 "$base/build-tools_r35_linux.zip" -o tools/build.zip &
bid=$!
curl -fsSL --retry 2 "$base/platform-35_r02.zip" -o tools/platform.zip &
pid=$!
bash build.sh
node mobile/prepare.cjs
wait "$javaid"
wait "$bid"
wait "$pid"
cd tools
tar xzf java.tgz
export JAVA_HOME=$(pwd)/$(ls -d amazon-corretto*)
export PATH="$JAVA_HOME/bin:$PATH"
python3 -m zipfile -e build.zip build
python3 -m zipfile -e platform.zip platform
BT=$(dirname "$(find "$PWD/build" -name aapt2|head -1)")
ANDROID=$(find "$PWD/platform" -name android.jar|head -1)
chmod +x "$BT"/{aapt2,d8,zipalign,apksigner}
cd ..
mkdir -p res/drawable-nodpi classes dex
cp small.png res/drawable-nodpi/icon.png
sed 's/<manifest /<manifest package="in.tejaslabs.bhakti" android:versionCode="1" android:versionName="1.0" /' mobile/android/src/main/AndroidManifest.xml > AndroidManifest.xml
"$BT/aapt2" compile --dir res -o resources.zip
"$BT/aapt2" link -I "$ANDROID" --min-sdk-version 26 --target-sdk-version 35 --manifest AndroidManifest.xml -A dist -o app.apk resources.zip
javac -encoding UTF-8 --release 8 -classpath "$ANDROID" -d classes $(find mobile/android -name '*.java')
"$BT/d8" --lib "$ANDROID" --min-api 26 --output dex $(find classes -name '*.class')
python3 -c "import zipfile;zipfile.ZipFile('app.apk','a').write('dex/classes.dex','classes.dex')"
"$BT/zipalign" -f 4 app.apk aligned.apk
keytool -genkeypair -keystore tools/test.jks -alias bhakti -keyalg RSA -keysize 2048 -validity 3650 -storepass android -keypass android -dname "CN=Bhakti Test"
"$BT/apksigner" sign --ks tools/test.jks --ks-pass pass:android --out release/Bhakti.apk aligned.apk
"$BT/apksigner" verify --verbose release/Bhakti.apk
python3 - <<'PY'
from zipfile import ZipFile
with ZipFile("release/Bhakti.apk") as z:
 assert z.testzip() is None
 assert all(f in z.namelist() for f in ["classes.dex","AndroidManifest.xml","assets/index.html","assets/app.js","assets/art.webp","assets/days.webp"])
 assert len([f for f in z.namelist() if f.startswith("assets/audio/") and f.endswith(".js")])==22
 print("Verified all 22 audio packs, application code and assets")
PY
ls -lh release/Bhakti.apk
sha256sum release/Bhakti.apk
rm -f release/*.idsig tools/test.jks
echo '<html lang="hi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="text-align:center;padding:10%;background:#fff9ef;color:#681812"><h1>भक्ति</h1><p>परीक्षण संस्करण</p><a href="Bhakti.apk">एंड्रॉइड ऐप डाउनलोड करें</a><p><a href="https://bhakti-tejaslabs.vercel.app/">आईफ़ोन पर खोलें</a></p></body></html>' >release/index.html
