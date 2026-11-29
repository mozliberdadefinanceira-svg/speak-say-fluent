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
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<ListenError | null>(null);
  const stopRef = useRef<() => void>(() => {});
  const userStopped = useRef(false);
  useEffect(() => () => stopRef.current(), []);

  async function once(lang: string) {
    let err: ListenError | null = null;
    const started = Date.now();
    const l = listen(lang, { onInterim: setInterim, onSpeech: setSpeaking, onReady: setReady, onError: (e) => { err = e; } });
    stopRef.current = () => { userStopped.current = true; l.stop(); };
    const heard = await l.promise;
    return { heard, err: err as ListenError | null, seconds: (Date.now() - started) / 1000 };
  }

  async function capture(lang: string): Promise<string[]> {
    const wasTalking = typeof window !== "undefined" && !!window.speechSynthesis?.speaking;
    cancelSpeech();
    clearRecording();
    // Phones keep the audio channel busy briefly after speech synthesis; starting at once yields instant "no-speech".
    if (wasTalking) await new Promise((r) => setTimeout(r, 350));
    userStopped.current = false;
    setOn(true); setInterim(""); setError(null); setSpeaking(false);
    let r = await once(lang);
    const second = !r.heard.length && !userStopped.current ? fallbackLang(lang, r.err, r.seconds) : null;
    if (second) r = await once(second);
    // One silent retry for a transient failure, so a single glitch never reaches the learner.
    else if (!r.heard.length && !userStopped.current && (r.err === "other" || (r.err === "no-speech" && r.seconds < 5))) r = await once(lang);
    setOn(false); setSpeaking(false); setReady(false);
    if (r.heard.length) addSpoken(Math.min(30, r.seconds));
    else setError(r.err ?? "no-speech");
    return r.heard;
  }
  return { on, ready, interim, speaking, error, message: error ? LISTEN_MESSAGES[error] : null, capture, stop: () => stopRef.current(), clear: () => setError(null) };
}
