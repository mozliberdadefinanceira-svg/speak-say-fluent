import { useRef, useState } from "react";
import { listen, LISTEN_MESSAGES, type ListenError } from "@/lib/speech";
import { addSpoken } from "@/lib/progress";

/**
 * One mic session. Speech recognition gets exclusive access to the microphone:
 * no getUserMedia/MediaRecorder runs alongside it, because on phones that steals
 * the audio and recognition fails with "no-speech". Visual feedback comes from
 * recognition events only. pt-PT falls back to pt-BR on devices without the pack.
 */
export function useVoiceCapture() {
  const [on, setOn] = useState(false);
  const [interim, setInterim] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<ListenError | null>(null);
  const stopRef = useRef<() => void>(() => {});

  async function once(lang: string) {
    let err: ListenError | null = null;
    const started = Date.now();
    const l = listen(lang, { onInterim: setInterim, onSpeech: setSpeaking, onError: (e) => { err = e; } });
    stopRef.current = l.stop;
    const heard = await l.promise;
    return { heard, err: err as ListenError | null, seconds: (Date.now() - started) / 1000 };
  }

  async function capture(lang: string): Promise<string[]> {
    window.speechSynthesis?.cancel();
    setOn(true); setInterim(""); setError(null); setSpeaking(false);
    let r = await once(lang);
    if (!r.heard.length && lang === "pt-PT" && (r.err === "language" || r.err === "no-speech" || r.err === "other")) r = await once("pt-BR");
    setOn(false); setSpeaking(false);
    if (r.heard.length) addSpoken(Math.min(30, r.seconds));
    else setError(r.err ?? "no-speech");
    return r.heard;
  }
  return { on, interim, speaking, error, message: error ? LISTEN_MESSAGES[error] : null, capture, stop: () => stopRef.current(), clear: () => setError(null) };
}
