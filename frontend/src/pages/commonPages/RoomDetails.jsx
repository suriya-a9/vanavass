import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BedDouble, CalendarDays, Check, ChevronLeft, ChevronRight, Expand, Maximize2, RotateCcw, Users, X, ZoomIn, ZoomOut } from "lucide-react";
import Header from "../../layout/Header";
import Footer from "../../layout/Footer";
import { fetchRoom, formatINR, uploadUrl } from "../../services/resortApi";

const DetailBlock = ({ title, children }) => (
  <section className="border-t border-forest/10 py-6">
    <h2 className="font-serif text-2xl font-light text-forest-deep">{title}</h2>
    <div className="mt-3 text-sm leading-7 text-muted">{children}</div>
  </section>
);

export default function RoomDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewerIndex, setViewerIndex] = useState(-1);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetchRoom(slug, controller.signal)
      .then((data) => { setRoom(data); setError(""); })
      .catch((err) => { if (err.name !== "AbortError") setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug]);

  const images = (room?.images || []).map(uploadUrl).filter(Boolean);
  const closeViewer = () => { setViewerIndex(-1); setZoom(1); setRotation(0); };
  const moveViewer = (direction) => {
    setViewerIndex((current) => (current + direction + images.length) % images.length);
    setZoom(1);
    setRotation(0);
  };
  useEffect(() => {
    if (viewerIndex < 0) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowRight") moveViewer(1);
      if (event.key === "ArrowLeft") moveViewer(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [viewerIndex, images.length]);

  const goToBooking = () => {
    if (!room) return;
    const qs = new URLSearchParams({ room: room._id, auto: "1" });
    if (room.category?._id) qs.set("category", room.category._id);
    navigate(`/booking?${qs.toString()}`);
  };

  if (loading) {
    return <><Header /><main className="min-h-screen bg-paper px-5 pb-20 pt-32"><div className="mx-auto max-w-6xl animate-pulse"><div className="h-[420px] rounded-3xl bg-forest/10" /><div className="mt-8 h-8 w-1/2 rounded bg-forest/10" /><div className="mt-4 h-4 w-1/3 rounded bg-forest/10" /></div></main><Footer /></>;
  }

  if (error || !room) {
    return <><Header /><main className="grid min-h-[65vh] place-items-center bg-paper px-5 pt-24 text-center"><div><p className="font-serif text-3xl text-forest-deep">Room not found</p><p className="mt-3 text-sm text-muted">{error || "This room may no longer be available."}</p><Link to="/" className="mt-6 inline-flex rounded-full bg-forest px-6 py-3 text-sm text-white">Back to home</Link></div></main><Footer /></>;
  }

  const facts = [
    room.roomSize ? `${room.roomSize} sq ft` : null,
    room.bedrooms ? `${room.bedrooms} bedroom${room.bedrooms > 1 ? "s" : ""}` : null,
    room.maxGuests ? `Up to ${room.maxGuests} guests` : null,
  ].filter(Boolean);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-paper pt-[73px]">
        <div className="mx-auto max-w-[1294px] px-5 pb-24 pt-8 sm:px-7">
          <Link to="/#rooms" className="inline-flex items-center gap-2 text-sm text-forest/70 transition hover:text-forest"><ArrowLeft size={16} /> Back to rooms</Link>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
            <div>
              {images.length ? (
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setViewerIndex(0)} className="group relative col-span-2 h-[300px] overflow-hidden rounded-3xl bg-forest/10 text-left sm:h-[440px]">
                    <img src={images[0]} alt={`${room.title} photo 1`} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                    <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-xs text-white"><Expand size={14}/> View gallery</span>
                  </button>
                  {images.slice(1, 3).map((src, index) => (
                    <button key={`${src}-${index}`} type="button" onClick={() => setViewerIndex(index + 1)} className="h-36 overflow-hidden rounded-2xl bg-forest/10 sm:h-48">
                      <img src={src} alt={`${room.title} photo ${index + 2}`} className="h-full w-full object-cover transition duration-500 hover:scale-105" />
                    </button>
                  ))}
                  {images.length > 3 && <button type="button" onClick={() => setViewerIndex(3)} className="flex h-36 items-center justify-center rounded-2xl bg-forest-deep text-sm text-white sm:h-48">+{images.length - 3} more photos</button>}
                </div>
              ) : <div className="grid h-[360px] place-items-center rounded-3xl bg-forest/10 text-sm text-muted">Photos coming soon</div>}
              {images.length > 3 && (
                <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-6">
                  {images.slice(3).map((src, index) => <button key={`${src}-${index}`} type="button" onClick={() => setViewerIndex(index + 3)} className="h-20 overflow-hidden rounded-xl"><img src={src} alt={`${room.title} photo ${index + 4}`} className="h-full w-full object-cover" /></button>)}
                </div>
              )}
            </div>

            <aside className="h-fit rounded-3xl border border-forest/10 bg-white p-6 shadow-[0_18px_55px_rgba(20,50,42,.07)] lg:sticky lg:top-28">
              {room.category?.name && <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#a97835]">{room.category.name}</p>}
              <h1 className="mt-3 font-serif text-4xl font-light leading-tight text-forest-deep">{room.title}</h1>
              {room.shortDescription && <p className="mt-4 text-sm leading-7 text-muted">{room.shortDescription}</p>}
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-xs text-forest-deep">
                {facts.map((fact) => <span key={fact} className="inline-flex items-center gap-2"><Check size={14}/>{fact}</span>)}
                {room.beds?.length > 0 && <span className="inline-flex items-center gap-2"><BedDouble size={14}/>{room.beds.map((bed) => `${bed.count} × ${bed.type}`).join(", ")}</span>}
              </div>
              <div className="mt-7 border-t border-forest/10 pt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-muted">Starting from</p>
                <p className="mt-1 font-serif text-3xl text-forest-deep">{formatINR(room.price?.perNight)} <span className="font-sans text-xs text-muted">/ night</span></p>
                {Number(room.price?.taxesAndFees || 0) > 0 && <p className="mt-1 text-xs text-muted">Taxes and fees: {formatINR(room.price.taxesAndFees)}</p>}
              </div>
              <button type="button" onClick={goToBooking} className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-forest-deep px-6 py-4 text-xs font-semibold uppercase tracking-[.14em] text-white transition hover:bg-forest">Book this room <ArrowRight size={15}/></button>
              <p className="mt-3 text-center text-[11px] text-muted">Choose your dates and guest count in the booking flow.</p>
            </aside>
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_320px]">
            <div>
              <DetailBlock title="About this room">{room.description || room.shortDescription || "A comfortable stay surrounded by nature."}</DetailBlock>
              {!!room.amenities?.length && <DetailBlock title="Amenities"><div className="flex flex-wrap gap-2">{room.amenities.map((item) => <span key={item} className="rounded-full bg-white px-4 py-2 text-xs text-forest-deep">{item}</span>)}</div></DetailBlock>}
              <DetailBlock title="Room features">
                <div className="grid gap-3 sm:grid-cols-2">
                  {room.floor && <p>Floor: {room.floor}</p>}
                  {room.view && <p>View: {room.view}</p>}
                  {room.bathroom && <p>Bathroom: {room.bathroom.attached ? "Attached" : "Shared"}{room.bathroom.details ? ` · ${room.bathroom.details}` : ""}</p>}
                  {room.extraBed?.available && <p>Extra bed: {room.extraBed.details || "Available"}</p>}
                  {room.stayType && <p>Stay type: {room.stayType}</p>}
                </div>
              </DetailBlock>
              <DetailBlock title="Meals & dining">{room.meals?.available ? room.meals.details || `Meals available${room.meals.cuisines?.length ? ` · ${room.meals.cuisines.join(", ")}` : ""}` : "Meal options can be discussed with the resort."}</DetailBlock>
              <DetailBlock title="Check-in & check-out"><div className="flex flex-wrap gap-8"><p className="inline-flex items-center gap-2"><CalendarDays size={16}/> Check-in: {room.checkInTime || "12:00 PM"}</p><p className="inline-flex items-center gap-2"><CalendarDays size={16}/> Check-out: {room.checkOutTime || "10:00 AM"}</p></div></DetailBlock>
              {!!room.rules?.length && <DetailBlock title="House rules"><ul className="list-disc space-y-1 pl-5">{room.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul></DetailBlock>}
              {room.cancellationPolicy?.details && <DetailBlock title="Cancellation policy">{room.cancellationPolicy.details}</DetailBlock>}
            </div>
            <div className="h-fit rounded-2xl bg-forest-deep p-6 text-white lg:sticky lg:top-28">
              <Users size={22} className="text-[#d7b77e}"/>
              <h2 className="mt-4 font-serif text-2xl font-light">Make it your stay</h2>
              <p className="mt-2 text-sm leading-6 text-white/70">Check availability for your dates and continue with a simple booking process.</p>
              <button type="button" onClick={goToBooking} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#e4c58d]">Check availability <ArrowRight size={15}/></button>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {viewerIndex >= 0 && images[viewerIndex] && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Room photo gallery">
          <div className="flex items-center justify-between text-white">
            <p className="text-sm">{room.title} <span className="text-white/50">· {viewerIndex + 1} / {images.length}</span></p>
            <button type="button" onClick={closeViewer} className="rounded-full p-2 hover:bg-white/10" aria-label="Close gallery"><X/></button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
            {images.length > 1 && <button type="button" onClick={() => moveViewer(-1)} className="absolute left-1 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:left-4" aria-label="Previous image"><ChevronLeft/></button>}
            <img src={images[viewerIndex]} alt={`${room.title} gallery image ${viewerIndex + 1}`} draggable="false" className="max-h-full max-w-[85%] select-none object-contain transition-transform duration-200" style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }} />
            {images.length > 1 && <button type="button" onClick={() => moveViewer(1)} className="absolute right-1 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-white/20 sm:right-4" aria-label="Next image"><ChevronRight/></button>}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pb-2 text-white">
            <button type="button" onClick={() => setZoom((v) => Math.max(.5, +(v - .25).toFixed(2)))} className="rounded-full bg-white/10 p-3 hover:bg-white/20" aria-label="Zoom out"><ZoomOut size={18}/></button>
            <span className="min-w-12 text-center text-xs">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((v) => Math.min(3, +(v + .25).toFixed(2)))} className="rounded-full bg-white/10 p-3 hover:bg-white/20" aria-label="Zoom in"><ZoomIn size={18}/></button>
            <button type="button" onClick={() => setRotation((v) => (v + 90) % 360)} className="rounded-full bg-white/10 p-3 hover:bg-white/20" aria-label="Rotate image"><RotateCcw size={18}/></button>
            <button type="button" onClick={() => { setZoom(1); setRotation(0); }} className="rounded-full bg-white/10 px-4 py-3 text-xs hover:bg-white/20">Reset</button>
          </div>
          <div className="flex justify-center gap-2 overflow-x-auto pb-1">
            {images.map((src, index) => <button key={`${src}-${index}`} type="button" onClick={() => { setViewerIndex(index); setZoom(1); setRotation(0); }} className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${index === viewerIndex ? "border-white" : "border-transparent opacity-50"}`}><img src={src} alt="" className="h-full w-full object-cover"/></button>)}
          </div>
        </div>
      )}
    </>
  );
}
