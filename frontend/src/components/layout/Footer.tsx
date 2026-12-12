import { Link } from "react-router-dom";
import { Briefcase, Github, Linkedin, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-hf-border bg-hf-surface/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl hf-gradient-bg flex items-center justify-center text-white">
              <Briefcase className="w-4 h-4" />
            </div>
            <span className="font-display font-extrabold text-lg text-hf-text">
              Hire<span className="hf-gradient-text">Flow</span>
            </span>
          </div>
          <p className="text-xs text-hf-muted leading-relaxed">
            Smart Job Portal & Career Management Platform connecting ambitious talent, recruiters, and verified companies.
          </p>
          <div className="flex items-center gap-2 pt-1">
            {[Github, Linkedin, Twitter].map((Icon, idx) => (
              <a
                key={idx}
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="p-2 rounded-xl border border-hf-border text-hf-muted hover:text-hf-accent transition-colors"
                aria-label="Social link"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-hf-text mb-3">
            For Candidates
          </h4>
          <ul className="space-y-2 text-xs text-hf-muted">
            <li>
              <Link to="/jobs" className="hover:text-hf-accent transition-colors">
                Browse Open Roles
              </Link>
            </li>
            <li>
              <Link to="/companies" className="hover:text-hf-accent transition-colors">
                Verified Companies
              </Link>
            </li>
            <li>
              <Link to="/applications" className="hover:text-hf-accent transition-colors">
                Application Tracker
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-hf-accent transition-colors">
                Resume & Profile Studio
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-hf-text mb-3">
            For Recruiters
          </h4>
          <ul className="space-y-2 text-xs text-hf-muted">
            <li>
              <Link to="/recruiter" className="hover:text-hf-accent transition-colors">
                Recruiter ATS Workspace
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-hf-accent transition-colors">
                Post a Job
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-hf-accent transition-colors">
                Platform Governance
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-hf-text mb-3">
            Stack & Architecture
          </h4>
          <p className="text-xs text-hf-muted leading-relaxed">
            Built with React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts, Python Django REST Framework, SimpleJWT, and PostgreSQL.
          </p>
        </div>
      </div>

      <div className="border-t border-hf-border py-4 px-4 sm:px-6 text-center text-[11px] text-hf-muted">
        © {new Date().getFullYear()} HireFlow — Discover Opportunities. Build Your Future.
      </div>
    </footer>
  );
}
