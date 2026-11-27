import { useRef, useState } from "react";
import { listen, LISTEN_MESSAGES, type ListenError } from "@/lib/speech";
import { startRecording } from "@/lib/mirror";
import { addSpoken } from "@/lib/progress";

/**
 * One mic session: speech recognition owns the microphone first; the voice mirror
 * (and the live level meter) only opens after recognition reports audio started,
 * so the two never fight over the device.
 */
export function useVoiceCapture() {
  const [on, setOn] = useState(false);
  const [interim, setInterim] = useState("");
  const [level, setLevel] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const stopRef = useRef<() => void>(() => {});

  async function capture(lang: string): Promise<string[]> {
    window.speechSynthesis?.cancel();
    setOn(true); setInterim(""); setMessage(null);
    let rec: ReturnType<typeof startRecording> | null = null;
    let err: ListenError | null = null;
    const l = listen(lang, {
      onInterim: setInterim,
      onAudioStart: () => { rec ??= startRecording(setLevel); },
      onError: (e) => { err = e; },
    });
    stopRef.current = l.stop;
    const heard = await l.promise;
    setOn(false); setLevel(0);
    const r = rec as ReturnType<typeof startRecording> | null;
    if (r) void r.stop().then((sec) => { if (heard.length) addSpoken(sec); });
    if (!heard.length) setMessage(LISTEN_MESSAGES[err ?? "no-speech"]);
    return heard;
  }
  return { on, interim, level, message, capture, stop: () => stopRef.current() };
}
