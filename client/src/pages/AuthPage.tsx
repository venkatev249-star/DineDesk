import { useState, type FormEvent } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { ArrowRight, KeyRound, UserCheck, ChefHat, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function AuthPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "kitchen") return <Navigate to="/kitchen" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const signedIn =
        mode === "login"
          ? await login(email, password)
          : await register({ name, email, password, phone });
      if (signedIn.role === "admin") navigate("/admin");
      else if (signedIn.role === "kitchen") navigate("/kitchen");
      else navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const signedIn = await login(demoEmail, demoPassword);
      if (signedIn.role === "admin") navigate("/admin");
      else if (signedIn.role === "kitchen") navigate("/kitchen");
      else navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F8F6F0] py-14 lg:py-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 border border-[#242722]/12 bg-[#F8F6F0] shadow-sm">
        {/* Left Editorial Panel */}
        <div className="lg:col-span-5 bg-[#173D32] text-[#F8F6F0] p-8 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#B89B62] font-semibold">
              DineDesk Atelier
            </p>
            <h1 className="font-editorial text-4xl font-medium leading-tight">
              Your Private Hospitality Portal
            </h1>
            <p className="text-sm text-[#EAE4D8]/80 leading-relaxed">
              Manage upcoming table reservations, track live culinary orders,
              and preserve your personal dietary preferences.
            </p>
          </div>

          {/* Quick Role Access */}
          <div className="space-y-3 pt-6 border-t border-[#EAE4D8]/15">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
              Instant Demo Access
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("guest@dinedesk.com", "DineDesk2026!")}
                className="w-full flex items-center justify-between p-3 border border-[#EAE4D8]/20 hover:border-[#B89B62] text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <UserCheck className="w-4 h-4 text-[#B89B62]" />
                  <div>
                    <p className="text-xs font-semibold">Guest Account</p>
                    <p className="text-[11px] text-[#EAE4D8]/65">
                      guest@dinedesk.com
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#B89B62]" />
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("chef@dinedesk.com", "Kitchen2026!")}
                className="w-full flex items-center justify-between p-3 border border-[#EAE4D8]/20 hover:border-[#B89B62] text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <ChefHat className="w-4 h-4 text-[#B89B62]" />
                  <div>
                    <p className="text-xs font-semibold">Kitchen Brigade</p>
                    <p className="text-[11px] text-[#EAE4D8]/65">
                      chef@dinedesk.com
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#B89B62]" />
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => quickDemoLogin("admin@dinedesk.com", "Admin2026!")}
                className="w-full flex items-center justify-between p-3 border border-[#EAE4D8]/20 hover:border-[#B89B62] text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-[#B89B62]" />
                  <div>
                    <p className="text-xs font-semibold">Admin Console</p>
                    <p className="text-[11px] text-[#EAE4D8]/65">
                      admin@dinedesk.com
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#B89B62]" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="flex gap-6 border-b border-[#242722]/12 mb-8">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`pb-3 text-xs uppercase tracking-[0.2em] border-b-2 transition-colors cursor-pointer ${
                mode === "login"
                  ? "border-[#173D32] text-[#173D32] font-semibold"
                  : "border-transparent text-[#242722]/55"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`pb-3 text-xs uppercase tracking-[0.2em] border-b-2 transition-colors cursor-pointer ${
                mode === "register"
                  ? "border-[#173D32] text-[#173D32] font-semibold"
                  : "border-transparent text-[#242722]/55"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-[#8B3A3A]/10 border border-[#8B3A3A]/30 text-sm text-[#8B3A3A]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                  Full Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Eleanor Vance"
                  className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
              />
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                  Phone Number (Optional)
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (212) 555-0148"
                  className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                Password
              </label>
              <input
                required
                type="password"
                minLength={mode === "register" ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#102B23] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-[#B89B62]" />
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In to DineDesk"
                : "Join DineDesk Atelier"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
