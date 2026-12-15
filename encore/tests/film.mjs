import ff from "@ffmpeg-installer/ffmpeg";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
const dir = path.resolve("node_modules/.cache");
process.env.PLAYWRIGHT_BROWSERS_PATH = dir;
const folder = path.join(dir, "ffmpeg-1013");
fs.mkdirSync(folder, { recursive: true });
fs.mkdirSync("proof", { recursive: true });
fs.copyFileSync(
  ff.path,
  path.join(
    folder,
    process.platform === "win32" ? "ffmpeg-win64.exe" : "ffmpeg-linux",
  ),
);
const { chromium } = await import("playwright-core");
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const ctx = await b.newContext({
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: "proof", size: { width: 1920, height: 1080 } },
});
const p = await ctx.newPage(),
  v = p.video(),
  intro = !!process.env.INTRO;
let name = intro ? "opening" : "drive";
try {
  p.on("pageerror", console.error);
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 1000));
  });
  if (!intro)
    await p.addInitScript(() => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (out, ...args) {
        if (out instanceof AudioDestinationNode) {
          const dest = this.context.createMediaStreamDestination();
          connect.call(this, dest);
          const recorder = new MediaRecorder(dest.stream, {
            mimeType: "audio/webm;codecs=opus",
          });
          const bytes = [];
          recorder.ondataavailable = (e) => bytes.push(e.data);
          recorder.start();
          window.finishAudio = () =>
            new Promise((resolve) => {
              recorder.onstop = () => {
                let reader = new FileReader();
                reader.onload = () => resolve(reader.result.split(",")[1]);
                reader.readAsDataURL(new Blob(bytes));
              };
              recorder.stop();
            });
        }
        return connect.call(this, out, ...args);
      };
    });
  await p.goto(process.env.URL || "http://127.0.0.1:5201");
  await p.waitForSelector("main[data-ready]", { timeout: 25000 });
  await p.waitForTimeout(550);
  await p.screenshot({ path: "proof/" + name + ".png" });
  if (!intro) {
    await p.waitForTimeout(840);
    await p.locator(".sound").click();
    await p.waitForSelector(".sound[aria-pressed=true]");
  }
  await p.mouse.move(1012, 280, { steps: 15 });
  await p.waitForTimeout(440);
  await p.mouse.down();
  await p.waitForTimeout(850);
  await p.mouse.up();
  await p.waitForTimeout(410);
  let length = await p.evaluate(
    () => document.documentElement.scrollHeight - innerHeight,
  );
  let prev = 0;
  for (let f of intro
    ? [0.072, 0.16]
    : [
        0.078, 0.151, 0.25, 0.36, 0.47, 0.539, 0.596, 0.675, 0.747, 0.83, 0.893,
        1,
      ]) {
    await p.mouse.move(410 + f * 560, 421, { steps: 5 });
    let distance = Math.round(f * length) - prev,
      count = Math.round((225 * distance) / length) + 4;
    for (let j = 1; j <= count; j++) {
      await p.mouse.wheel(
        0,
        Math.round((j * distance) / count) -
          Math.round(((j - 1) * distance) / count),
      );
      await p.waitForTimeout(33);
    }
    await p.waitForTimeout(intro ? 420 : 950);
    if (f === 0.25) {
      const box = await p.locator(".marquee:visible").boundingBox();
      await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await p.waitForSelector("dialog[open]");
      await p.waitForTimeout(1600);
      await p.keyboard.press("Escape");
    }
    if (f === 0.36 || f === 0.675) {
      await p.mouse.move(610, 760);
      await p.mouse.down();
      await p.mouse.move(1500, 692, { steps: 41 });
      await p.waitForTimeout(480);
      await p.mouse.up();
    }
    prev += distance;
  }
  await p.waitForTimeout(1250);
  if (!intro)
    fs.writeFileSync(
      "proof/score.webm",
      Buffer.from(await p.evaluate(() => window.finishAudio()), "base64"),
    );
} finally {
  await ctx.close();
  await b.close();
}
const video = await v.path();
function encode(args, out) {
  let r = spawnSync(ff.path, [
    "-loglevel",
    "error",
    "-y",
    "-i",
    video,
    ...args,
    "proof/" + out,
  ]);
  if (r.status) throw Error(r.stderr.toString());
}
encode(
  [
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "ultrafast",
    "-crf",
    "20",
    "-movflags",
    "faststart",
  ],
  name + ".mp4",
);
encode(
  ["-vf", "fps=" + (intro ? 3 : 1) + ",scale=308:-1,tile=4x5", "-q:v", "2"],
  name + "-%02d.jpg",
);
if (!intro) {
  function length(file) {
    const duration = spawnSync(ff.path, ["-i", file])
      .stderr.toString()
      .match(/Duration: (\d+):(\d+):([\d.]+)/);
    if (duration)
      return 3600 * +duration[1] + 60 * +duration[2] + Number(duration[3]);
    const out = spawnSync(ff.path, [
      "-i",
      file,
      "-f",
      "null",
      "-",
    ]).stderr.toString();
    let times = [...out.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].at(-1);
    return +times[1] * 3600 + times[2] * 60 + Number(times[3]);
  }
  const delay = Math.max(
    0,
    length("proof/drive.mp4") - length("proof/score.webm") - 0.16,
  );
  let r = spawnSync(ff.path, [
    "-loglevel",
    "error",
    "-y",
    "-i",
    "proof/drive.mp4",
    "-itsoffset",
    delay.toFixed(3),
    "-i",
    "proof/score.webm",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "160k",
    "-movflags",
    "faststart",
    "proof/Encore.mp4",
  ]);
  if (r.status) throw Error(r.stderr.toString());
}
console.log(video);
