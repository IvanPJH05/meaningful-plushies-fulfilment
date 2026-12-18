import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  session: vi.fn(), single: vi.fn(), mp3: vi.fn(), storage: vi.fn(), linkedSessions: vi.fn(), sessionFilter: vi.fn(),
  list: vi.fn(), upload: vi.fn(),
}));
vi.mock("../lib/mobile-api", () => ({
  requireMobileSession: mocks.session,
  mobileServiceClient: () => ({
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: (column: string, value: string) => {
          if (table === "customisation_sessions") mocks.sessionFilter(column, value);
          return query;
        },
        not: () => query,
        neq: () => query,
        maybeSingle: mocks.single,
        limit: mocks.linkedSessions,
      };
      return query;
    },
    storage: { from: () => ({ download: mocks.storage, list: mocks.list, upload: mocks.upload }) },
  }),
}));
vi.mock("../lib/batch-audio", async importOriginal => ({ ...await importOriginal<typeof import("../lib/batch-audio")>(), cachedBatchMp3: mocks.mp3 }));
import { GET } from "../app/api/fulfilment/batches/audio/route";
import { GET as productionGET, POST as importCopy } from "../app/api/production-tracking/audio/route";
import { hz, wav } from "../lib/speaker-transfer";
import { convertAudioToMp3 } from "../lib/batch-audio";
import { sha } from "../lib/speaker-copy";

const order = { id: "fixture", orderNumber: "TT1323 586597798472746996", character: "Tootsie", salesChannel: "tiktok", meaningfulMessage: "Gender: Male", tikTokFileName: "TT1323 TOOTSIE.mp4", tikTokFileDataUrl: `data:video/mp4;base64,${Buffer.from("video-with-audio").toString("base64")}` };
function request() { return new Request("https://app.test/api/fulfilment/batches/audio?id=batch&orderId=fixture", { headers: { Authorization: "Bearer fixture" } }); }
beforeEach(() => { vi.resetAllMocks(); vi.unstubAllGlobals(); mocks.session.mockResolvedValue({ role: "staff" }); mocks.single.mockResolvedValue({ data: { fulfilment_orders: { data: order } }, error: null }); mocks.mp3.mockResolvedValue(Buffer.from("ID3-mp3-data")); });
describe("separate CapCut copies",()=>{
  const upload=(bytes:Uint8Array,hash:string)=>new Request(request().url,{method:"POST",headers:{"content-type":"audio/wav","x-original-sha256":hash},body:new Uint8Array(bytes)});
  it("rejects staff uploads, packed orders and changed originals before saving",async()=>{
    expect((await importCopy(upload(wav(new Float32Array(20)),"bad"))).status).toBe(403);
    mocks.session.mockResolvedValue({role:"admin"});
    mocks.single.mockResolvedValueOnce({data:{stage:"packed",fulfilment_orders:{data:order}}});
    expect((await importCopy(upload(wav(new Float32Array(20)),"bad"))).status).toBe(409);
    expect((await importCopy(upload(wav(new Float32Array(20)),"bad"))).status).toBe(409);
    expect(mocks.upload).not.toHaveBeenCalled();
  });
  it("only speaker playback sees the verified copy, and changing the original invalidates it",async()=>{
    const original=Float32Array.from({length:hz},(_,i)=>Math.sin(i*.12)*(.2+.1*Math.sin(i/hz*17)));
    const mp3=await convertAudioToMp3(Buffer.from(wav(original)));
    const candidate=wav(original.map(v=>.65*v));
    mocks.mp3.mockResolvedValue(mp3);
    mocks.session.mockResolvedValue({role:"admin"});
    const saved=new Map<string,Blob>();
    mocks.upload.mockImplementation((path,bytes,options)=>{
      expect(options.upsert).toBe(false);
      if(saved.has(path))return {error:{message:"already exists"}};
      saved.set(path,new Blob([bytes]));return {error:null};
    });
    mocks.storage.mockImplementation(path=>({data:saved.get(path)}));
    mocks.list.mockImplementation((folder,{search})=>({data:saved.has(folder+"/"+search)?[{name:search}]:[]}));
    const sourceHash=sha(mp3);
    expect((await importCopy(upload(candidate,sourceHash))).status).toBe(200);
    expect((await importCopy(upload(candidate,sourceHash))).status).toBe(200);
    expect((await importCopy(upload(wav(original.map(x=>x*.75)),sourceHash))).status).toBe(409);
    expect(saved.size).toBe(1);
    const speaker=()=>productionGET(new Request(request().url+"&speaker=1"));
    const enhanced=await speaker();
    expect(enhanced.headers.get("X-Speaker-Copy")).toBe("capcut");
    expect(Buffer.from(await enhanced.arrayBuffer()).equals(Buffer.from(candidate))).toBe(true);
    const regular=await productionGET(request());
    expect(regular.headers.has("X-Speaker-Copy")).toBe(false);
    expect(Buffer.from(await regular.arrayBuffer()).equals(mp3)).toBe(true);
    mocks.mp3.mockResolvedValue(Buffer.from("another original"));
    expect((await speaker()).headers.has("X-Speaker-Copy")).toBe(false);
  },20000);
});
describe("batch MP3 downloads", () => {
  it("converts TikTok video attachment and returns the actual MP3 filename", async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("audio/mpeg");
    expect(response.headers.get("content-disposition")).toContain('filename="TT1323 TOOTSIE.mp3"');
    expect(Buffer.from(await response.arrayBuffer()).toString()).toBe("ID3-mp3-data");
    expect(mocks.mp3.mock.calls[0][1].toString()).toBe("video-with-audio");
  });
  it.each([["SIGN_IN_REQUIRED", 401], ["WAREHOUSE_ACCESS_REQUIRED", 403]])("requires an active warehouse session: %s", async (message, status) => {
    mocks.session.mockRejectedValue(new Error(message));
    expect((await GET(request())).status).toBe(status); expect(mocks.single).not.toHaveBeenCalled(); expect(mocks.mp3).not.toHaveBeenCalled();
  });
  it("rejects orders outside the batch before conversion", async () => {
    mocks.single.mockResolvedValue({ data: null, error: null });
    expect((await GET(request())).status).toBe(404); expect(mocks.mp3).not.toHaveBeenCalled();
  });
  it("does not mistake TikTok certificate details for a voice attachment", async () => {
    mocks.single.mockResolvedValue({ data: { fulfilment_orders: { data: { ...order, tikTokFileDataUrl: "" } } }, error: null });
    const response = await GET(request()); expect(response.status).toBe(400); expect((await response.json()).code).toBe("VOICE_NOT_UPLOADED"); expect(mocks.mp3).not.toHaveBeenCalled();
  });
  it("rejects nonmedia attachments and untrusted remote URLs", async () => {
    for (const source of ["data:application/pdf;base64,cGRm", "https://untrusted.example/message.mp4"]) {
      mocks.single.mockResolvedValue({ data: { fulfilment_orders: { data: { ...order, tikTokFileDataUrl: source } } }, error: null });
      expect((await GET(request())).status).toBe(400);
    }
    expect(mocks.mp3).not.toHaveBeenCalled();
  });
  it("converts Shopify Storage audio too", async () => {
    mocks.single.mockResolvedValue({ data: { fulfilment_orders: { data: { ...order, salesChannel: "shopify", meaningfulMessage: "supabase-storage:12345678-1234-1234-1234-123456789abc/voice.webm" } } }, error: null });
    mocks.storage.mockResolvedValue({ data: new Blob(["webm-audio"], { type: "audio/webm" }), error: null });
    expect((await GET(request())).status).toBe(200); expect(mocks.mp3.mock.calls[0][1].toString()).toBe("webm-audio");
  });
  it.each([GET, productionGET])("recovers the original recording from the exact submitted Shopify customisation", async (download) => {
    const sessionId = "12345678-1234-1234-1234-123456789abc";
    const path = `${sessionId}/voice.webm`;
    mocks.single.mockResolvedValue({
      data: { fulfilment_orders: { data: { ...order, salesChannel: "shopify", meaningfulMessage: "Customised", customisationSessionId: sessionId } } },
      error: null,
    });
    mocks.linkedSessions.mockResolvedValue({ data: [{ voice_storage_path: path }], error: null });
    mocks.storage.mockResolvedValue({ data: new Blob(["webm-audio"], { type: "audio/webm" }), error: null });
    expect((await download(request())).status).toBe(200);
    expect(mocks.sessionFilter).toHaveBeenCalledWith("fulfilment_order_id", "fixture");
    expect(mocks.sessionFilter).toHaveBeenCalledWith("status", "submitted");
    expect(mocks.sessionFilter).toHaveBeenCalledWith("id", sessionId);
    expect(mocks.storage).toHaveBeenCalledWith(path);
    expect(mocks.mp3.mock.calls[0][1].toString()).toBe("webm-audio");
  });
  it("refuses ambiguous recordings for an order without an explicit session", async () => {
    mocks.single.mockResolvedValue({
      data: { fulfilment_orders: { data: { ...order, salesChannel: "shopify", meaningfulMessage: "Customised" } } },
      error: null,
    });
    mocks.linkedSessions.mockResolvedValue({ data: [{ voice_storage_path: "first" }, { voice_storage_path: "second" }], error: null });
    const response = await productionGET(request());
    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain("Multiple recordings");
    expect(mocks.storage).not.toHaveBeenCalled();
  });
  it("accepts recorded audio data URLs with codec parameters", async () => {
    mocks.single.mockResolvedValue({ data: { fulfilment_orders: { data: { ...order, tikTokFileDataUrl: "data:audio/webm;codecs=opus;base64,YXVkaW8=" } } }, error: null });
    expect((await GET(request())).status).toBe(200); expect(mocks.mp3.mock.calls[0][1].toString()).toBe("audio");
  });
  it("returns a useful error for silent or damaged media", async () => {
    mocks.mp3.mockRejectedValue(new Error("This file contains no audio."));
    const response = await GET(request()); expect(response.status).toBe(400); expect((await response.json()).error).toContain("no audio");
  });
});
