import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowRight, Building2, Lock, Mail, User, UserCheck, Users } from "lucide-react";
import { extractApiError } from "../lib/format";
import { useAuthStore } from "../store/authStore";
import { useToastStore } from "../store/toastStore";

const registerSchema = z.object({
  first_name: z.string().min(2, "First name is required"),
  last_name: z.string().optional(),
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "At least 6 characters"),
  headline: z.string().optional(),
  company_name: z.string().optional(),
});

type RegisterForm = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);
  const [role, setRole] = useState<"candidate" | "recruiter">("candidate");
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError("");
    try {
      const user = await registerUser({
        ...values,
        role,
      });
      pushToast({
        type: "success",
        title: "Account created!",
        description: `Welcome to HireFlow, ${user.full_name}.`,
      });
      navigate(role === "recruiter" ? "/recruiter" : "/dashboard");
    } catch (err) {
      setServerError(extractApiError(err, "Registration failed. Please check your details."));
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg hf-card rounded-3xl p-7 sm:p-8 shadow-2xl"
      >
        <div className="text-center mb-6">
          <h1 className="font-display text-2xl font-extrabold text-hf-text">
            Join HireFlow
          </h1>
          <p className="text-xs text-hf-muted mt-1">
            Choose your workspace role to get started in seconds
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setRole("candidate")}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              role === "candidate"
                ? "border-hf-accent bg-hf-accentSoft"
                : "border-hf-border hover:border-hf-accent/40"
            }`}
          >
            <UserCheck className="w-5 h-5 text-hf-accent mb-1.5" />
            <p className="text-sm font-bold text-hf-text">Job Seeker</p>
            <p className="text-[11px] text-hf-muted">Discover roles & track offers</p>
          </button>

          <button
            type="button"
            onClick={() => setRole("recruiter")}
            className={`p-3.5 rounded-2xl border text-left transition-all ${
              role === "recruiter"
                ? "border-hf-accent bg-hf-accentSoft"
                : "border-hf-border hover:border-hf-accent/40"
            }`}
          >
            <Users className="w-5 h-5 text-hf-accentTwo mb-1.5" />
            <p className="text-sm font-bold text-hf-text">Recruiter</p>
            <p className="text-[11px] text-hf-muted">Post jobs & hire top talent</p>
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 font-medium">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-hf-text mb-1.5">First Name</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
                <User className="w-4 h-4 text-hf-muted" />
                <input
                  {...register("first_name")}
                  placeholder="Alex"
                  className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
                />
              </div>
              {errors.first_name && (
                <p className="text-[11px] text-rose-500 mt-1">{errors.first_name.message}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-hf-text mb-1.5">Last Name</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
                <input
                  {...register("last_name")}
                  placeholder="Rivera"
                  className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-hf-text mb-1.5">Email Address</label>
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
              <Mail className="w-4 h-4 text-hf-muted" />
              <input
                type="email"
                {...register("email")}
                placeholder="alex@domain.com"
                className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-rose-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          {role === "recruiter" ? (
            <div>
              <label className="block text-xs font-semibold text-hf-text mb-1.5">Company Name</label>
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
                <Building2 className="w-4 h-4 text-hf-muted" />
                <input
                  {...register("company_name")}
                  placeholder="Acme Labs"
                  className="w-full bg-transparent text-sm text-hf-text focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-hf-text mb-1.5">
                Professional Headline
              </label>
              <input
                {...register("headline")}
                placeholder="e.g. Senior React & TypeScript Engineer"
                className="w-full px-3.5 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50 text-sm text-hf-text focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-hf-text mb-1.5">Password</label>
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-hf-border bg-hf-surfaceAlt/50">
              <Lock className="w-4 h-4 text-hf-muted" />
              <input
                type="password"
                {...register("password")}
                placeholder="Min 6 characters"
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
            {isLoading ? "Creating account..." : `Create ${role === "recruiter" ? "Recruiter" : "Candidate"} Account`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-hf-muted mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-hf-accent font-bold hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
