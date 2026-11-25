import { describe, expect, it } from "vitest";
import { pronunciationGuide, pronunciationTokens } from "@/lib/pronunciation";
import { isMatch } from "@/lib/speech";

describe("pronunciation support", () => {
  it("shows friendly Portuguese guides with pauses between words", () => {
    expect(pronunciationGuide("Hello")).toBe("Rélou");
    expect(pronunciationGuide("Nice to meet you")).toBe("Náis · tu · mít · iu");
  });

  it("keeps one visual guide aligned with each spoken word", () => {
    expect(pronunciationTokens("Good morning")).toEqual([
      { text: "Good", guide: "gúd" },
      { text: "morning", guide: "mór-ning" },
    ]);
  });

  it("is more tolerant of difficult English sounds only while teaching", () => {
    expect(isMatch(["hed"], ["red"], { teaching: true })).toBe(true);
    expect(isMatch(["hed"], ["red"])).toBe(false);
    expect(isMatch(["completely different"], ["red"], { teaching: true })).toBe(false);
  });
});
