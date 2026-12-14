import test from "node:test";
import assert from "node:assert/strict";
import { analyzePixelData, buildExtrusionFaces, createVectorSvg, vectorizePixelData } from "../src/lib/imageEngine.js";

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

test("traces a solid rectangle into one closed contour", () => {
  const result = vectorizePixelData({ ...rgbaFromRows(["....", ".##.", ".##.", "...."]), threshold: 150 });
  assert.equal(result.foregroundPixels, 4);
  assert.equal(result.contours.length, 1);
  assert.equal(result.contours[0].length, 4);
  assert.match(result.pathData, /^M /);
});

test("keeps separated shapes as separate contours", () => {
  const result = vectorizePixelData({ ...rgbaFromRows(["#...#", ".....", "....."]), threshold: 150 });
  assert.equal(result.contours.length, 0, "isolated single pixels are intentionally filtered as noise");
  const larger = vectorizePixelData({ ...rgbaFromRows(["##..##", "##..##"]), threshold: 150 });
  assert.equal(larger.contours.length, 2);
});

test("threshold controls which pixels are foreground", () => {
  const pixels = { data: new Uint8ClampedArray([80, 80, 80, 255]), width: 1, height: 1 };
  assert.equal(vectorizePixelData({ ...pixels, threshold: 79 }).foregroundPixels, 0);
  assert.equal(vectorizePixelData({ ...pixels, threshold: 80 }).foregroundPixels, 1);
});

test("rejects malformed image data", () => {
  assert.throws(() => vectorizePixelData({ data: [], width: 2, height: 2 }), /RGBA/);
});

test("builds side faces for an extruded contour", () => {
  const faces = buildExtrusionFaces([[[0, 0], [4, 0], [4, 4], [0, 4]]], 10);
  assert.equal(faces.length, 4);
  assert.deepEqual(faces[0].points, [[0, 0], [4, 0], [14, -7], [10, -7]]);
});

test("retains a binary cutout mask matching the foreground pixel count", () => {
  const result = vectorizePixelData({ ...rgbaFromRows(["##", ".."]), threshold: 150 });
  assert.equal(result.mask.length, 4);
  assert.deepEqual(Array.from(result.mask), [1, 1, 0, 0]);
  assert.equal(result.mask.reduce((sum, value) => sum + value, 0), result.foregroundPixels);
});

test("exports a valid SVG document wrapper", () => {
  const vector = vectorizePixelData({ ...rgbaFromRows(["##", "##"]), threshold: 150 });
  const svg = createVectorSvg(vector);
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /<path d="M /);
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

test("automatic image sensing returns a refined foreground mask and quality metadata", () => {
  const result = analyzePixelData(rgbaFromRows(["....", ".##.", ".##.", "...."]));
  assert.equal(result.foregroundMask.length, 16);
  assert.ok(result.confidence >= 0 && result.confidence <= 99);
  assert.ok(result.coverage >= 0 && result.coverage <= 100);
  assert.ok(["BORDER COLOR", "GLOBAL CONTRAST", "GLOBAL CONTRAST FALLBACK"].includes(result.method));
});

test("vector result exposes a closed trajectory preview path", () => {
  const result = vectorizePixelData({ ...rgbaFromRows(["....", ".##.", ".##.", "...."]), threshold: 150 });
  assert.match(result.trajectoryPath, /^M .* Z$/);
});
