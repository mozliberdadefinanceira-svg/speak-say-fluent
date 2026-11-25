import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { speakGuided } from "@/lib/speech";

class FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  voice: unknown = null;
  onstart: (() => void) | null = null;
  onboundary: ((event: { charIndex: number }) => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) { this.text = text; }
}

let spoken: FakeUtterance[];

beforeEach(() => {
  vi.useFakeTimers();
  spoken = [];
  vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
  vi.stubGlobal("speechSynthesis", {
    cancel: vi.fn(), resume: vi.fn(), getVoices: () => [],
    speak: (utterance: FakeUtterance) => spoken.push(utterance),
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("guided audio playback", () => {
  it("starts paused audio immediately and highlights every word in sequence", () => {
    const highlighted: number[] = [];
    const onEnd = vi.fn();
    speakGuided("Nice to meet you", {
      mode: "paused",
      onWord: (index) => { if (index !== null) highlighted.push(index); },
      onEnd,
    });

    expect(spoken.map((item) => item.text)).toEqual(["Nice"]);
    expect(spoken[0]?.lang).toBe("en-US");
    for (let index = 0; index < 4; index++) {
      spoken[index]!.onend?.();
      vi.advanceTimersByTime(140);
    }

    expect(spoken.map((item) => item.text)).toEqual(["Nice", "to", "meet", "you"]);
    expect(highlighted).toEqual([0, 1, 2, 3]);
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it("provides timed highlighting in normal mode even without boundary events", () => {
    const highlighted: number[] = [];
    speakGuided("Nice to meet you", {
      mode: "normal",
      onWord: (index) => { if (index !== null && highlighted.at(-1) !== index) highlighted.push(index); },
      onEnd: () => {},
    });

    expect(spoken.map((item) => item.text)).toEqual(["Nice to meet you"]);
    vi.advanceTimersByTime(3000);
    expect(highlighted).toEqual([0, 1, 2, 3]);
  });
});
