import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const url = process.env.URL || "http://127.0.0.1:4201";
fs.mkdirSync("dist-review", { recursive: true });
const report = {
  version: browser.version(),
  errors: [],
  checks: [],
  axe: {},
  layouts: [],
};
function pass(s) {
  console.log(s);
  report.checks.push(s);
}
async function inspect(p, name) {
  let r = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  report.axe[name] = r.violations.map((v) => [
    v.id,
    v.nodes.map((n) => n.target),
  ]);
  console.log(name, report.axe[name]);
}
try {
  let ctx = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    reducedMotion: "reduce",
    hasTouch: true,
  });
  let p = await ctx.newPage();
  p.on("pageerror", (e) => report.errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") report.errors.push(m.text().slice(0, 300));
  });
  await p.goto(url);
  await p.waitForSelector("canvas[data-complete]");
  let wait = async (pos) =>
    p.waitForFunction(
      (x) => Math.abs(+document.querySelector("main").dataset.p - x) < 0.002,
      pos,
      { timeout: 13000 },
    );
  await wait(0);
  assert.equal(await p.locator("#lobby").isVisible(), false);
  assert.equal(await p.locator("#lobby.quick.done").count(), 1);
  assert.equal(
    await p.evaluate(
      () =>
        performance
          .getEntriesByType("resource")
          .filter((e) => e.name.includes("/piano/")).length,
    ),
    0,
  );
  pass("Reduced motion skips reveal and piano waits for activation");
  await inspect(p, "house");
  await p.locator(".sound").click();
  await p.waitForSelector(".sound[aria-pressed=true]");
  assert.equal(
    await p.evaluate(
      () =>
        performance
          .getEntriesByType("resource")
          .filter((e) => e.name.includes("/piano/")).length,
    ),
    8,
  );
  await p.locator(".sound").click();
  assert.equal(await p.locator(".sound").getAttribute("aria-pressed"), "false");
  pass("Eight piano samples loaded and decoded. On and off controls worked.");
  const screen = async () => p.screenshot({ type: "jpeg" });
  await p.mouse.move(678, 376);
  let still = await screen();
  await p.mouse.down();
  await p.waitForTimeout(380);
  assert.ok(!still.equals(await screen()));
  await p.mouse.up();
  await p.waitForTimeout(450);
  assert.ok(still.equals(await screen()));
  pass("Press changes curtain and release restores reduced-motion frame");
  await p.keyboard.press("ArrowRight");
  await wait(0.25);
  await p.locator(".marquee:visible").tap();
  assert.ok(await p.getByText("View repository").isVisible());
  await p.keyboard.press("Escape");
  await p.keyboard.press("ArrowRight");
  await wait(0.36);
  await p.keyboard.press("ArrowLeft");
  await wait(0.25);
  pass("Forward and reverse arrows, project tap and Escape");
  await p.locator("header button:last-child").tap();
  await p.waitForSelector("dialog[open]");
  await p.getByRole("slider").fill("33");
  assert.equal(
    await p.getByRole("slider").getAttribute("aria-valuetext"),
    "33%",
  );
  await inspect(p, "program");
  await p.screenshot({ path: "dist-review/program.png" });
  assert.equal(await p.locator("article").count(), 6);
  await p.locator(".index button").nth(2).click();
  await wait(0.596);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(350);
  await wait(0.596);
  await p.setViewportSize({ width: 1366, height: 768 });
  await p.waitForTimeout(350);
  await wait(0.596);
  pass("Preserved position through portrait and landscape resize");
  await p.locator(".staff:visible").tap();
  await p.waitForSelector("dialog[open]");
  await p.locator(".return").click();
  await p.locator(".index button").last().click();
  await wait(1);
  assert.ok(await p.locator(".final a").first().isVisible());
  await p.locator(".mid").click();
  await wait(0);
  assert.equal(await p.locator("#lobby").isVisible(), false);
  pass("Program, all six articles, role details, finale links and replay");
  const poses = [0, 0.25, 0.36, 0.47, 0.596, 0.675, 0.747, 1];
  for (let [width, height] of [
    [320, 568],
    [568, 320],
    [667, 375],
    [360, 640],
    [720, 720],
    [1024, 768],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1366, 768],
    [2560, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(160);
    for (let pos of poses) {
      await p.evaluate(
        (v) =>
          scrollTo(
            0,
            (document.documentElement.scrollHeight - innerHeight) * v,
          ),
        pos,
      );
      await wait(pos);
      let issues = await p.evaluate(() => {
        const elements = [
          ...document.querySelectorAll(
            "header button, footer button, footer a, .cue:not([hidden]),.final:not([hidden]) a",
          ),
        ];
        let failures = [];
        for (let e of elements) {
          let r = e.getBoundingClientRect();
          if (
            r.x < 0 ||
            r.right > innerWidth + 1 ||
            r.y < 0 ||
            r.bottom > innerHeight + 1 ||
            r.width < 1
          )
            failures.push("outside " + e.innerText);
          for (let target of elements) {
            if (e === target) continue;
            let a = target.getBoundingClientRect();
            if (
              Math.min(r.right, a.right) > Math.max(r.left, a.left) + 1 &&
              Math.min(r.bottom, a.bottom) > Math.max(r.top, a.top) + 1
            )
              failures.push(
                "collision " + e.innerText + " vs " + target.innerText,
              );
          }
        }
        return failures;
      });
      if (issues.length) report.errors.push({ width, height, pos, issues });
    }
    report.layouts.push({ width, height, checked: poses.length });
    console.log(width, height);
  }
  await ctx.close();
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  p = await mobile.newPage();
  p.on("pageerror", (e) => report.errors.push(e.message));
  await p.goto(url);
  await p.waitForSelector("canvas[data-complete]");
  await p.waitForTimeout(1450);
  const session = await mobile.newCDPSession(p);
  const touch = async (type, y) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 190, y }] : [],
    });
  await touch("touchStart", 690);
  for (let y = 670; y > 90; y -= 40) {
    await touch("touchMove", y);
    await p.waitForTimeout(24);
  }
  await touch("touchEnd", 0);
  await p.waitForFunction(
    () => +document.querySelector("main").dataset.p > 0.035,
  );
  await p.locator("header button:first-child").tap();
  await wait(0);
  assert.equal(await p.locator("#lobby").isVisible(), false);
  await p.reload();
  await p.waitForSelector("#lobby.done.quick", { state: "attached" });
  pass("Emulated mobile swipe, animated reverse travel and repeat visit");
  await mobile.close();
  let fallback = await browser.newContext();
  p = await fallback.newPage();
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) {
      return t === "webgl2" ? null : original.call(this, t, ...a);
    };
  });
  await p.goto(url);
  await p.waitForSelector(".fallback");
  assert.equal(await p.locator(".fallback article").count(), 6);
  await inspect(p, "fallback");
  pass("No WebGL context shows the full program");
  assert.equal(report.errors.length, 0, JSON.stringify(report.errors));
  assert.deepEqual(Object.values(report.axe).flat(), []);
} finally {
  fs.writeFileSync("dist-review/report.json", JSON.stringify(report, null, 2));
  await browser.close();
}
