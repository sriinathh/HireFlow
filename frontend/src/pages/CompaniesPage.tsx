import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Building2, MapPin, Search, Users } from "lucide-react";
import api from "../lib/api";
import type { Company } from "../types";
import { CompanyLogo } from "../components/ui/CompanyLogo";
import { EmptyState } from "../components/ui/EmptyState";

export function CompaniesPage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .get("/companies/", { params: search ? { search } : {} })
        .then(({ data }) => setCompanies(data))
        .catch(() => setCompanies([]))
        .finally(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-hf-text">
            Verified Companies
          </h1>
          <p className="text-sm text-hf-muted mt-1">
            Explore engineering-led startups and enterprises hiring actively on HireFlow.
          </p>
        </div>

        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-hf-border bg-hf-surface w-full sm:w-80">
          <Search className="w-4 h-4 text-hf-accent shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company or industry..."
            className="w-full bg-transparent text-sm text-hf-text placeholder:text-hf-muted focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="hf-card rounded-2xl p-6 h-48 hf-skeleton" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies match your search"
          description="Clear the search filter to browse all verified hiring partners."
          actionLabel="Show All Companies"
          onAction={() => setSearch("")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((company, idx) => (
            <motion.div
              key={company.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="hf-card rounded-2xl p-6 flex flex-col justify-between hover:border-hf-accent/40 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <CompanyLogo initials={company.logo_initials} color={company.logo_color} />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-display font-bold text-base text-hf-text">
                          {company.name}
                        </h2>
                        {company.is_verified && (
                          <BadgeCheck className="w-4 h-4 text-hf-accent" />
                        )}
                      </div>
                      <p className="text-xs text-hf-muted">{company.industry}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-hf-accentSoft text-hf-accent">
                    {company.open_jobs_count} roles
                  </span>
                </div>

                <p className="text-xs text-hf-muted mt-4 leading-relaxed line-clamp-3">
                  {company.description || company.tagline}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-hf-border flex items-center justify-between text-xs text-hf-muted">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {company.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {company.size.split(" ")[0]}
                  </span>
                </div>
                <button
                  onClick={() => navigate(`/jobs?company=${company.id}`)}
                  className="text-hf-accent font-bold inline-flex items-center gap-1 hover:underline"
                >
                  Open Roles <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
