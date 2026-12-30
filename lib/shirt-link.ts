export const shirtCharacters = ["dinosaur", "hunnie", "tootsie", "dragon-warrior"] as const;
export type ShirtCharacter = typeof shirtCharacters[number];

export function shirtCharacter(value: string): ShirtCharacter | null {
  const key = value.trim().toLowerCase().replaceAll("_", " ").replaceAll("-", " ");
  if (key === "billy" || key === "dinosaur" || key === "billy the dino") return "dinosaur";
  if (key === "hunnie") return "hunnie";
  if (key === "tootsie") return "tootsie";
  if (key === "dragon warrior") return "dragon-warrior";
  return null;
}

export function shirtLinkReference(value: unknown) {
  if (typeof value !== "string") return "";
  const reference = value.trim().replace(/^#/, "");
  return /^[A-Za-z0-9][A-Za-z0-9 _./-]{0,59}$/.test(reference) ? reference : "";
}
