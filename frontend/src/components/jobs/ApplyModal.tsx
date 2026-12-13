import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FileText, Sparkles, UploadCloud, X } from "lucide-react";
import api from "../../lib/api";
import { extractApiError, formatBytes } from "../../lib/format";
import { useAuthStore } from "../../store/authStore";
import { useToastStore } from "../../store/toastStore";
import type { Job, Resume } from "../../types";

interface Props {
  job: Job | null;
  onClose: () => void;
  onSuccess: (jobId: number) => void;
}

export function ApplyModal({ job, onClose, onSuccess }: Props) {
  const navigate = useNavigate();
  const { user, loginDemoRole } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!job || !user) return;
    api
      .get("/resumes/")
      .then(({ data }) => {
        setResumes(data);
        const primary = data.find((r: Resume) => r.is_primary) || data[0];
        if (primary) setSelectedResumeId(primary.id);
      })
      .catch(() => {});
  }, [job?.id, user?.id]);

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name);
      formData.append("is_primary", "true");
      const { data } = await api.post("/resumes/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResumes((prev) => [data, ...prev]);
      setSelectedResumeId(data.id);
      pushToast({ type: "success", title: "Resume uploaded", description: data.file_name });
    } catch (err) {
      pushToast({
        type: "error",
        title: "Upload failed",
        description: extractApiError(err, "Check file format (PDF/DOC/DOCX) and size."),
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!job) return;
    if (!user) {
      onClose();
      navigate("/login");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/applications/", {
        job: job.id,
        resume: selectedResumeId,
        cover_letter: coverLetter,
      });
      pushToast({
        type: "success",
        title: "Application submitted!",
        description: `Applied to ${job.title} at ${job.company_name}.`,
      });
      onSuccess(job.id);
      onClose();
    } catch (err) {
      pushToast({
        type: "error",
        title: "Could not submit application",
        description: extractApiError(err),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {job && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            className="hf-card relative z-10 w-full max-w-lg rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-hf-accent mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Fast Application
                </span>
                <h2 className="font-display text-xl font-bold text-hf-text">{job.title}</h2>
                <p className="text-xs text-hf-muted mt-0.5">
                  {job.company_name} · {job.location} ({job.work_mode})
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-hf-muted hover:text-hf-text hover:bg-hf-surfaceAlt"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!user ? (
              <div className="text-center py-6 space-y-4">
                <p className="text-sm text-hf-muted">
                  Continue instantly as Demo Candidate (or sign in with your own account) to submit your application and track status updates.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      loginDemoRole("candidate").catch(() =>
                        pushToast({ type: "error", title: "Demo login failed" })
                      )
                    }
                    className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-sm font-semibold shadow-glow"
                  >
                    Continue as Demo Candidate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate("/login");
                    }}
                    className="px-4 py-2.5 rounded-xl border border-hf-border text-sm font-semibold text-hf-text hover:bg-hf-surfaceAlt"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-hf-muted mb-2">
                    Select Resume
                  </label>
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {resumes.map((r) => (
                      <button
                        type="button"
                        key={r.id}
                        onClick={() => setSelectedResumeId(r.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                          selectedResumeId === r.id
                            ? "border-hf-accent bg-hf-accentSoft"
                            : "border-hf-border hover:border-hf-accent/40"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-hf-accent shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-hf-text truncate">{r.file_name}</p>
                            <p className="text-[11px] text-hf-muted">{formatBytes(r.file_size)}</p>
                          </div>
                        </div>
                        {selectedResumeId === r.id && (
                          <CheckCircle2 className="w-4 h-4 text-hf-accent shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>

                  <label className="mt-2.5 flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-hf-border hover:border-hf-accent cursor-pointer text-xs font-medium text-hf-muted hover:text-hf-text transition-colors">
                    <UploadCloud className="w-4 h-4 text-hf-accent" />
                    {uploading ? "Uploading..." : "Upload new resume (PDF, DOC, DOCX)"}
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-hf-muted mb-2">
                    Cover Note (Optional)
                  </label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Highlight relevant experience, shipped projects, or why this team excites you..."
                    className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/50 px-3.5 py-2.5 text-sm text-hf-text placeholder:text-hf-muted focus:outline-none focus:border-hf-accent"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-hf-border text-xs font-semibold text-hf-text hover:bg-hf-surfaceAlt"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-semibold shadow-glow hover:opacity-95 disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit Application"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
