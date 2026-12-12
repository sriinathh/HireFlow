from datetime import date, timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import CandidateProfile, RecruiterProfile, User
from applications.models import Application
from companies.models import Company
from interviews.models import Interview
from jobs.models import Job, SavedJob
from notifications.models import Notification
from resumes.models import Resume


class Command(BaseCommand):
    help = "Seeds realistic HireFlow demo users, companies, jobs, resumes, applications, and interviews."

    def handle(self, *args, **options):
        if Job.objects.exists():
            self.stdout.write(self.style.WARNING("HireFlow data already exists. Skipping seed."))
            return

        now = timezone.now()

        # 1. Users: Candidate, Recruiters, Admin
        candidate, _ = User.objects.get_or_create(
            email="alex.rivera@hireflow.io",
            defaults={
                "username": "alexrivera",
                "first_name": "Alex",
                "last_name": "Rivera",
                "role": "candidate",
                "phone": "+1 (415) 555-0148",
                "avatar_color": "#6366f1",
            },
        )
        candidate.set_password("Demo1234!")
        candidate.save()

        CandidateProfile.objects.get_or_create(
            user=candidate,
            defaults={
                "headline": "Senior Product & Frontend Engineer (React, TypeScript, Design Systems)",
                "bio": "8+ years crafting high-craft SaaS applications, interactive dashboards, and accessible design systems. Passionate about developer experience, fluid motion, and product-led growth.",
                "location": "San Francisco, CA",
                "experience_years": 7,
                "expected_salary": 175000,
                "open_to_work": True,
                "skills": [
                    {"name": "React", "level": "Expert"},
                    {"name": "TypeScript", "level": "Expert"},
                    {"name": "Tailwind CSS", "level": "Expert"},
                    {"name": "Framer Motion", "level": "Advanced"},
                    {"name": "Python", "level": "Intermediate"},
                    {"name": "Django", "level": "Intermediate"},
                    {"name": "GraphQL", "level": "Advanced"},
                    {"name": "Figma", "level": "Advanced"},
                ],
                "experience": [
                    {
                        "id": "exp-1",
                        "title": "Senior Frontend Engineer",
                        "company": "Veloce Cloud",
                        "location": "San Francisco, CA",
                        "start_date": "2023-02",
                        "end_date": "Present",
                        "current": True,
                        "description": "Led the core workspace UI and component library used by 120k+ monthly active teams. Reduced bundle size by 34% and shipped a real-time analytics canvas.",
                    },
                    {
                        "id": "exp-2",
                        "title": "Frontend Engineer",
                        "company": "PulseMetrics",
                        "location": "Remote",
                        "start_date": "2020-05",
                        "end_date": "2023-01",
                        "current": False,
                        "description": "Built multi-tenant reporting dashboards with React, TypeScript, and Recharts; partnered closely with product design on motion language.",
                    },
                ],
                "education": [
                    {
                        "id": "edu-1",
                        "school": "University of California, Berkeley",
                        "degree": "B.S.",
                        "field": "Electrical Engineering & Computer Sciences",
                        "start_year": "2015",
                        "end_year": "2019",
                    }
                ],
                "certifications": [
                    {
                        "id": "cert-1",
                        "name": "AWS Certified Developer – Associate",
                        "issuer": "Amazon Web Services",
                        "year": "2024",
                        "credential_url": "https://aws.amazon.com/certification/",
                    }
                ],
                "portfolio_url": "https://alexrivera.dev",
                "github_url": "https://github.com/alexrivera",
                "linkedin_url": "https://linkedin.com/in/alexrivera",
            },
        )

        candidate_two, _ = User.objects.get_or_create(
            email="maya.chen@hireflow.io",
            defaults={
                "username": "mayachen",
                "first_name": "Maya",
                "last_name": "Chen",
                "role": "candidate",
                "avatar_color": "#0ea5e9",
            },
        )
        candidate_two.set_password("Demo1234!")
        candidate_two.save()
        CandidateProfile.objects.get_or_create(
            user=candidate_two,
            defaults={
                "headline": "Staff Product Designer & Design Systems Architect",
                "bio": "Design leader focused on fintech, developer tooling, and B2B workflow clarity.",
                "location": "New York, NY",
                "experience_years": 6,
                "expected_salary": 165000,
                "skills": [
                    {"name": "Figma", "level": "Expert"},
                    {"name": "Design Systems", "level": "Expert"},
                    {"name": "Prototyping", "level": "Expert"},
                    {"name": "React", "level": "Intermediate"},
                ],
            },
        )

        recruiter, _ = User.objects.get_or_create(
            email="elena.vance@hireflow.io",
            defaults={
                "username": "elenavance",
                "first_name": "Elena",
                "last_name": "Vance",
                "role": "recruiter",
                "phone": "+1 (415) 555-0192",
                "avatar_color": "#8b5cf6",
            },
        )
        recruiter.set_password("Demo1234!")
        recruiter.save()

        admin_user, _ = User.objects.get_or_create(
            email="admin@hireflow.io",
            defaults={
                "username": "hireflowadmin",
                "first_name": "Srinath",
                "last_name": "K.",
                "role": "admin",
                "is_staff": True,
                "is_superuser": True,
                "avatar_color": "#10b981",
            },
        )
        admin_user.set_password("Demo1234!")
        admin_user.save()

        # 2. Companies
        companies_data = [
            {
                "name": "Linearity Labs",
                "slug": "linearity-labs",
                "tagline": "Next-generation developer workflow and issue intelligence.",
                "description": "Linearity Labs crafts ultra-fast planning and observability tools trusted by modern engineering organizations worldwide.",
                "industry": "Developer Tools",
                "size": "101-250 employees",
                "location": "San Francisco, CA",
                "website": "https://linearity.example.com",
                "logo_color": "#6366f1",
                "logo_initials": "LL",
                "founded_year": 2021,
                "is_verified": True,
                "is_featured": True,
            },
            {
                "name": "Aether AI",
                "slug": "aether-ai",
                "tagline": "Applied multimodal reasoning for enterprise teams.",
                "description": "Aether AI builds reliable AI copilots, structured extraction pipelines, and human-in-the-loop review workspaces.",
                "industry": "Artificial Intelligence",
                "size": "251-500 employees",
                "location": "New York, NY",
                "website": "https://aether.example.com",
                "logo_color": "#0ea5e9",
                "logo_initials": "AE",
                "founded_year": 2022,
                "is_verified": True,
                "is_featured": True,
            },
            {
                "name": "Northstar Fintech",
                "slug": "northstar-fintech",
                "tagline": "Programmable treasury and global payouts infrastructure.",
                "description": "Northstar empowers fast-scaling companies to automate multi-currency treasury, payroll, and compliance.",
                "industry": "Fintech",
                "size": "501-1000 employees",
                "location": "London, UK",
                "website": "https://northstar.example.com",
                "logo_color": "#10b981",
                "logo_initials": "NF",
                "founded_year": 2019,
                "is_verified": True,
                "is_featured": True,
            },
            {
                "name": "Kinetix Cloud",
                "slug": "kinetix-cloud",
                "tagline": "Zero-latency edge compute and global databases.",
                "description": "Kinetix Cloud runs distributed PostgreSQL and edge workers across 45 regions with instant branching.",
                "industry": "Cloud Infrastructure",
                "size": "101-250 employees",
                "location": "Seattle, WA",
                "website": "https://kinetix.example.com",
                "logo_color": "#8b5cf6",
                "logo_initials": "KC",
                "founded_year": 2020,
                "is_verified": True,
                "is_featured": True,
            },
            {
                "name": "Atelier Studio",
                "slug": "atelier-studio",
                "tagline": "Collaborative spatial design platform for product teams.",
                "description": "Atelier brings real-time vector prototyping, motion choreography, and code handoff into one canvas.",
                "industry": "Design Software",
                "size": "51-100 employees",
                "location": "Austin, TX",
                "website": "https://atelier.example.com",
                "logo_color": "#f43f5e",
                "logo_initials": "AS",
                "founded_year": 2021,
                "is_verified": True,
                "is_featured": True,
            },
            {
                "name": "Vanguard Health",
                "slug": "vanguard-health",
                "tagline": "Connected diagnostics and clinician workflow OS.",
                "description": "Vanguard streamlines clinical operations with thoughtful software designed alongside physicians.",
                "industry": "HealthTech",
                "size": "251-500 employees",
                "location": "Boston, MA",
                "website": "https://vanguard.example.com",
                "logo_color": "#f59e0b",
                "logo_initials": "VH",
                "founded_year": 2018,
                "is_verified": False,
                "is_featured": False,
            },
        ]

        companies = []
        for c_data in companies_data:
            comp, _ = Company.objects.get_or_create(
                slug=c_data["slug"],
                defaults={**c_data, "created_by": recruiter},
            )
            companies.append(comp)

        RecruiterProfile.objects.get_or_create(
            user=recruiter,
            defaults={
                "company": companies[0],
                "title": "Head of Technical Recruiting",
                "department": "Talent & Engineering",
                "bio": "Partnering with engineering and design founders to build world-class product teams.",
                "verified": True,
            },
        )

        # 3. Jobs (10 rich realistic jobs across categories, modes, and levels)
        jobs_data = [
            {
                "title": "Staff Frontend Engineer — Design Systems",
                "company": companies[0],
                "category": "Engineering",
                "location": "San Francisco, CA",
                "work_mode": "Hybrid",
                "employment_type": "Full-time",
                "experience_level": "Senior",
                "salary_min": 175000,
                "salary_max": 225000,
                "is_trending": True,
                "skills": ["React", "TypeScript", "Tailwind CSS", "Framer Motion", "Accessibility"],
                "description": "Lead the architecture of Linearity's core React 19 UI primitives, keyboard-first command palette, and fluid motion system used daily by thousands of product teams.",
                "responsibilities": [
                    "Architect composable, accessible React + TypeScript components with sub-16ms interactions.",
                    "Partner with product designers to evolve our multi-theme token architecture.",
                    "Mentor engineers on frontend performance, profiling, and testing practices.",
                    "Drive adoption of automated visual regression and keyboard navigation standards.",
                ],
                "qualifications": [
                    "5+ years building complex production web applications in React and TypeScript.",
                    "Deep understanding of browser rendering, CSS architecture, and animation ergonomics.",
                    "Track record shipping design systems or developer-facing SaaS products.",
                ],
                "benefits": ["Equity package", "Health & dental 100%", "$4,000 learning stipend", "Flexible PTO"],
                "status": "active",
                "views_count": 412,
            },
            {
                "title": "Senior Full-Stack Engineer (React + Django)",
                "company": companies[1],
                "category": "Engineering",
                "location": "New York, NY",
                "work_mode": "Remote",
                "employment_type": "Full-time",
                "experience_level": "Senior",
                "salary_min": 165000,
                "salary_max": 210000,
                "is_trending": True,
                "skills": ["React", "TypeScript", "Python", "Django", "PostgreSQL"],
                "description": "Own end-to-end product features for Aether's enterprise evaluation platform, spanning sleek React workflows and high-throughput Django REST APIs.",
                "responsibilities": [
                    "Design and ship scalable REST APIs in Django REST Framework backed by PostgreSQL.",
                    "Build responsive data-dense dashboards with Recharts and TypeScript.",
                    "Collaborate directly with ML researchers to productize model evaluation pipelines.",
                ],
                "qualifications": [
                    "4+ years with Python/Django and modern React + TypeScript.",
                    "Strong relational database modeling and query optimization skills.",
                    "Product-minded builder who thrives in autonomous teams.",
                ],
                "benefits": ["Remote-first", "Home office budget", "Competitive equity", "Annual offsites"],
                "status": "active",
                "views_count": 356,
            },
            {
                "title": "Principal Product Designer",
                "company": companies[4],
                "category": "Design",
                "location": "Austin, TX",
                "work_mode": "Remote",
                "employment_type": "Full-time",
                "experience_level": "Lead",
                "salary_min": 160000,
                "salary_max": 205000,
                "is_trending": True,
                "skills": ["Figma", "Design Systems", "Prototyping", "Motion Design", "User Research"],
                "description": "Shape the future of collaborative spatial design at Atelier Studio. Lead end-to-end UX from ambiguous concepts to polished interactive specs.",
                "responsibilities": [
                    "Define visual direction and interaction patterns across web and desktop surfaces.",
                    "Create interactive prototypes to validate complex multi-player workflows.",
                    "Partner closely with engineering leads to maintain pixel-perfect fidelity.",
                ],
                "qualifications": [
                    "6+ years designing B2B creative or productivity SaaS tools.",
                    "Portfolio demonstrating systems thinking and exceptional visual craft.",
                ],
                "benefits": ["Sabbatical after 4 years", "Wellness stipend", "Top-tier hardware"],
                "status": "active",
                "views_count": 289,
            },
            {
                "title": "Backend Platform Engineer — Distributed Systems",
                "company": companies[3],
                "category": "Engineering",
                "location": "Seattle, WA",
                "work_mode": "Hybrid",
                "employment_type": "Full-time",
                "experience_level": "Senior",
                "salary_min": 170000,
                "salary_max": 220000,
                "is_trending": False,
                "skills": ["Python", "PostgreSQL", "Docker", "Kubernetes", "Redis"],
                "description": "Build resilient control-plane services and automated database provisioning pipelines for Kinetix Cloud's global infrastructure.",
                "responsibilities": [
                    "Architect fault-tolerant orchestration APIs in Python and Go.",
                    "Improve observability, alerting, and multi-region failover automation.",
                    "Collaborate with SREs to maintain 99.99% SLA across customer clusters.",
                ],
                "qualifications": [
                    "4+ years working on cloud infrastructure, databases, or distributed services.",
                    "Strong knowledge of PostgreSQL internals and container orchestration.",
                ],
                "benefits": ["401(k) match", "Comprehensive healthcare", "Commuter benefits"],
                "status": "active",
                "views_count": 198,
            },
            {
                "title": "Product Manager — Treasury & Payments",
                "company": companies[2],
                "category": "Product",
                "location": "London, UK",
                "work_mode": "Hybrid",
                "employment_type": "Full-time",
                "experience_level": "Mid",
                "salary_min": 135000,
                "salary_max": 175000,
                "is_trending": True,
                "skills": ["Product Strategy", "Fintech", "SQL", "API Design", "Analytics"],
                "description": "Drive roadmap execution for Northstar's programmable multi-currency treasury suite serving 2,000+ global businesses.",
                "responsibilities": [
                    "Own product discovery, customer interviews, and quarterly roadmap prioritization.",
                    "Define crisp API specs and UX flows alongside engineering and compliance.",
                    "Track activation, retention, and payment volume KPIs.",
                ],
                "qualifications": [
                    "3+ years in B2B product management, ideally within fintech or SaaS.",
                    "Strong analytical rigor and fluent communication with technical teams.",
                ],
                "benefits": ["28 days PTO", "Equity options", "Private healthcare"],
                "status": "active",
                "views_count": 244,
            },
            {
                "title": "Machine Learning Engineer — Applied NLP",
                "company": companies[1],
                "category": "AI & Data",
                "location": "Remote",
                "work_mode": "Remote",
                "employment_type": "Full-time",
                "experience_level": "Senior",
                "salary_min": 185000,
                "salary_max": 245000,
                "is_trending": True,
                "skills": ["Python", "PyTorch", "LLMs", "Evaluation", "FastAPI"],
                "description": "Build structured reasoning pipelines, retrieval architectures, and automated benchmark suites powering Aether's flagship enterprise agents.",
                "responsibilities": [
                    "Fine-tune and evaluate domain-specific language models for high-precision tasks.",
                    "Reduce inference latency and cost through distillation and caching strategies.",
                    "Deploy production inference services with continuous quality monitoring.",
                ],
                "qualifications": [
                    "MS/PhD or equivalent industry experience in NLP or applied ML.",
                    "Hands-on experience shipping production LLM applications.",
                ],
                "benefits": ["GPU compute budget", "Conference travel", "Top-percentile compensation"],
                "status": "active",
                "views_count": 510,
            },
            {
                "title": "Growth Marketing Lead",
                "company": companies[0],
                "category": "Marketing",
                "location": "San Francisco, CA",
                "work_mode": "Hybrid",
                "employment_type": "Full-time",
                "experience_level": "Mid",
                "salary_min": 120000,
                "salary_max": 155000,
                "is_trending": False,
                "skills": ["Demand Gen", "SEO", "Product Marketing", "Analytics", "Lifecycle"],
                "description": "Scale developer adoption and self-serve revenue loops across content, product-led onboarding, and community programs.",
                "responsibilities": [
                    "Launch high-converting product-led growth experiments across web and onboarding.",
                    "Partner with developer relations on technical launches and benchmarks.",
                ],
                "qualifications": [
                    "3+ years leading growth or demand generation at a B2B SaaS startup.",
                ],
                "benefits": ["Equity", "Health insurance", "Flexible schedule"],
                "status": "active",
                "views_count": 165,
            },
            {
                "title": "Frontend Engineering Intern (Summer)",
                "company": companies[4],
                "category": "Engineering",
                "location": "Remote",
                "work_mode": "Remote",
                "employment_type": "Internship",
                "experience_level": "Entry",
                "salary_min": 55000,
                "salary_max": 75000,
                "is_trending": False,
                "skills": ["React", "TypeScript", "CSS", "Git"],
                "description": "Join Atelier's core web team for a 12-week mentorship-rich internship shipping interactive canvas features.",
                "responsibilities": [
                    "Collaborate with senior engineers on UI components and micro-interactions.",
                    "Write clean TypeScript and automated unit tests.",
                ],
                "qualifications": [
                    "Pursuing BS/MS in Computer Science or equivalent portfolio projects.",
                ],
                "benefits": ["Paid relocation/WFH setup", "1:1 Mentorship", "Return offer path"],
                "status": "active",
                "views_count": 321,
            },
            {
                "title": "Solutions Architect — Enterprise Cloud",
                "company": companies[3],
                "category": "Operations",
                "location": "New York, NY",
                "work_mode": "On-site",
                "employment_type": "Full-time",
                "experience_level": "Senior",
                "salary_min": 155000,
                "salary_max": 195000,
                "is_trending": False,
                "skills": ["Cloud Architecture", "PostgreSQL", "Security", "Python", "AWS"],
                "description": "Partner with Fortune 500 engineering leaders to design secure, high-availability Kinetix deployments.",
                "responsibilities": [
                    "Lead technical proofs-of-concept and architecture workshops.",
                    "Relay enterprise customer feedback to product and engineering teams.",
                ],
                "qualifications": [
                    "5+ years in solutions engineering or cloud architecture.",
                ],
                "benefits": ["Bonus structure", "Full medical", "Travel perks"],
                "status": "active",
                "views_count": 142,
            },
            {
                "title": "Clinical UX Researcher",
                "company": companies[5],
                "category": "Design",
                "location": "Boston, MA",
                "work_mode": "Hybrid",
                "employment_type": "Contract",
                "experience_level": "Mid",
                "salary_min": 110000,
                "salary_max": 140000,
                "is_trending": False,
                "skills": ["UX Research", "Usability Testing", "Healthcare", "Synthesis"],
                "description": "Conduct contextual inquiry and usability studies with physicians to simplify diagnostic workflows.",
                "responsibilities": [
                    "Plan and moderate field research sessions across partner clinics.",
                    "Synthesize actionable findings into product design recommendations.",
                ],
                "qualifications": [
                    "3+ years in qualitative and quantitative UX research.",
                ],
                "benefits": ["Flexible hours", "Meaningful healthcare impact"],
                "status": "pending",
                "views_count": 78,
            },
        ]

        jobs = []
        for idx, j_data in enumerate(jobs_data):
            job = Job.objects.create(
                recruiter=recruiter,
                deadline=date.today() + timedelta(days=20 + idx * 5),
                **j_data,
            )
            jobs.append(job)

        # 4. Resumes
        resume_primary = Resume.objects.create(
            user=candidate,
            title="Alex_Rivera_Senior_Frontend_2026.pdf",
            file_name="Alex_Rivera_Senior_Frontend_2026.pdf",
            file_size=248910,
            file_type="application/pdf",
            is_primary=True,
            parsed_summary="Senior Product & Frontend Engineer with 7+ years in React 19, TypeScript, Tailwind CSS, Design Systems, and Python/Django integration. Led UI architecture at Veloce Cloud serving 120k MAUs.",
        )
        Resume.objects.create(
            user=candidate_two,
            title="Maya_Chen_Product_Design_CV.pdf",
            file_name="Maya_Chen_Product_Design_CV.pdf",
            file_size=312400,
            file_type="application/pdf",
            is_primary=True,
            parsed_summary="Staff Product Designer specializing in Figma design systems, spatial interfaces, and developer tools.",
        )

        # 5. Saved Jobs
        SavedJob.objects.create(user=candidate, job=jobs[2])
        SavedJob.objects.create(user=candidate, job=jobs[5])

        # 6. Applications with rich timelines
        app1 = Application.objects.create(
            job=jobs[0],
            candidate=candidate,
            resume=resume_primary,
            cover_letter="Excited to bring 7 years of React & design system leadership to Linearity Labs.",
            status="Interview",
            match_score=96,
            recruiter_notes="Strong design systems portfolio and deep TypeScript depth. Fast-track to technical panel.",
            timeline=[
                {
                    "status": "Applied",
                    "timestamp": (now - timedelta(days=9)).isoformat(),
                    "note": "Application submitted with primary resume.",
                    "actor": "Alex Rivera",
                },
                {
                    "status": "Under Review",
                    "timestamp": (now - timedelta(days=7)).isoformat(),
                    "note": "Application reviewed by Elena Vance.",
                    "actor": "Elena Vance",
                },
                {
                    "status": "Shortlisted",
                    "timestamp": (now - timedelta(days=5)).isoformat(),
                    "note": "Shortlisted for Design Systems team alignment.",
                    "actor": "Elena Vance",
                },
                {
                    "status": "Interview",
                    "timestamp": (now - timedelta(days=2)).isoformat(),
                    "note": "Technical architecture interview scheduled.",
                    "actor": "Elena Vance",
                },
            ],
        )

        app2 = Application.objects.create(
            job=jobs[1],
            candidate=candidate,
            resume=resume_primary,
            cover_letter="Full-stack React + Django experience aligns directly with Aether's evaluation platform.",
            status="Shortlisted",
            match_score=92,
            recruiter_notes="Great full-stack background across React and Django.",
            timeline=[
                {
                    "status": "Applied",
                    "timestamp": (now - timedelta(days=6)).isoformat(),
                    "note": "Application submitted.",
                    "actor": "Alex Rivera",
                },
                {
                    "status": "Under Review",
                    "timestamp": (now - timedelta(days=4)).isoformat(),
                    "note": "Hiring manager reviewing portfolio.",
                    "actor": "Elena Vance",
                },
                {
                    "status": "Shortlisted",
                    "timestamp": (now - timedelta(days=1)).isoformat(),
                    "note": "Moved to Shortlisted cohort.",
                    "actor": "Elena Vance",
                },
            ],
        )

        Application.objects.create(
            job=jobs[4],
            candidate=candidate,
            resume=resume_primary,
            cover_letter="Interested in product-engineering crossover roles in fintech.",
            status="Under Review",
            match_score=78,
            timeline=[
                {
                    "status": "Applied",
                    "timestamp": (now - timedelta(days=3)).isoformat(),
                    "note": "Application submitted.",
                    "actor": "Alex Rivera",
                },
                {
                    "status": "Under Review",
                    "timestamp": (now - timedelta(days=1)).isoformat(),
                    "note": "Recruiter screening in progress.",
                    "actor": "Elena Vance",
                },
            ],
        )

        Application.objects.create(
            job=jobs[2],
            candidate=candidate_two,
            cover_letter="Would love to lead spatial design systems at Atelier Studio.",
            status="Shortlisted",
            match_score=95,
            recruiter_notes="Exceptional design system craft.",
            timeline=[
                {
                    "status": "Applied",
                    "timestamp": (now - timedelta(days=4)).isoformat(),
                    "note": "Application submitted.",
                    "actor": "Maya Chen",
                },
                {
                    "status": "Shortlisted",
                    "timestamp": (now - timedelta(days=1)).isoformat(),
                    "note": "Shortlisted for design portfolio walkthrough.",
                    "actor": "Elena Vance",
                },
            ],
        )

        # 7. Interviews
        Interview.objects.create(
            application=app1,
            scheduled_by=recruiter,
            scheduled_at=now + timedelta(days=2, hours=3),
            duration_minutes=60,
            interview_type="Technical",
            meeting_link="https://meet.hireflow.io/linearity-ds-panel",
            location="HireFlow Video Room",
            notes="Live component architecture & accessibility deep-dive with Staff Engineer.",
            status="Scheduled",
        )
        Interview.objects.create(
            application=app2,
            scheduled_by=recruiter,
            scheduled_at=now + timedelta(days=4, hours=5),
            duration_minutes=45,
            interview_type="Video",
            meeting_link="https://meet.hireflow.io/aether-intro",
            location="HireFlow Video Room",
            notes="Introductory chat with Engineering Manager.",
            status="Scheduled",
        )

        # 8. Notifications
        Notification.objects.create(
            user=candidate,
            title="Interview Scheduled: Staff Frontend Engineer",
            message="Linearity Labs scheduled a 60-min Technical interview in 2 days.",
            category="interview",
            link="/applications",
        )
        Notification.objects.create(
            user=candidate,
            title="Shortlisted at Aether AI",
            message="You were shortlisted for Senior Full-Stack Engineer (React + Django).",
            category="application",
            link="/applications",
        )
        Notification.objects.create(
            user=recruiter,
            title="4 Active Candidates Awaiting Review",
            message="Maya Chen and Alex Rivera have high match scores across your open roles.",
            category="application",
            link="/recruiter",
        )

        self.stdout.write(self.style.SUCCESS("HireFlow demo data seeded successfully!"))
