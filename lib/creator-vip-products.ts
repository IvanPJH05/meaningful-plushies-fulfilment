export type VipProductCollection = "classics" | "plush_charms_v1";

export const vipCharmProducts = {
  penny: { 5: "p-5-meaningful-plush-charm", 10: "p-10s-meaningful-plush-charm-copy", 20: "p-20s-meaningful-plush-charm" },
  benny: { 5: "b-20s-meaningful-plush-charm", 10: "b-10s-meaningful-plush-charm", 20: "b-20s-meaningful-plush-charm-1" },
  renny: { 5: "r-5s-meaningful-plush-charm", 10: "r-10s-meaningful-plush-charm", 20: "r-20s-meaningful-plush-charm" },
} as const;

const plushies = [
  "build-your-meaningful-plushie-wa-b-5s", "build-your-meaningful-plushie-wa-b-10s", "build-your-meaningful-plushie-wa-b-20s",
  "build-your-meaningful-plushie-wa-h-5s", "build-your-meaningful-plushie-wa-h-10s", "hunnie-wa-order",
  "build-your-meaningful-plushie-wa-t-5s", "build-your-meaningful-plushie-wa-t-10s", "tootsie-wa-order",
  "build-your-meaningful-plushie-wa-d-5s", "build-your-meaningful-plushie-wa-d-10s", "dragon-warrior-wa-order",
];
const products = {
  classics: new Set(plushies),
  plush_charms_v1: new Set<string>(Object.values(vipCharmProducts).flatMap(lengths => Object.values(lengths))),
};

export function vipProductCollection(value: unknown): VipProductCollection | null {
  if (value === undefined || value === "classics") return "classics";
  return value === "plush_charms_v1" ? value : null;
}

export function vipProductHandle(value: unknown, collection: VipProductCollection = "classics") {
  return typeof value === "string" && products[collection].has(value) ? value : "";
}

export function canSelectVipProduct(previous: string | null, next: string, collection: VipProductCollection) {
  if (!vipProductHandle(next, collection)) return false;
  if (!previous || previous === next) return true;
  const billy = /^build-your-meaningful-plushie-wa-b-(5|10|20)s$/;
  return collection === "classics" && billy.test(previous) && billy.test(next);
}

export function vipProgramUrl(collection: VipProductCollection = "classics") {
  return `https://meaningfulplushies.com/apps/closer/${collection === "plush_charms_v1" ? "charm-creators" : "creators"}`;
}
