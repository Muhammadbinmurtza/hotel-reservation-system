import { PublicNavbar } from "@/components/layout/public-navbar";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[oklch(0.98_0.005_75)]">
      <PublicNavbar />

      <main>
        <section className="relative min-h-screen flex items-center bg-primary-900 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,179,8,0.12)_0%,transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.08)_0%,transparent_50%)]" />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
          <div className="absolute top-40 right-20 w-96 h-96 border border-yellow-500/10 rounded-full" />
          <div className="absolute bottom-40 left-20 w-64 h-64 border border-blue-500/10 rounded-full" />
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[oklch(0.98_0.005_75)] to-transparent" />

          <div className="container mx-auto px-4 relative z-10 pt-24">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-medium border border-yellow-500/20 mb-8">
                <span className="size-2 rounded-full bg-yellow-400 animate-pulse" />
                Premium Hotel in Islamabad
              </div>
              <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.95] mb-6 tracking-tight">
                Experience
                <br />
                <span className="bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-500 bg-clip-text text-transparent">Luxury</span>
                <br />
                Like Never Before
              </h1>
              <p className="text-lg md:text-xl text-white/40 max-w-xl mb-10 leading-relaxed">
                Discover unparalleled comfort and world-class hospitality at Hotel Grand Islamabad.
              </p>
              <div className="flex flex-wrap gap-4">
                <a href="/rooms" className="group inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 px-8 py-4 rounded-2xl text-base font-bold hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-2xl shadow-yellow-500/30">
                  <span>Explore Rooms</span>
                  <svg className="size-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </a>
                <a href="/register" className="inline-flex items-center gap-2 border border-white/20 text-white/80 px-8 py-4 rounded-2xl text-base font-semibold hover:bg-white/5 hover:border-white/30 transition-all">
                  <svg className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                  Create Account
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="py-32 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-20">
              <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Why Choose Us</span>
              <h2 className="text-5xl font-black text-primary-900 mt-4 mb-6 tracking-tight">The Grand Experience</h2>
              <p className="text-lg text-[oklch(0.5_0.01_75)] max-w-2xl mx-auto">World-class amenities and exceptional service that make your stay unforgettable.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Premium Comfort",
                  desc: "Luxurious rooms with premium furnishings, king-sized beds, and stunning city or mountain views.",
                  gradient: "from-blue-600 to-indigo-700",
                  icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
                },
                {
                  title: "World-Class Dining",
                  desc: "Exquisite dining experiences with our in-house restaurant, room service, and buffet offerings.",
                  gradient: "from-yellow-500 to-orange-600",
                  icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
                },
                {
                  title: "Concierge Service",
                  desc: "Dedicated concierge team available 24/7 to cater to your every need and request.",
                  gradient: "from-emerald-500 to-teal-600",
                  icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
                },
              ].map((feat) => (
                <div key={feat.title} className="group relative bg-white rounded-3xl p-8 border border-[oklch(0.92_0.005_75)] hover:border-yellow-400/30 hover:shadow-2xl hover:shadow-yellow-500/10 transition-all duration-500">
                  <div className={`size-16 rounded-2xl bg-gradient-to-br ${feat.gradient} flex items-center justify-center mb-6 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                    <svg className="size-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={feat.icon} /></svg>
                  </div>
                  <h3 className="text-2xl font-bold text-primary-900 mb-3">{feat.title}</h3>
                  <p className="text-[oklch(0.5_0.01_75)] leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-32 bg-gradient-to-b from-white to-[oklch(0.97_0.005_75)]">
          <div className="container mx-auto px-4">
            <div className="text-center mb-20">
              <span className="text-yellow-500 font-bold text-sm tracking-[0.2em] uppercase">Accommodations</span>
              <h2 className="text-5xl font-black text-primary-900 mt-4 mb-6 tracking-tight">Our Room Categories</h2>
              <p className="text-lg text-[oklch(0.5_0.01_75)] max-w-2xl mx-auto">From cozy standards to luxurious presidential suites, find your perfect stay.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { name: "Standard", price: "PKR 5,000", desc: "Comfortable room with essential amenities for budget-conscious travelers.", features: ["WiFi", "AC", "TV"], gradient: "from-blue-600 to-indigo-700", badge: "Economy" },
                { name: "Deluxe", price: "PKR 8,000", desc: "Spacious room with premium furnishings and stunning city views.", features: ["WiFi", "AC", "Mini Bar", "TV", "Safe"], gradient: "from-violet-600 to-purple-700", badge: "Popular" },
                { name: "Suite", price: "PKR 15,000", desc: "Luxurious living and sleeping area with premium amenities.", features: ["WiFi", "AC", "Jacuzzi", "Living Area"], gradient: "from-yellow-500 to-orange-600", badge: "Best Value" },
              ].map((room) => (
                <div key={room.name} className="group bg-white rounded-3xl overflow-hidden border border-[oklch(0.92_0.005_75)] hover:border-yellow-400/30 hover:shadow-2xl hover:shadow-yellow-500/10 transition-all duration-500">
                  <div className={`h-56 bg-gradient-to-br ${room.gradient} relative flex items-center justify-center overflow-hidden`}>
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
                    <div className="text-center text-white relative z-10">
                      <div className="text-7xl font-black tracking-tight opacity-80">{room.name[0]}</div>
                      <div className="text-2xl font-bold mt-1 tracking-wide">{room.name}</div>
                    </div>
                    <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold">{room.badge}</div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-2xl font-bold text-primary-900">{room.name}</h3>
                      <span className="text-2xl font-black text-yellow-500">{room.price.split(" ")[1]}<span className="text-sm font-normal text-[oklch(0.6_0.01_75)]">/night</span></span>
                    </div>
                    <p className="text-[oklch(0.5_0.01_75)] mb-6 leading-relaxed">{room.desc}</p>
                    <div className="flex flex-wrap gap-2">
                      {room.features.map((f) => (
                        <span key={f} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[oklch(0.96_0.005_75)] text-xs font-semibold text-[oklch(0.4_0.01_75)] border border-[oklch(0.9_0.005_75)]">
                          <svg className="size-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-14">
              <a href="/rooms" className="group inline-flex items-center gap-2 bg-primary-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-800 transition-all shadow-xl">
                View All Rooms
                <svg className="size-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </a>
            </div>
          </div>
        </section>

        <section className="py-32 bg-primary-900 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(234,179,8,0.06)_0%,transparent_60%)]" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center mb-20">
              <span className="text-yellow-400 font-bold text-sm tracking-[0.2em] uppercase">Testimonials</span>
              <h2 className="text-5xl font-black text-white mt-4 mb-6 tracking-tight">What Our Guests Say</h2>
              <p className="text-lg text-white/40 max-w-2xl mx-auto">Real experiences from our valued guests around the world.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { name: "Ali Raza", role: "Business Traveler", text: "An exceptional stay with world-class service. The rooms are luxurious and the staff is incredibly attentive.", rating: 5, initials: "AR", gradient: "from-blue-500 to-indigo-600" },
                { name: "Sarah Johnson", role: "Tourist, USA", text: "The presidential suite exceeded our expectations. Breathtaking views and impeccable service throughout.", rating: 5, initials: "SJ", gradient: "from-yellow-400 to-orange-500" },
                { name: "Chen Wei", role: "Conference Guest", text: "Perfect venue for business conferences. The amenities and catering were top-notch. Highly recommended.", rating: 4, initials: "CW", gradient: "from-emerald-400 to-teal-500" },
              ].map((t) => (
                <div key={t.name} className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:bg-white/[0.07] transition-all duration-500">
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg key={i} className={`size-5 ${i < t.rating ? "text-yellow-400" : "text-white/10"}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    ))}
                  </div>
                  <p className="text-white/60 leading-relaxed mb-8 italic text-sm">&ldquo;{t.text}&rdquo;</p>
                  <div className="flex items-center gap-3 pt-5 border-t border-white/10">
                    <div className={`size-12 rounded-2xl bg-gradient-to-br ${t.gradient} flex items-center justify-center text-base font-bold text-white shadow-lg`}>{t.initials}</div>
                    <div>
                      <p className="font-bold text-white text-sm">{t.name}</p>
                      <p className="text-xs text-white/40">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative py-32 bg-primary-900 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(234,179,8,0.08)_0%,transparent_60%)]" />
          <div className="container mx-auto px-4 text-center relative z-10">
            <h2 className="text-5xl md:text-6xl font-black text-white mb-6 tracking-tight">Ready for an Unforgettable Stay?</h2>
            <p className="text-lg text-white/40 max-w-xl mx-auto mb-10">Book your room today and experience the finest hospitality Islamabad has to offer.</p>
            <a href="/register" className="group inline-flex items-center gap-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-primary-900 px-10 py-5 rounded-2xl text-lg font-bold hover:from-yellow-300 hover:to-yellow-400 transition-all shadow-2xl shadow-yellow-500/30">
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              Book Your Stay Now
            </a>
          </div>
        </section>
      </main>

      <footer className="bg-primary-900 border-t border-white/5">
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="size-10 rounded-xl bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center shadow-lg shadow-yellow-500/20">
                  <span className="text-primary-900 font-extrabold text-sm">HG</span>
                </div>
                <span className="text-xl font-bold text-white">Hotel Grand</span>
              </div>
              <p className="text-sm text-white/30 leading-relaxed">1-A, Constitution Avenue<br />Islamabad, Pakistan</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-5">Quick Links</h4>
              <div className="space-y-3 text-sm text-white/30">
                <a href="/rooms" className="block hover:text-yellow-400 transition-colors">Rooms & Suites</a>
                <a href="/login" className="block hover:text-yellow-400 transition-colors">Sign In</a>
                <a href="/register" className="block hover:text-yellow-400 transition-colors">Create Account</a>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-white mb-5">Contact</h4>
              <div className="space-y-3 text-sm text-white/30">
                <p>+92-51-2345678</p>
                <p>info@hotelgrand.pk</p>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-white mb-5">Follow Us</h4>
              <div className="flex gap-3">
                {["Facebook", "Instagram", "Twitter"].map((s) => (
                  <span key={s} className="size-12 rounded-2xl border border-white/10 flex items-center justify-center text-sm text-white/30 hover:border-yellow-500/50 hover:text-yellow-400 hover:bg-yellow-500/10 transition-all cursor-pointer font-bold">{s[0]}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 mt-12 pt-8 text-center text-sm text-white/20">&copy; {new Date().getFullYear()} Hotel Grand. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
