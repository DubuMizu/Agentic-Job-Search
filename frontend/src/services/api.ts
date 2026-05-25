import axios from "axios";
import type {
  JobRequest,
  JobResponse
} from "../types/job";

const API_URL =
  "http://127.0.0.1:8000";

function payloadKey(payload: JobRequest): string {
  const stable = {
    skills: [...payload.skills].sort(),
    interests: [...payload.interests].sort(),
    location: payload.location,
  };
  return btoa(JSON.stringify(stable));
}

export const recommendJobs =
  async (
    payload: JobRequest,
    forceRefresh = false
  ): Promise<JobResponse> => {

    const idempotencyKey = forceRefresh
      ? crypto.randomUUID()
      : payloadKey(payload);

    const response =
      await axios.post<JobResponse>(
        `${API_URL}/recommend`,
        payload,
        {
          headers: {
            "X-Idempotency-Key": idempotencyKey,
          },
        }
      );

    return response.data;
};