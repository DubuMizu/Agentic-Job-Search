export interface Job {
  company: string;
  title: string;
  score: number;
  why_match: string;
  missing_skills: string;
  growth: string;
  apply_link?: string;
}

export interface JobRequest {
  skills: string[];
  interests: string[];
  location: string;
}

export interface JobResponse {
  jobs: Job[];
}