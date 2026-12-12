# Secret Surprise (Disney reveal)

A magical Christmas “secret app” for **Jasmine, Joey and Indie-Rose**: treasure-hunt password, family quiz, then a full-screen Santa reveal video (Walt Disney World, Florida — July 2027).

Works as:

- **Phones / tablets** — responsive web app (GitHub Pages) **or the same APK** sideloaded on Android
- **Fire TV** — that same APK (WebView wrapper): D-pad letter keyboard on TV, soft keyboard + portrait on phones

## Phone URL (GitHub Pages)

After this repo’s `main` branch deploys (workflow **Deploy GitHub Pages**):

**https://damianraine.github.io/disney_reveal/**

First-time setup on the repo:

1. GitHub → **Settings → Pages → Build and deployment → Source**: **GitHub Actions**
2. Merge to `main`; open the workflow run and confirm deployment.

Progress is saved in `localStorage` per device (reload may resume where you left off). Clear site data to start over.

## Fire TV APK

### Download

Every push to `main` publishes a rolling **continuous** release (same pattern as [NetSky](https://github.com/damianraine/netsky)):

**https://github.com/damianraine/disney_reveal/releases/download/continuous/disney-reveal.apk**

CI auto-bumps `versionCode` / `versionName` (see `.github/workflows/build.yml`). PR builds also upload the `disney-reveal-apk` artifact for testing.

Build locally:

```bash
./scripts/sync-web-to-firetv.sh
cd firetv && ./gradlew assembleRelease
# APK: firetv/app/build/outputs/apk/release/app-release.apk (signed sideload key)
```

### Install on Fire TV (sideload)

**Option A — Downloader app**

1. On Fire TV: install **Downloader** from the Amazon store.
2. Transfer the APK to accessible storage, or host it briefly on a private link.
3. In Downloader, open/install the APK. Allow **Apps from Unknown Sources** when prompted.
4. Find **Secret Surprise** on the home screen (leanback banner).

**Option B — `adb`**

1. Enable **Developer options** → **ADB debugging** on the Fire TV.
2. `adb connect <fire-tv-ip>:5555`
3. `adb install -r disney-reveal.apk`

**Android phone:** install the same `disney-reveal.apk` (unknown sources). If an older **unsigned** test build was installed, **uninstall it first** — the signed continuous builds use a new key and cannot upgrade in place.

### Approach & trade-offs

| Approach | Pros | Cons |
|----------|------|------|
| **Web + universal WebView APK (chosen)** | One APK + one UI for phone and Fire TV; GitHub Pages for browser users | Needs sideload; very strict mobile browsers may need an extra **Play reveal** tap if autoplay gesture chain breaks |
| Fully native Android TV | Best D-pad/media integration | Two codebases; slower to ship |
| Hosted URL inside WebView on TV | Smaller APK | Needs network on Christmas morning; more buffering risk |

The APK bundles the built web app under `assets/www/` (offline, including the ~34 MB video).

## App flow

1. Welcome — confirm FaceTime together  
2. Password — letters from the hunt spell the secret word (case-insensitive, trims spaces). **Letter tiles** for Fire TV remote; keyboard mode for phones.  
3. Three family questions (wrong → **Not quite!** + **10s** lockout)  
4. Wait for everyone — confirm together  
5. Full-screen reveal video with sound + **Replay**

**Password is not shown anywhere in the UI.**

## Reveal video

Segments are joined losslessly in-repo:

`web/public/assets/reveal.mp4` (~81.85 s, H.264/AAC 1080p, `+faststart`)

```bash
# Regenerate (requires ffmpeg)
ffmpeg -f concat -safe 0 -i concat-list.txt -c copy temp.mp4
ffmpeg -i temp.mp4 -c copy -movflags +faststart web/public/assets/reveal.mp4
```

## Development

```bash
cd web
npm install
npm run dev          # http://localhost:5173
VITE_BASE_PATH=/disney_reveal/ npm run build   # matches GitHub Pages
npm run preview

# Screenshots (preview must be running)
node scripts/capture-screenshots.mjs

# End-to-end smoke (includes 10s lockout wait)
node scripts/smoke-test.mjs
```

### D-pad / keyboard

All screens use focusable buttons with visible focus rings. **Enter** activates the focused control. **Back** on Fire TV maps to Escape (returns from video gate when not playing).

## Screenshots

See [`docs/screenshots/`](docs/screenshots/) (TV 1920×1080 and phone 390×844 for each step).

## Limitations

- APK is **unsigned** (fine for family sideload).
- No real Disney trademarks/art in the UI (text mention of Walt Disney World only in the video script).
- Video autoplay after the final confirm works on Fire TV and most mobile browsers; iOS/Safari may require the secondary **Play reveal** button if the browser drops the user-gesture chain across route changes.