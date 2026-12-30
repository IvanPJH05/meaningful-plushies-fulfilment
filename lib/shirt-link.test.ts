import test from "node:test";
import assert from "node:assert/strict";
import { shirtCharacter, shirtLinkReference } from "./shirt-link.ts";

test("recognises all four order characters without defaulting an unknown character", () => {
  assert.deepEqual(["BILLY", "HUNNIE", "TOOTSIE", "DRAGON WARRIOR"].map(shirtCharacter),
    ["dinosaur", "hunnie", "tootsie", "dragon-warrior"]);
  assert.equal(shirtCharacter("Snowy"), null);
});

test("allows customer reference codes and normalises order numbers", () => {
  assert.equal(shirtLinkReference(" #2169 "), "2169");
  assert.equal(shirtLinkReference(" SAMPLE-MILO/2 "), "SAMPLE-MILO/2");
  assert.equal(shirtLinkReference("<script>"), "");
  assert.equal(shirtLinkReference("a".repeat(61)), "");
});
