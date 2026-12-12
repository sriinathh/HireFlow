export type UserRole = "candidate" | "recruiter" | "admin";

export type ThemeMode = "light" | "dark" | "aurora";

export type ApplicationStatus =
  | "Applied"
  | "Under Review"
  | "Shortlisted"
  | "Interview"
  | "Selected"
  | "Rejected";

export interface SkillItem {
  name: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  current: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field: string;
  start_year: string;
  end_year: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  credential_url: string;
}

export interface CandidateProfile {
  id: number;
  headline: string;
  bio: string;
  location: string;
  experience_years: number;
  expected_salary: number;
  open_to_work: boolean;
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  portfolio_url: string;
  github_url: string;
  linkedin_url: string;
  profile_completion: number;
  updated_at: string;
}

export interface RecruiterProfile {
  id: number;
  company: number | null;
  company_id: number | null;
  company_name?: string;
  title: string;
  department: string;
  bio: string;
  verified: boolean;
}

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  phone: string;
  avatar_color: string;
  is_active: boolean;
  created_at: string;
  candidate_profile?: CandidateProfile;
  recruiter_profile?: RecruiterProfile;
}

export interface Company {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  industry: string;
  size: string;
  location: string;
  website: string;
  logo_color: string;
  logo_initials: string;
  founded_year: number;
  is_verified: boolean;
  is_featured: boolean;
  open_jobs_count: number;
  created_at: string;
}

export interface Job {
  id: number;
  title: string;
  company: number;
  company_name: string;
  company_detail: Company;
  recruiter: number;
  category: string;
  location: string;
  work_mode: "Remote" | "Hybrid" | "On-site";
  employment_type: "Full-time" | "Part-time" | "Contract" | "Internship";
  experience_level: "Entry" | "Mid" | "Senior" | "Lead" | "Executive";
  salary_min: number;
  salary_max: number;
  salary_currency: string;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  skills: string[];
  benefits: string[];
  deadline: string | null;
  status: "pending" | "active" | "paused" | "closed" | "rejected";
  is_trending: boolean;
  views_count: number;
  applicants_count: number;
  is_saved: boolean;
  has_applied: boolean;
  created_at: string;
  updated_at: string;
  similar_jobs?: Job[];
}

export interface Resume {
  id: number;
  title: string;
  file: string | null;
  file_url: string | null;
  file_name: string;
  file_size: number;
  file_type: string;
  is_primary: boolean;
  parsed_summary: string;
  uploaded_at: string;
}

export interface TimelineEntry {
  status: string;
  timestamp: string;
  note: string;
  actor: string;
}

export interface Interview {
  id: number;
  application: number;
  job_title?: string;
  company_name?: string;
  candidate_name?: string;
  candidate_email?: string;
  scheduled_at: string;
  duration_minutes: number;
  interview_type: "Video" | "Phone" | "On-site" | "Technical";
  meeting_link: string;
  location: string;
  notes: string;
  status: "Scheduled" | "Completed" | "Cancelled" | "Rescheduled";
}

export interface Application {
  id: number;
  job: number;
  job_detail: Job;
  candidate: number;
  candidate_detail: User;
  resume: number | null;
  resume_detail: Resume | null;
  cover_letter: string;
  status: ApplicationStatus;
  timeline: TimelineEntry[];
  recruiter_notes: string;
  match_score: number;
  interviews: Interview[];
  applied_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  category: "application" | "interview" | "job" | "system";
  is_read: boolean;
  link: string;
  created_at: string;
}
