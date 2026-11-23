import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const url = pathToFileURL("index.html").href;
let browser;

before(async () => {
  browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium" });
});
after(() => browser?.close());

for (const [name, width] of [["desktop", 1280], ["mobile", 375]]) {
  test(`${name} layout`, async () => {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.setViewport({ width, height: 900 });
    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);

    const r = await page.evaluate(() => {
      const img = document.querySelector(".figure img").getBoundingClientRect();
      const h1 = document.querySelector("h1");
      const text = document.createRange();
      text.selectNodeContents(h1);
      const line = text.getBoundingClientRect();
      return {
        imgLoaded: document.querySelector(".figure img").naturalWidth > 0,
        overflow: document.documentElement.scrollWidth - innerWidth,
        fingertipY: img.top + img.height * 0.6032,
        titleMidY: line.top + line.height / 2,
        titleRight: line.right,
        imgLeft: img.left,
      };
    });

    // Fonts come from Google: offline runs fall back to system fonts, which is fine for these checks.
    assert.deepEqual(errors.filter((e) => !/fonts\.(googleapis|gstatic)/.test(e)), []);
    assert.ok(r.imgLoaded, "manicula.svg did not load");
    assert.ok(r.overflow <= 0, `horizontal scroll of ${r.overflow}px`);
    assert.ok(Math.abs(r.titleMidY - r.fingertipY) < 4, `title middle ${r.titleMidY} vs fingertip ${r.fingertipY}`);
    assert.ok(r.titleRight <= r.imgLeft, "title overlaps the figure");
    await page.close();
  });
}
