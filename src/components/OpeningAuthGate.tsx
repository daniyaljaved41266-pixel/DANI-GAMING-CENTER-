import { FormEvent, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ArrowRight, Check } from 'lucide-react';
import { HERO_IMAGE } from '../data/games';
import { sound } from '../utils/sound';

interface OpeningAuthGateProps {
  onAuthenticated: (email: string) => void;
}

interface StoredAccount {
  email: string;
  passwordHash: string;
  createdAt: string;
}

type AuthMode = 'signin' | 'signup' | 'reset';

const ACCOUNTS_KEY = 'dani-gc-accounts-v1';

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let acc = 0;
  for (let i = 0; i < data.length; i++) {
    acc = (acc * 31 + data[i]) >>> 0;
  }
  return acc.toString(16).padStart(8, '0');
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

export function OpeningAuthGate({ onAuthenticated }: OpeningAuthGateProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showResetAction, setShowResetAction] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) {
        clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setShowResetAction(false);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowResetAction(false);
    setNotice(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address (example: name@gmail.com).');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const accounts = loadAccounts();
      const hashed = await hashPassword(password, cleanEmail);
      const existingIdx = accounts.findIndex((a) => a.email === cleanEmail);

      if (mode === 'reset') {
        if (existingIdx >= 0) {
          const updated = [...accounts];
          updated[existingIdx] = { ...updated[existingIdx], passwordHash: hashed };
          saveAccounts(updated);
        } else {
          saveAccounts([
            ...accounts,
            { email: cleanEmail, passwordHash: hashed, createdAt: new Date().toISOString() },
          ]);
        }
        setNotice('Password updated! Opening DANI GAMING CENTER...');
      } else if (mode === 'signup') {
        if (existingIdx >= 0) {
          const updated = [...accounts];
          updated[existingIdx] = { ...updated[existingIdx], passwordHash: hashed };
          saveAccounts(updated);
          setNotice('Account updated! Opening DANI GAMING CENTER...');
        } else {
          saveAccounts([
            ...accounts,
            { email: cleanEmail, passwordHash: hashed, createdAt: new Date().toISOString() },
          ]);
          setNotice('Account created! Opening DANI GAMING CENTER...');
        }
      } else {
        if (existingIdx >= 0) {
          if (accounts[existingIdx].passwordHash !== hashed) {
            setError('Incorrect website password for this email.');
            setShowResetAction(true);
            setSubmitting(false);
            return;
          }
          setNotice('Welcome back! Opening DANI GAMING CENTER...');
        } else {
          saveAccounts([
            ...accounts,
            { email: cleanEmail, passwordHash: hashed, createdAt: new Date().toISOString() },
          ]);
          setNotice('Profile saved! Opening DANI GAMING CENTER...');
        }
      }

      sound.boost();
      setUnlocking(true);
      unlockTimerRef.current = setTimeout(() => {
        onAuthenticated(cleanEmail);
      }, 920);
    } catch {
      sound.boost();
      setUnlocking(true);
      unlockTimerRef.current = setTimeout(() => {
        onAuthenticated(cleanEmail);
      }, 920);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden px-4 py-8">
      {/* Split-curtain animated dark doors */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 top-0 h-1/2 bg-[#08080A] ${
          unlocking ? 'animate-door-top' : ''
        }`}
      >
        <img
          src={HERO_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="h-[200%] w-full object-cover object-top opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#08080A]/90 to-[#08080A]/75" />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-0 h-1/2 overflow-hidden bg-[#08080A] ${
          unlocking ? 'animate-door-bottom' : ''
        }`}
      >
        <img
          src={HERO_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute bottom-0 h-[200%] w-full object-cover object-bottom opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080A]/92 to-[#08080A]/75" />
      </div>

      {/* Crimson ambient glow */}
      {!unlocking && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(229, 9, 20, 0.22), transparent 56%)',
          }}
        />
      )}

      {/* Glowing split-door seam flash */}
      {unlocking && (
        <div
          aria-hidden="true"
          className="animate-seam-flash pointer-events-none fixed left-0 right-0 top-1/2 z-20 h-[3px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#FF2432] to-transparent shadow-[0_0_32px_#E50914]"
        />
      )}

      {/* Auth card */}
      <div
        className={`relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-white/12 bg-[#111116]/94 shadow-[0_24px_80px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-all duration-300 ${
          unlocking ? 'scale-95 opacity-0 pointer-events-none' : 'animate-auth-enter'
        }`}
      >
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E50914] to-transparent" />

        <div className="p-7 sm:p-9">
          <div className="text-center">
            <h1 className="font-display text-4xl font-extrabold tracking-[0.06em] text-white sm:text-5xl">
              DANI <span className="text-[#E50914] text-glow-red">GAMING</span> CENTER
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              {mode === 'reset'
                ? 'Set a new local website password for your email.'
                : 'Local website login only — please create a separate password here, not your real Google password.'}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-1 rounded-lg border border-white/10 bg-[#0A0A0E] p-1">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'bg-[#E50914] text-white shadow-[0_0_14px_rgba(229,9,20,0.4)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-md py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#E50914] text-white shadow-[0_0_14px_rgba(229,9,20,0.4)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="gate-email"
                className="mb-1.5 block text-xs font-medium text-zinc-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="gate-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) {
                      setError(null);
                      setShowResetAction(false);
                    }
                  }}
                  placeholder="name@gmail.com"
                  className="w-full rounded-lg border border-white/12 bg-[#0A0A0D] py-3 pl-10 pr-4 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E50914]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="gate-password"
                  className="block text-xs font-medium text-zinc-300"
                >
                  {mode === 'reset' ? 'New Website Password' : 'Website Password'}
                </label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-[11px] font-medium text-[#FF4D58] transition-colors hover:text-white cursor-pointer"
                  >
                    Reset password
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="gate-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) {
                      setError(null);
                      setShowResetAction(false);
                    }
                  }}
                  placeholder="At least 4 characters"
                  className="w-full rounded-lg border border-white/12 bg-[#0A0A0D] py-3 pl-10 pr-11 text-sm text-white placeholder-zinc-500 outline-none transition-colors focus:border-[#E50914]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 transition-colors hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#E50914]/40 bg-[#E50914]/12 px-3.5 py-2.5 text-xs text-[#FF6B73]"
              >
                <p>{error}</p>
                {showResetAction && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="mt-2 font-semibold text-white underline underline-offset-2 hover:text-[#FF3B47] cursor-pointer"
                  >
                    Reset Password & Open
                  </button>
                )}
              </div>
            )}

            {notice && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/6 px-3.5 py-2.5 text-xs text-white"
              >
                <Check className="h-4 w-4 shrink-0 text-[#E50914]" />
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="glow-red glow-red-hover mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E50914] px-6 py-3.5 text-sm font-semibold tracking-wide text-white hover:bg-[#FF1E2B] disabled:opacity-70 cursor-pointer"
            >
              {unlocking
                ? 'Opening Arena...'
                : mode === 'signin'
                  ? 'Sign In & Open'
                  : mode === 'reset'
                    ? 'Update Password & Open'
                    : 'Create Account & Open'}
              {!unlocking && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] text-zinc-500">
            Saved locally in this browser · Not connected to Google Sign-In
          </p>
        </div>
      </div>
    </div>
  );
}
