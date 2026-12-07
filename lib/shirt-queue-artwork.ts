import sharp from "sharp";
import { shirtTransfer } from "./shirt-print-batch";

const maxUpload = 3_500_000;
const sourceWidth = Math.round(shirtTransfer.width * 300 / 25.4);
const sourceHeight = Math.round(110 * 300 / 25.4);
const outputHeight = Math.round(shirtTransfer.height * 300 / 25.4);

type QueueArtwork = { artwork: Buffer } | { error: string; status: 400 | 413 };

export async function prepareQueuedShirtArtwork(request: Request, format: "jpeg" | "png"): Promise<QueueArtwork> {
  const reader = request.body?.getReader();
  if (!reader || Number(request.headers.get("content-length")) > maxUpload) {
    return { error: "The artwork is too large. Try a smaller photo.", status: 413 } as const;
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxUpload) {
        await reader.cancel();
        return { error: "The artwork is too large. Try a smaller photo.", status: 413 } as const;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  try {
    const image = sharp(Buffer.concat(chunks, size), { limitInputPixels: sourceWidth * sourceHeight });
    const metadata = await image.metadata();
    if (metadata.format !== format || metadata.width !== sourceWidth || metadata.height !== sourceHeight || metadata.orientation) {
      return { error: "The design has the wrong print dimensions. Resubmit from the customiser.", status: 400 } as const;
    }
    const artwork = await image.extract({ left: 0, top: Math.floor((sourceHeight - outputHeight) / 2), width: sourceWidth, height: outputHeight })
      .flatten({ background: "#fff" }).jpeg({ quality: 90, chromaSubsampling: "4:4:4" }).toBuffer();
    return { artwork } as const;
  } catch {
    return { error: "The uploaded artwork could not be read.", status: 400 } as const;
  }
}
