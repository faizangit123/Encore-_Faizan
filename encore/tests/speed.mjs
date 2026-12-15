import { chromium } from "playwright-core";
import fs from "node:fs";
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const page = await b.newPage({ viewport: { width: 1536, height: 864 } });
const report = { browser: b.version(), viewport: "1536x864", runs: [] };
page.on("pageerror", console.error);
try {
  await page.goto(process.env.URL || "http://127.0.0.1:4201");
  await page.waitForSelector("main[data-ready]");
  report.openingMs = await page.evaluate(() => Math.round(performance.now()));
  await page.waitForSelector("canvas[data-complete]");
  report.gpu = await page.evaluate(() => {
    let g = document.querySelector("canvas").getContext("webgl2");
    let d = g.getExtension("WEBGL_debug_renderer_info");
    return d
      ? g.getParameter(d.UNMASKED_RENDERER_WEBGL)
      : g.getParameter(g.RENDERER);
  });
  console.log(report);
  for (let pos of [0, 0.36, 0.61, 1]) {
    await page.evaluate(
      (p) =>
        scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)),
      pos,
    );
    await page.waitForFunction(
      (p) => Math.abs(+document.querySelector("main").dataset.p - p) < 0.002,
      pos,
    );
    await page.waitForTimeout(pos === 0 ? 2800 : 420);
    const result = await page.evaluate(async (p) => {
      let canvas = document.querySelector("canvas"),
        frames = [];
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      let start = await frame(),
        t = start;
      while (t - start < 3200) {
        let now = await frame();
        frames.push(now - t);
        t = now;
      }
      frames.sort((a, b) => a - b);
      return {
        p,
        frames: frames.length,
        meanFPS: +((1000 * frames.length) / (t - start)).toFixed(1),
        p95FrameMs: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
        buffer: [canvas.width, canvas.height],
      };
    }, pos);
    report.runs.push(result);
    console.log(result);
  }
  report.traverse = await page.evaluate(async () => {
    const root = document.querySelector("main");
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    let start = await frame(),
      t = start,
      frames = [],
      progress = [];
    const length = document.documentElement.scrollHeight - innerHeight;
    while (t - start < 8600) {
      scrollTo(0, length * Math.max(0, 1 - (t - start) / 8000));
      const now = await frame();
      frames.push(now - t);
      progress.push(+root.dataset.p);
      t = now;
    }
    frames.sort((a, b) => a - b);
    return {
      frames: frames.length,
      seconds: (t - start) / 1000,
      meanFPS: +((frames.length * 1000) / (t - start)).toFixed(1),
      p95FrameMs: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
      distinctPositions: new Set(progress).size,
      from: progress[0],
      to: progress.at(-1),
    };
  });
  console.log(report.traverse);
  fs.mkdirSync("proof", { recursive: true });
  fs.writeFileSync("proof/speed.json", JSON.stringify(report, null, 2));
} finally {
  await b.close();
}
