const MAX_DIMENSION = 1024;

export function vectorizePixelData({ data, width, height, threshold = 150, invert = false }) {
  if (!data || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || data.length !== width * height * 4) {
    throw new TypeError("Pixel data must contain width × height RGBA values.");
  }
  const safeThreshold = Math.max(0, Math.min(255, Number(threshold)));
  const mask = new Uint8Array(width * height);
  let foregroundPixels = 0;
  for (let pixel = 0; pixel < mask.length; pixel += 1) {
    const offset = pixel * 4;
    const alpha = data[offset + 3] / 255;
    const luminance = (data[offset] * 0.2126 + data[offset + 1] * 0.7152 + data[offset + 2] * 0.0722);
    const composited = luminance * alpha + 255 * (1 - alpha);
    if (alpha > 0.08 && (invert ? composited > safeThreshold : composited <= safeThreshold)) {
      mask[pixel] = 1;
      foregroundPixels += 1;
    }
  }
  return { width, height, threshold: safeThreshold, invert, foregroundPixels, mask };
}


export function analyzePixelData({ data, width, height }) {
  if (!data || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || data.length !== width * height * 4) throw new TypeError("Pixel data must contain width × height RGBA values.");
  const histogram = new Uint32Array(256);
  let borderTotal = 0;
  let borderCount = 0;
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const offset = (y * width + x) * 4;
    const alpha = data[offset + 3] / 255;
    const value = Math.round((data[offset] * 0.2126 + data[offset + 1] * 0.7152 + data[offset + 2] * 0.0722) * alpha + 255 * (1 - alpha));
    histogram[value] += 1;
    if (x === 0 || y === 0 || x === width - 1 || y === height - 1) { borderTotal += value; borderCount += 1; }
  }
  const total = width * height;
  let weightedTotal = 0;
  for (let i = 0; i < 256; i += 1) weightedTotal += i * histogram[i];
  let backgroundWeight = 0, backgroundSum = 0, bestVariance = -1, threshold = 127;
  for (let i = 0; i < 255; i += 1) {
    backgroundWeight += histogram[i];
    if (!backgroundWeight) continue;
    const foregroundWeight = total - backgroundWeight;
    if (!foregroundWeight) break;
    backgroundSum += i * histogram[i];
    const meanBackground = backgroundSum / backgroundWeight;
    const meanForeground = (weightedTotal - backgroundSum) / foregroundWeight;
    const variance = backgroundWeight * foregroundWeight * (meanBackground - meanForeground) ** 2;
    if (variance > bestVariance) { bestVariance = variance; threshold = i; }
  }
  const borderMean = borderTotal / Math.max(1, borderCount);
  return { threshold, invert: borderMean <= threshold, borderMean: Math.round(borderMean), contrast: Math.round(Math.sqrt(Math.max(0, bestVariance) / Math.max(1, total))) };
}

export async function processImageBlob(blob, { threshold = null, maxDimension = MAX_DIMENSION } = {}) {
  if (!(blob instanceof Blob) || !blob.type.startsWith("image/")) {
    throw new TypeError("Choose a supported image file to generate geometry.");
  }
  if (typeof createImageBitmap !== "function") {
    throw new Error("This browser does not support local image decoding. Try a current version of Chrome, Edge, or Firefox.");
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Could not create an image-processing canvas.");
    context.drawImage(bitmap, 0, 0, width, height);
    const pixels = context.getImageData(0, 0, width, height);
    const analysis = analyzePixelData({ data: pixels.data, width, height });
    const result = vectorizePixelData({ data: pixels.data, width, height, threshold: threshold ?? analysis.threshold, invert: threshold === null ? analysis.invert : false });
    result.analysis = { ...analysis, mode: threshold === null ? "AUTO" : "MANUAL" };
    if (!result.foregroundPixels) {
      throw new Error("No clear foreground shape was detected. Try an image with a more distinct subject and background.");
    }
    return result;
  } finally {
    bitmap.close();
  }
}

export async function createCutoutPng(blob, vector) {
  if (!(blob instanceof Blob) || !vector?.mask || vector.mask.length !== vector.width * vector.height) {
    throw new TypeError("A processed image and matching cutout mask are required.");
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = vector.width;
    canvas.height = vector.height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Could not create a cutout export canvas.");
    context.drawImage(bitmap, 0, 0, vector.width, vector.height);
    const pixels = context.getImageData(0, 0, vector.width, vector.height);
    for (let index = 0; index < vector.mask.length; index += 1) {
      pixels.data[index * 4 + 3] = vector.mask[index] ? pixels.data[index * 4 + 3] : 0;
    }
    context.putImageData(pixels, 0, 0);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not export the transparent cutout PNG.")), "image/png");
    });
  } finally {
    bitmap.close();
  }
}
