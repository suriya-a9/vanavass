import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";

const API = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api/customerAuth`;
const request = async (path, options = {}, token = "") => {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok || json.success === false) throw new Error(json.message || "Request failed");
  return json.data;
};
const date = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function CustomerAccount() {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem("vanavass_customer_token") || "");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("upcoming");
  const [profile, setProfile] = useState({ firstName: "", lastName: "", email: "", phone: "" });
  const [bookings, setBookings] = useState({ bookings: [], upcoming: [], previous: [] });
  const [loading, setLoading] = useState(false);

  const loadAccount = async (currentToken) => {
    setLoading(true);
    try {
      const [me, data] = await Promise.all([
        request("/me", {}, currentToken),
        request("/bookings", {}, currentToken),
      ]);
      setProfile(me);
      setBookings(data);
    } catch (error) {
      localStorage.removeItem("vanavass_customer_token");
      setToken("");
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (token) loadAccount(token);
  }, [token]);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await request("/login", { method: "POST", body: JSON.stringify({ phone }) });
      localStorage.setItem("vanavass_customer_token", data.token);
      setBookings({
        bookings: data.bookings || [],
        upcoming: (data.bookings || []).filter(
          (b) => b.status !== "cancelled" && new Date(b.checkOut) >= new Date()
        ),
        previous: (data.bookings || []).filter(
          (b) => b.status === "completed" || new Date(b.checkOut) < new Date()
        ),
      });
      setToken(data.token);
      toast.success(data.bookings?.length ? "Signed in successfully" : "No booking yet.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };
  const saveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const updated = await request("/me", { method: "PUT", body: JSON.stringify(profile) }, token);
      setProfile(updated);
      toast.success("Account details updated");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };
  const logout = () => {
    localStorage.removeItem("vanavass_customer_token");
    setToken("");
    navigate("/account");
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-paper px-4 pb-24 pt-32 sm:px-7">
        {!token ? (
          <section className="mx-auto max-w-md rounded-2xl bg-white p-7 shadow-sm sm:p-9">
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a97835]">
              Vanavass guest account
            </p>
            <h1 className="mt-3 font-serif text-3xl text-forest-deep">Check your bookings</h1>
            <p className="mt-2 text-sm text-muted">
              Enter the mobile number used as the primary guest on your reservation.
            </p>
            <form onSubmit={login} className="mt-7 space-y-4">
              <label className="block text-xs font-semibold uppercase text-muted">
                Mobile number
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  inputMode="tel"
                  placeholder="+91 98765 43210"
                  className="mt-2 w-full border border-forest/20 px-4 py-3 text-base normal-case"
                />
              </label>
              <button
                disabled={busy}
                className="w-full bg-forest-deep py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {busy ? "Please wait…" : "Continue"}
              </button>
            </form>
            <p className="mt-5 text-center text-xs text-muted">
              Local development login — no OTP required.
            </p>
          </section>
        ) : (
          <section className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a97835]">
                  Guest account
                </p>
                <h1 className="mt-2 font-serif text-3xl text-forest-deep">
                  Welcome{profile.firstName ? `, ${profile.firstName}` : " back"}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Manage your Vanavass reservations and account details.
                </p>
              </div>
              <button onClick={logout} className="border border-forest/20 px-4 py-2 text-xs">
                Sign out
              </button>
            </div>
            <div className="mt-8 flex flex-wrap gap-2 border-b border-forest/15">
              {[
                ["upcoming", "My bookings"],
                ["previous", "Previous bookings"],
                ["settings", "Account settings"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setTab(value)}
                  className={`border-b-2 px-4 py-3 text-sm ${tab === value ? "border-forest font-semibold text-forest-deep" : "border-transparent text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {loading ? (
              <p className="mt-8 rounded-xl bg-white p-8 text-center text-muted">Loading your account…</p>
            ) : tab === "settings" ? (
              <form onSubmit={saveProfile} className="mt-7 max-w-2xl rounded-xl bg-white p-6 sm:p-8">
                <h2 className="font-serif text-2xl text-forest-deep">Account settings</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-semibold uppercase text-muted">
                    First name
                    <input
                      value={profile.firstName || ""}
                      onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))}
                      required
                      className="mt-2 w-full border border-forest/20 px-3 py-3 text-sm normal-case"
                    />
                  </label>
                  <label className="text-xs font-semibold uppercase text-muted">
                    Last name
                    <input
                      value={profile.lastName || ""}
                      onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))}
                      required
                      className="mt-2 w-full border border-forest/20 px-3 py-3 text-sm normal-case"
                    />
                  </label>
                  <label className="text-xs font-semibold uppercase text-muted sm:col-span-2">
                    Email address
                    <input
                      type="email"
                      value={profile.email || ""}
                      onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                      className="mt-2 w-full border border-forest/20 px-3 py-3 text-sm normal-case"
                    />
                  </label>
                  <label className="text-xs font-semibold uppercase text-muted sm:col-span-2">
                    Verified mobile number
                    <input
                      value={profile.phone || ""}
                      readOnly
                      className="mt-2 w-full border border-forest/10 bg-paper px-3 py-3 text-sm normal-case text-muted"
                    />
                    <span className="mt-1 block text-[10px] font-normal normal-case">
                      Mobile number changes require a new OTP verification flow.
                    </span>
                  </label>
                </div>
                <button
                  disabled={busy}
                  className="mt-6 bg-forest-deep px-7 py-3 text-xs font-semibold uppercase text-white"
                >
                  {busy ? "Saving…" : "Save changes"}
                </button>
              </form>
            ) : (
              <div className="mt-7 space-y-4">
                {(tab === "upcoming" ? bookings.upcoming : bookings.previous).map((item) => (
                  <article
                    key={item._id}
                    className="grid gap-4 rounded-xl bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-serif text-xl text-forest-deep">
                          {item.room?.title || "Vanavass room"}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${item.status === "confirmed" ? "bg-green-50 text-green-700" : item.status === "cancelled" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted">
                        Reference: {item.bookingReference}
                      </p>
                      <p className="mt-1 text-sm">
                        {date(item.checkIn)} – {date(item.checkOut)} ·{" "}
                        {(item.adults || 0) + (item.children || 0)} guests · {item.units || 1}{" "}
                        room(s)
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-serif text-xl text-forest-deep">
                        {money(item.totalAmount)}
                      </p>
                      <p className="mt-1 text-[10px] uppercase text-muted">
                        {(item.paymentMethod === "cod" ? "Cash on arrival" : item.paymentMethod === "online" ? "Razorpay online" : item.paymentMethod?.replaceAll("_", " ") || "Payment")} · {(item.paymentStatus || "pending").replaceAll("_", " ")}
                        {item.payment?.razorpayPaymentId ? ` · ID ${item.payment.razorpayPaymentId}` : ""}
                      </p>
                    </div>
                  </article>
                ))}
                {!(tab === "upcoming" ? bookings.upcoming : bookings.previous).length && (
                  <div className="rounded-xl bg-white p-10 text-center">
                    <h3 className="font-serif text-2xl text-forest-deep">No booking yet.</h3>
                    <p className="mt-2 text-sm text-muted">
                      We couldn't find reservations for this verified mobile number.
                    </p>
                    <Link
                      to="/booking"
                      className="mt-5 inline-block bg-forest-deep px-6 py-3 text-xs font-semibold uppercase text-white"
                    >
                      Explore rooms
                    </Link>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}