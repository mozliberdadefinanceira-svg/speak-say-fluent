/** Voice mirror: records the learner's mic locally (never uploaded) while speech recognition listens. */
let lastUrl: string | null = null;
const subs = new Set<() => void>();
export const lastRecording = () => lastUrl;
export const subscribeRecording = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };

export function startRecording(onLevel?: (level: number) => void): { stop: () => Promise<number> } {
  const started = Date.now();
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  const chunks: Blob[] = [];
  let audio: AudioContext | null = null; let raf = 0;
  const ready = (async () => {
    try {
      if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) return;
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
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
    } catch { /* mic busy or denied: the mirror is optional */ }
  })();
  return {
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
      return seconds;
    },
  };
}
