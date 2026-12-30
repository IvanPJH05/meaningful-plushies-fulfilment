import { degrees, PDFDocument, PrintScaling, rgb, StandardFonts } from "pdf-lib";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const points = (mm: number) => mm * 72 / 25.4;
export const shirtTransfer = { width: 164, height: 80, gutter: 7 };
const tileWidth = shirtTransfer.width + shirtTransfer.gutter * 2;
const tileHeight = shirtTransfer.height + shirtTransfer.gutter * 2;
export const shirtBatchSizes = { A4: 3, A1: 27 } as const;
export type ShirtPaper = keyof typeof shirtBatchSizes;
export type ShirtBatchItem = { id: string; artwork: Uint8Array; creator?: boolean; orderNumber?:string; reference?: string };

export function shirtTestReference(id: string, creator = false) {
  return `${creator ? "VIP" : "TEST"}-${id.slice(0, 12).replaceAll("-", "").toUpperCase()}`;
}
export function shirtPrintReference(item:Pick<ShirtBatchItem,"id"|"creator"|"orderNumber"|"reference">){
  const reference=item.reference || shirtTestReference(item.id,item.creator);
  const order=item.orderNumber?.trim().replace(/^#/,"");
  return order?`ORDER #${order.replace(/[^\x20-\x7e]/g,"?")} | ${reference}`:reference;
}

export function shirtPageLayout(paper: ShirtPaper) {
  const [width, height] = paper === "A1" ? [594, 841] : [210, 297];
  const rows = paper === "A1" ? [6, 6, 6, 6, 3] : [1, 1, 1];
  const stackHeight = paper === "A1" ? 4 * tileWidth + tileHeight : 3 * tileHeight;
  let top = (height - stackHeight) / 2;
  const slots = rows.flatMap((columns, index) => {
    const rotated = paper === "A1" && index < 4;
    const [w, h] = rotated ? [tileHeight, tileWidth] : [tileWidth, tileHeight];
    const row = Array.from({ length: columns }, (_, column) => ({
      x: (width - columns * w) / 2 + column * w, top, rotated, width: w, height: h,
    }));
    top += h;
    return row;
  });
  return { width, height, slots };
}

export async function createShirtBatchPdf(items: ShirtBatchItem[], paper: ShirtPaper) {
  if (!items.length) throw new Error("Select at least one design.");
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Shirt customisation test batch · ${paper}`);
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const logo = await pdf.embedPng(await sharp(await readFile(path.join(process.cwd(), "public/shirt-test/assets/meaningful-plushies-logo.webp"))).rotate(90).png().toBuffer());
  const { width, height, slots } = shirtPageLayout(paper);
  for (let index = 0; index < items.length; index += slots.length) {
    const page = pdf.addPage([points(width), points(height)]);
    for (const [position, item] of items.slice(index, index + slots.length).entries()) {
      const slot = slots[position];
      const map = (x: number, y: number) => slot.rotated
        ? { x: points(slot.x + tileHeight - y), y: points(height - slot.top - x) }
        : { x: points(slot.x + x), y: points(height - slot.top - y) };
      const line = (x1: number, y1: number, x2: number, y2: number) => page.drawLine({
        start: map(x1, y1), end: map(x2, y2), thickness: points(.25), color: rgb(0, 0, 0),
      });
      const image = await pdf.embedJpg(item.artwork);
      if (image.width !== Math.round(shirtTransfer.width * 300 / 25.4) || image.height !== Math.round(shirtTransfer.height * 300 / 25.4)) {
        throw new Error("This saved shirt uses an unsupported print layout. Review it before replacing its logo.");
      }
      page.drawImage(image, {
        ...map(7, 87), width: points(shirtTransfer.width), height: points(shirtTransfer.height),
        rotate: degrees(slot.rotated ? -90 : 0),
      });
      // Replace only the fixed back-logo area at print time. The saved customer
      // artwork and embedded JPEG remain unchanged, including photos and text.
      const logoWidth = 30.4 * 265 / 900, logoHeight = 30.4;
      const logoLeft = 7 + 69 - 80 * .135 - logoWidth / 2;
      const logoTop = 7 + 40 - logoHeight / 2;
      const pad = .3;
      page.drawRectangle({
        ...map(logoLeft-pad, logoTop+logoHeight+pad),
        width: points(logoWidth+2*pad), height: points(logoHeight+2*pad),
        rotate: degrees(slot.rotated ? -90 : 0), color: rgb(1,1,1),
      });
      page.drawImage(logo, {
        ...map(logoLeft, logoTop+logoHeight),
        width: points(logoWidth), height: points(logoHeight),
        rotate: degrees(slot.rotated ? -90 : 0),
      });
      for (const x of [7, 76, 86, 171]) {
        line(x, 2, x, 5);
        line(x, 89, x, 92);
      }
      for (const y of [7, 87]) {
        line(2, y, 5, y);
        line(173, y, 176, y);
      }
      const reference = shirtPrintReference(item);
      const referenceSize = Math.min(points(3.5),points(76)/font.widthOfTextAtSize(reference,1));
      const mmPerPoint = 25.4 / 72;
      const referenceWidth = font.widthOfTextAtSize(reference, referenceSize) * mmPerPoint;
      const referenceHeight = font.heightAtSize(referenceSize, { descender: false }) * mmPerPoint;
      page.drawText(reference, {
        ...map((76 + 86 - referenceHeight) / 2, (7 + 87 - referenceWidth) / 2),
        size: referenceSize, font,
        rotate: degrees(slot.rotated ? -180 : -90), color: rgb(0, 0, 0),
      });
    }
  }
  return pdf.save();
}
