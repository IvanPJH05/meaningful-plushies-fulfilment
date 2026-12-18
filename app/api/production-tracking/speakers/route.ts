import { NextResponse } from "next/server";
import { context, failure, headers, PairingError } from "@/lib/certificate-cards-server";
import { isPacked, speakerSummary, type SpeakerBatch, type SpeakerOrder } from "@/lib/speaker-batches";
import { compactOrderLabel } from "@/lib/table-layout";
import { voiceBackupFileName } from "@/lib/voice-file-name";

type Item = {
  order_id: string;
  disposition: string;
  stage: string;
  fulfilment_orders: {
    status: string;
    order_number: string;
    character?: string;
    salesChannel?: "shopify" | "tiktok";
    setIndicator?: string;
    audioRevision: string;
  } | null;
};

export async function GET(request: Request) {
  try {
    const {client,session} = await context(request);
    const params = new URL(request.url).searchParams;
    const batch = params.get("batch");
    if (batch) {
      if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(batch)) throw new PairingError("Invalid batch.");
      // Same order as the speaker tags and voice ZIP. No recordings, contact
      // details, or labels are bundled with this lookup.
      const {data,error} = await client.from("production_items")
        .select("order_id,stage,disposition,fulfilment_orders(status,order_number,character:data->>character,salesChannel:data->>salesChannel,setIndicator:data->>setIndicator,audioRevision:packing_audio_revision)")
        .eq("batch_id",batch).eq("disposition","active").order("order_id");
      if (error) throw error;
      const orders: SpeakerOrder[] = (data as unknown as Item[]).map(item => {
        const order = item.fulfilment_orders;
        return {
          id: item.order_id,
          file: voiceBackupFileName({orderNumber:order?.order_number || item.order_id,character:order?.character || "",salesChannel:order?.salesChannel},"mp3"),
          label: compactOrderLabel({...order,orderNumber:order?.order_number || item.order_id}),
          character: order?.character || "",
          revision: order?.audioRevision ?? "",
          packed: isPacked(item),
        };
      });
      return NextResponse.json({orders,canImport:session.role==="admin"},{headers});
    }

    // Scan past the normal history page limit so even an old unfinished
    // batch remains available. The archive is a live view, never a DB move.
    const archive = params.get("archive") === "1";
    const batches: SpeakerBatch[] = [];
    let before: number | undefined;
    for (;;) {
      let query = client.from("production_batches")
        .select("id,batch_number,created_at,production_items(disposition,stage,fulfilment_orders(status))")
        .order("batch_number",{ascending:false}).limit(100);
      if (before !== undefined) query = query.lt("batch_number",before);
      const {data,error} = await query;
      if (error) throw error;
      for (const {production_items,...row} of data) {
        const summary = speakerSummary(production_items as unknown as Item[]);
        if (summary.total && summary.archived === archive) batches.push({...row,...summary});
      }
      if (data.length < 100) break;
      before = data[data.length - 1].batch_number;
    }
    return NextResponse.json({batches},{headers});
  } catch (error) { return failure(error); }
}
