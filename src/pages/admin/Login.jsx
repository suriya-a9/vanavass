import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import toast from "react-hot-toast";
import { useAuth } from "../../context/authContext";
import { request, input, btn, Field, logo } from "../../admin/components/shared";

export default function AdminLogin() {
  // const { token, login, loading } = useAuth(),
  //   nav = useNavigate();
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false);
  // if (loading) return <div className="p-10">Loading…</div>;
  // if (token && localStorage.getItem("vanavass_admin_session") === "true")
  //   return <Navigate to="/admin/dashboard" replace />;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await request("/adminAuth/login", { method: "POST", body: { email, password } });
      login(data.token);
      localStorage.setItem("vanavass_admin_session", "true");
      toast.success("Welcome back");
      nav("/admin/dashboard", { replace: true });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f4ef] p-5 dark:bg-[#141311]">
      <div className="w-full max-w-md rounded-[28px] border border-stone-200 bg-white p-8 shadow-2xl shadow-stone-300/30 dark:border-stone-800 dark:bg-stone-900 dark:shadow-none">
        <img
          src={logo}
          alt="Vanavass Resort"
          className="mx-auto h-36 w-36 rounded-2xl object-contain bg-black p-2"
        />
        <p className="mt-5 text-center text-xs font-semibold uppercase tracking-[.28em] text-amber-600">
          Management portal
        </p>
        <h1 className="mt-2 text-center font-serif text-3xl text-stone-900 dark:text-white">Admin sign in</h1>
        <p className="mt-2 text-center text-sm text-stone-500">Sign in to manage your resort</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <Field label="Email address">
            <input
              className={input}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </Field>
          <Field label="Password">
            <div className="relative">
              <input
                className={input + " pr-12"}
                type={show ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                className="absolute right-3 top-3 cursor-pointer text-stone-500"
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
          <button
            disabled={busy}
            className={btn + " w-full bg-[#a97835] text-white hover:bg-[#8d6129] disabled:opacity-60"}
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <a href="/" className="mt-6 block text-center text-sm text-stone-500 hover:text-amber-700">
          ← Back to website
        </a>
      </div>
    </main>
  );
}