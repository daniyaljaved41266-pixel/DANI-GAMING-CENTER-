import { HERO_IMAGE } from '../data/games';

export function AboutSection() {
  const pillars = [
    {
      index: '01.',
      title: 'Instant Browser Engine',
      body: 'Launch every title in one click with smooth HTML5 Canvas physics, keyboard and touch controls, and responsive audio effects—no installers or wait queues.',
    },
    {
      index: '02.',
      title: 'Five Focused Worlds',
      body: 'Rather than scattering hundreds of forgettable clones, every release is crafted around five core pillars: Action, Adventure, Horror, Racing, and Tactical Shooting.',
    },
    {
      index: '03.',
      title: 'Local High-Score Pursuit',
      body: 'Every game records your personal best directly in your browser and saves your bookmarked favorites so you can pick up your streak anytime.',
    },
  ];

  const stats = [
    { value: '10', label: 'Playable Titles' },
    { value: '05', label: 'Core Genres' },
    { value: '60fps', label: 'Target Frame Pace' },
    { value: '0 MB', label: 'Download Required' },
  ];

  return (
    <section
      id="about-us"
      className="border-t border-white/10 bg-[#0C0C10] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          {/* Narrative side */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium text-[#FF3B47]">About Us</p>
              <h2 className="mt-2 font-display text-4xl font-extrabold tracking-wide text-white sm:text-5xl text-balance">
                Built for Players Who Value Sharp Design and Real Gameplay
              </h2>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-zinc-400">
                DANI GAMING CENTER was created as a dark, distraction-free destination where high-impact visual presentation meets fast, playable browser games. Every screen, control scheme, and sound cue is tuned to feel deliberate from the first frame.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-8 sm:grid-cols-4 lg:grid-cols-2">
              {stats.map((item) => (
                <div key={item.label}>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-white sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual + Pillars side */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#08080A]">
              <img
                src={HERO_IMAGE}
                alt="DANI GAMING CENTER dark arena showcase"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-85"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="font-display text-2xl font-bold tracking-wide text-white">
                  Zero Clutter. Pure Play.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/8 border-t border-white/8">
              {pillars.map((pillar) => (
                <div key={pillar.index} className="flex gap-4 py-4">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#FF3B47] shrink-0">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-wide text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                      {pillar.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
