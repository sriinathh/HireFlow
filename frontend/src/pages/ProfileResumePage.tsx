import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Eye,
  FileText,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Lock,
  Plus,
  Save,
  Trash2,
  UploadCloud,
} from "lucide-react";
import api from "../lib/api";
import { extractApiError, formatBytes } from "../lib/format";
import { useAuthStore } from "../store/authStore";
import { useToastStore } from "../store/toastStore";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  Resume,
  SkillItem,
} from "../types";

export function ProfileResumePage() {
  const { user, fetchMe, updateMe } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);

  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [headline, setHeadline] = useState(user?.candidate_profile?.headline || "");
  const [bio, setBio] = useState(user?.candidate_profile?.bio || "");
  const [location, setLocation] = useState(user?.candidate_profile?.location || "");
  const [expYears, setExpYears] = useState(user?.candidate_profile?.experience_years || 0);
  const [expectedSalary, setExpectedSalary] = useState(
    user?.candidate_profile?.expected_salary || 120000
  );
  const [openToWork, setOpenToWork] = useState(user?.candidate_profile?.open_to_work ?? true);
  const [portfolioUrl, setPortfolioUrl] = useState(user?.candidate_profile?.portfolio_url || "");
  const [githubUrl, setGithubUrl] = useState(user?.candidate_profile?.github_url || "");
  const [linkedinUrl, setLinkedinUrl] = useState(user?.candidate_profile?.linkedin_url || "");

  const [skills, setSkills] = useState<SkillItem[]>(user?.candidate_profile?.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState<SkillItem["level"]>("Advanced");

  const [experience, setExperience] = useState<ExperienceItem[]>(
    user?.candidate_profile?.experience || []
  );
  const [education, setEducation] = useState<EducationItem[]>(
    user?.candidate_profile?.education || []
  );
  const [certifications, setCertifications] = useState<CertificationItem[]>(
    user?.candidate_profile?.certifications || []
  );

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [previewResume, setPreviewResume] = useState<Resume | null>(null);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarColor, setAvatarColor] = useState(user?.avatar_color || "#6366f1");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    fetchMe();
    api
      .get("/resumes/")
      .then(({ data }) => {
        setResumes(data);
        if (data[0]) setPreviewResume(data[0]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.first_name || "");
    setLastName(user.last_name || "");
    setPhone(user.phone || "");
    const cp = user.candidate_profile;
    if (cp) {
      setHeadline(cp.headline || "");
      setBio(cp.bio || "");
      setLocation(cp.location || "");
      setExpYears(cp.experience_years || 0);
      setExpectedSalary(cp.expected_salary || 120000);
      setOpenToWork(cp.open_to_work);
      setPortfolioUrl(cp.portfolio_url || "");
      setGithubUrl(cp.github_url || "");
      setLinkedinUrl(cp.linkedin_url || "");
      setSkills(cp.skills || []);
      setExperience(cp.experience || []);
      setEducation(cp.education || []);
      setCertifications(cp.certifications || []);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateMe({
        first_name: firstName,
        last_name: lastName,
        phone,
        avatar_color: avatarColor,
        candidate_profile: {
          headline,
          bio,
          location,
          experience_years: Number(expYears),
          expected_salary: Number(expectedSalary),
          open_to_work: openToWork,
          portfolio_url: portfolioUrl,
          github_url: githubUrl,
          linkedin_url: linkedinUrl,
          skills,
          experience,
          education,
          certifications,
        },
      });
      pushToast({ type: "success", title: "Career profile updated" });
    } catch (err) {
      pushToast({ type: "error", title: "Save failed", description: extractApiError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFile = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name);
      formData.append("is_primary", "true");
      const { data } = await api.post("/resumes/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResumes((prev) => [data, ...prev.map((r) => ({ ...r, is_primary: false }))]);
      setPreviewResume(data);
      await fetchMe();
      pushToast({ type: "success", title: "Resume uploaded", description: data.file_name });
    } catch (err) {
      pushToast({ type: "error", title: "Upload failed", description: extractApiError(err) });
    }
  };

  const deleteResume = async (id: number) => {
    try {
      await api.delete(`/resumes/${id}/`);
      const next = resumes.filter((r) => r.id !== id);
      setResumes(next);
      if (previewResume?.id === id) setPreviewResume(next[0] || null);
      pushToast({ type: "info", title: "Resume removed" });
    } catch {
      pushToast({ type: "error", title: "Failed to delete resume" });
    }
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return;
    setSkills([...skills, { name: trimmed, level: newSkillLevel }]);
    setNewSkill("");
  };

  const addExperience = () => {
    setExperience([
      {
        id: `exp-${Date.now()}`,
        title: "Senior Engineer",
        company: "New Company",
        location: "Remote",
        start_date: "2024-01",
        end_date: "Present",
        current: true,
        description: "Built core product features and mentored teammates.",
      },
      ...experience,
    ]);
  };

  const addEducation = () => {
    setEducation([
      {
        id: `edu-${Date.now()}`,
        school: "University",
        degree: "B.S.",
        field: "Computer Science",
        start_year: "2018",
        end_year: "2022",
      },
      ...education,
    ]);
  };

  const addCertification = () => {
    setCertifications([
      {
        id: `cert-${Date.now()}`,
        name: "Cloud Solutions Architect",
        issuer: "AWS / Google Cloud",
        year: "2025",
        credential_url: "",
      },
      ...certifications,
    ]);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPassword(true);
    try {
      await api.post("/auth/change-password/", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      pushToast({ type: "success", title: "Password updated securely" });
    } catch (err) {
      pushToast({
        type: "error",
        title: "Password update failed",
        description: extractApiError(err),
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const completion = user?.candidate_profile?.profile_completion ?? 50;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="hf-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-hf-text">
            Profile & Resume Studio
          </h1>
          <p className="text-sm text-hf-muted mt-1">
            Craft a standout career profile and keep your primary resume ready for 1-click apply.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-48">
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-hf-muted">Completion</span>
              <span className="font-bold text-hf-accent">{completion}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-400/20 overflow-hidden">
              <div
                className="h-full hf-gradient-bg rounded-full transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl hf-gradient-bg text-white text-xs font-bold shadow-glow inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Personal Info, Experience, Education, Certifications */}
        <div className="lg:col-span-7 space-y-6">
          <div className="hf-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-hf-text">
                Personal & Career Details
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-hf-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={openToWork}
                  onChange={(e) => setOpenToWork(e.target.checked)}
                  className="accent-indigo-600"
                />
                Open to opportunities
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-hf-muted">First Name</label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Last Name</label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-hf-muted">Headline</label>
                <input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Senior Frontend Engineer · React & TypeScript"
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">Years of Experience</label>
                <input
                  type="number"
                  value={expYears}
                  onChange={(e) => setExpYears(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-hf-muted">
                  Expected Annual Salary ($)
                </label>
                <input
                  type="number"
                  value={expectedSalary}
                  onChange={(e) => setExpectedSalary(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-hf-muted">Professional Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-sm text-hf-text"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
                <Globe className="w-4 h-4 text-hf-accent shrink-0" />
                <input
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="Portfolio URL"
                  className="w-full bg-transparent text-xs text-hf-text focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
                <Github className="w-4 h-4 text-hf-text shrink-0" />
                <input
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="GitHub URL"
                  className="w-full bg-transparent text-xs text-hf-text focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
                <Linkedin className="w-4 h-4 text-sky-500 shrink-0" />
                <input
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="LinkedIn URL"
                  className="w-full bg-transparent text-xs text-hf-text focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="hf-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-hf-text">Skills & Proficiency</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((sk) => (
                <span
                  key={sk.name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-hf-accentSoft text-hf-accent text-xs font-semibold"
                >
                  {sk.name} <span className="opacity-70 text-[10px]">· {sk.level}</span>
                  <button
                    onClick={() => setSkills(skills.filter((s) => s.name !== sk.name))}
                    className="hover:text-rose-500 ml-1"
                    aria-label={`Remove ${sk.name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                placeholder="Add skill (e.g. Next.js, Kubernetes)..."
                className="flex-1 rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs text-hf-text"
              />
              <select
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value as SkillItem["level"])}
                className="rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs text-hf-text"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button
                type="button"
                onClick={addSkill}
                className="px-4 py-2 rounded-xl hf-gradient-bg text-white text-xs font-bold"
              >
                Add
              </button>
            </div>
          </div>

          {/* Work Experience */}
          <div className="hf-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-hf-text flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-hf-accent" /> Work Experience
              </h2>
              <button
                onClick={addExperience}
                className="text-xs font-bold text-hf-accent inline-flex items-center gap-1 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Add Role
              </button>
            </div>
            <div className="space-y-3">
              {experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-2xl border border-hf-border bg-hf-surfaceAlt/40 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      value={exp.title}
                      onChange={(e) => {
                        const copy = [...experience];
                        copy[idx] = { ...exp, title: e.target.value };
                        setExperience(copy);
                      }}
                      className="rounded-lg border border-hf-border bg-hf-surface px-2.5 py-1.5 text-xs font-bold text-hf-text"
                    />
                    <input
                      value={exp.company}
                      onChange={(e) => {
                        const copy = [...experience];
                        copy[idx] = { ...exp, company: e.target.value };
                        setExperience(copy);
                      }}
                      className="rounded-lg border border-hf-border bg-hf-surface px-2.5 py-1.5 text-xs text-hf-text"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={exp.description}
                    onChange={(e) => {
                      const copy = [...experience];
                      copy[idx] = { ...exp, description: e.target.value };
                      setExperience(copy);
                    }}
                    className="w-full rounded-lg border border-hf-border bg-hf-surface px-2.5 py-1.5 text-xs text-hf-muted"
                  />
                  <div className="flex justify-between items-center text-[11px] text-hf-muted">
                    <span>
                      {exp.start_date} – {exp.end_date}
                    </span>
                    <button
                      onClick={() => setExperience(experience.filter((item) => item.id !== exp.id))}
                      className="text-rose-500 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Certifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="hf-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-hf-text flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-hf-accent" /> Education
                </h3>
                <button
                  onClick={addEducation}
                  className="text-xs font-bold text-hf-accent hover:underline"
                >
                  + Add
                </button>
              </div>
              {education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="p-3 rounded-xl border border-hf-border bg-hf-surfaceAlt/40 space-y-1.5"
                >
                  <input
                    value={edu.school}
                    onChange={(e) => {
                      const next = [...education];
                      next[idx] = { ...edu, school: e.target.value };
                      setEducation(next);
                    }}
                    className="w-full bg-transparent text-xs font-bold text-hf-text focus:outline-none"
                  />
                  <input
                    value={`${edu.degree} ${edu.field}`}
                    onChange={(e) => {
                      const next = [...education];
                      next[idx] = { ...edu, field: e.target.value, degree: "" };
                      setEducation(next);
                    }}
                    className="w-full bg-transparent text-[11px] text-hf-muted focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="hf-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-hf-text flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" /> Certifications
                </h3>
                <button
                  onClick={addCertification}
                  className="text-xs font-bold text-hf-accent hover:underline"
                >
                  + Add
                </button>
              </div>
              {certifications.map((cert, idx) => (
                <div
                  key={cert.id}
                  className="p-3 rounded-xl border border-hf-border bg-hf-surfaceAlt/40 space-y-1"
                >
                  <input
                    value={cert.name}
                    onChange={(e) => {
                      const next = [...certifications];
                      next[idx] = { ...cert, name: e.target.value };
                      setCertifications(next);
                    }}
                    className="w-full bg-transparent text-xs font-bold text-hf-text focus:outline-none"
                  />
                  <p className="text-[11px] text-hf-muted">
                    {cert.issuer} · {cert.year}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Drag & Drop Resume Upload + Preview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="hf-card rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-hf-text">
              Resume Manager
            </h2>

            <motion.label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleUploadFile(file);
              }}
              animate={{ scale: dragging ? 1.02 : 1 }}
              className={`flex flex-col items-center justify-center p-7 rounded-2xl border-2 border-dashed cursor-pointer text-center transition-colors ${
                dragging
                  ? "border-hf-accent bg-hf-accentSoft"
                  : "border-hf-border hover:border-hf-accent/60 bg-hf-surfaceAlt/40"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-hf-accentSoft text-hf-accent flex items-center justify-center mb-3">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-hf-text">
                Drag & drop your resume here
              </p>
              <p className="text-xs text-hf-muted mt-1">
                Supports PDF, DOC, DOCX, TXT up to 10 MB
              </p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadFile(file);
                }}
              />
            </motion.label>

            <div className="space-y-2.5">
              {resumes.map((res) => (
                <div
                  key={res.id}
                  onClick={() => setPreviewResume(res)}
                  className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 transition-all ${
                    previewResume?.id === res.id
                      ? "border-hf-accent bg-hf-accentSoft/60"
                      : "border-hf-border hover:border-hf-accent/40"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-hf-accent shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-hf-text truncate">{res.file_name}</p>
                      <p className="text-[11px] text-hf-muted">
                        {formatBytes(res.file_size)}
                        {res.is_primary && " · Primary"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {res.is_primary && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteResume(res.id);
                      }}
                      className="p-1.5 rounded-lg text-hf-muted hover:text-rose-500"
                      aria-label="Delete resume"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Resume Preview */}
          {previewResume && (
            <div className="hf-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-hf-text flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-hf-accent" /> Resume Preview
                </h3>
                {previewResume.file_url && (
                  <a
                    href={previewResume.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-hf-accent hover:underline"
                  >
                    Open File
                  </a>
                )}
              </div>
              <div className="p-4 rounded-xl bg-hf-surfaceAlt/70 border border-hf-border space-y-2">
                <p className="font-display text-sm font-bold text-hf-text">
                  {firstName} {lastName}
                </p>
                <p className="text-xs text-hf-accent font-semibold">{headline}</p>
                <p className="text-xs text-hf-muted leading-relaxed">
                  {previewResume.parsed_summary || bio}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {skills.slice(0, 6).map((s) => (
                    <span
                      key={s.name}
                      className="px-2 py-0.5 rounded-md bg-hf-surface border border-hf-border text-[10px] font-semibold text-hf-text"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Avatar Color & Account Security */}
          <div className="hf-card rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="font-display text-sm font-bold text-hf-text mb-2.5">
                Profile Avatar Accent
              </h3>
              <div className="flex items-center gap-2.5">
                {["#6366f1", "#0ea5e9", "#8b5cf6", "#10b981", "#f43f5e", "#f59e0b"].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setAvatarColor(col)}
                    className={`w-8 h-8 rounded-xl transition-transform ${
                      avatarColor === col ? "scale-110 ring-2 ring-hf-accent ring-offset-2" : ""
                    }`}
                    style={{ backgroundColor: col }}
                    aria-label={`Select avatar color ${col}`}
                  />
                ))}
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3 pt-4 border-t border-hf-border">
              <h3 className="font-display text-sm font-bold text-hf-text flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-hf-accent" /> Account Security
              </h3>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs text-hf-text"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 characters)"
                className="w-full rounded-xl border border-hf-border bg-hf-surfaceAlt/60 px-3 py-2 text-xs text-hf-text"
              />
              <button
                type="submit"
                disabled={updatingPassword}
                className="w-full py-2.5 rounded-xl border border-hf-border text-xs font-bold text-hf-text hover:bg-hf-surfaceAlt disabled:opacity-50"
              >
                {updatingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
