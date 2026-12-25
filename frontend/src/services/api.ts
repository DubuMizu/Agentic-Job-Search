import axios from "axios";
import { auth } from "../firebase";
import { getCachedResult, setCachedResult } from "./userCache";
import type { JobRequest, JobResponse } from "../types/job";

const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

function payloadKey(payload: JobRequest): string {
  const stable = {
    skills: [...payload.skills].sort(),
    interests: [...payload.interests].sort(),
    location: payload.location,
  };
  return btoa(JSON.stringify(stable));
}

export const recommendJobs = async (
  payload: JobRequest,
  forceRefresh = false
): Promise<JobResponse> => {
  const uid = auth.currentUser?.uid;
  const idempotencyKey = forceRefresh
    ? crypto.randomUUID()
    : payloadKey(payload);

  if (uid && !forceRefresh) {
    // The cache is optional, so a Firebase error shouldn't stop the search
    try {
      const cached = await getCachedResult(uid, idempotencyKey);
      if (cached) {
        console.log("Firebase cache hit");
        return cached;
      }
    } catch (error) {
      console.warn("Firebase cache read failed:", error);
    }
  }

  const response = await axios.post<JobResponse>(
    `${API_URL}/recommend`,
    payload,
    { headers: { "X-Idempotency-Key": idempotencyKey } }
  );

  if (uid) {
    try {
      await setCachedResult(uid, idempotencyKey, response.data);
    } catch (error) {
      console.warn("Firebase cache write failed:", error);
    }
  }

  return response.data;
};