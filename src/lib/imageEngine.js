const MAX_DIMENSION = 640;

function pointKey(point) {
  return `${point[0]},${point[1]}`;
}

function polygonArea(points) {
  let area = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    area += current[0] * next[1] - next[0] * current[1];
  }
  return Math.abs(area / 2);
}

function simplifyOrthogonalLoop(points) {
  if (points.length < 4) return points;
  return points.filter((point, index) => {
    const previous = points[(index - 1 + points.length) % points.length];
    const next = points[(index + 1) % points.length];
    return (previous[0] === point[0] && point[0] === next[0])
      || (previous[1] === point[1] && point[1] === next[1])
      ? false : true;
  });
}

function traceMask(mask, width, height) {
  const edges = [];
  const isOn = (x, y) => x >= 0 && y >= 0 && x < width && y < height && mask[y * width + x];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isOn(x, y)) continue;
      if (!isOn(x, y - 1)) edges.push({ a: [x, y], b: [x + 1, y] });
      if (!isOn(x + 1, y)) edges.push({ a: [x + 1, y], b: [x + 1, y + 1] });
      if (!isOn(x, y + 1)) edges.push({ a: [x + 1, y + 1], b: [x, y + 1] });
      if (!isOn(x - 1, y)) edges.push({ a: [x, y + 1], b: [x, y] });
    }
  }
  const starts = new Map();
  edges.forEach((edge, index) => {
    const key = pointKey(edge.a);
    if (!starts.has(key)) starts.set(key, []);
    starts.get(key).push(index);
  });
  const used = new Uint8Array(edges.length);
  const contours = [];
  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
    if (used[edgeIndex]) continue;
    const contour = [];
    let current = edgeIndex;
    const first = pointKey(edges[current].a);
    let guard = 0;
    while (!used[current] && guard <= edges.length) {
      guard += 1;
      const edge = edges[current];
      used[current] = 1;
      contour.push(edge.a);
      const endKey = pointKey(edge.b);
      if (endKey === first) break;
      const candidates = starts.get(endKey) ?? [];
      const next = candidates.find((candidate) => !used[candidate]);
      if (next === undefined) break;
      current = next;
    }
    const simplified = simplifyOrthogonalLoop(contour);
    if (simplified.length >= 4 && polygonArea(simplified) >= 2) contours.push(simplified);
  }
  return contours;
}

export function vectorizePixelData({ data, width, height, threshold = 150, invert = false, foregroundMask = null }) {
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
    if (foregroundMask ? foregroundMask[pixel] : (alpha > 0.08 && (invert ? composited > safeThreshold : composited <= safeThreshold))) {
      mask[pixel] = 1;
      foregroundPixels += 1;
    }
  }
  const contours = traceMask(mask, width, height);
  const pathData = contours.map((contour) => `M ${contour.map((point) => point.join(" ")).join(" L ")} Z`).join(" ");
  const longestContour = contours.reduce((best, contour) => {
    const perimeter = contour.reduce((sum, point, index) => {
      const next = contour[(index + 1) % contour.length];
      return sum + Math.hypot(next[0] - point[0], next[1] - point[1]);
    }, 0);
    return perimeter > best.perimeter ? { contour, perimeter } : best;
  }, { contour: [], perimeter: 0 }).contour;
  const trajectoryPath = longestContour.length ? `M ${longestContour.map((point) => point.join(" ")).join(" L ")} Z` : "";
  return { width, height, threshold: safeThreshold, invert, foregroundPixels, contours, pathData, trajectoryPath, mask };
}


function otsuThreshold(histogram, total) {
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
  return { threshold, variance: bestVariance };
}

function discardTinyRegions(mask, width, height, minimumArea = 3) {
  const visited = new Uint8Array(mask.length);
  const queue = new Uint32Array(mask.length);
  for (let index = 0; index < mask.length; index += 1) {
    if (!mask[index] || visited[index]) continue;
    let head = 0, tail = 0;
    queue[tail++] = index; visited[index] = 1;
    while (head < tail) {
      const current = queue[head++], x = current % width, y = Math.floor(current / width);
      const neighbors = [x > 0 ? current - 1 : -1, x + 1 < width ? current + 1 : -1, y > 0 ? current - width : -1, y + 1 < height ? current + width : -1];
      for (const next of neighbors) if (next >= 0 && mask[next] && !visited[next]) { visited[next] = 1; queue[tail++] = next; }
    }
    if (tail < minimumArea) for (let item = 0; item < tail; item += 1) mask[queue[item]] = 0;
  }
  return mask;
}

export function analyzePixelData({ data, width, height }) {
  if (!data || !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || data.length !== width * height * 4) throw new TypeError("Pixel data must contain width × height RGBA values.");
  const lightHist = new Uint32Array(256), distanceHist = new Uint32Array(256);
  let br = 0, bg = 0, bb = 0, borderCount = 0;
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
    const p = (y * width + x) * 4; br += data[p]; bg += data[p + 1]; bb += data[p + 2]; borderCount += 1;
  }
  br /= Math.max(1, borderCount); bg /= Math.max(1, borderCount); bb /= Math.max(1, borderCount);
  const light = new Uint8Array(width * height), distance = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const p = i * 4, a = data[p + 3] / 255;
    const r = data[p] * a + 255 * (1 - a), g = data[p + 1] * a + 255 * (1 - a), b = data[p + 2] * a + 255 * (1 - a);
    const lum = Math.round(r * 0.2126 + g * 0.7152 + b * 0.0722);
    const dist = Math.min(255, Math.round(Math.sqrt((r - br) ** 2 + (g - bg) ** 2 + (b - bb) ** 2) / Math.sqrt(3)));
    light[i] = lum; distance[i] = dist; lightHist[lum] += 1; distanceHist[dist] += 1;
  }
  const total = width * height, lightResult = otsuThreshold(lightHist, total), colorResult = otsuThreshold(distanceHist, total);
  const borderMean = Math.round(br * 0.2126 + bg * 0.7152 + bb * 0.0722), invert = borderMean <= lightResult.threshold;
  const colorSeparation = colorResult.threshold >= 12, foregroundMask = new Uint8Array(total);
  for (let i = 0; i < total; i += 1) foregroundMask[i] = colorSeparation ? Number(distance[i] > colorResult.threshold) : Number(invert ? light[i] > lightResult.threshold : light[i] <= lightResult.threshold);
  discardTinyRegions(foregroundMask, width, height, Math.max(3, Math.round(total * 0.000002)));
  let foregroundPixels = foregroundMask.reduce((sum, value) => sum + value, 0);
  let method = colorSeparation ? "BORDER COLOR" : "GLOBAL CONTRAST";
  if (foregroundPixels < total * 0.002 || foregroundPixels > total * 0.94) {
    foregroundMask.fill(0);
    for (let i = 0; i < total; i += 1) foregroundMask[i] = Number(invert ? light[i] > lightResult.threshold : light[i] <= lightResult.threshold);
    discardTinyRegions(foregroundMask, width, height, Math.max(3, Math.round(total * 0.000002)));
    foregroundPixels = foregroundMask.reduce((sum, value) => sum + value, 0); method = "GLOBAL CONTRAST FALLBACK";
  }
  const contrast = Math.round(Math.sqrt(Math.max(0, lightResult.variance) / Math.max(1, total)));
  const coverage = Math.round(foregroundPixels / Math.max(1, total) * 1000) / 10;
  const confidence = Math.max(0, Math.min(99, Math.round(contrast / 1.8 + (colorSeparation ? 12 : 0) - (coverage > 85 ? 18 : 0))));
  return { threshold: colorSeparation ? colorResult.threshold : lightResult.threshold, invert, borderMean, contrast, confidence, coverage, method, foregroundMask };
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
    const result = vectorizePixelData({ data: pixels.data, width, height, threshold: analysis.threshold, invert: analysis.invert, foregroundMask: threshold === null ? analysis.foregroundMask : null });
    result.analysis = { ...analysis, foregroundMask: undefined, mode: threshold === null ? "AUTO" : "MANUAL" };
    if (!result.contours.length) {
      throw new Error("No clear foreground shape was detected. Try an image with a more distinct subject and background.");
    }
    return result;
  } finally {
    bitmap.close();
  }
}

export function createVectorSvg(vector) {
  const path = vector.pathData || "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vector.width} ${vector.height}" width="${vector.width}" height="${vector.height}"><title>G Code Lab vector trace</title><path d="${path}" fill="#111827" fill-rule="evenodd" stroke="#111827" stroke-linejoin="round"/></svg>`;
}

export function buildExtrusionFaces(contours, depth = 18) {
  const offset = [depth, -Math.round(depth * 0.72)];
  const faces = [];
  contours.forEach((contour) => {
    for (let index = 0; index < contour.length; index += 1) {
      const a = contour[index];
      const b = contour[(index + 1) % contour.length];
      faces.push({
        kind: "side",
        points: [a, b, [b[0] + offset[0], b[1] + offset[1]], [a[0] + offset[0], a[1] + offset[1]]],
      });
    }
  });
  return faces;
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
