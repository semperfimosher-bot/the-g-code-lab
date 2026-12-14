export function normalizeImageAdjustments(settings = {}) {
  const clamp = (value) => Math.min(200, Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 100));
  return {
    brightness: clamp(settings.brightness ?? 100),
    contrast: clamp(settings.contrast ?? 100),
    saturation: clamp(settings.saturation ?? 100),
  };
}

export async function renderAdjustedPng(blob, settings = {}) {
  if (!(blob instanceof Blob) || !blob.type.startsWith("image/")) {
    throw new TypeError("Choose an image to export.");
  }
  if (typeof createImageBitmap !== "function") {
    throw new Error("This browser does not support local image editing.");
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create an image export canvas.");
    const adjusted = normalizeImageAdjustments(settings);
    context.filter = `brightness(${adjusted.brightness}%) contrast(${adjusted.contrast}%) saturate(${adjusted.saturation}%)`;
    context.drawImage(bitmap, 0, 0);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not export the edited PNG.")), "image/png");
    });
  } finally {
    bitmap.close();
  }
}
