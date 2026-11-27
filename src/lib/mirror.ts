/**
 * Local voice recording (MediaRecorder), never uploaded: powers the offline speaking practice and
 * the voice mirror. Only ever runs when speech recognition is NOT listening — sharing the mic with
 * recognition makes phones report "no-speech".
 */
let lastUrl: string | null = null;
const subs = new Set<() => void>();
export const lastRecording = () => lastUrl;
export const subscribeRecording = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
/** Forget the previous take so a mirror never shows a recording of another word. */
export function clearRecording() {
  if (!lastUrl) return;
  URL.revokeObjectURL(lastUrl); lastUrl = null; subs.forEach((s) => s());
}
export const recorderSupported = () =>
  typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

export type Recording = { ready: Promise<boolean>; stop: () => Promise<{ seconds: number; url: string | null }> };

export function startRecording(onLevel?: (level: number) => void): Recording {
  const started = Date.now();
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  const chunks: Blob[] = [];
  let audio: AudioContext | null = null; let raf = 0;
  const ready = (async () => {
    try {
      if (!recorderSupported()) return false;
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.start();
      if (onLevel && typeof AudioContext !== "undefined") {
        audio = new AudioContext(); const an = audio.createAnalyser(); an.fftSize = 256;
        audio.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.frequencyBinCount);
        const tick = () => { an.getByteTimeDomainData(buf); let sum = 0; for (const v of buf) sum += ((v - 128) / 128) ** 2; onLevel(Math.min(1, Math.sqrt(sum / buf.length) * 4)); raf = requestAnimationFrame(tick); };
        tick();
      }
      return true;
    } catch { return false; /* mic busy or denied */ }
  })();
  return {
    ready,
    stop: async () => {
      await ready;
      const seconds = Math.min(30, (Date.now() - started) / 1000);
      if (recorder && recorder.state !== "inactive") {
        await new Promise<void>((res) => { recorder!.onstop = () => res(); recorder!.stop(); });
        if (chunks.length) {
          if (lastUrl) URL.revokeObjectURL(lastUrl);
          lastUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
          subs.forEach((s) => s());
        }
      }
      cancelAnimationFrame(raf); void audio?.close().catch(() => {}); onLevel?.(0);
      stream?.getTracks().forEach((t) => t.stop());
      return { seconds, url: chunks.length ? lastUrl : null };
    },
  };
}
