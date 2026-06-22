export interface CandidateProfile {
  company: string;
  jobTitle: string;
  jobPost: string;
  school: string;
  major: string;
  specs: string; // Certifications, English scores, etc.
  skills: string; // Core competencies
  experience: string; // Raw unformatted experience description
}

export interface StarAnalysis {
  score: number;
  overallFeedback: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  keyKeywords: string[];
}

export interface CoverLetterConfig {
  question: string;
  targetLength: number;
}

export interface SavedStarResume {
  id: string;
  timestamp: string;
  profile: CandidateProfile;
  analysis: StarAnalysis;
  coverLetterConfig: CoverLetterConfig;
  coverLetter: string;
  tone: "confident" | "humble" | "professional";
}
