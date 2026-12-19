import { useEffect, useState, type FormEvent } from "react";
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { apiFetch, type ReservationDTO } from "../lib/api";
import { formatDateReadable } from "../lib/format";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/StatusBadge";

interface SlotAvailability {
  timeSlot: string;
  remainingTables: number;
  available: boolean;
}

const SEATING_OPTIONS = [
  {
    name: "Main Dining Room",
    desc: "Velvet banquettes beneath warm brass chandeliers",
  },
  {
    name: "Chef's Counter",
    desc: "Intimate front-row seating facing the open pass",
  },
  {
    name: "Garden Terrace",
    desc: "Heated stone courtyard framed by olive trees",
  },
  {
    name: "Private Salon",
    desc: "Secluded candlelit alcove for curated gatherings",
  },
];

const OCCASIONS = [
  "Evening Dining",
  "Anniversary",
  "Birthday Celebration",
  "Business Dinner",
  "Milestone Toast",
];

function getTodayStr(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

export function ReservationsPage() {
  const { user } = useAuth();
  const [date, setDate] = useState(getTodayStr(1));
  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("19:30");
  const [guestCount, setGuestCount] = useState(2);
  const [seatingArea, setSeatingArea] = useState("Main Dining Room");
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [occasion, setOccasion] = useState("Evening Dining");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<ReservationDTO | null>(null);

  // History & lookup
  const [myReservations, setMyReservations] = useState<ReservationDTO[]>([]);
  const [lookupCode, setLookupCode] = useState("");
  const [lookupResult, setLookupResult] = useState<ReservationDTO | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
      setCustomerPhone((prev) => prev || user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    apiFetch<{ slots: SlotAvailability[] }>(
      `/api/reservations/availability?date=${encodeURIComponent(date)}`
    )
      .then((res) => {
        setSlots(res.slots);
        const firstOpen = res.slots.find((s) => s.available);
        if (firstOpen && !res.slots.find((s) => s.timeSlot === selectedSlot && s.available)) {
          setSelectedSlot(firstOpen.timeSlot);
        }
      })
      .catch(() => {});
  }, [date]);

  const loadMyReservations = () => {
    if (!user) return;
    apiFetch<{ reservations: ReservationDTO[] }>("/api/reservations/my")
      .then((res) => setMyReservations(res.reservations))
      .catch(() => {});
  };

  useEffect(() => {
    loadMyReservations();
  }, [user]);

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ reservation: ReservationDTO }>(
        "/api/reservations",
        {
          method: "POST",
          body: JSON.stringify({
            customerName,
            customerEmail,
            customerPhone,
            reservationDate: date,
            timeSlot: selectedSlot,
            guestCount,
            seatingArea,
            occasion,
            specialRequests,
          }),
        }
      );
      setConfirmedBooking(res.reservation);
      loadMyReservations();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete booking");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    if (!lookupCode.trim()) return;
    try {
      const res = await apiFetch<{ reservation: ReservationDTO }>(
        `/api/reservations/lookup/${encodeURIComponent(lookupCode.trim())}`
      );
      setLookupResult(res.reservation);
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : "Reservation not found"
      );
    }
  };

  const handleCancel = async (id: number) => {
    try {
      await apiFetch(`/api/reservations/${id}/cancel`, { method: "POST" });
      loadMyReservations();
    } catch {
      // Ignore
    }
  };

  return (
    <div className="bg-[#F8F6F0] min-h-screen">
      {/* Header */}
      <section className="bg-[#173D32] text-[#F8F6F0] py-16 lg:py-24 border-b border-[#B89B62]/25">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B89B62] font-semibold">
            Table Atelier · SoHo Salon
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium">
            Reserve Your Table
          </h1>
          <p className="text-sm sm:text-base text-[#EAE4D8]/80 max-w-2xl mx-auto">
            Select your evening date, preferred salon setting, and party size.
            Our concierge prepares every table to your exact occasion.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Booking Form or Confirmation */}
        <div className="lg:col-span-7">
          {confirmedBooking ? (
            <div className="bg-[#F8F6F0] border border-[#B89B62] p-8 sm:p-12 space-y-6 animate-fade-up">
              <div className="flex items-center gap-3 text-[#173D32]">
                <CheckCircle2 className="w-8 h-8 text-[#B89B62]" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[#B89B62] font-semibold">
                    Booking Confirmed
                  </p>
                  <h2 className="font-editorial text-3xl font-semibold">
                    We Await Your Arrival
                  </h2>
                </div>
              </div>

              <div className="bg-[#EAE4D8]/60 p-6 grid grid-cols-2 sm:grid-cols-3 gap-6 border border-[#242722]/10">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#242722]/55">
                    Confirmation Code
                  </p>
                  <p className="font-editorial text-2xl font-semibold text-[#173D32] mt-1">
                    {confirmedBooking.confirmationCode}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#242722]/55">
                    Date &amp; Seating
                  </p>
                  <p className="text-sm font-semibold text-[#242722] mt-1">
                    {formatDateReadable(confirmedBooking.reservationDate)}
                    <br />
                    {confirmedBooking.timeSlot}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#242722]/55">
                    Party &amp; Room
                  </p>
                  <p className="text-sm font-semibold text-[#242722] mt-1">
                    {confirmedBooking.guestCount} Guests
                    <br />
                    {confirmedBooking.seatingArea}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#242722]/75 leading-relaxed">
                A formal invitation has been recorded for{" "}
                <strong>{confirmedBooking.customerName}</strong> (
                {confirmedBooking.customerEmail}). Please arrive ten minutes
                prior to your seating to enjoy an aperitif at the bar.
              </p>

              <button
                onClick={() => setConfirmedBooking(null)}
                className="px-7 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#102B23] transition-colors cursor-pointer"
              >
                Book Another Table
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleBook}
              className="bg-[#F8F6F0] border border-[#242722]/12 p-7 sm:p-10 space-y-8"
            >
              {error && (
                <div className="p-4 bg-[#8B3A3A]/10 border border-[#8B3A3A]/30 text-sm text-[#8B3A3A]">
                  {error}
                </div>
              )}

              {/* Step 1: Date & Party Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#173D32] font-semibold mb-2">
                    <Calendar className="w-3.5 h-3.5 text-[#B89B62]" />
                    Select Date
                  </label>
                  <input
                    type="date"
                    min={getTodayStr(0)}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-[#EAE4D8]/35 border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#173D32] font-semibold mb-2">
                    <Users className="w-3.5 h-3.5 text-[#B89B62]" />
                    Guest Count
                  </label>
                  <select
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full px-4 py-3 bg-[#EAE4D8]/35 border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Step 2: Time Slots */}
              <div>
                <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#173D32] font-semibold mb-3">
                  <Clock className="w-3.5 h-3.5 text-[#B89B62]" />
                  Available Seating Times
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {slots.map((slot) => (
                    <button
                      type="button"
                      key={slot.timeSlot}
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.timeSlot)}
                      className={`py-2.5 px-3 border text-center transition-colors cursor-pointer ${
                        !slot.available
                          ? "opacity-40 cursor-not-allowed bg-[#EAE4D8]/40 border-[#242722]/10 line-through"
                          : selectedSlot === slot.timeSlot
                          ? "bg-[#173D32] text-[#F8F6F0] border-[#173D32]"
                          : "bg-[#F8F6F0] text-[#242722] border-[#242722]/20 hover:border-[#B89B62]"
                      }`}
                    >
                      <span className="block text-sm font-medium tabular-nums">
                        {slot.timeSlot}
                      </span>
                      <span className="block text-[9px] uppercase tracking-[0.1em] opacity-75">
                        {slot.available
                          ? `${slot.remainingTables} left`
                          : "Full"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Seating Ambiance */}
              <div>
                <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#173D32] font-semibold mb-3">
                  <Sparkles className="w-3.5 h-3.5 text-[#B89B62]" />
                  Salon Ambiance
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SEATING_OPTIONS.map((opt) => (
                    <button
                      type="button"
                      key={opt.name}
                      onClick={() => setSeatingArea(opt.name)}
                      className={`p-4 text-left border transition-colors cursor-pointer ${
                        seatingArea === opt.name
                          ? "border-[#173D32] bg-[#173D32]/5"
                          : "border-[#242722]/15 hover:border-[#B89B62]"
                      }`}
                    >
                      <p className="font-editorial text-lg font-semibold text-[#173D32]">
                        {opt.name}
                      </p>
                      <p className="text-xs text-[#242722]/65 mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 4: Guest Details */}
              <div className="pt-4 border-t border-[#242722]/10 space-y-4">
                <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                  Guest Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                      Full Name
                    </label>
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Eleanor Vance"
                      className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                      Email Address
                    </label>
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="eleanor@example.com"
                      className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+1 (212) 555-0148"
                      className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                      Occasion
                    </label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ}>{occ}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                    Dietary Notes or Special Requests
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Allergies, wine pairing preferences, or seating notes..."
                    className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.22em] font-medium hover:bg-[#102B23] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Confirming Table..." : "Confirm Table Reservation"}
              </button>
            </form>
          )}
        </div>

        {/* Right Sidebar: Salon Visual + Lookup + History */}
        <div className="lg:col-span-5 space-y-8">
          <div className="border border-[#242722]/12 overflow-hidden bg-[#EAE4D8]/35">
            <img
              src="/images/reservations-salon.jpg"
              alt="Candlelit private dining salon"
              className="w-full h-60 object-cover"
            />
            <div className="p-6 space-y-2">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
                Hospitality Policy
              </p>
              <p className="text-xs text-[#242722]/75 leading-relaxed">
                Tables are held for 15 minutes past reservation time. For
                parties exceeding 12 guests, our Private Salon accommodates up to
                20 guests with a bespoke tasting menu.
              </p>
            </div>
          </div>

          {/* Lookup Reservation by Code */}
          <div className="border border-[#242722]/12 bg-[#F8F6F0] p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
              Look Up Reservation
            </h3>
            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Enter code (e.g. RES-4108)"
                className="flex-1 px-3.5 py-2.5 bg-[#EAE4D8]/35 border border-[#242722]/20 text-sm uppercase focus:outline-none focus:border-[#173D32]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.16em] cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
            {lookupError && (
              <p className="text-xs text-[#8B3A3A]">{lookupError}</p>
            )}
            {lookupResult && (
              <div className="p-4 bg-[#EAE4D8]/55 border border-[#B89B62]/40 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#173D32]">
                    {lookupResult.confirmationCode}
                  </span>
                  <StatusBadge status={lookupResult.status} />
                </div>
                <p className="text-[#242722]">
                  {lookupResult.customerName} · {lookupResult.guestCount} Guests
                </p>
                <p className="text-[#242722]/75">
                  {formatDateReadable(lookupResult.reservationDate)} at{" "}
                  {lookupResult.timeSlot} ({lookupResult.seatingArea})
                </p>
              </div>
            )}
          </div>

          {/* Signed-in User Reservation History */}
          {user && (
            <div className="border border-[#242722]/12 bg-[#F8F6F0] p-6 space-y-4">
              <h3 className="font-editorial text-2xl font-semibold text-[#173D32]">
                Your Reservation History
              </h3>
              {myReservations.length === 0 ? (
                <p className="text-sm text-[#242722]/65">
                  No reservations recorded on your account yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {myReservations.map((r) => (
                    <div
                      key={r.id}
                      className="p-4 border border-[#242722]/12 bg-[#EAE4D8]/30 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tracking-wider text-[#173D32]">
                          {r.confirmationCode}
                        </span>
                        <StatusBadge status={r.status} />
                      </div>
                      <p className="text-sm font-medium text-[#242722]">
                        {formatDateReadable(r.reservationDate)} · {r.timeSlot}
                      </p>
                      <p className="text-xs text-[#242722]/70">
                        {r.guestCount} Guests · {r.seatingArea}
                      </p>
                      {r.status === "confirmed" && (
                        <button
                          onClick={() => handleCancel(r.id)}
                          className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] text-[#8B3A3A] hover:underline pt-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
