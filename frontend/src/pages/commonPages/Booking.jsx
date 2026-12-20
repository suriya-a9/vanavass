import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import BookingBar from "../../components/home/BookingBar";
import RoomOption from "../../components/booking/RoomOption";
import { fetchAvailability, formatINR } from "../../services/resortApi";
import { addDays, dateRange, isISO, toISO } from "../../utils/dates";

const STEPS = ["Room", "Guest details", "Payment"];
const ORIGIN = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const API = `${ORIGIN}/api`;
const methods = [
  ["online", "Pay online with Razorpay"],
  ["cod", "Cash on arrival (COD)"],
];

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
const blankGuest = (type) => ({ name: "", age: type === "adult" ? "" : "", gender: "", type });
const dateLabel = (v) =>
  v
    ? new Date(`${v}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

export default function Booking() {
  const [params, setParams] = useSearchParams();
  const search = useMemo(() => {
    const today = toISO(new Date());
    let arrive = isISO(params.get("arrive")) ? params.get("arrive") : addDays(today, 1);
    let depart = isISO(params.get("depart")) ? params.get("depart") : addDays(arrive, 2);
    if (depart <= arrive) depart = addDays(arrive, 1);
    return {
      arrive,
      depart,
      adults: Math.max(parseInt(params.get("adults"), 10) || 2, 1),
      children: Math.max(parseInt(params.get("children"), 10) || 0, 0),
      category: params.get("category") || "",
      room: params.get("room") || "",
    };
  }, [params]);
  const [state, setState] = useState({ loading: true, error: "", data: null });
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState(0);
  const [primary, setPrimary] = useState({ email: "", phone: "", specialRequests: "" });
  const [guests, setGuests] = useState(() => [
    ...Array.from({ length: search.adults }, () => blankGuest("adult")),
    ...Array.from({ length: search.children }, () => blankGuest("child")),
  ]);
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [saving, setSaving] = useState(false);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: "" }));
    setSelected(null);
    fetchAvailability(search, controller.signal)
      .then((data) => setState({ loading: false, error: "", data }))
      .catch((err) => {
        if (err.name !== "AbortError") setState({ loading: false, error: err.message, data: null });
      });
    return () => controller.abort();
  }, [search.arrive, search.depart, search.adults, search.children, search.category]);

  // Keep the guest form in sync with the count selected in the availability search.
  useEffect(() => {
    setGuests((current) => {
      const next = current.slice(0, search.adults + search.children);
      while (next.filter((g) => g.type === "adult").length < search.adults) next.push(blankGuest("adult"));
      while (next.filter((g) => g.type === "child").length < search.children) next.push(blankGuest("child"));
      return next.slice(0, search.adults + search.children).map((g, i) => ({
        ...g,
        type: i < search.adults ? "adult" : "child",
      }));
    });
    setStep(0);
  }, [search.adults, search.children]);

  const rooms = state.data?.rooms || [];
  useEffect(() => {
    if (!state.data) return;
    const match = rooms.find((r) =>
      r._id === search.room || r.slug === search.room || r.title === search.room
    );
    setFilter(match ? match._id : "all");
    if (match && params.get("auto") === "1" && match.availability?.available) {
      setSelected({ roomId: match._id, rate: match.rates?.[0]?.code || "" });
      setStep(1);
    }
  }, [state.data, search.room]);
  const visible = filter === "all" ? rooms : rooms.filter((r) => r._id === filter);
  const chosenRoom = rooms.find((r) => r._id === selected?.roomId);
  const chosenRate = chosenRoom?.rates?.find((r) => r.code === selected?.rate);
  const nights = state.data?.search.nights || 1;
  const guestsLabel = `${search.adults} adult${search.adults > 1 ? "s" : ""}${search.children ? `, ${search.children} child${search.children > 1 ? "ren" : ""}` : ""}`;

  const onSearch = (p) => {
    const qs = new URLSearchParams({ arrive: p.arrive, depart: p.depart, adults: p.adults, children: p.children });
    if (p.category) qs.set("category", p.category);
    if (p.room) qs.set("room", p.room);
    setParams(qs);
    setStep(0);
    setBooking(null);
  };
  const updateGuest = (index, key, value) =>
    setGuests((old) => old.map((g, i) => (i === index ? { ...g, [key]: value } : g)));
  const continueToGuest = () => {
    if (!chosenRoom) return;
    if (!chosenRoom.availability?.available) return toast.error("Please select an available room.");
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const continueToPayment = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primary.email.trim()))
      return toast.error("Enter a valid email address.");
    if (!/^[+()\d\s.-]{7,20}$/.test(primary.phone.trim())) return toast.error("Enter a valid phone number.");
    const invalid = guests.findIndex(
      (g) => !g.name.trim() || g.age === "" || Number(g.age) < 0 || Number(g.age) > 120 || !g.gender
    );
    if (invalid >= 0) return toast.error(`Complete the name, age and gender for guest ${invalid + 1}.`);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const bookingPayload = () => ({
    room: chosenRoom._id,
    arrive: search.arrive,
    depart: search.depart,
    adults: search.adults,
    children: search.children,
    units: 1,
    guest: primary,
    guests,
    paymentMethod,
  });

  const startOnlinePayment = async (payload) => {
    const loaded = await loadRazorpay();
    if (!loaded) throw new Error("Unable to load Razorpay checkout. Check your internet connection.");
    const orderResponse = await fetch(`${API}/booking/payment/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const orderJson = await orderResponse.json().catch(() => ({}));
    if (!orderResponse.ok || orderJson.success === false) throw new Error(orderJson.message || "Unable to start online payment.");
    const order = orderJson.data;

    return new Promise((resolve, reject) => {
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Vanavass Resort",
        description: `Stay at ${chosenRoom.title}`,
        order_id: order.orderId,
        prefill: {
          email: primary.email || "",
          contact: primary.phone || "",
        },
        theme: { color: "#064e46" },
        handler: async (paymentResponse) => {
          try {
            const bookingResponse = await fetch(`${API}/booking`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...payload, razorpayPayment: paymentResponse }),
            });
            const bookingJson = await bookingResponse.json().catch(() => ({}));
            if (!bookingResponse.ok || bookingJson.success === false) {
              throw new Error(bookingJson.message || "Payment was received but the booking could not be saved. Please contact the resort with your Razorpay payment ID.");
            }
            resolve(bookingJson.data);
          } catch (error) {
            reject(error);
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment cancelled. No booking has been created.")),
        },
      });
      checkout.on("payment.failed", (event) => {
        reject(new Error(event.error?.description || "Payment failed. No booking has been created."));
      });
      checkout.open();
    });
  };

  const submitBooking = async () => {
    if (!chosenRoom) return;
    setSaving(true);
    try {
      const payload = bookingPayload();
      let created;
      if (paymentMethod === "online") {
        toast("Complete your payment in the Razorpay window. A booking is created only after successful payment verification.");
        created = await startOnlinePayment(payload);
      } else {
        const response = await fetch(`${API}/booking`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await response.json().catch(() => ({}));
        if (!response.ok || json.success === false) throw new Error(json.message || "Unable to create booking.");
        created = json.data;
      }
      setBooking(created);
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const progress = step === 3 ? 2 : step;
  return (
    <>
      <Header />
      <main className="min-h-screen bg-paper pt-[73px]">
        <section className="px-4 pb-10 pt-12 text-center sm:px-7">
          <h1 className="font-serif text-[clamp(2rem,4vw,2.8rem)] font-light text-forest-deep">
            Plan your stay
          </h1>
          <p className="mt-2 text-[13px] text-muted">A thoughtful stay, made just for you.</p>
          {step !== 3 && (
            <div className="mt-8">
              <BookingBar id="book" onSearch={onSearch} initial={search} />
            </div>
          )}
        </section>
        <ol
          className="flex items-center justify-around bg-white px-4 py-5 text-[12px] text-muted"
          aria-label="Booking steps"
        >
          {STEPS.map((name, i) => (
            <li key={name} className={`flex items-center gap-2 ${i <= progress ? "text-forest-deep" : ""}`}>
              <span className={`size-4 rounded-full ${i <= progress ? "bg-forest" : "bg-sand"}`} />
              {String(i + 1).padStart(2, "0")} {name}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section className="mx-auto max-w-[1294px] px-4 pb-24 pt-10 sm:px-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a97835]">
              Available options
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.8rem,3vw,2.4rem)] font-light text-forest-deep">
              Choose your room
            </h2>
            <p className="mt-2 text-[12px] text-muted">
              Rates and availability are for {dateRange(search.arrive, search.depart)}.
            </p>
            {rooms.length > 1 && (
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  onClick={() => setFilter("all")}
                  className={`rounded-full border px-4 py-1.5 text-[10px] ${filter === "all" ? "bg-forest-deep text-white" : ""}`}
                >
                  All rooms
                </button>
                {rooms.map((r) => (
                  <button
                    key={r._id}
                    onClick={() => setFilter(r._id)}
                    className={`rounded-full border px-4 py-1.5 text-[10px] ${filter === r._id ? "bg-forest-deep text-white" : ""}`}
                  >
                    {r.title}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_300px]">
              <div className="space-y-8">
                {state.loading && (
                  <p className="rounded-xl bg-white p-8 text-center text-muted">
                    Checking availability…
                  </p>
                )}
                {!state.loading &&
                  visible.map((room) => (
                    <RoomOption
                      key={room._id}
                      room={room}
                      search={state.data.search}
                      selectedRate={selected?.roomId === room._id ? selected.rate : null}
                      onSelect={(roomId, rate) => setSelected({ roomId, rate })}
                    />
                  ))}
                {!state.loading && state.error && (
                  <p className="rounded-xl bg-white p-8 text-center text-muted">{state.error}</p>
                )}
                {!state.loading && !state.error && !visible.length && (
                  <p className="rounded-xl bg-white p-8 text-center text-muted">
                    No rooms found for these dates.
                  </p>
                )}
              </div>
              <aside className="rounded-xl border border-forest/10 bg-white p-5 lg:sticky lg:top-[90px]">
                <h3 className="font-serif text-[20px] text-forest-deep">Your stay</h3>
                <p className="mt-3 text-[12px] text-muted">{dateRange(search.arrive, search.depart)}</p>
                <p className="mt-1 text-[12px] text-muted">
                  {nights} night(s) · {guestsLabel}
                </p>
                <div className="mt-4 border-t border-gold pt-4">
                  <p className="text-[11px] uppercase text-muted">Room selection</p>
                  <p className="mt-1.5 text-[13px] font-semibold">
                    {chosenRoom?.title || "No room selected yet"}
                  </p>
                  {chosenRate && <p className="text-[11px] text-muted">{chosenRate.name}</p>}
                </div>
                <div className="mt-4 border-t border-gold pt-4">
                  <p className="text-[11px] uppercase text-muted">Estimated total</p>
                  <p className="mt-1.5 font-serif text-[28px] text-forest-deep">
                    {formatINR(chosenRoom?.pricing.total)}
                  </p>
                </div>
                <button
                  disabled={!chosenRoom || state.loading}
                  onClick={continueToGuest}
                  className="mt-5 w-full rounded-full bg-forest-deep py-3 text-[11px] font-semibold uppercase text-white disabled:bg-sand disabled:text-forest/40"
                >
                  Continue
                </button>
              </aside>
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="mx-auto max-w-[1100px] px-4 pb-24 pt-10 sm:px-7">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#a97835]">
              Almost there
            </p>
            <h2 className="mt-2 font-serif text-3xl text-forest-deep">Tell us who’s staying</h2>
            <p className="mt-2 text-[13px] text-muted">
              Add the lead guest’s contact details and the details of everyone staying.
            </p>
            <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_300px]">
              <div className="space-y-6 rounded-xl bg-white p-6">
                <section>
                  <h3 className="font-serif text-xl text-forest-deep">Primary guest contact</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold uppercase text-muted sm:col-span-2">
                      Email address
                      <input
                        required
                        type="email"
                        className="mt-2 w-full border border-forest/20 bg-transparent px-3 py-3 text-sm normal-case"
                        placeholder="name@example.com"
                        value={primary.email}
                        onChange={(e) => setPrimary((p) => ({ ...p, email: e.target.value }))}
                      />
                    </label>
                    <label className="text-xs font-semibold uppercase text-muted sm:col-span-2">
                      Mobile number
                      <input
                        required
                        type="tel"
                        className="mt-2 w-full border border-forest/20 bg-transparent px-3 py-3 text-sm normal-case"
                        placeholder="+91 00000 00000"
                        value={primary.phone}
                        onChange={(e) => setPrimary((p) => ({ ...p, phone: e.target.value }))}
                      />
                    </label>
                  </div>
                </section>
                <section className="border-t border-forest/10 pt-5">
                  <h3 className="font-serif text-xl text-forest-deep">Guest details</h3>
                  <p className="mt-1 text-xs text-muted">
                    Enter details for all {guests.length} guests. Guest 1 is the primary guest.
                  </p>
                  <div className="mt-4 space-y-4">
                    {guests.map((g, i) => (
                      <div key={i} className="rounded-lg border border-forest/10 p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <h4 className="font-semibold text-forest-deep">
                            Guest {i + 1} {i === 0 ? "· Primary guest" : ""}
                          </h4>
                          <span className="text-[10px] uppercase text-muted">{g.type}</span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <label className="text-[10px] font-semibold uppercase text-muted sm:col-span-1">
                            Full name
                            <input
                              className="mt-1 w-full border border-forest/20 px-3 py-2.5 text-sm normal-case"
                              value={g.name}
                              onChange={(e) => updateGuest(i, "name", e.target.value)}
                              placeholder="Guest name"
                            />
                          </label>
                          <label className="text-[10px] font-semibold uppercase text-muted">
                            Age
                            <input
                              type="number"
                              min="0"
                              max="120"
                              className="mt-1 w-full border border-forest/20 px-3 py-2.5 text-sm normal-case"
                              value={g.age}
                              onChange={(e) => updateGuest(i, "age", e.target.value)}
                              placeholder="Age"
                            />
                          </label>
                          <label className="text-[10px] font-semibold uppercase text-muted">
                            Gender
                            <select
                              className="mt-1 w-full border border-forest/20 bg-white px-3 py-2.5 text-sm normal-case"
                              value={g.gender}
                              onChange={(e) => updateGuest(i, "gender", e.target.value)}
                            >
                              <option value="">Select</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                              <option value="prefer_not_to_say">Prefer not to say</option>
                            </select>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
                <label className="block border-t border-forest/10 pt-5 text-xs font-semibold uppercase text-muted">
                  Special requests (optional)
                  <textarea
                    rows="3"
                    className="mt-2 w-full border border-forest/20 px-3 py-3 text-sm normal-case"
                    placeholder="Share any preferences or notes"
                    value={primary.specialRequests}
                    onChange={(e) => setPrimary((p) => ({ ...p, specialRequests: e.target.value }))}
                  />
                </label>
                <p className="text-[11px] text-muted">
                  Your information is used only to manage this reservation.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(0)}
                    className="w-1/3 border border-forest/20 py-3 text-xs"
                  >
                    Back
                  </button>
                  <button
                    onClick={continueToPayment}
                    className="flex-1 bg-forest-deep py-3 text-xs font-semibold uppercase text-white"
                  >
                    Continue to payment
                  </button>
                </div>
              </div>
              <BookingSummary room={chosenRoom} search={search} guestsLabel={guestsLabel} />
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="mx-auto max-w-[1100px] px-4 pb-24 pt-10 sm:px-7">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#a97835]">
              Secure checkout
            </p>
            <h2 className="mt-2 font-serif text-3xl text-forest-deep">Choose how to pay</h2>
            <p className="mt-2 text-[13px] text-muted">
              Pay securely online using Razorpay, or choose cash payment at the resort.
            </p>
            <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_300px]">
              <div className="rounded-xl bg-white p-6">
                <h3 className="font-serif text-xl text-forest-deep">Payment method</h3>
                <div className="mt-4 space-y-3">
                  {methods.map(([value, label]) => (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-center gap-3 border p-4 text-sm ${paymentMethod === value ? "border-forest bg-forest/5" : "border-forest/15"}`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === value}
                        onChange={() => setPaymentMethod(value)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                <p className="mt-4 text-[11px] text-muted">
                  Your booking is saved only after Razorpay confirms payment. If you cancel or payment fails, no booking is created. COD bookings are created immediately and payment remains pending until collected.
                </p>
                <div className="mt-5 flex gap-3">
                  <button
                    onClick={() => setStep(1)}
                    className="w-1/3 border border-forest/20 py-3 text-xs"
                  >
                    Back
                  </button>
                  <button
                    disabled={saving}
                    onClick={submitBooking}
                    className="flex-1 bg-forest-deep py-3 text-xs font-semibold uppercase text-white disabled:opacity-50"
                  >
                    {saving ? "Processing…" : paymentMethod === "online" ? "Continue to secure payment" : "Place COD booking"}
                  </button>
                </div>
              </div>
              <BookingSummary room={chosenRoom} search={search} guestsLabel={guestsLabel} />
            </div>
          </section>
        )}

        {step === 3 && booking && (
          <section className="mx-auto max-w-[900px] px-4 pb-24 pt-12 sm:px-7">
            <div className="text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-forest/10 text-2xl text-forest">
                ✓
              </div>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[.18em] text-forest">
                {booking.paymentMethod === "online" && booking.paymentStatus === "paid" ? "Payment successful" : "Booking request received"}
              </p>
              <h2 className="mt-2 font-serif text-3xl text-forest-deep">
                Thank you for choosing Vanavass
              </h2>
              <p className="mt-2 text-sm text-muted">
                {booking.paymentMethod === "online" && booking.paymentStatus === "paid"
                  ? "Your online payment has been verified. Booking confirmation is subject to property approval."
                  : booking.paymentMethod === "cod"
                    ? "Your COD booking request has been received. Payment is due at the resort."
                    : "Your booking details are summarised below. Confirmation is subject to property approval."}
              </p>
              <p className="mt-4 inline-block rounded-full bg-forest/10 px-4 py-2 text-xs">
                Reference: {booking.bookingReference}
              </p>
            </div>
            <div className="mt-10 rounded-xl bg-white p-6 sm:p-8">
              <h3 className="font-serif text-2xl text-forest-deep">Your reservation</h3>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">Guest information</p>
                  <p className="mt-2 font-medium">{booking.guest?.name}</p>
                  <p className="text-muted">
                    {booking.guest?.email} · {booking.guest?.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">Selected room</p>
                  <p className="mt-2 font-medium">{booking.room?.title}</p>
                  <p className="text-muted">
                    {booking.room?.roomSize || "—"} sq ft · Up to {booking.room?.maxGuests || "—"}{" "}
                    guests
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">
                    Check-in / Check-out
                  </p>
                  <p className="mt-2">
                    {dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">Payment method</p>
                  <p className="mt-2 capitalize">{booking.paymentMethod?.replaceAll("_", " ")}</p>
                  <p className="text-muted">Payment status: <span className="capitalize">{booking.paymentStatus}</span></p>
                  {booking.payment?.razorpayPaymentId && (
                    <p className="mt-1 break-all text-xs text-muted">Razorpay payment ID: {booking.payment.razorpayPaymentId}</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">Total payable</p>
                  <p className="mt-2 font-serif text-xl">{formatINR(booking.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted">Booking status</p>
                  <p className="mt-2 capitalize">{booking.status} — subject to property approval</p>
                </div>
              </div>
              <div className="mt-6 border-t border-forest/10 pt-5">
                <h4 className="font-semibold">Staying guests</h4>
                {(booking.guests || []).map((g, i) => (
                  <div key={i} className="flex justify-between border-b border-forest/5 py-2 text-sm">
                    <span>
                      {g.name} · {g.type}
                    </span>
                    <span>
                      {g.age} yrs · {g.gender.replaceAll("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => window.location.assign("/")}
                className="mt-7 w-full bg-forest-deep py-3 text-xs font-semibold uppercase text-white"
              >
                Back to rooms
              </button>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

function BookingSummary({ room, search, guestsLabel }) {
  return (
    <aside className="rounded-xl border border-forest/10 bg-white p-5 lg:sticky lg:top-[90px]">
      <h3 className="font-serif text-xl text-forest-deep">Booking summary</h3>
      <p className="mt-3 font-semibold text-sm">{room?.title || "Selected room"}</p>
      <p className="mt-1 text-xs text-muted">
        {dateRange(search.arrive, search.depart)} · {guestsLabel}
      </p>
      <div className="mt-4 border-t border-forest/10 pt-4 text-xs">
        <div className="flex justify-between">
          <span className="text-muted">Room charges</span>
          <span>{formatINR(room?.pricing?.roomTotal)}</span>
        </div>
        <div className="mt-2 flex justify-between">
          <span className="text-muted">Taxes and fees</span>
          <span>{formatINR(room?.pricing?.taxesAndFees)}</span>
        </div>
        {room?.pricing?.extraGuestTotal > 0 && (
          <div className="mt-2 flex justify-between">
            <span className="text-muted">Extra guest charges</span>
            <span>{formatINR(room.pricing.extraGuestTotal)}</span>
          </div>
        )}
      </div>
      <div className="mt-4 border-t border-forest/10 pt-4">
        <p className="text-[10px] uppercase text-muted">Total payable</p>
        <p className="mt-1 font-serif text-2xl text-forest-deep">{formatINR(room?.pricing?.total)}</p>
      </div>
    </aside>
  );
}