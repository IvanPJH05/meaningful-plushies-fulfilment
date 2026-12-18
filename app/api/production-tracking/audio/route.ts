import { NextResponse } from "next/server";
import { mobileServiceClient, requireMobileSession } from "../../../../lib/mobile-api";
import { voiceBackupFileName } from "../../../../lib/voice-file-name";
import { assertAudioMediaType, boundedAudioBytes, cachedBatchMp3, maxAudioSourceBytes } from "../../../../lib/batch-audio";
import { resolveBatchAudioSource } from "../../../../lib/batch-audio-source";
import type { Order } from "../../../../lib/types";
import { checkSpeakerCopy, copyLocation, sha } from "../../../../lib/speaker-copy";
import { isPacked } from "../../../../lib/speaker-batches";
export const runtime = "nodejs";
export const maxDuration = 120;

export function GET(request: Request) { return audio(request, false); }
export function POST(request: Request) { return audio(request, true); }

async function audio(request: Request, upload: boolean) {
  try {
    const session = await requireMobileSession(request);
    if (upload && session.role !== "admin") throw Error("WAREHOUSE_ACCESS_REQUIRED");
    const url = new URL(request.url), batchId = url.searchParams.get("id"), orderId = url.searchParams.get("orderId");
    if (!batchId || !orderId) return NextResponse.json({ error: "Choose a batch order." }, { status: 400 });
    const db = mobileServiceClient();
    const { data, error } = await db.from("production_items").select("stage,disposition,fulfilment_orders!inner(status,data)").eq("batch_id", batchId).eq("order_id", orderId).eq("disposition","active").maybeSingle();
    if (error || !data) return NextResponse.json({ error: "Order is not in this batch." }, { status: 404 });
    const order = (data.fulfilment_orders as unknown as { data: Order }).data;
    if (upload && isPacked(data as unknown as Parameters<typeof isPacked>[0])) {
      return NextResponse.json({error:"Already packed. No recording changed."},{status:409});
    }
    const source = await resolveBatchAudioSource(db, order, orderId);
    if (!source) return NextResponse.json({ code: "VOICE_NOT_UPLOADED", error: "Voice not uploaded" }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    let bytes: Buffer | null = null, type = "";
    const inline = source.match(/^data:([^;,]+)(?:;[^,]*)?;base64,([\s\S]+)$/i);
    if (inline) {
      type = inline[1].toLowerCase(); assertAudioMediaType(type);
      if (inline[2].length > Math.ceil(maxAudioSourceBytes / 3) * 4) throw new Error("The message file exceeds 50 MB. Attach a smaller file.");
      bytes = Buffer.from(inline[2], "base64");
    }
    else if (source.startsWith("supabase-storage:")) {
      const path = source.slice("supabase-storage:".length);
      if (!/^[0-9a-f-]{36}\/[A-Za-z0-9._-]+$/i.test(path)) throw new Error("Invalid audio path.");
      const result = await db.storage.from("customisation-audio").download(path);
      if (result.error || !result.data) throw new Error("Audio file could not be downloaded.");
      type = result.data.type || "application/octet-stream"; assertAudioMediaType(type);
      bytes = await boundedAudioBytes(result.data.stream());
    } else if (source) {
      const upstream = new URL(source, url.origin);
      const storageOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://joaoirpegnkexmktylop.supabase.co").origin;
      const local = upstream.origin === url.origin && (/^\/api\/customisation\/audio-download$/.test(upstream.pathname) || /^\/media-assets\/[a-f0-9]{64}\/original$/.test(upstream.pathname));
      const storage = upstream.origin === storageOrigin && /^\/storage\/v1\/object\/(public|sign)\/customisation-audio\//.test(upstream.pathname);
      if (!local && !storage) throw new Error("Attach an audio file to this order before downloading the batch.");
      const response = await fetch(upstream, { redirect: "error", signal: AbortSignal.timeout(30000) });
      if (!response.ok || !response.body) throw new Error("Audio file could not be downloaded.");
      type = (response.headers.get("content-type") ?? "").split(";")[0].toLowerCase(); assertAudioMediaType(type);
      if (Number(response.headers.get("content-length")) > maxAudioSourceBytes) throw new Error("The message file exceeds 50 MB. Attach a smaller file.");
      bytes = await boundedAudioBytes(response.body);
    }
    if (!bytes?.length) throw new Error("This order is missing a playable audio or video file.");
    const mp3 = await cachedBatchMp3(db, bytes);
    const name = voiceBackupFileName({ ...order, character: order.character ?? "" }, "mp3");
    const digest = sha(mp3);
    const headers = { "Cache-Control": "private, no-store", "X-Original-SHA256": digest };
    if (upload || url.searchParams.get("speaker") === "1") {
      const {folder,name:copy} = copyLocation(orderId,digest);
      const path = folder + "/" + copy;
      const bucket = db.storage.from("customisation-audio");
      if (upload) {
        if (request.headers.get("x-original-sha256") !== digest)
          return NextResponse.json({error:"Original changed. Download the current recording and enhance it again."},{status:409});
        if (request.headers.get("content-type") !== "audio/wav" || Number(request.headers.get("content-length")) > 4_000_000)
          return NextResponse.json({error:"Use a WAV under 4 MB."},{status:413});
        const candidate = Buffer.from(await request.arrayBuffer());
        await checkSpeakerCopy(mp3,candidate);
        const saved = await bucket.upload(path,candidate,{contentType:"audio/wav",upsert:false,cacheControl:"0"});
        if (saved.error && !/duplicate|already exists/i.test(saved.error.message))
          throw Error("Could not save the enhanced copy. Retry this order.");
        const read = await bucket.download(path);
        if (read.error || !read.data) throw Error("Could not verify the saved copy. Retry this order.");
        if (sha(Buffer.from(await read.data.arrayBuffer())) !== sha(candidate))
          return NextResponse.json({error:"A different enhanced copy already exists. Nothing replaced."},{status:409});
        return NextResponse.json({orderId,verified:true},{headers});
      }
      const listed = await bucket.list(folder,{search:copy,limit:1});
      if (listed.error) throw Error("Could not check for an enhanced copy.");
      if (listed.data.some(item=>item.name===copy)) {
        const read = await bucket.download(path);
        if (read.error || !read.data?.size) throw Error("Could not load the enhanced copy.");
        return new Response(read.data,{headers:{...headers,"Content-Type":"audio/wav","X-Speaker-Copy":"capcut"}});
      }
    }
    return new Response(new Uint8Array(mp3), { headers: { ...headers, "Content-Type": "audio/mpeg", "Content-Disposition": `attachment; filename="${name}"` } });
  } catch (error) { const message = error instanceof Error ? error.message : "Audio download failed."; return NextResponse.json({ error: message }, { status: message === "WAREHOUSE_ACCESS_REQUIRED" ? 403 : message === "SIGN_IN_REQUIRED" ? 401 : 400 }); }
}
