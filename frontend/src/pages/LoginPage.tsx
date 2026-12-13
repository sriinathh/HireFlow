import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase, Lock, Mail, Shield, Sparkles, UserCheck, Users } from "lucide-react";
import { extractApiError } from "../lib/format";
import { useAuthStore } from "../store/authStore";
import { useToastStore } from "../store/toastStore";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const handleLoginSuccess = (role: string, name: string) => {
    pushToast({ type: "success", title: `Welcome back, ${name}` });
    if (role === "recruiter") navigate("/recruiter");
    else if (role === "admin") navigate("/admin");
    else navigate("/dashboard");
  };

  const onSubmit = async (values: LoginForm) => {
    setServerError("");
    try {
      const user = await login(values.email, values.password);
      handleLoginSuccess(user.role, user.full_name);
    } catch (err) {
      setServerError(extractApiError(err, "Invalid credentials. Please try again."));
    }
  };

  const demoLogin = async (email: string) => {
    setServerError("");
    try {
      const user = await login(email, "Demo1234!");
      handleLoginSuccess(user.role, user.full_name);
    } catch (err) {
      setServerError(extractApiError(err, "Demo server unavailable. Start Django backend first."));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md hf-card rounded-3xl p-7 sm:p-8 shadow-2xl"
      >
        <div className="text-center mb-6">
          <div className="w-11 h-11 rounded-2xl hf-gradient-bg flex items-center justify-center text-white mx-auto mb-3 shadow-glow">
            <Briefcase className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-hf-text">Welcome to HireFlow</h1>
          <p className="text-xs text-hf-muted mt-1">Sign in to access your career or hiring workspace</p>
        </div>

        {/* Bypass Login / Instant 1-Click Demo Accounts */}
        <div className="mb-6 space-y-3">
          <button
            type="button"
            onClick={() => demoLogin("alex.rivera@hireflow.io")}
            className="w-full py-3 px-4 rounded-2xl hf-gradient-bg text-white text-sm font-bold shadow-glow hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Bypass Login & Open Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="p-3.5 rounded-2xl bg-hf-accentSoft/60 border border-hf-accent/20 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-hf-accent flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Or Jump Directly Into a Role
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => demoLogin("alex.rivera@hireflow.io")}
                className="py-2 px-2 rounded-xl bg-hf-surface border border-hf-border hover:border-hf-accent text-[11px] font-bold text-hf-text flex flex-col items-center gap-1 transition-all"
              >
                <UserCheck className="w-4 h-4 text-indigo-500" />
                Candidate
              </button>
              <button
                type="button"
                onClick={() => demoLogin("elena.vance@hireflow.io")}
                className="py-2 px-2 rounded-xl bg-hf-surface border border-hf-border hover:border-hf-accent text-[11px] font-bold text-hf-text flex flex-col items-center gap-1 transition-all"
              >
                <Users className="w-4 h-4 text-sky-500" />
                Recruiter
              </button>
              <button
                type="button"
                onClick={() => demoLogin("admin@hireflow.io")}
                className="py-2 px-2 rounded-xl bg-hf-surface border border-hf-border hover:border-hf-accent text-[11px] font-bold text-hf-text flex flex-col items-center gap-1 transition-all"
              >
                <Shield className="w-4 h-4 text-emerald-500" />
                Admin
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 font-medium">
              {serverError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-hf-text mb-1.5">Email Address</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50 focus-within:border-hf-accent">
              <Mail className="w-4 h-4 text-hf-muted" />
              <input
                type="email"
                {...register("email")}
                placeholder="you@company.com"
                className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
              />
            </div>
            {errors.email && <p className="text-[11px] text-rose-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-hf-text mb-1.5">Password</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50 focus-within:border-hf-accent">
              <Lock className="w-4 h-4 text-hf-muted" />
              <input
                type="password"
                {...register("password")}
                placeholder="••••••••"
                className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
              />
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-500 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl hf-gradient-bg text-white text-sm font-bold shadow-glow hover:opacity-95 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isLoading ? "Signing in..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-hf-muted mt-6">
          New to HireFlow?{" "}
          <Link to="/register" className="text-hf-accent font-bold hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
