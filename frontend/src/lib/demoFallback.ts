import type { AxiosRequestConfig, AxiosResponse } from "axios";
import type { Application, ApplicationStatus, Company, Interview, Job, NotificationItem, Resume, User } from "../types";

const NOW = new Date().toISOString();

const DEMO_COMPANIES: Company[] = [
  {
    id: 1,
    name: "Linearity Labs",
    slug: "linearity-labs",
    tagline: "Next-generation developer workflow and issue intelligence.",
    description: "Linearity Labs crafts ultra-fast planning and observability tools trusted by modern engineering organizations worldwide.",
    industry: "Developer Tools",
    size: "101-250 employees",
    location: "San Francisco, CA",
    website: "https://linearity.example.com",
    logo_color: "#6366f1",
    logo_initials: "LL",
    founded_year: 2021,
    is_verified: true,
    is_featured: true,
    open_jobs_count: 2,
    created_at: NOW,
  },
  {
    id: 2,
    name: "Aether AI",
    slug: "aether-ai",
    tagline: "Applied multimodal reasoning for enterprise teams.",
    description: "Aether AI builds reliable AI copilots, structured extraction pipelines, and human-in-the-loop review workspaces.",
    industry: "Artificial Intelligence",
    size: "251-500 employees",
    location: "New York, NY",
    website: "https://aether.example.com",
    logo_color: "#0ea5e9",
    logo_initials: "AE",
    founded_year: 2022,
    is_verified: true,
    is_featured: true,
    open_jobs_count: 2,
    created_at: NOW,
  },
  {
    id: 3,
    name: "Northstar Fintech",
    slug: "northstar-fintech",
    tagline: "Programmable treasury and global payouts infrastructure.",
    description: "Northstar empowers fast-scaling companies to automate multi-currency treasury, payroll, and compliance.",
    industry: "Fintech",
    size: "501-1000 employees",
    location: "London, UK",
    website: "https://northstar.example.com",
    logo_color: "#10b981",
    logo_initials: "NF",
    founded_year: 2019,
    is_verified: true,
    is_featured: true,
    open_jobs_count: 1,
    created_at: NOW,
  },
  {
    id: 4,
    name: "Kinetix Cloud",
    slug: "kinetix-cloud",
    tagline: "Zero-latency edge compute and global databases.",
    description: "Kinetix Cloud runs distributed PostgreSQL and edge workers across 45 regions with instant branching.",
    industry: "Cloud Infrastructure",
    size: "101-250 employees",
    location: "Seattle, WA",
    website: "https://kinetix.example.com",
    logo_color: "#8b5cf6",
    logo_initials: "KC",
    founded_year: 2020,
    is_verified: true,
    is_featured: true,
    open_jobs_count: 2,
    created_at: NOW,
  },
  {
    id: 5,
    name: "Atelier Studio",
    slug: "atelier-studio",
    tagline: "Collaborative spatial design platform for product teams.",
    description: "Atelier brings real-time vector prototyping, motion choreography, and code handoff into one canvas.",
    industry: "Design Software",
    size: "51-100 employees",
    location: "Austin, TX",
    website: "https://atelier.example.com",
    logo_color: "#f43f5e",
    logo_initials: "AS",
    founded_year: 2021,
    is_verified: true,
    is_featured: true,
    open_jobs_count: 2,
    created_at: NOW,
  },
];

const DEMO_JOBS: Job[] = [
  {
    id: 1,
    title: "Staff Frontend Engineer — Design Systems",
    company: 1,
    company_name: "Linearity Labs",
    company_detail: DEMO_COMPANIES[0],
    recruiter: 3,
    category: "Engineering",
    location: "San Francisco, CA",
    work_mode: "Hybrid",
    employment_type: "Full-time",
    experience_level: "Senior",
    salary_min: 175000,
    salary_max: 225000,
    salary_currency: "USD",
    description: "Lead the architecture of Linearity's core React 19 UI primitives, keyboard-first command palette, and fluid motion system.",
    responsibilities: [
      "Architect composable, accessible React + TypeScript components with sub-16ms interactions.",
      "Partner with product designers to evolve our multi-theme token architecture.",
      "Mentor engineers on frontend performance, profiling, and testing practices.",
    ],
    qualifications: [
      "5+ years building complex production web applications in React and TypeScript.",
      "Deep understanding of CSS architecture and animation ergonomics.",
    ],
    skills: ["React", "TypeScript", "Tailwind CSS", "Framer Motion", "Accessibility"],
    benefits: ["Equity package", "Health & dental 100%", "$4,000 learning stipend", "Flexible PTO"],
    deadline: "2027-01-15",
    status: "active",
    is_trending: true,
    views_count: 412,
    applicants_count: 1,
    is_saved: false,
    has_applied: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 2,
    title: "Senior Full-Stack Engineer (React + Django)",
    company: 2,
    company_name: "Aether AI",
    company_detail: DEMO_COMPANIES[1],
    recruiter: 3,
    category: "Engineering",
    location: "New York, NY",
    work_mode: "Remote",
    employment_type: "Full-time",
    experience_level: "Senior",
    salary_min: 165000,
    salary_max: 210000,
    salary_currency: "USD",
    description: "Own end-to-end product features for Aether's enterprise evaluation platform spanning React workflows and Django REST APIs.",
    responsibilities: [
      "Design and ship scalable REST APIs in Django REST Framework backed by PostgreSQL.",
      "Build responsive data-dense dashboards with Recharts and TypeScript.",
    ],
    qualifications: ["4+ years with Python/Django and modern React + TypeScript."],
    skills: ["React", "TypeScript", "Python", "Django", "PostgreSQL"],
    benefits: ["Remote-first", "Home office budget", "Competitive equity"],
    deadline: "2027-01-20",
    status: "active",
    is_trending: true,
    views_count: 356,
    applicants_count: 1,
    is_saved: false,
    has_applied: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 3,
    title: "Principal Product Designer",
    company: 5,
    company_name: "Atelier Studio",
    company_detail: DEMO_COMPANIES[4],
    recruiter: 3,
    category: "Design",
    location: "Austin, TX",
    work_mode: "Remote",
    employment_type: "Full-time",
    experience_level: "Lead",
    salary_min: 160000,
    salary_max: 205000,
    salary_currency: "USD",
    description: "Shape the future of collaborative spatial design at Atelier Studio from ambiguous concepts to polished interactive specs.",
    responsibilities: ["Define visual direction and interaction patterns across web and desktop."],
    qualifications: ["6+ years designing B2B creative or productivity SaaS tools."],
    skills: ["Figma", "Design Systems", "Prototyping", "Motion Design"],
    benefits: ["Sabbatical after 4 years", "Wellness stipend"],
    deadline: "2027-01-25",
    status: "active",
    is_trending: true,
    views_count: 289,
    applicants_count: 1,
    is_saved: true,
    has_applied: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 4,
    title: "Machine Learning Engineer — Applied NLP",
    company: 2,
    company_name: "Aether AI",
    company_detail: DEMO_COMPANIES[1],
    recruiter: 3,
    category: "AI & Data",
    location: "Remote",
    work_mode: "Remote",
    employment_type: "Full-time",
    experience_level: "Senior",
    salary_min: 185000,
    salary_max: 245000,
    salary_currency: "USD",
    description: "Build structured reasoning pipelines, retrieval architectures, and benchmark suites powering Aether's enterprise agents.",
    responsibilities: ["Fine-tune and evaluate domain-specific language models for high-precision tasks."],
    qualifications: ["MS/PhD or equivalent industry experience in NLP or applied ML."],
    skills: ["Python", "PyTorch", "LLMs", "FastAPI"],
    benefits: ["GPU compute budget", "Conference travel"],
    deadline: "2027-02-01",
    status: "active",
    is_trending: true,
    views_count: 510,
    applicants_count: 0,
    is_saved: true,
    has_applied: false,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 5,
    title: "Product Manager — Treasury & Payments",
    company: 3,
    company_name: "Northstar Fintech",
    company_detail: DEMO_COMPANIES[2],
    recruiter: 3,
    category: "Product",
    location: "London, UK",
    work_mode: "Hybrid",
    employment_type: "Full-time",
    experience_level: "Mid",
    salary_min: 135000,
    salary_max: 175000,
    salary_currency: "USD",
    description: "Drive roadmap execution for Northstar's programmable multi-currency treasury suite.",
    responsibilities: ["Own product discovery, customer interviews, and roadmap prioritization."],
    qualifications: ["3+ years in B2B product management, ideally within fintech or SaaS."],
    skills: ["Product Strategy", "Fintech", "SQL", "API Design"],
    benefits: ["28 days PTO", "Equity options"],
    deadline: "2027-02-05",
    status: "active",
    is_trending: true,
    views_count: 244,
    applicants_count: 1,
    is_saved: false,
    has_applied: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: 6,
    title: "Backend Platform Engineer — Distributed Systems",
    company: 4,
    company_name: "Kinetix Cloud",
    company_detail: DEMO_COMPANIES[3],
    recruiter: 3,
    category: "Engineering",
    location: "Seattle, WA",
    work_mode: "Hybrid",
    employment_type: "Full-time",
    experience_level: "Senior",
    salary_min: 170000,
    salary_max: 220000,
    salary_currency: "USD",
    description: "Build resilient control-plane services and automated database provisioning pipelines for Kinetix Cloud.",
    responsibilities: ["Architect fault-tolerant orchestration APIs in Python and Go."],
    qualifications: ["4+ years working on cloud infrastructure or databases."],
    skills: ["Python", "PostgreSQL", "Docker", "Kubernetes", "Redis"],
    benefits: ["401(k) match", "Comprehensive healthcare"],
    deadline: "2027-02-10",
    status: "active",
    is_trending: false,
    views_count: 198,
    applicants_count: 0,
    is_saved: false,
    has_applied: false,
    created_at: NOW,
    updated_at: NOW,
  },
];

const DEMO_USERS: Record<string, User> = {
  "alex.rivera@hireflow.io": {
    id: 1,
    email: "alex.rivera@hireflow.io",
    username: "alexrivera",
    first_name: "Alex",
    last_name: "Rivera",
    full_name: "Alex Rivera",
    role: "candidate",
    phone: "+1 (415) 555-0148",
    avatar_color: "#6366f1",
    is_active: true,
    created_at: NOW,
    candidate_profile: {
      id: 1,
      headline: "Senior Product & Frontend Engineer (React, TypeScript, Design Systems)",
      bio: "8+ years crafting high-craft SaaS applications, interactive dashboards, and accessible design systems.",
      location: "San Francisco, CA",
      experience_years: 7,
      expected_salary: 175000,
      open_to_work: true,
      skills: [
        { name: "React", level: "Expert" },
        { name: "TypeScript", level: "Expert" },
        { name: "Tailwind CSS", level: "Expert" },
        { name: "Framer Motion", level: "Advanced" },
        { name: "Python", level: "Intermediate" },
        { name: "Django", level: "Intermediate" },
      ],
      experience: [
        {
          id: "exp-1",
          title: "Senior Frontend Engineer",
          company: "Veloce Cloud",
          location: "San Francisco, CA",
          start_date: "2023-02",
          end_date: "Present",
          current: true,
          description: "Led the core workspace UI and component library used by 120k+ monthly active teams.",
        },
      ],
      education: [
        {
          id: "edu-1",
          school: "UC Berkeley",
          degree: "B.S.",
          field: "EECS",
          start_year: "2015",
          end_year: "2019",
        },
      ],
      certifications: [
        {
          id: "cert-1",
          name: "AWS Certified Developer – Associate",
          issuer: "AWS",
          year: "2024",
          credential_url: "",
        },
      ],
      portfolio_url: "https://alexrivera.dev",
      github_url: "https://github.com/alexrivera",
      linkedin_url: "https://linkedin.com/in/alexrivera",
      profile_completion: 100,
      updated_at: NOW,
    },
  },
  "elena.vance@hireflow.io": {
    id: 3,
    email: "elena.vance@hireflow.io",
    username: "elenavance",
    first_name: "Elena",
    last_name: "Vance",
    full_name: "Elena Vance",
    role: "recruiter",
    phone: "+1 (415) 555-0192",
    avatar_color: "#8b5cf6",
    is_active: true,
    created_at: NOW,
    recruiter_profile: {
      id: 1,
      company: 1,
      company_id: 1,
      company_name: "Linearity Labs",
      title: "Head of Technical Recruiting",
      department: "Talent & Engineering",
      bio: "Partnering with engineering founders to build world-class product teams.",
      verified: true,
    },
  },
  "admin@hireflow.io": {
    id: 4,
    email: "admin@hireflow.io",
    username: "hireflowadmin",
    first_name: "Srinath",
    last_name: "K.",
    full_name: "Srinath K.",
    role: "admin",
    phone: "",
    avatar_color: "#10b981",
    is_active: true,
    created_at: NOW,
  },
};

const DEMO_RESUMES: Resume[] = [
  {
    id: 1,
    title: "Alex_Rivera_Senior_Frontend_2026.pdf",
    file: null,
    file_url: null,
    file_name: "Alex_Rivera_Senior_Frontend_2026.pdf",
    file_size: 248910,
    file_type: "application/pdf",
    is_primary: true,
    parsed_summary: "Senior Product & Frontend Engineer with 7+ years in React 19, TypeScript, Tailwind CSS, and Python/Django integration.",
    uploaded_at: NOW,
  },
];

let runtimeJobs = [...DEMO_JOBS];
let runtimeApps: Application[] = [
  {
    id: 1,
    job: 1,
    job_detail: DEMO_JOBS[0],
    candidate: 1,
    candidate_detail: DEMO_USERS["alex.rivera@hireflow.io"],
    resume: 1,
    resume_detail: DEMO_RESUMES[0],
    cover_letter: "Excited to bring 7 years of React & design system leadership to Linearity Labs.",
    status: "Interview",
    match_score: 96,
    recruiter_notes: "Strong design systems portfolio.",
    timeline: [
      { status: "Applied", timestamp: NOW, note: "Application submitted.", actor: "Alex Rivera" },
      { status: "Shortlisted", timestamp: NOW, note: "Shortlisted for panel.", actor: "Elena Vance" },
      { status: "Interview", timestamp: NOW, note: "Technical interview scheduled.", actor: "Elena Vance" },
    ],
    interviews: [
      {
        id: 1,
        application: 1,
        job_title: DEMO_JOBS[0].title,
        company_name: "Linearity Labs",
        candidate_name: "Alex Rivera",
        scheduled_at: new Date(Date.now() + 86400000 * 2).toISOString(),
        duration_minutes: 60,
        interview_type: "Technical",
        meeting_link: "https://meet.hireflow.io/linearity-ds-panel",
        location: "HireFlow Video Room",
        notes: "Live component architecture & accessibility deep-dive.",
        status: "Scheduled",
      },
    ],
    applied_at: NOW,
    updated_at: NOW,
  },
  {
    id: 2,
    job: 2,
    job_detail: DEMO_JOBS[1],
    candidate: 1,
    candidate_detail: DEMO_USERS["alex.rivera@hireflow.io"],
    resume: 1,
    resume_detail: DEMO_RESUMES[0],
    cover_letter: "Full-stack React + Django background aligns directly.",
    status: "Shortlisted",
    match_score: 92,
    recruiter_notes: "Great full-stack depth.",
    timeline: [
      { status: "Applied", timestamp: NOW, note: "Application submitted.", actor: "Alex Rivera" },
      { status: "Shortlisted", timestamp: NOW, note: "Moved to Shortlisted cohort.", actor: "Elena Vance" },
    ],
    interviews: [],
    applied_at: NOW,
    updated_at: NOW,
  },
];

let runtimeNotifications: NotificationItem[] = [
  {
    id: 1,
    title: "Interview Scheduled: Staff Frontend Engineer",
    message: "Linearity Labs scheduled a 60-min Technical interview.",
    category: "interview",
    is_read: false,
    link: "/applications",
    created_at: NOW,
  },
  {
    id: 2,
    title: "Shortlisted at Aether AI",
    message: "You were shortlisted for Senior Full-Stack Engineer.",
    category: "application",
    is_read: false,
    link: "/applications",
    created_at: NOW,
  },
];

function ok<T>(data: T, config: AxiosRequestConfig): AxiosResponse<T> {
  return {
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config: config as AxiosResponse["config"],
  };
}

export function handleDemoFallback(config: AxiosRequestConfig): AxiosResponse | null {
  const url = (config.url || "").split("?")[0];
  const method = (config.method || "get").toLowerCase();
  const body =
    typeof config.data === "string"
      ? (() => {
          try {
            return JSON.parse(config.data);
          } catch {
            return {};
          }
        })()
      : config.data || {};

  if (url === "/health/") {
    return ok({ status: "ok", service: "HireFlow Cloud Preview" }, config);
  }

  if (url === "/auth/login/" && method === "post") {
    const email = (body.email || "alex.rivera@hireflow.io").toLowerCase();
    const user = DEMO_USERS[email] || DEMO_USERS["alex.rivera@hireflow.io"];
    return ok({ access: "demo-jwt-access", refresh: "demo-jwt-refresh", user }, config);
  }

  if (url === "/auth/register/" && method === "post") {
    const user: User = {
      ...DEMO_USERS["alex.rivera@hireflow.io"],
      id: Date.now(),
      email: body.email || "new@hireflow.io",
      first_name: body.first_name || "New",
      last_name: body.last_name || "User",
      full_name: `${body.first_name || "New"} ${body.last_name || "User"}`.trim(),
      role: body.role === "recruiter" ? "recruiter" : "candidate",
    };
    return ok({ access: "demo-jwt-access", refresh: "demo-jwt-refresh", user }, config);
  }

  if (url === "/auth/me/") {
    return ok(DEMO_USERS["alex.rivera@hireflow.io"], config);
  }

  if (url === "/auth/logout/" || url === "/auth/change-password/") {
    return ok({ detail: "Success" }, config);
  }

  if (url === "/dashboard/public-stats/") {
    return ok(
      {
        active_jobs: runtimeJobs.length,
        companies: DEMO_COMPANIES.length,
        candidates: 2,
        applications: runtimeApps.length,
        category_counts: {
          Engineering: 3,
          Design: 1,
          "AI & Data": 1,
          Product: 1,
        },
      },
      config
    );
  }

  if (url === "/companies/") {
    return ok(DEMO_COMPANIES, config);
  }

  if (url === "/jobs/") {
    const params = (config.params || {}) as Record<string, string>;
    let filtered = [...runtimeJobs];
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company_name.toLowerCase().includes(q) ||
          j.skills.some((s) => s.toLowerCase().includes(q))
      );
    }
    if (params.category && params.category !== "All") {
      filtered = filtered.filter((j) => j.category === params.category);
    }
    if (params.work_mode && params.work_mode !== "All") {
      filtered = filtered.filter((j) => j.work_mode === params.work_mode);
    }
    if (params.trending === "true") {
      filtered = filtered.filter((j) => j.is_trending);
    }
    return ok({ count: filtered.length, next: null, previous: null, results: filtered }, config);
  }

  const jobDetailMatch = url.match(/^\/jobs\/(\d+)\/$/);
  if (jobDetailMatch) {
    const id = Number(jobDetailMatch[1]);
    const found = runtimeJobs.find((j) => j.id === id) || runtimeJobs[0];
    return ok({ ...found, similar_jobs: runtimeJobs.filter((j) => j.id !== found.id).slice(0, 3) }, config);
  }

  const saveMatch = url.match(/^\/jobs\/(\d+)\/save\/$/);
  if (saveMatch && method === "post") {
    const id = Number(saveMatch[1]);
    let saved = false;
    runtimeJobs = runtimeJobs.map((j) => {
      if (j.id === id) {
        saved = !j.is_saved;
        return { ...j, is_saved: saved };
      }
      return j;
    });
    return ok({ saved, job_id: id }, config);
  }

  if (url === "/jobs/saved/") {
    return ok(
      runtimeJobs.filter((j) => j.is_saved).map((j) => ({ id: j.id, job: j.id, job_detail: j })),
      config
    );
  }

  if (url === "/jobs/create/" && method === "post") {
    const comp = DEMO_COMPANIES.find((c) => c.id === Number(body.company)) || DEMO_COMPANIES[0];
    const created: Job = {
      ...DEMO_JOBS[0],
      id: Date.now(),
      title: body.title || "New Role",
      company: comp.id,
      company_name: comp.name,
      company_detail: comp,
      location: body.location || "Remote",
      work_mode: body.work_mode || "Remote",
      salary_min: Number(body.salary_min || 120000),
      salary_max: Number(body.salary_max || 160000),
      skills: body.skills || ["React", "TypeScript"],
      description: body.description || "",
      has_applied: false,
      is_saved: false,
    };
    runtimeJobs = [created, ...runtimeJobs];
    return ok(created, config);
  }

  if (url === "/resumes/") {
    return ok(DEMO_RESUMES, config);
  }

  if (url === "/applications/my/" || url === "/recruiter/applicants/") {
    return ok(runtimeApps, config);
  }

  if (url === "/applications/" && method === "post") {
    const job = runtimeJobs.find((j) => j.id === Number(body.job)) || runtimeJobs[0];
    const app: Application = {
      id: Date.now(),
      job: job.id,
      job_detail: job,
      candidate: 1,
      candidate_detail: DEMO_USERS["alex.rivera@hireflow.io"],
      resume: 1,
      resume_detail: DEMO_RESUMES[0],
      cover_letter: body.cover_letter || "",
      status: "Applied",
      match_score: 91,
      recruiter_notes: "",
      timeline: [{ status: "Applied", timestamp: new Date().toISOString(), note: "Application submitted.", actor: "Alex Rivera" }],
      interviews: [],
      applied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    runtimeApps = [app, ...runtimeApps];
    runtimeJobs = runtimeJobs.map((j) => (j.id === job.id ? { ...j, has_applied: true } : j));
    return ok(app, config);
  }

  const appStatusMatch = url.match(/^\/applications\/(\d+)\/status\/$/);
  if (appStatusMatch && method === "patch") {
    const id = Number(appStatusMatch[1]);
    const st = body.status as ApplicationStatus;
    let updated = runtimeApps[0];
    runtimeApps = runtimeApps.map((a) => {
      if (a.id === id) {
        updated = {
          ...a,
          status: st,
          timeline: [
            ...a.timeline,
            { status: st, timestamp: new Date().toISOString(), note: body.note || `Moved to ${st}`, actor: "Elena Vance" },
          ],
        };
        return updated;
      }
      return a;
    });
    return ok(updated, config);
  }

  const appDelMatch = url.match(/^\/applications\/(\d+)\/$/);
  if (appDelMatch && method === "delete") {
    const id = Number(appDelMatch[1]);
    runtimeApps = runtimeApps.filter((a) => a.id !== id);
    return ok({}, config);
  }

  if (url === "/recruiter/jobs/") {
    return ok(runtimeJobs, config);
  }

  if (url === "/interviews/") {
    const allIvs: Interview[] = runtimeApps.flatMap((a) => a.interviews || []);
    return ok(allIvs, config);
  }

  if (url === "/notifications/") {
    return ok(runtimeNotifications, config);
  }

  if (url === "/notifications/read-all/" || url === "/notifications/newsletter/") {
    runtimeNotifications = runtimeNotifications.map((n) => ({ ...n, is_read: true }));
    return ok({ status: "ok" }, config);
  }

  if (url === "/dashboard/overview/") {
    return ok(
      {
        role: "candidate",
        kpis: {
          total_applications: runtimeApps.length,
          shortlisted: runtimeApps.filter((a) => ["Shortlisted", "Interview", "Selected"].includes(a.status)).length,
          interviews_scheduled: 1,
          saved_jobs: runtimeJobs.filter((j) => j.is_saved).length,
          profile_completion: 100,
          active_jobs: runtimeJobs.length,
          total_jobs: runtimeJobs.length,
          total_applicants: runtimeApps.length,
          hires: 0,
        },
        pipeline_chart: [
          { name: "Applied", value: runtimeApps.filter((a) => a.status === "Applied").length },
          { name: "Under Review", value: runtimeApps.filter((a) => a.status === "Under Review").length },
          { name: "Shortlisted", value: runtimeApps.filter((a) => a.status === "Shortlisted").length },
          { name: "Interview", value: runtimeApps.filter((a) => a.status === "Interview").length },
        ],
        activity_series: [
          { label: "Nov 15", applications: 1, views: 22 },
          { label: "Nov 22", applications: 2, views: 34 },
          { label: "Nov 29", applications: 1, views: 41 },
          { label: "Dec 06", applications: 3, views: 53 },
        ],
        funnel_chart: [
          { stage: "Applied", count: runtimeApps.length },
          { stage: "Shortlisted", count: 2 },
          { stage: "Interview", count: 1 },
        ],
        velocity_series: [
          { day: "Mon", applicants: 4, shortlisted: 1 },
          { day: "Tue", applicants: 7, shortlisted: 3 },
          { day: "Wed", applicants: 5, shortlisted: 2 },
          { day: "Thu", applicants: 9, shortlisted: 4 },
          { day: "Fri", applicants: 6, shortlisted: 2 },
        ],
        recent_applications: runtimeApps,
        upcoming_interviews: runtimeApps.flatMap((a) => a.interviews || []),
      },
      config
    );
  }

  if (url === "/dashboard/admin/") {
    return ok(
      {
        role: "admin",
        kpis: {
          total_users: 4,
          candidates: 2,
          recruiters: 1,
          total_jobs: runtimeJobs.length,
          pending_jobs: 0,
          total_companies: DEMO_COMPANIES.length,
          verified_companies: DEMO_COMPANIES.filter((c) => c.is_verified).length,
          total_applications: runtimeApps.length,
        },
        category_chart: [
          { category: "Engineering", count: 3 },
          { category: "Design", count: 1 },
          { category: "AI & Data", count: 1 },
          { category: "Product", count: 1 },
        ],
        growth_series: [
          { month: "Sep", candidates: 690, recruiters: 74, jobs: 164 },
          { month: "Oct", candidates: 910, recruiters: 96, jobs: 215 },
          { month: "Nov", candidates: 1240, recruiters: 128, jobs: 290 },
          { month: "Dec", candidates: 1580, recruiters: 162, jobs: 348 },
        ],
        users: Object.values(DEMO_USERS),
        jobs: runtimeJobs,
        companies: DEMO_COMPANIES,
      },
      config
    );
  }

  return null;
}
