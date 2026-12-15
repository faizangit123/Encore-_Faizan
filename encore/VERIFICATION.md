# Release checks

Tests ran on the local production preview under Windows in Microsoft Edge 159.0.4402.55, using Playwright Core. No public host was used.

## Performance

The final performance run used a 1536 × 864 viewport on AMD Radeon Graphics through ANGLE D3D11. The first ready marker was observed after 1.614 seconds, measured from navigation on localhost in a fresh browser context. This is one observation. It excludes the remaining curtain reveal and is not a network benchmark.

| Position | Mean browser frames/s | 95th percentile interval |
| --- | ---: | ---: |
| House lights | 110.6 | 16.6 ms |
| Clock street | 120.0 | 8.5 ms |
| Orchestra | 95.9 | 16.7 ms |
| Curtain call | 98.5 | 16.7 ms |
| Continuous reverse scroll | 95.4 | 16.7 ms |

The four stationary samples covered about 3.2 seconds each with idle motion active. The drawing buffer was 1766 × 993. The reverse scroll sampled 821 requestAnimationFrame callbacks and 814 distinct camera progress values over 8.608 seconds. These are browser scheduling measurements, not display scan-out measurements. See proof/speed.json and tests/speed.mjs.

## Interaction and accessibility

- The production build completed. Vite issued a size advisory for the 592 kB renderer chunk, approximately 153 kB compressed.
- The interaction test passed with no captured application errors. It checked motion preference, a changed and restored frame under pointer press, forward and backward navigation, project tap, dialog dismissal, the role entry, the index, replay, a touch swipe and the abbreviated repeat entrance.
- Eight piano files loaded only after activation and decoded successfully. The captured stereo output measured −26.8 dB mean and −11.4 dB peak before the review copy's level adjustment. Sound quality on different speakers was not tested.
- Bounding boxes for controls and visible entries were checked at eight positions per viewport for 320 × 568, 390 × 844, 844 × 390, 768 × 1024, 1366 × 768 and 2560 × 1080. No collisions or out-of-bounds controls were reported.
- Automated axe checks tagged WCAG 2.0/2.1 A and AA found no violations in the opening, full program and simulated WebGL-disabled fallback. This is not a full manual accessibility audit. Contrast on moving backgrounds can vary. No physical phone, headset, assistive technology, Safari or Firefox test was performed.
- The notebook and original blocking sheet document the initial production pass. The opening was recorded before the remaining chapters were built. A second 1920 × 1080 recording covers the complete path and interaction with the program. I examined frames extracted from the recordings, including samples at one-second intervals across the journey, and reviewed desktop, ultrawide and portrait stills. The full-journey capture preceded final accessible-name cleanup. The stills use deterministic reduced-motion poses.
- The review video is a 25 fps capture. The browser's empty pre-navigation frames were removed and the Web Audio capture was aligned to activation, raised by 3 dB and faded at the end. Timing is approximate. The recording is not used by the application.

## Boundaries

Real-time simulated lighting, depth effects, procedural surfaces and deformed geometry give the production a theatrical miniature aesthetic. There is no claim of cinematic photorealism, physical 4DX, a measured improvement over the references, or 60 fps on every device. No offline GPU bake or Houdini simulation was used. The fallback preserves the program, not the complete 3D route.

The in-app browser exposed residual curtain bands after preparation. The release hides the loader after the reveal and hides it immediately on abbreviated entry. The full interaction test passed again with an additional visibility assertion, and I visually verified the repaired preview. The performance profile and film predate this loader cleanup.
