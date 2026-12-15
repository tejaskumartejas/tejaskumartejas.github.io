# Bhakti
Mobile Hindi devotional reader at https://bhakti-tejaslabs.vercel.app/

## Run
Use Node 22+, bash and uv with Python 3.12. Run `node test.cjs`, then `bash build.sh` and `python3 -m http.server 8000 -d dist`. Open localhost:8000. Deploy with the included Vercel configuration from this branch. Production has been deployed directly. Git pushes do not automatically release.

## Content
7 aartis, the Ram Stuti, 4 chalisas and 10 abridged Hindi story retellings with suggested household rituals. This is a selected collection. Editions and regional practices vary. Texts follow traditional recitations with normalized punctuation and selected spelling variants. Ganesh uses 38 numbered chaupais plus dohas. Editorial checks covered selected passages and story plots. A full line-by-line collation and listening review are pending.

Reference points for comparison
- https://wikisource.org/wiki/गणेशचालीसा
- https://www.shrisanatandharam.com/hi/sacred-texts/ganesh-chalisa
- https://sanatanbodh.in/stotra/shiv-chalisa/
- https://sanskritdocuments.org/doc_z_otherlang_hindi/durga40.pdf
- https://www.divyagranth.org/aarti
- https://www.panchangguru.com/hi/aarti/shri-ramchandra-kripalu
- https://sanatanpro.com/katha/somwar-vrat-katha
- https://www.panchangguru.com/hi/katha/mangalvar-vrat-katha
- https://sanatanshala.com/katha/budhvar-vrat-katha
- https://www.divyagranth.org/vrat/guruvar
- https://omkiranbhakti.com/santoshi-mata-vrat-katha.html
- https://whm.cdsharma.in/aarti-vrat-katha
- https://sanatanshala.com/katha/ravivar-vrat-katha
- https://bhaktiras.in/vrat-katha/satyanarayan-katha/
- https://pauranik.org/prashna/haratalika_teeja_vrata_kaise_rakhen_vidhi_sahita
- https://granthvani.com/hi/katha/karva-chauth

## Maintenance
hi.js is a trusted language pack containing locale, UI strings, speech normalization, daily IDs, reading lines and per-story materials and steps. For a new locale provide the same interface, select the corresponding voice in speech.py, translate the HTML metadata and size labels, update the build and service worker lists and use separate cache and audio paths. Increment the cache version for releases. Validate pronunciation in the target region.

Offline reading uses a service worker. The home page download caches all fallback voice packets. Browser storage can be evicted. Favourites, supplies and settings are local. Voice search is optional and the browser may process spoken queries remotely. Device Hindi synthesis is preferred. eSpeak NG renders the synthetic Hindi fallback at build time with lameenc. No music or recording samples. Artwork generated for this project. Eczar subset under SIL OFL, see OFL.txt.

## QA
test.cjs verifies IDs, daily items, segment hygiene, search, ritual data and simulated offline routing. For manual regression check both phone widths 320 and 390, Hindi search, favourites, larger text, speed changes, repeat pauses, back navigation, supply checkboxes and full audio download. Verify real microphone recognition and offline playback in airplane mode on both iOS and Android before broad release.
