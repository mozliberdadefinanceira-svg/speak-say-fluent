import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { mergeProgress } from "./account";
import { DEFAULT, readProgress, replaceProgress, subscribeProgress, type Progress } from "./progress";

const OWNER = "nanolingo:owner";
let stop: (() => void) | null = null;
let current: string | null = null;

async function push(userId: string, p: Progress) {
  const { error } = await supabase.from("user_progress").upsert({ user_id: userId, data: p as unknown as Json, updated_at: new Date().toISOString() });
  return !error;
}

/** Signed-in progress: merge the cloud copy once, then save every change (retrying when back online). */
export async function startCloudSync(userId: string) {
  if (current === userId) return;
  stopCloudSync();
  current = userId;
  const owner = localStorage.getItem(OWNER);
  if (owner && owner !== userId) replaceProgress({ ...DEFAULT, locale: readProgress().locale });
  localStorage.setItem(OWNER, userId);
  let dirty = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const flush = async () => {
    if (!dirty || current !== userId || !navigator.onLine) return;
    dirty = false;
    if (!(await push(userId, readProgress()))) dirty = true;
  };
  const schedule = () => { dirty = true; clearTimeout(timer); timer = setTimeout(() => void flush(), 1500); };
  const onHide = () => { if (document.visibilityState === "hidden") void flush(); };
  let lastVisit = 0;
  const recordVisit = async () => {
    if (!navigator.onLine || current !== userId || document.visibilityState === "hidden" || Date.now() - lastVisit < 60000) return;
    const { error } = await supabase.rpc("record_student_visit");
    if (!error) lastVisit = Date.now();
  };
  const onVisible = () => { if (document.visibilityState === "visible") void recordVisit(); };
  const onOnline = () => { void flush(); void recordVisit(); };
  const unsub = subscribeProgress(schedule);
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onHide);
  document.addEventListener("visibilitychange", onVisible);
  void recordVisit();
  stop = () => { unsub(); clearTimeout(timer); window.removeEventListener("online", onOnline); document.removeEventListener("visibilitychange", onHide); document.removeEventListener("visibilitychange", onVisible); };
  const { data } = await supabase.from("user_progress").select("data").eq("user_id", userId).maybeSingle();
  if (current !== userId) return;
  if (data?.data && typeof data.data === "object") replaceProgress(mergeProgress(readProgress(), data.data as Partial<Progress>));
  await flush();
}

export function stopCloudSync() { stop?.(); stop = null; current = null; }

/** Sign-out leaves no learner data behind for the next person on this device. */
export async function flushAndForget() {
  const id = current;
  if (id && navigator.onLine) await push(id, readProgress());
  stopCloudSync();
  localStorage.removeItem(OWNER);
  replaceProgress({ ...DEFAULT, locale: readProgress().locale });
}

/** Session check that keeps working offline: validate with the server when online, trust the saved session otherwise. */
export async function signedInUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  if (typeof navigator !== "undefined" && !navigator.onLine) return data.session.user.id;
  const { data: u, error } = await supabase.auth.getUser();
  if (u.user) return u.user.id;
  return error && /fetch|network/i.test(error.message) ? data.session.user.id : null;
}
