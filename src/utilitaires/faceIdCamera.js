import { Buffer } from "buffer";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as jpeg from "jpeg-js";

if (typeof globalThis.Buffer === "undefined") {
  globalThis.Buffer = Buffer;
}

export const SEUIL_FACE_ID = 0.72;

export function estModeleVisageValide(sig) {
  return Boolean(
    sig &&
      typeof sig === "object" &&
      sig.version === 2 &&
      Array.isArray(sig.samples) &&
      sig.samples.length > 0 &&
      sig.moyenne &&
      Array.isArray(sig.moyenne.patch16) &&
      Array.isArray(sig.moyenne.zones16) &&
      Array.isArray(sig.moyenne.cbcr24)
  );
}

function signedCosine(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(vecA.length, vecB.length);
  for (let i = 0; i < len; i++) {
    const a = vecA[i];
    const b = vecB[i];
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function correlationPatchDecale(patchA, patchB) {
  // Fenêtre centrale 12x12 glissée de -2 à +2 pixels sur le patch 16x16
  let bestCorr = -1;
  const size = 16;
  const win = 12;
  const base = 2;

  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      let sumA = 0;
      let sumB = 0;
      const n = win * win;

      for (let y = 0; y < win; y++) {
        const ay = base + y;
        const by = base + y + dy;
        for (let x = 0; x < win; x++) {
          const ax = base + x;
          const bx = base + x + dx;
          sumA += patchA[ay * size + ax];
          sumB += patchB[by * size + bx];
        }
      }

      const meanA = sumA / n;
      const meanB = sumB / n;
      let cov = 0;
      let varA = 0;
      let varB = 0;

      for (let y = 0; y < win; y++) {
        const ay = base + y;
        const by = base + y + dy;
        for (let x = 0; x < win; x++) {
          const da = patchA[ay * size + (base + x)] - meanA;
          const db = patchB[by * size + (base + x + dx)] - meanB;
          cov += da * db;
          varA += da * da;
          varB += db * db;
        }
      }

      if (varA > 0 && varB > 0) {
        const corr = cov / Math.sqrt(varA * varB);
        if (corr > bestCorr) {
          bestCorr = corr;
        }
      }
    }
  }

  return bestCorr < -1 ? 0 : (bestCorr + 1) / 2;
}

function moyenneVecteurs(vecteurs) {
  const len = vecteurs[0].length;
  const res = new Array(len).fill(0);
  for (const vec of vecteurs) {
    for (let i = 0; i < len; i++) {
      res[i] += vec[i];
    }
  }
  return res.map((v) => Number((v / vecteurs.length).toFixed(4)));
}

function calculerGrilleLuminance(data, width, xMin, yMin, cropW, cropH, gridSize, moyenne, ecartType) {
  const grille = [];
  for (let gy = 0; gy < gridSize; gy++) {
    const sy0 = yMin + Math.floor((gy * cropH) / gridSize);
    const sy1 = Math.max(sy0 + 1, yMin + Math.floor(((gy + 1) * cropH) / gridSize));
    for (let gx = 0; gx < gridSize; gx++) {
      const sx0 = xMin + Math.floor((gx * cropW) / gridSize);
      const sx1 = Math.max(sx0 + 1, xMin + Math.floor(((gx + 1) * cropW) / gridSize));
      let somme = 0;
      let count = 0;
      for (let y = sy0; y < sy1; y++) {
        for (let x = sx0; x < sx1; x++) {
          const idx = (y * width + x) * 4;
          somme += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
          count += 1;
        }
      }
      const val = count > 0 ? somme / count : moyenne;
      grille.push(Number(((val - moyenne) / ecartType).toFixed(4)));
    }
  }
  return grille;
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

  // Zone centrale 24x24 (x: 4..27, y: 4..27)
  const xMin = Math.min(4, Math.max(0, width - 1));
  const xMax = Math.min(27, width - 1);
  const yMin = Math.min(4, Math.max(0, height - 1));
  const yMax = Math.min(27, height - 1);
  const cropW = xMax - xMin + 1;
  const cropH = yMax - yMin + 1;

  const lums = [];
  const histCb = new Array(12).fill(0);
  const histCr = new Array(12).fill(0);
  let nbPixels = 0;

  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const idx = (y * width + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
      lums.push(lum);
      const binCb = Math.max(0, Math.min(11, Math.floor((cb / 256) * 12)));
      const binCr = Math.max(0, Math.min(11, Math.floor((cr / 256) * 12)));
      histCb[binCb] += 1;
      histCr[binCr] += 1;
      nbPixels += 1;
    }
  }

  const moyenne = lums.reduce((s, v) => s + v, 0) / Math.max(1, lums.length);
  const variance =
    lums.reduce((s, v) => s + (v - moyenne) * (v - moyenne), 0) /
    Math.max(1, lums.length);
  const ecartType = Math.sqrt(variance);

  if (ecartType <= 6) {
    throw new Error(
      "Image trop sombre ou uniforme. Assurez-vous que la caméra est dégagée."
    );
  }

  const patch16 = calculerGrilleLuminance(
    data,
    width,
    xMin,
    yMin,
    cropW,
    cropH,
    16,
    moyenne,
    ecartType
  );
  const zones16 = calculerGrilleLuminance(
    data,
    width,
    xMin,
    yMin,
    cropW,
    cropH,
    4,
    moyenne,
    ecartType
  );
  const cbcr24 = [...histCb, ...histCr].map((c) =>
    Number((c / Math.max(1, nbPixels)).toFixed(4))
  );

  return {
    facePhoto: `data:image/jpeg;base64,${thumb.base64}`,
    sample: { patch16, zones16, cbcr24 },
  };
}

export function creerModeleVisage(samples) {
  if (!Array.isArray(samples) || samples.length === 0) {
    throw new Error("Aucun échantillon facial fourni.");
  }
  const moyenne = {
    patch16: moyenneVecteurs(samples.map((s) => s.patch16)),
    zones16: moyenneVecteurs(samples.map((s) => s.zones16)),
    cbcr24: moyenneVecteurs(samples.map((s) => s.cbcr24)),
  };
  return {
    version: 2,
    samples,
    moyenne,
  };
}

function comparerSamples(sampleA, sampleB) {
  const simPatch = correlationPatchDecale(sampleA.patch16, sampleB.patch16);
  const simZones = (signedCosine(sampleA.zones16, sampleB.zones16) + 1) / 2;
  const simColor = Math.max(0, signedCosine(sampleA.cbcr24, sampleB.cbcr24));
  return 0.45 * simPatch + 0.25 * simZones + 0.3 * simColor;
}

export function comparerModeleVisage(liveSample, modele) {
  if (!liveSample || !estModeleVisageValide(modele)) {
    return 0;
  }
  let meilleurScore = comparerSamples(liveSample, modele.moyenne);
  for (const sample of modele.samples) {
    const score = comparerSamples(liveSample, sample);
    if (score > meilleurScore) {
      meilleurScore = score;
    }
  }
  return Math.max(0, Math.min(1, meilleurScore));
}
