import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Compass, Flame, CheckCircle2, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";

const API = `${(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "")}/api/group-adventure`;
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const today = () => {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

export default function GroupAdventure() {
  const [settings, setSettings] = useState(null);
  const [date, setDate] = useState("");
  const [groupSize, setGroupSize] = useState(6);
  const [campfire, setCampfire] = useState(false);
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const [requests, setRequests] = useState("");
  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [paying, setPaying] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    fetch(`${API}/package`).then(async (r) => {
      const json = await r.json();
      if (!r.ok || !json.success) throw new Error(json.message || "Unable to load package.");
      setSettings(json.data);
    }).catch((e) => toast.error(e.message));
  }, []);

  const total = useMemo(() => Number(settings?.pricePerPerson || 0) * Number(groupSize || 0) + (campfire ? Number(settings?.campfirePrice || 0) : 0), [settings, groupSize, campfire]);
  const checkAvailability = async () => {
    if (!date) return toast.error("Choose your check-in date.");
    if (!Number.isInteger(Number(groupSize)) || Number(groupSize) < 1) return toast.error("Enter a valid group size.");
    setChecking(true); setAvailability(null);
    try {
      const qs = new URLSearchParams({ date, groupSize: String(groupSize) });
      const response = await fetch(`${API}/availability?${qs}`);
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json.message || "Unable to check availability.");
      setAvailability(json.data);
      if (!json.data.available) toast.error("This date does not have enough capacity for your group.");
    } catch (e) { toast.error(e.message); }
    finally { setChecking(false); }
  };

  const pay = async (e) => {
    e.preventDefault();
    if (!availability?.available) return toast.error("Check availability before booking.");
    if (!contact.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()) || !/^[+()\d\s.-]{7,20}$/.test(contact.phone.trim())) return toast.error("Enter valid contact details.");
    setPaying(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Unable to load Razorpay checkout. Check your connection.");
      const orderResponse = await fetch(`${API}/payment/order`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, groupSize: Number(groupSize), campfire })
      });
      const orderJson = await orderResponse.json();
      if (!orderResponse.ok || !orderJson.success) throw new Error(orderJson.message || "Unable to create payment order.");
      const order = orderJson.data;
      const razorpay = new window.Razorpay({
        key: order.keyId, amount: order.amount, currency: order.currency,
        name: "Vanavass Resort", description: "Special Group Adventure Package",
        order_id: order.orderId,
        prefill: contact,
        theme: { color: "#0b5a4d" },
        handler: async (response) => {
          try {
            const result = await fetch(`${API}/confirm`, {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                date, groupSize: Number(groupSize), campfire, contact, requests,
                razorpayPayment: {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                }
              })
            });
            const json = await result.json();
            if (!result.ok || !json.success) throw new Error(json.message || "Payment received, but booking confirmation needs assistance. Contact the resort with your payment ID.");
            setConfirmed(json.data);
            setAvailability(null);
          } catch (error) { toast.error(error.message); }
          finally { setPaying(false); }
        },
        modal: { ondismiss: () => setPaying(false) }
      });
      razorpay.on("payment.failed", (response) => {
        toast.error(response.error?.description || "Payment was not completed.");
        setPaying(false);
      });
      razorpay.open();
    } catch (error) { toast.error(error.message); setPaying(false); }
  };

  return <>
    <Header />
    <main className="min-h-screen bg-[#f7f5ef] pb-20 pt-28 text-stone-800">
      <section className="mx-auto max-w-6xl px-5">
        <div className="overflow-hidden rounded-[2rem] bg-[#0b4b40] text-white">
          <div className="grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.3em] text-amber-200">Vanavass · Group experiences</p>
              <h1 className="mt-5 max-w-2xl font-serif text-4xl leading-tight sm:text-6xl">Special Group Adventure Package</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/75">Bring your people together for a two-day escape with a stay, meals and an exciting jeep safari.</p>
              <div className="mt-7 flex flex-wrap gap-3 text-sm"><span className="rounded-full border border-white/25 px-4 py-2">1 Night / 2 Days</span><span className="rounded-full border border-white/25 px-4 py-2">5–6 hour jeep safari</span></div>
            </div>
            <div className="rounded-3xl bg-white p-6 text-stone-800 shadow-xl sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[.2em] text-amber-700">Package tariff</p>
              <p className="mt-2 font-serif text-4xl">{settings ? `${money(settings.pricePerPerson)} / person` : "Loading price…"}</p>
              <p className="mt-2 text-sm text-stone-500">Final tariff is configured by the resort and is between ₹2,700 and ₹3,200 per person.</p>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-stone-50 p-3"><CalendarDays className="mb-2 text-amber-700" size={18}/>24-hour accommodation</div>
                <div className="rounded-xl bg-stone-50 p-3"><Compass className="mb-2 text-amber-700" size={18}/>Jeep safari included</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_420px]">
          <section>
            <h2 className="font-serif text-3xl">What's included</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["Accommodation", "24 hours of resort accommodation."],
                ["Meals", "Lunch, dinner and breakfast the following day."],
                ["Food preference", "One non-vegetarian meal and two vegetarian meals."],
                ["Jeep safari", "Approximately 5–6 hours of jeep safari."],
                ["Resort facilities", "Indoor games and common resort facilities."]
              ].map(([title, description]) => <div key={title} className="rounded-2xl border border-stone-200 bg-white p-5"><CheckCircle2 className="mb-3 text-emerald-700" size={19}/><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-stone-500">{description}</p></div>)}
            </div>
            <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950"><Flame className="mb-2" size={19}/>Campfire charges are extra unless specifically included in your confirmed package. Package availability is subject to accommodation and jeep safari capacity.</div>
          </section>

          <aside className="h-fit rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-7">
            {confirmed ? <div className="text-center"><CheckCircle2 className="mx-auto text-emerald-600" size={42}/><h2 className="mt-4 font-serif text-2xl">Booking confirmed</h2><p className="mt-2 text-sm text-stone-500">Your payment was verified successfully.</p><div className="mt-5 rounded-2xl bg-stone-50 p-4 text-left text-sm"><p className="text-xs uppercase tracking-wider text-stone-500">Booking reference</p><p className="mt-1 text-xl font-bold">{confirmed.bookingReference}</p><p className="mt-3">{confirmed.groupSize} guests · {new Date(confirmed.checkIn).toLocaleDateString("en-IN", { timeZone: "UTC" })}</p><p className="mt-1 font-semibold">{money(confirmed.pricing?.total)}</p></div><button onClick={() => window.location.reload()} className="mt-5 w-full rounded-xl bg-[#0b5a4d] px-5 py-3 font-semibold text-white">Book another group</button></div> :
              <>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-amber-700">Reserve your experience</p>
                <h2 className="mt-2 font-serif text-2xl">Book instantly</h2>
                {!settings?.isActive && settings && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Online group package bookings are temporarily unavailable.</p>}
                <form onSubmit={pay} className="mt-5 space-y-4">
                  <label className="block text-sm font-medium">Check-in date<input type="date" min={today()} required value={date} onChange={(e) => { setDate(e.target.value); setAvailability(null); }} className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-3 outline-none focus:border-amber-600"/></label>
                  <label className="block text-sm font-medium">Number of guests<input type="number" min="1" max={settings?.maxGuestsPerBooking || 50} required value={groupSize} onChange={(e) => { setGroupSize(e.target.value); setAvailability(null); }} className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-3 outline-none focus:border-amber-600"/></label>
                  <button type="button" disabled={!settings?.isActive || checking} onClick={checkAvailability} className="w-full rounded-xl border border-[#0b5a4d] px-4 py-3 text-sm font-semibold text-[#0b5a4d] disabled:opacity-50">{checking ? "Checking…" : "Check availability"}</button>
                  {availability && <p className={`rounded-xl p-3 text-sm ${availability.available ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>{availability.available ? `Available for ${groupSize} guests. Accommodation and jeep capacity are available.` : "Not enough capacity for this group on the selected date."}</p>}
                  {settings?.campfireAvailable && <label className="flex items-center gap-3 rounded-xl bg-stone-50 p-3 text-sm"><input type="checkbox" checked={campfire} onChange={(e) => setCampfire(e.target.checked)} className="size-4 accent-amber-700"/>Add campfire ({money(settings.campfirePrice)})</label>}
                  <div className="border-t border-stone-100 pt-4"><p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-500">Booking contact</p>
                    <input required placeholder="Full name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className="mb-2 w-full rounded-xl border border-stone-200 px-3 py-3 text-sm outline-none focus:border-amber-600"/>
                    <input required type="email" placeholder="Email address" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="mb-2 w-full rounded-xl border border-stone-200 px-3 py-3 text-sm outline-none focus:border-amber-600"/>
                    <input required placeholder="Phone number" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className="w-full rounded-xl border border-stone-200 px-3 py-3 text-sm outline-none focus:border-amber-600"/>
                    <textarea rows="2" placeholder="Special requests (optional)" value={requests} onChange={(e) => setRequests(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 px-3 py-3 text-sm outline-none focus:border-amber-600"/>
                  </div>
                  <div className="rounded-xl bg-stone-50 p-4"><div className="flex justify-between text-sm"><span className="text-stone-500">{money(settings?.pricePerPerson)} × {groupSize || 0} guests</span><span>{money(Number(settings?.pricePerPerson || 0) * Number(groupSize || 0))}</span></div>{campfire && <div className="mt-2 flex justify-between text-sm"><span className="text-stone-500">Campfire</span><span>{money(settings?.campfirePrice)}</span></div>}<div className="mt-3 flex justify-between border-t border-stone-200 pt-3 font-bold"><span>Total</span><span>{money(total)}</span></div></div>
                  <button type="submit" disabled={!settings?.isActive || !availability?.available || paying} className="w-full rounded-xl bg-[#0b5a4d] px-5 py-3.5 font-semibold text-white transition hover:bg-[#073f38] disabled:cursor-not-allowed disabled:opacity-50">{paying ? "Opening secure payment…" : `Pay ${money(total)} and confirm`}</button>
                  <p className="flex items-center justify-center gap-2 text-center text-[11px] text-stone-500"><ShieldCheck size={14}/>Secure payment powered by Razorpay</p>
                </form>
              </>}
          </aside>
        </div>
      </section>
    </main>
    <Footer />
  </>;
}
