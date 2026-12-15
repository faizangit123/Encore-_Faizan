# Encore

An interactive theater for Md Faizan. Everything from the first bank of upholstered seats to the final balcony is rendered inside the browser. The optional musical miniature “The House Breathes” is sequenced in Web Audio and performed from eight locally served piano samples.

## Run locally

Use Node.js 24 with npm. Open a terminal in the folder containing this README.

```sh
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:5201). To make and inspect the release, run the following in a separate terminal.

```sh
npm run build
npm run preview -- --port 4201 --strictPort
```

The [release preview](http://127.0.0.1:4201/) is local. The website is a static build. Serve the contents of dist at the root of an HTTP or HTTPS origin. Do not open index.html with a file URL. There is no database, external API, analytics service, access token or required environment variable. Configuration files for Vercel and Netlify are supplied. They point to the build command and dist directory. Use this directory as the project root. No deployment has been made.

## Controls

- Scroll, swipe vertically or use the left and right arrow keys. The middle control moves to the next stop. Replay takes the same path in reverse.
- Move the pointer to shift the viewpoint and lights. Press the stage or hold Space with focus on the document to part the drapes, move the clock hands or disturb the strings. In the orchestra, sweep horizontally with sound enabled to play more notes.
- Select a suspended shop sign or company credit for its program entry. The Program button also opens all information together. Tab cycles through the dialog. Escape closes it. The fan in the upper left returns to the beginning.
- Escape during preparation abbreviates the reveal when the scene is ready. Repeat visits within the same tab skip the entrance. Reduced motion follows the system setting and can be changed in Program. It stops idle animation, skips camera smoothing and preserves traversal and explicit presses.
- The score is opt-in. Adjust the playback level under Program → Volume. On the first activation, the browser decodes the piano samples. Headphones give the strongest stereo separation.
- If a WebGL2 context cannot be created, or if the device loses it, the accessible program replaces the stage. Retry reloads the page.

## Structure

| File | Responsibility |
| --- | --- |
| index.html | Immediate curtain and fan. The percentage uses weighted preparation milestones, not downloaded bytes. |
| src/main.jsx | React interface, route input, kinetic credits, program and fallback |
| src/playbill.js | Profile, dates, links, works, acts and stop positions |
| src/route.js | Reversible cubic camera path, responsive lens, pointer offsets |
| src/hall.js, src/silk.js | Theater, crystal and brass fittings, embroidered cloth deformation |
| src/material.js | Seeded instance batches, material variation and lighting |
| src/paper.js | Folding street, covered arcade, rotating clock and curling paper |
| src/orchestra.js | Late-loaded organ, keys, dome and individually animated strings |
| src/render.js | Shader preparation, depth, shading, bloom and adaptive resolution |
| src/music.js | Piano scheduling, stereo motion, convolved reflections and air |
| public/NOTICES.txt | Sample, font and runtime licenses |

The loader waits for local fonts, texture uploads and opening shader compilation. Later geometry is generated after the opening draw. Scene textures are generated in memory with mipmaps. There are no photographic texture files to compress. CSS uses local WOFF2 subsets and audio uses MP3. The production renderer chunk includes Three and exceeds Vite’s default 500 kB warning threshold before gzip. It is loaded separately from the React program. The geometry uses instancing and visibility gates. The renderer adjusts the pixel budget with sustained frame times, stops drawing when the page is hidden and only redraws on changes in reduced-motion mode.

## Reproduce the checks

The scripts use Playwright Core and a locally installed Microsoft Edge. Start the production preview first. Use Windows with Edge for the supplied recording helper. From PowerShell run

```powershell
$env:URL = 'http://127.0.0.1:4201'
npm test
node tests/speed.mjs
node tools/previz.mjs
$env:W = '1920'
$env:H = '1080'
$env:SIZE = '1920'
$env:PREFIX = 'desktop'
node tests/look.mjs 0 .25 .36 .47 .596 .675 .747 .83 1
node tests/film.mjs
```

The film tool records actual Edge output at 1920 × 1080, captures Web Audio through an additional recording destination and combines the tracks with FFmpeg. It needs disk space for intermediate files in proof. The recording is a review artifact and is never loaded into the site. The test utilities, including the FFmpeg helper, are development dependencies only. The delivered web build contains no encoder.

See RESEARCH.md, dist-review/report.json and proof/speed.json. Accessibility automation samples specific page states. Browser emulation does not certify physical phone performance or screen-reader compatibility. Frame rate results reflect the measured computer, browser, viewport and power settings. This is a monoscopic real-time stage with stylized materials, simulated light, analytical folds and stereo audio. It has no physical ride, haptic or stereoscopic hardware integration.
