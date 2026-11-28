import { describe, expect, it } from "vitest";
import { authPassword, mergeProgress, phoneDigits, phoneLogin } from "@/lib/account";
import { DEFAULT } from "@/lib/progress";

describe("account", () => {
  it("adds the country code to a local number and keeps international ones", () => {
    expect(phoneDigits("084 123 4567", "258")).toBe("258841234567");
    expect(phoneDigits("+55 11 91234-5678", "258")).toBe("5511912345678");
    expect(phoneLogin("841234567", "258")).toBe("258841234567@telefone.nanolingo.app");
  });
  it("accepts any password, even one character", () => {
    expect(authPassword("a").length).toBeGreaterThanOrEqual(6);
  });
  it("keeps what was learned on either device", () => {
    const local = { ...DEFAULT, xp: 50, topicsDone: ["a"], words: { w1: { correct: 3, wrong: 0, streak: 3, status: "green" as const } } };
    const remote = { ...DEFAULT, xp: 120, topicsDone: ["b"], words: { w1: { correct: 1, wrong: 0, streak: 1, status: "yellow" as const }, w2: { correct: 1, wrong: 1, streak: 0, status: "red" as const } } };
    const m = mergeProgress(local, remote);
    expect(m.xp).toBe(120);
    expect(m.topicsDone.sort()).toEqual(["a", "b"]);
    expect(m.words["w1"]?.status).toBe("green");
    expect(m.words["w2"]?.status).toBe("red");
  });
});
