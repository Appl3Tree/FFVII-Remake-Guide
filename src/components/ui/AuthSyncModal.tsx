import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Cloud, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ModalShell } from './ModalShell';
import { handleTabListKeyDown } from './tabListNav';

interface AuthSyncModalProps {
  open: boolean;
  onClose: () => void;
}

type AuthTab = 'signin' | 'signup' | 'reset';

const AUTH_TABS: readonly { id: AuthTab; label: string }[] = [
  { id: 'signin', label: 'Sign In' },
  { id: 'signup', label: 'Create Account' },
  { id: 'reset', label: 'Reset Password' },
];
const AUTH_TAB_IDS: readonly AuthTab[] = ['signin', 'signup', 'reset'];

function getFriendlySyncLabel(status: string): string {
  switch (status) {
    case 'saved':
      return 'Synced to Cloud';
    case 'saving':
      return 'Saving Changes…';
    case 'loading-cloud':
      return 'Checking Cloud Save…';
    case 'conflict':
      return 'Action Needed';
    case 'error':
      return 'Sync Paused';
    default:
      return 'Saved on This Device';
  }
}

export function AuthSyncModal({ open, onClose }: AuthSyncModalProps) {
  const {
    user,
    firebaseEnabled,
    syncStatus,
    syncError,
    ensureAuthReady,
    signInEmail,
    signUpEmail,
    resetPassword,
    signInGoogle,
    signOut,
    retrySync,
    clearSyncError,
  } = useGuideProgress();

  const [activeTab, setActiveTab] = useState<AuthTab>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      void ensureAuthReady();
    } else {
      setLocalError(null);
      setNotice(null);
      setEmail('');
      setPassword('');
    }
  }, [open, ensureAuthReady]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setNotice(null);
    clearSyncError();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setLocalError('Please enter a valid email address.');
      return;
    }

    if (activeTab === 'signup') {
      if (password.trim().length < 10) {
        setLocalError('Please use a password of at least 10 non-blank characters.');
        return;
      }
    } else if (activeTab === 'signin') {
      if (password.length < 6 || password.trim().length === 0) {
        setLocalError('Please enter your account password.');
        return;
      }
    }

    setBusy(true);
    try {
      if (activeTab === 'signin') {
        await signInEmail(trimmedEmail, password);
        setPassword('');
        setNotice('Signed in. Your Midgar Tactical HUD progress is syncing now.');
      } else if (activeTab === 'signup') {
        await signUpEmail(trimmedEmail, password);
        setPassword('');
        setNotice('Account created. Your progress will now sync across devices.');
      } else {
        await resetPassword(trimmedEmail);
        setNotice('Password reset instructions sent if an account exists for that email.');
      }
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : 'Unable to complete that request right now.',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setLocalError(null);
    setNotice(null);
    clearSyncError();
    setBusy(true);
    try {
      await signInGoogle();
      setNotice('Signed in with Google. Syncing your progress.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not sign in with Google.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setLocalError(null);
    setNotice(null);
    setBusy(true);
    try {
      await signOut();
      setEmail('');
      setPassword('');
      setNotice('Signed out cleanly. Your local device progress remains safe.');
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not sign out right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Save & Cloud Sync"
      subtitle="Your checklist, tactical notes, chapter bookmark, and preferences save automatically on this device. Sign in to sync across devices."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="mako-inset flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-[var(--text-primary)]">
            <Cloud className="h-4 w-4 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
            <span>Status: {getFriendlySyncLabel(syncStatus)}</span>
          </span>
          {user && syncStatus === 'error' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void retrySync()}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>

        {(localError || syncError) && (
          <div role="alert" className="mako-callout-crimson flex items-start gap-2.5 p-3 text-xs">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-primary)]">{localError ?? syncError}</p>
          </div>
        )}

        {notice && (
          <div role="status" className="mako-callout-teal flex items-start gap-2.5 p-3 text-xs">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-mako-strong)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-primary)]">{notice}</p>
          </div>
        )}

        {!firebaseEnabled ? (
          <div className="mako-callout-amber space-y-1.5 p-4 text-xs leading-relaxed text-[var(--text-primary)]">
            <p className="font-bold text-[var(--accent-amber-strong)]">
              Automatic Device Saving Is Active
            </p>
            <p className="text-[var(--text-secondary)]">
              Cloud sync is not configured for this copy of the guide. All completed chapters,
              Odd Jobs, dresses, discs, manuscripts, Enemy Intel, notes, and bookmarks save
              automatically in this browser, and you can transfer progress anytime via Backup &amp;
              Restore.
            </p>
          </div>
        ) : user ? (
          <div className="mako-inset space-y-3 p-4">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Signed In Account
              </p>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {user.email ?? user.displayName ?? 'Authenticated Mercenary'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Checklist progress, notes, and chapter bookmarks sync automatically in the
                background.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-2 px-4 py-2 text-xs font-bold"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{busy ? 'Signing Out…' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogle()}
              className="mako-btn-primary mako-touch flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm"
            >
              <span>{busy ? 'Connecting…' : 'Continue with Google'}</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span>or use email</span>
              <span className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            <div
              role="tablist"
              aria-label="Account sign-in options"
              onKeyDown={(e) => {
                if (busy) return;
                handleTabListKeyDown(e, AUTH_TAB_IDS, activeTab, setActiveTab, 'auth');
              }}
              className="grid grid-cols-3 gap-1.5"
            >
              {AUTH_TABS.map((t) => {
                const selected = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    id={`auth-tab-${t.id}`}
                    type="button"
                    role="tab"
                    disabled={busy}
                    aria-selected={selected}
                    aria-controls="auth-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => {
                      setActiveTab(t.id);
                      setLocalError(null);
                      setNotice(null);
                    }}
                    className={`mako-touch px-2 py-2 text-xs font-bold disabled:opacity-50 ${
                      selected ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div id="auth-panel" role="tabpanel" aria-labelledby={`auth-tab-${activeTab}`}>
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
                <div>
                  <label
                    htmlFor="mako-auth-email"
                    className="mb-1 block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="mako-auth-email"
                    type="email"
                    required
                    disabled={busy}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mako-control w-full px-3 py-2 text-sm disabled:opacity-60"
                    placeholder="mercenary@midgar.example"
                  />
                </div>

                {activeTab !== 'reset' && (
                  <div>
                    <label
                      htmlFor="mako-auth-password"
                      className="mb-1 block text-xs font-semibold text-[var(--text-primary)]"
                    >
                      Password{' '}
                      {activeTab === 'signup' && (
                        <span className="font-normal text-[var(--text-muted)]">
                          (at least 10 characters)
                        </span>
                      )}
                    </label>
                    <input
                      id="mako-auth-password"
                      type="password"
                      required
                      disabled={busy}
                      minLength={activeTab === 'signup' ? 10 : 6}
                      autoComplete={activeTab === 'signup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="mako-control w-full px-3 py-2 text-sm disabled:opacity-60"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="mako-btn-primary mako-touch w-full px-4 py-2.5 text-sm"
                >
                  {busy
                    ? 'Working…'
                    : activeTab === 'signin'
                      ? 'Sign In'
                      : activeTab === 'signup'
                        ? 'Create Account'
                        : 'Send Reset Email'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
