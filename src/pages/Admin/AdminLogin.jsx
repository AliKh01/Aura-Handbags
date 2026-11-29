import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../../lib/supabase";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);

      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      // Check whether this user is an admin
      const { data: isAdmin, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError) {
        await supabase.auth.signOut();
        throw adminError;
      }

      if (!isAdmin) {
        await supabase.auth.signOut();

        toast.error("You are not authorized to access the admin panel.");
        return;
      }

      toast.success("Welcome back!");
      navigate("/admin", { replace: true });

    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F8F5] px-4 py-10">

      <div className="w-full max-w-md rounded-3xl border border-[#EDEFE3] bg-white p-8 shadow-sm sm:p-10">

        {/* Logo */}
        <div className="mb-10 text-center">
          <h1 className="font-serif text-4xl tracking-[0.25em] text-[#766C51]">
            AURA
          </h1>

          <p className="mt-2 text-[10px] tracking-[0.35em] text-[#A5A77D]">
            ADMIN PANEL
          </p>
        </div>

        {/* Heading */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-medium text-[#766C51]">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-[#A5A77D]">
            Sign in to manage your store.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm text-[#766C51]">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5A77D]"
              />

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full rounded-xl border border-[#EDEFE3] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A5A77D]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#766C51]">
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A5A77D]"
              />

              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#EDEFE3] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A5A77D]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A5A77D] py-3.5 text-sm font-medium text-white transition hover:bg-[#8F936A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight size={17} />}
          </button>

        </form>

        <p className="mt-8 text-center text-xs text-[#AAA69B]">
          AURA Handbags · Store Management
        </p>

      </div>
    </div>
  );
}

export default AdminLogin;