import { useState, type FormEvent } from "react";
import { MapPin, Clock, Phone, Mail, CheckCircle2 } from "lucide-react";

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("Private Dining & Events");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F8F6F0] min-h-screen">
      <section className="bg-[#173D32] text-[#F8F6F0] py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B89B62] font-semibold">
            Concierge &amp; Private Events
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium">
            At Your Service
          </h1>
          <p className="text-sm sm:text-base text-[#EAE4D8]/80 max-w-xl mx-auto">
            For private salon buyouts, sommelier inquiries, or bespoke dietary
            accommodations, reach our hospitality concierge directly.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Salon Info */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
              Flagship Dining Room
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#173D32] mt-2">
              DineDesk SoHo Salon
            </h2>
          </div>

          <div className="space-y-6 text-sm text-[#242722]/80">
            <div className="flex items-start gap-4 pb-5 border-b border-[#242722]/10">
              <MapPin className="w-5 h-5 text-[#B89B62] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#173D32]">Address</p>
                <p className="mt-1">
                  418 Mercer Street, SoHo
                  <br />
                  New York, NY 10013
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 pb-5 border-b border-[#242722]/10">
              <Clock className="w-5 h-5 text-[#B89B62] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#173D32]">Evening Service</p>
                <p className="mt-1">
                  Tuesday – Thursday: 5:30 PM – 10:30 PM
                  <br />
                  Friday – Sunday: 5:00 PM – 11:30 PM
                  <br />
                  Monday: Closed for Cellar Curation
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 pb-5 border-b border-[#242722]/10">
              <Phone className="w-5 h-5 text-[#B89B62] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#173D32]">
                  Reservations Desk
                </p>
                <p className="mt-1">+1 (212) 555-0188</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Mail className="w-5 h-5 text-[#B89B62] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#173D32]">
                  Private Dining &amp; Press
                </p>
                <p className="mt-1">concierge@dinedesk.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Concierge Inquiry Form */}
        <div className="lg:col-span-7 bg-[#EAE4D8]/45 border border-[#242722]/12 p-8 sm:p-10">
          {submitted ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#173D32]" />
              <h3 className="font-editorial text-3xl text-[#173D32]">
                Inquiry Received
              </h3>
              <p className="text-sm text-[#242722]/75 max-w-md">
                Thank you, {name || "valued guest"}. Our Maître d&apos; will
                respond to {email || "your email"} within two business hours.
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setMessage("");
                }}
                className="mt-4 px-6 py-3 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.18em] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#B89B62] font-semibold">
                  Direct Correspondence
                </p>
                <h3 className="font-editorial text-3xl text-[#173D32] mt-1">
                  Write to Our Concierge
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="eleanor@example.com"
                    className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                  Subject
                </label>
                <select
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                >
                  <option>Private Dining &amp; Events</option>
                  <option>Sommelier &amp; Wine Pairing</option>
                  <option>Dietary &amp; Allergen Inquiry</option>
                  <option>Press &amp; Collaborations</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#242722]/70 mb-1.5">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your preferred dates, party size, or special requests..."
                  className="w-full px-4 py-3 bg-[#F8F6F0] border border-[#242722]/20 text-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <button
                type="submit"
                className="px-8 py-3.5 bg-[#173D32] text-[#F8F6F0] text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#102B23] transition-colors cursor-pointer"
              >
                Send Correspondence
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
