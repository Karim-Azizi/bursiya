"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const params = useParams();
  const locale =
    typeof params?.locale === "string" ? params.locale : "en";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      // ✅ SECURITY CHECK (NEW)
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Authentication failed. Please try again.");
        setLoading(false);
        return;
      }

      // ✅ OPTIONAL: CHECK EMAIL CONFIRMED (ENHANCED)
      if (!user.email_confirmed_at) {
        setError("Please verify your email before logging in.");
        setLoading(false);
        return;
      }

      // ✅ SUCCESS
      router.push(`/${locale}/admin/dashboard`);
      router.refresh();

    } catch (err) {
      console.error("Login error:", err);
      setError("Connection failed. Please restart the app.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] border border-gray-100 p-10 space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center shadow-inner overflow-hidden">
            <Image
              src="/logo.png"
              alt="Bursiya"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            Bursiya Admin
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Access global scholarship dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email address"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {error ? (
            <p className="text-sm text-red-500 text-center">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium hover:opacity-95 transition shadow-md disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 pt-2">
          © {new Date().getFullYear()} Bursiya
        </p>
      </div>
    </div>
  );
}