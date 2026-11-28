import { useEffect, useRef, useState } from "react";
import { listen, fallbackLang, cancelSpeech, LISTEN_MESSAGES, type ListenError } from "@/lib/speech";
import { clearRecording } from "@/lib/mirror";
import { addSpoken } from "@/lib/progress";

/**
 * One mic session. Speech recognition gets exclusive access to the microphone:
 * no getUserMedia/MediaRecorder runs alongside it, because on phones that steals
 * the audio and recognition fails with "no-speech". Visual feedback comes from
 * recognition events only. Missing voice packs fall back (pt-PT → pt-BR, en-US → en).
 */
export function useVoiceCapture() {
  const [on, setOn] = useState(false);
  const [interim, setInterim] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<ListenError | null>(null);
  const stopRef = useRef<() => void>(() => {});
  const userStopped = useRef(false);
  useEffect(() => () => stopRef.current(), []);

  async function once(lang: string) {
    let err: ListenError | null = null;
    const started = Date.now();
    const l = listen(lang, { onInterim: setInterim, onSpeech: setSpeaking, onError: (e) => { err = e; } });
    stopRef.current = () => { userStopped.current = true; l.stop(); };
    const heard = await l.promise;
    return { heard, err: err as ListenError | null, seconds: (Date.now() - started) / 1000 };
  }

  async function capture(lang: string): Promise<string[]> {
    cancelSpeech();
    clearRecording();
    userStopped.current = false;
    setOn(true); setInterim(""); setError(null); setSpeaking(false);
    let r = await once(lang);
    const second = !r.heard.length && !userStopped.current ? fallbackLang(lang, r.err, r.seconds) : null;
    if (second) r = await once(second);
    setOn(false); setSpeaking(false);
    if (r.heard.length) addSpoken(Math.min(30, r.seconds));
    else setError(r.err ?? "no-speech");
    return r.heard;
  }
  return { on, interim, speaking, error, message: error ? LISTEN_MESSAGES[error] : null, capture, stop: () => stopRef.current(), clear: () => setError(null) };
}
