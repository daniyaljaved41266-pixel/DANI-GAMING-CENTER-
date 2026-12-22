import { GENRE_SECTIONS } from '../data/games';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onSocialClick: (platform: string) => void;
  userEmail?: string | null;
  onSignOut?: () => void;
}

const SOCIALS = [
  { name: 'YouTube', handle: '@danigaming' },
  { name: 'Discord', handle: 'discord.gg/danigaming' },
  { name: 'X / Twitter', handle: '@danigaming' },
  { name: 'Twitch', handle: 'twitch.tv/danigaming' },
  { name: 'Instagram', handle: '@danigaming' },
];

export function Footer({ onNavigate, onSocialClick, userEmail, onSignOut }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#060608] text-zinc-400">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="font-display text-2xl font-extrabold tracking-[0.06em] text-white"
            >
              DANI <span className="text-[#E50914]">GAMING</span> CENTER
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-400">
              A focused black, red, and dark grey gaming destination built for instant play across action, adventure, horror, racing, and shooting worlds.
            </p>
          </div>

          {/* Main Links */}
          <div>
            <h3 className="font-display text-lg font-bold tracking-wide text-white">
              Navigate
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { id: 'home', label: 'Home' },
                { id: 'all-games', label: 'All Games' },
                { id: 'about-us', label: 'About Us' },
                { id: 'contact-us', label: 'Contact Us' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h3 className="font-display text-lg font-bold tracking-wide text-white">
              Genres
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {GENRE_SECTIONS.map((genre) => (
                <li key={genre.sectionId}>
                  <a
                    href={`#${genre.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(genre.sectionId);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {genre.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="font-display text-lg font-bold tracking-wide text-white">
              Follow Us
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <button
                    type="button"
                    onClick={() => onSocialClick(`${s.name} handle copied: ${s.handle}`)}
                    className="text-left transition-colors hover:text-[#FF3B47] cursor-pointer"
                  >
                    {s.name}
                    <span className="ml-2 text-xs text-zinc-500">{s.handle}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/8 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} DANI GAMING CENTER. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            {userEmail && onSignOut && (
              <div className="flex items-center gap-3">
                <span className="text-zinc-400">{userEmail}</span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="font-medium text-[#FF3B47] transition-colors hover:text-white cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}
            <p>Action · Adventure · Horror · Racing · Shooting</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
