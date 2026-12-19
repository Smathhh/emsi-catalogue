import { Buffer } from "buffer";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as jpeg from "jpeg-js";

if (typeof globalThis.Buffer === "undefined") {
  globalThis.Buffer = Buffer;
}

export const SEUIL_FACE_ID = 0.72;

function cosinus(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return Math.max(0, dot / (Math.sqrt(normA) * Math.sqrt(normB)));
}

export async function extraireSignatureVisage(uri) {
  const smallRef = await ImageManipulator.manipulate(uri)
    .resize({ width: 32, height: 32 })
    .renderAsync();
  const small = await smallRef.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.9,
    base64: true,
  });

  const thumbRef = await ImageManipulator.manipulate(uri)
    .resize({ width: 240 })
    .renderAsync();
  const thumb = await thumbRef.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.6,
    base64: true,
  });

  if (!small.base64 || !thumb.base64) {
    throw new Error("Impossible de lire l'image capturée.");
  }

  const raw = jpeg.decode(Buffer.from(small.base64, "base64"), {
    useTArray: true,
  });
  const { data, width, height } = raw;

  // Région centrale du visage (ovale)
  const xMin = Math.min(6, Math.max(0, width - 1));
  const xMax = Math.min(25, width - 1);
  const yMin = Math.min(4, Math.max(0, height - 1));
  const yMax = Math.min(27, height - 1);

  const lums = [];
  const histR = new Array(8).fill(0);
  const histG = new Array(8).fill(0);
  const histB = new Array(8).fill(0);
  let nbPixels = 0;

  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      lums.push(lum);
      histR[Math.min(7, r >> 5)] += 1;
      histG[Math.min(7, g >> 5)] += 1;
      histB[Math.min(7, b >> 5)] += 1;
      nbPixels += 1;
    }
  }

  const moyenne = lums.reduce((s, v) => s + v, 0) / Math.max(1, lums.length);
  const variance =
    lums.reduce((s, v) => s + (v - moyenne) * (v - moyenne), 0) /
    Math.max(1, lums.length);
  const ecartType = Math.sqrt(variance);

  if (ecartType <= 8) {
    throw new Error(
      "Image trop sombre ou uniforme. Placez bien votre visage dans le cadre."
    );
  }

  // Grille 8x8 (64 valeurs) de luminance normalisée (z-score)
  const cropW = xMax - xMin + 1;
  const cropH = yMax - yMin + 1;
  const grille = [];
  for (let gy = 0; gy < 8; gy++) {
    const sy0 = yMin + Math.floor((gy * cropH) / 8);
    const sy1 = Math.max(sy0 + 1, yMin + Math.floor(((gy + 1) * cropH) / 8));
    for (let gx = 0; gx < 8; gx++) {
      const sx0 = xMin + Math.floor((gx * cropW) / 8);
      const sx1 = Math.max(sx0 + 1, xMin + Math.floor(((gx + 1) * cropW) / 8));
      let somme = 0;
      let count = 0;
      for (let y = sy0; y < sy1 && y <= yMax; y++) {
        for (let x = sx0; x < sx1 && x <= xMax; x++) {
          const idx = (y * width + x) * 4;
          somme += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          count += 1;
        }
      }
      const val = count > 0 ? somme / count : moyenne;
      grille.push(Number(((val - moyenne) / ecartType).toFixed(4)));
    }
  }

  // Histogrammes R, G, B normalisés (3x8 = 24 valeurs)
  const hist = [...histR, ...histG, ...histB].map((c) =>
    Number((c / Math.max(1, nbPixels)).toFixed(4))
  );

  return {
    facePhoto: `data:image/jpeg;base64,${thumb.base64}`,
    faceSignature: [...grille, ...hist],
  };
}

export function comparerVisages(sigA, sigB) {
  if (!Array.isArray(sigA) || !Array.isArray(sigB) || sigA.length !== 88 || sigB.length !== 88) {
    return 0;
  }
  const simLum = cosinus(sigA.slice(0, 64), sigB.slice(0, 64));
  const simCol = cosinus(sigA.slice(64, 88), sigB.slice(64, 88));
  return 0.65 * simLum + 0.35 * simCol;
}
