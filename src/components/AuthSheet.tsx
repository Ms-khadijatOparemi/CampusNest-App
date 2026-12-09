import { useState } from 'react';
import { X } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { ProviderType, UserProfile, UserRole } from '../types/campusnest';

interface AuthSheetProps {
  open: boolean;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  defaultRole?: UserRole;
  onClose: () => void;
  onGoogleSignIn: () => Promise<void>;
  onSaveProfile: (data: {
    role: UserRole;
    providerType: ProviderType;
    fullName: string;
    phone: string;
    email: string;
    idDocType?: string;
    idNumber?: string;
  }) => Promise<void>;
  onEditPreferences?: () => void;
  onSignOut: () => Promise<void>;
}

export function AuthSheet({
  open,
  firebaseUser,
  profile,
  defaultRole = 'student',
  onClose,
  onGoogleSignIn,
  onSaveProfile,
  onEditPreferences,
  onSignOut,
}: AuthSheetProps) {
  const [isEditing, setIsEditing] = useState(!profile);
  const [role, setRole] = useState<UserRole>(profile?.role ?? defaultRole);
  const [providerType, setProviderType] = useState<ProviderType>(
    profile?.providerType || 'landlord',
  );
  const [fullName, setFullName] = useState(
    profile?.fullName ?? firebaseUser?.displayName ?? '',
  );
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [email, setEmail] = useState(profile?.email ?? firebaseUser?.email ?? '');
  const [idDocType, setIdDocType] = useState(profile?.idDocType ?? 'National ID (NIN)');
  const [idNumber, setIdNumber] = useState(profile?.idNumber ?? '');
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  if (!open) return null;

  const resetFormFromProfile = () => {
    setRole(profile?.role ?? defaultRole);
    setProviderType(profile?.providerType || 'landlord');
    setFullName(profile?.fullName ?? firebaseUser?.displayName ?? '');
    setPhone(profile?.phone ?? '');
    setEmail(profile?.email ?? firebaseUser?.email ?? '');
    setIdDocType(profile?.idDocType ?? 'National ID (NIN)');
    setIdNumber(profile?.idNumber ?? '');
    setErrorText('');
  };

  const handleGoogle = async () => {
    setErrorText('');
    setBusy(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Sign-in could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = (email || firebaseUser?.email || '').trim();

    if (cleanName.length < 2) {
      setErrorText('Enter your full name (at least 2 characters).');
      return;
    }
    if (cleanPhone.length < 7) {
      setErrorText('Phone number is required (at least 7 digits).');
      return;
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setErrorText('Enter a valid email address.');
      return;
    }
    if (role === 'provider' && !idNumber.trim()) {
      setErrorText('Enter your ID reference number for verification.');
      return;
    }

    setBusy(true);
    try {
      await onSaveProfile({
        role,
        providerType: role === 'provider' ? providerType || 'landlord' : '',
        fullName: cleanName.slice(0, 100),
        phone: cleanPhone.slice(0, 24),
        email: cleanEmail.slice(0, 120),
        idDocType: role === 'provider' ? idDocType : '',
        idNumber: role === 'provider' ? idNumber.trim().slice(0, 40) : '',
      });
      setIsEditing(false);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not save account details.');
    } finally {
      setBusy(false);
    }
  };

  const initials = (profile?.fullName || fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-sheet-title"
    >
      <div className="w-full md:max-w-[520px] max-h-[92vh] rounded-t-[22px] md:rounded-[22px] border-2 border-[var(--ln)] bg-[var(--bg)] text-[var(--tx)] shadow-[4px_4px_0_var(--ln)] flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-between gap-4">
          <h2 id="auth-sheet-title" className="text-[18px] font-semibold">
            {isEditing
              ? profile
                ? 'Edit profile'
                : 'Complete your profile'
              : role === 'provider'
                ? 'Provider profile 🔑'
                : 'Your profile 🏠'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] rounded-full border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {!firebaseUser && (
            <div className="cn-card space-y-2.5">
              <p className="text-[14px]">
                Connect Google to sync your profile, preferences, enquiries, and property listings across devices.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="cn-btn-secondary w-full"
              >
                {busy ? 'Connecting...' : 'Sync with Google'}
              </button>
            </div>
          )}

          {profile && !isEditing ? (
            <div className="cn-card space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-[var(--ln)] bg-[var(--pop)] text-[var(--pop-tx)] flex items-center justify-center text-[16px] font-semibold shrink-0">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[16px] font-semibold truncate">{profile.fullName}</span>
                    <span className="cn-tag capitalize">
                      {profile.role === 'provider' ? profile.providerType || 'provider' : 'student'}
                    </span>
                  </div>
                  <p className="text-[13px] text-[var(--mut)] truncate">{profile.email}</p>
                </div>
              </div>

              <div>
                <div className="cn-price-row">
                  <span className="text-[var(--mut)]">Full name</span>
                  <span className="font-semibold text-right">{profile.fullName}</span>
                </div>
                <div className="cn-price-row">
                  <span className="text-[var(--mut)]">Phone number</span>
                  <span className="font-semibold tabular-nums text-right">
                    {profile.phone || 'Not added'}
                  </span>
                </div>
                <div className="cn-price-row">
                  <span className="text-[var(--mut)]">Email</span>
                  <span className="font-semibold text-right truncate max-w-[60%]">
                    {profile.email}
                  </span>
                </div>
                <div className="cn-price-row">
                  <span className="text-[var(--mut)]">Account type</span>
                  <span className="font-semibold capitalize text-right">
                    {profile.role === 'provider'
                      ? `Provider (${profile.providerType || 'landlord'})`
                      : 'Student'}
                  </span>
                </div>
                {profile.role === 'provider' && (
                  <div className="cn-price-row">
                    <span className="text-[var(--mut)]">Verification ID</span>
                    <span className="font-semibold tabular-nums text-right">
                      {profile.idDocType || 'ID'} · {profile.idNumber || 'Pending'}
                    </span>
                  </div>
                )}
              </div>

              {profile.role === 'student' && onEditPreferences && (
                <div>
                  <button
                    type="button"
                    onClick={onEditPreferences}
                    className="cn-link min-h-[44px]"
                  >
                    View or update housing preferences 🎯
                  </button>
                </div>
              )}

              <div className="pt-1 flex items-center gap-3">
                <button type="button" onClick={onSignOut} className="cn-btn-secondary shrink-0">
                  Sign out
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetFormFromProfile();
                    setIsEditing(true);
                  }}
                  className="cn-btn flex-1"
                >
                  Edit profile
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitProfile} className="cn-card space-y-3.5">
              <div className="space-y-1.5">
                <span className="block text-[14px] font-semibold">Account mode</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`cn-chip ${role === 'student' ? 'cn-chip-active' : ''}`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('provider')}
                    className={`cn-chip ${role === 'provider' ? 'cn-chip-active' : ''}`}
                  >
                    Provider
                  </button>
                </div>
              </div>

              {role === 'provider' && (
                <div className="space-y-1.5">
                  <span className="block text-[14px] font-semibold">I am a</span>
                  <div className="flex flex-wrap gap-2">
                    {(['landlord', 'agent'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setProviderType(type)}
                        className={`cn-chip capitalize ${
                          providerType === type ? 'cn-chip-active' : ''
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="auth-fullname" className="block text-[14px] font-semibold">
                  Full name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="cn-input"
                />
                <p className="text-[13px] text-[var(--mut)]">
                  {role === 'provider'
                    ? 'Must match the name on your ID.'
                    : 'Use the name on your student ID.'}
                </p>
              </div>

              <div className="space-y-1">
                <label htmlFor="auth-phone" className="block text-[14px] font-semibold">
                  Phone number <span className="text-[var(--acc)]">*</span>
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  required
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0801 234 5678"
                  className="cn-input tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="auth-email" className="block text-[14px] font-semibold">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cn-input"
                />
              </div>

              {role === 'provider' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-id-type" className="block text-[13px] font-semibold mb-1">
                      ID for verification
                    </label>
                    <select
                      id="auth-id-type"
                      value={idDocType}
                      onChange={(e) => setIdDocType(e.target.value)}
                      className="cn-input"
                    >
                      <option value="National ID (NIN)">National ID (NIN)</option>
                      <option value="Voter Card">Voter Card</option>
                      <option value="Driver Licence">Driver Licence</option>
                      <option value="International Passport">International Passport</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="auth-id-num" className="block text-[13px] font-semibold mb-1">
                      ID reference number
                    </label>
                    <input
                      id="auth-id-num"
                      type="text"
                      maxLength={40}
                      value={idNumber}
                      onChange={(e) => setIdNumber(e.target.value)}
                      placeholder="e.g. 12345678901"
                      className="cn-input tabular-nums"
                    />
                  </div>
                </div>
              )}

              {errorText && (
                <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
                  {errorText}
                </p>
              )}

              <div className="pt-2 flex items-center gap-3">
                {profile ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetFormFromProfile();
                      setIsEditing(false);
                    }}
                    className="cn-btn-secondary shrink-0"
                  >
                    Cancel
                  </button>
                ) : (
                  <button type="button" onClick={onSignOut} className="cn-btn-secondary shrink-0">
                    Sign out
                  </button>
                )}
                <button type="submit" disabled={busy} className="cn-btn flex-1">
                  {busy ? 'Saving...' : profile ? 'Save changes' : 'Save details'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
