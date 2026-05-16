import axios from "axios";
import type {
  JobRequest,
  JobResponse
} from "../types/job";

const API_URL =
  "http://127.0.0.1:8000";

export const recommendJobs =
  async (
    payload: JobRequest
  ): Promise<JobResponse> => {

    const response =
      await axios.post<JobResponse>(
        `${API_URL}/recommend`,
        payload
      );

    return response.data;
};