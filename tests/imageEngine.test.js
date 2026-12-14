import test from "node:test";
import assert from "node:assert/strict";
import { analyzePixelData, vectorizePixelData } from "../src/lib/imageEngine.js";

function rgbaFromRows(rows) {
  const height = rows.length;
  const width = rows[0].length;
  const data = new Uint8ClampedArray(width * height * 4);
  rows.forEach((row, y) => row.split("").forEach((value, x) => {
    const offset = (y * width + x) * 4;
    const shade = value === "#" ? 0 : 255;
    data[offset] = shade;
    data[offset + 1] = shade;
    data[offset + 2] = shade;
    data[offset + 3] = 255;
  }));
  return { data, width, height };
}

test("threshold controls which pixels are foreground", () => {
  const pixels = { data: new Uint8ClampedArray([80, 80, 80, 255]), width: 1, height: 1 };
  assert.equal(vectorizePixelData({ ...pixels, threshold: 79 }).foregroundPixels, 0);
  assert.equal(vectorizePixelData({ ...pixels, threshold: 80 }).foregroundPixels, 1);
});

test("rejects malformed image data", () => {
  assert.throws(() => vectorizePixelData({ data: [], width: 2, height: 2 }), /RGBA/);
});

test("retains a binary cutout mask matching the foreground pixel count", () => {
  const result = vectorizePixelData({ ...rgbaFromRows(["##", ".."]), threshold: 150 });
  assert.equal(result.mask.length, 4);
  assert.deepEqual(Array.from(result.mask), [1, 1, 0, 0]);
  assert.equal(result.mask.reduce((sum, value) => sum + value, 0), result.foregroundPixels);
});

test("automatically detects threshold and foreground polarity from image pixels", () => {
  const darkSubject = rgbaFromRows(["....", ".##.", ".##.", "...."]);
  const darkAnalysis = analyzePixelData(darkSubject);
  assert.equal(darkAnalysis.invert, false);
  assert.ok(darkAnalysis.threshold >= 0 && darkAnalysis.threshold <= 255);
  const lightSubject = rgbaFromRows(["####", "#..#", "#..#", "####"]);
  const lightAnalysis = analyzePixelData(lightSubject);
  assert.equal(lightAnalysis.invert, true);
});

test("supports light foreground masks against a dark background", () => {
  const result = vectorizePixelData({ ...rgbaFromRows(["####", "#..#", "#..#", "####"]), threshold: 127, invert: true });
  assert.equal(result.foregroundPixels, 4);
});

import { normalizeImageAdjustments } from "../src/lib/imageEditor.js";

test("normalizes image adjustments into safe slider bounds", () => {
  assert.deepEqual(normalizeImageAdjustments({ brightness: -20, contrast: 135, saturation: 260 }), {
    brightness: 0, contrast: 135, saturation: 200,
  });
});

test("uses neutral defaults for missing or invalid image adjustments", () => {
  assert.deepEqual(normalizeImageAdjustments({ brightness: "not-a-number" }), {
    brightness: 100, contrast: 100, saturation: 100,
  });
});
