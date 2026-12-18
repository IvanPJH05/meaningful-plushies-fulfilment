type Member = {
  disposition: string;
  stage: string;
  fulfilment_orders: {status: string} | null;
};

export type SpeakerBatch = {
  id: string;
  batch_number: number;
  created_at: string;
  total: number;
  packed: number;
  archived: boolean;
};

export type SpeakerOrder = {
  id: string;
  file?: string;
  label: string;
  character: string;
  revision: string;
  packed: boolean;
};

// A closed checklist can still be at the tailor. Recording confirmations on
// a staff device never change production or decide which list owns a batch.
export function isPacked(item: Member) {
  return ["packed","collected","delivered"].includes(item.stage)
    || ["packed","shipped"].includes(item.fulfilment_orders?.status ?? "");
}

export function speakerSummary(items: Member[]) {
  const members = items.filter(row => row.disposition === "active");
  const packed = members.filter(isPacked).length;
  return {total: members.length, packed, archived: members.length > 0 && packed === members.length};
}

export function recordingKey(order: SpeakerOrder) {
  return order.id + "/" + order.revision;
}

export function nextSpeaker(orders: SpeakerOrder[], done: Set<string>, from = -1) {
  for (let step = 1; step <= orders.length; step++) {
    const order = orders[(from + step) % orders.length];
    if (!order.packed && !done.has(recordingKey(order))) return order;
  }
}
