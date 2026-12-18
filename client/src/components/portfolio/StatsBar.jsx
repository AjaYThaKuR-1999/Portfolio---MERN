const STATIC_STATS = [
  { value: '3.5+', label: 'Years Experience' },
  { value: '20+', label: 'Projects Shipped' },
  { value: '100+', label: 'APIs & Integrations' },
  { value: '10+', label: 'DBMS & DevOps Tools' },
];

export default function StatsBar({ profile }) {
  return (
    <section className="py-14 bg-[#EFE8DA] border-y border-[#D6CCB8] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h2 className="font-bold text-[#C65D3B] uppercase tracking-[0.2em] text-sm sm:text-base mb-3">
            Professional Profile
          </h2>
          <h3 className="text-3xl sm:text-5xl font-black text-[#0D1B2A] leading-tight mb-5">
            Bridging Frontend Craft &amp; <br className="hidden sm:block" />
            Backend Architecture
          </h3>
          <p className="text-[#1E2D3D] text-base sm:text-lg leading-relaxed max-w-5xl font-medium">
            {profile?.bio ||
              'With over 3.5 years of hands-on software engineering experience, I specialize in designing and delivering full-stack web applications from database schema to pixel-crisp UI. My core expertise spans building responsive React interfaces paired with low-latency Node.js and Express REST APIs, optimized MongoDB and SQL data models, and Redis caching layers—backed by automated GitHub Actions CI/CD pipelines, Docker, and AWS cloud deployments.'}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 pt-6 border-t border-[#E3DCCD]">
          {STATIC_STATS.map((stat, idx) => (
            <div
              key={idx}
              className="text-center p-6 rounded-2xl bg-[#0D1B2A] text-[#FAF7F0] group transition-all duration-300 hover:-translate-y-1 shadow-md"
            >
              <div className="text-3xl sm:text-4xl font-black text-white mb-1.5 group-hover:text-[#E89B7E] transition-colors">
                {stat.value}
              </div>
              <div className="text-[11px] text-[#C5D1DF] uppercase tracking-widest font-semibold">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
