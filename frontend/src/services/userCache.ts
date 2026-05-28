import { ref, get, set } from "firebase/database";
import { db } from "../firebase";
import type { JobResponse } from "../types/job";

const TTL = 86400 * 1000; // 24 hours in ms

export async function getCachedResult(
  uid: string,
  key: string
): Promise<JobResponse | null> {
  const snapshot = await get(ref(db, `cache/${uid}/${key}`));

  if (!snapshot.exists()) return null;

  const entry = snapshot.val();

  if (Date.now() - entry.timestamp > TTL) return null;

  return entry.result as JobResponse;
}

export async function setCachedResult(
  uid: string,
  key: string,
  result: JobResponse
): Promise<void> {
  await set(ref(db, `cache/${uid}/${key}`), {
    result,
    timestamp: Date.now(),
  });
}
