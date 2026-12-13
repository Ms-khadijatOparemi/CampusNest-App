import { useRef, useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { HeroSticker } from './DoodleWallpaper';
import { InspectionEnquiry, UserProfile, formatNaira } from '../types/campusnest';
import { sendEmailVerificationCode, verifyEmailVerificationCode } from '../utils/emailOtp';

interface StudentOnboardingScreenProps {
  firebaseUser: FirebaseUser | null;
  activeProfile: UserProfile | null;
  enquiries: InspectionEnquiry[];
  initialFullName?: string;
  initialPhone?: string;
  initialEmail?: string;
  onCompleteStudentAuth: (payload: {
    mode: 'signup' | 'login';
    fullName: string;
    phone: string;
    email: string;
  }) => Promise<void>;
  onGoogleQuickContinue: (phone?: string) => Promise<void>;
  onOpenProfileModal: () => void;
  onSignOut: () => Promise<void>;
  onSwitchToProviders: () => void;
  onGoToReviewFromEnquiry: (enquiry: InspectionEnquiry) => void;
}

export function StudentOnboardingScreen({
  firebaseUser,
  activeProfile,
  enquiries,
  initialFullName = '',
  initialPhone = '',
  initialEmail = '',
  onCompleteStudentAuth,
  onGoogleQuickContinue,
  onOpenProfileModal,
  onSignOut,
  onSwitchToProviders,
  onGoToReviewFromEnquiry,
}: StudentOnboardingScreenProps) {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [fullName, setFullName] = useState(initialFullName || firebaseUser?.displayName || '');
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState(initialEmail || firebaseUser?.email || '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorText, setErrorText] = useState('');

  // Email verification code step for sign-up
  const [verificationStep, setVerificationStep] = useState(false);
  const [enteredCode, setEnteredCode] = useState('');
  const [codeNotice, setCodeNotice] = useState('');
  const [sendingCode, setSendingCode] = useState(false);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const cleanEmail = email.trim();
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setErrorText('Enter a valid email address.');
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setErrorText('Use the name on your student ID.');
        return;
      }
      if (phone.trim().length < 7) {
        setErrorText('Phone number is required so providers can call or WhatsApp you.');
        phoneInputRef.current?.focus();
        return;
      }
      if (password.length < 6 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
        setErrorText('Mix letters and numbers to keep it safe.');
        return;
      }

      setSendingCode(true);
      try {
        const result = await sendEmailVerificationCode({
          email: cleanEmail,
          fullName: fullName.trim(),
          role: 'student',
        });
        setEnteredCode('');
        setCodeNotice(result.message);
        setVerificationStep(true);
      } catch (err) {
        setErrorText(
          err instanceof Error
            ? err.message
            : 'Could not send verification code to your email.',
        );
      } finally {
        setSendingCode(false);
      }
      return;
    }

    if (password.length < 4) {
      setErrorText('Enter your password to log in.');
      return;
    }

    setBusy(true);
    try {
      await onCompleteStudentAuth({
        mode,
        fullName: fullName.trim() || 'Student',
        phone: phone.trim() || '08000000000',
        email: cleanEmail,
      });
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not continue.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    setBusy(true);
    try {
      await verifyEmailVerificationCode({
        email: email.trim(),
        code: enteredCode.trim(),
      });
      await onCompleteStudentAuth({
        mode: 'signup',
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
      });
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not verify code.');
    } finally {
      setBusy(false);
    }
  };

  const handleResendCode = async () => {
    setErrorText('');
    setSendingCode(true);
    try {
      const result = await sendEmailVerificationCode({
        email: email.trim(),
        fullName: fullName.trim(),
        role: 'student',
      });
      setEnteredCode('');
      setCodeNotice(result.message);
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : 'Could not resend verification code.',
      );
    } finally {
      setSendingCode(false);
    }
  };

  // Signed-in view on #s1: read-only profile details + optional Edit profile
  if (activeProfile) {
    return (
      <section className="space-y-4">
        <HeroSticker doodle="legs" tag="Gen Z approved ✨" title={`Hi, ${activeProfile.fullName.split(' ')[0]}`} />
        <p className="text-[14px] text-[var(--mut)]">
          Verified off-campus rooms near your school, with clear prices. No surprises.
        </p>

        <div className="cn-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold">Your information</h2>
            <span className="cn-tag capitalize">
              {activeProfile.role === 'provider'
                ? activeProfile.providerType || 'provider'
                : 'student'}
            </span>
          </div>

          <div>
            <div className="cn-price-row">
              <span className="text-[var(--mut)]">Full name</span>
              <span className="font-semibold">{activeProfile.fullName}</span>
            </div>
            <div className="cn-price-row">
              <span className="text-[var(--mut)]">Phone number</span>
              <span className="font-semibold tabular-nums">{activeProfile.phone || 'Not added'}</span>
            </div>
            <div className="cn-price-row">
              <span className="text-[var(--mut)]">Email</span>
              <span className="font-semibold truncate max-w-[60%]">{activeProfile.email}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button type="button" onClick={onSignOut} className="cn-btn-secondary">
              Sign out
            </button>
            <button type="button" onClick={onOpenProfileModal} className="cn-btn">
              Edit profile
            </button>
          </div>
        </div>

        {enquiries.length > 0 && (
          <div className="cn-card space-y-3">
            <h2 className="text-[16px] font-semibold">Your inspection enquiries</h2>
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="pt-2.5 border-t-2 border-dashed border-[var(--ln)] first:border-t-0 first:pt-0 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="cn-tag capitalize">{enq.status.replace('_', ' ')}</span>
                  <span className="text-[13px] text-[var(--mut)] tabular-nums">
                    {enq.preferredDay} · {enq.preferredTime}
                  </span>
                </div>
                <div className="text-[15px] font-semibold">{enq.listingTitle}</div>
                {!enq.reviewSubmitted && enq.status !== 'declined' ? (
                  <button
                    type="button"
                    onClick={() => onGoToReviewFromEnquiry(enq)}
                    className="cn-link"
                  >
                    I took this room →
                  </button>
                ) : enq.reviewSubmitted ? (
                  <p className="text-[13px] font-semibold text-[var(--acc)]">
                    ✔ Rental confirmed & feedback shared
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}

        <button type="button" onClick={onSwitchToProviders} className="cn-link min-h-[44px]">
          I am an agent or landlord →
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <HeroSticker doodle="legs" tag="Gen Z approved ✨" title="Find your nest." />
      <p className="text-[14px] text-[var(--mut)]">
        Verified off-campus rooms near your school, with clear prices. No surprises.
      </p>

      <div className="cn-card space-y-4">
        {verificationStep ? (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div className="space-y-1">
              <span className="cn-tag">✉️ Email verification</span>
              <h2 className="text-[18px] font-semibold">Check your email</h2>
              <p className="text-[14px] text-[var(--mut)]">
                {codeNotice || `We sent a 6-digit code to ${email.trim()}.`} Check your inbox and spam folder, then enter it below.
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="s1-otp" className="block text-[14px] font-semibold text-[var(--tx)]">
                6-digit code
              </label>
              <input
                id="s1-otp"
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                placeholder="Enter 6-digit code"
                className="cn-input text-center text-[18px] tracking-widest font-semibold tabular-nums"
              />
            </div>

            {errorText && (
              <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
                {errorText}
              </p>
            )}

            <button type="submit" disabled={busy || enteredCode.length < 6} className="cn-btn w-full">
              {busy ? 'Verifying...' : 'Verify & get access 🚀'}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setVerificationStep(false);
                  setErrorText('');
                }}
                className="cn-link min-h-[44px]"
              >
                ← Edit email or details
              </button>
              <button
                type="button"
                disabled={sendingCode}
                onClick={() => void handleResendCode()}
                className="cn-link min-h-[44px]"
              >
                {sendingCode ? 'Sending...' : 'Resend code'}
              </button>
            </div>
          </form>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <>
                  <div className="space-y-1">
                    <label htmlFor="s1-name" className="block text-[14px] font-semibold text-[var(--tx)]">
                      Full name
                    </label>
                    <input
                      id="s1-name"
                      type="text"
                      required
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="cn-input"
                    />
                    <p className="text-[13px] text-[var(--mut)]">Use the name on your student ID.</p>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="s1-phone" className="block text-[14px] font-semibold text-[var(--tx)]">
                      Phone number <span className="text-[var(--acc)]">*</span>
                    </label>
                    <input
                      ref={phoneInputRef}
                      id="s1-phone"
                      type="tel"
                      required
                      maxLength={24}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="080 0000 0000"
                      className="cn-input tabular-nums"
                    />
                    <p className="text-[13px] text-[var(--mut)]">
                      Providers will call or WhatsApp this number, so use one you answer.
                    </p>
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label htmlFor="s1-email" className="block text-[14px] font-semibold text-[var(--tx)]">
                  Email
                </label>
                <input
                  id="s1-email"
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="cn-input"
                />
                <p className="text-[13px] text-[var(--mut)]">
                  {mode === 'signup'
                    ? 'We send a verification code and inspection updates here.'
                    : 'We send inspection updates here.'}
                </p>
              </div>

              <div className="space-y-1">
                <label htmlFor="s1-pass" className="block text-[14px] font-semibold text-[var(--tx)]">
                  Password
                </label>
                <input
                  id="s1-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="cn-input"
                />
                <p className="text-[13px] text-[var(--mut)]">Mix letters and numbers to keep it safe.</p>
              </div>

              {errorText && (
                <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
                  {errorText}
                </p>
              )}

              <button type="submit" disabled={busy || sendingCode} className="cn-btn w-full">
                {sendingCode
                  ? 'Sending code to email...'
                  : busy
                    ? 'Setting up...'
                    : mode === 'signup'
                      ? 'Create account 🚀'
                      : 'Log in'}
              </button>
            </form>

            {!firebaseUser && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setErrorText('');
                  if (mode === 'signup' && phone.trim().length < 7) {
                    setErrorText('Phone number is required before continuing.');
                    phoneInputRef.current?.focus();
                    return;
                  }
                  setBusy(true);
                  try {
                    await onGoogleQuickContinue(phone.trim() || undefined);
                  } catch (err) {
                    setErrorText(
                      err instanceof Error ? err.message : 'Google sign-in could not be opened.',
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
                className="cn-btn-secondary w-full"
              >
                Continue with Google
              </button>
            )}

            <p className="text-center text-[14px]">
              <button
                type="button"
                onClick={() => {
                  setErrorText('');
                  setMode((prev) => (prev === 'signup' ? 'login' : 'signup'));
                }}
                className="min-h-[44px] text-[var(--tx)] cursor-pointer"
              >
                {mode === 'signup' ? (
                  <>
                    Already have an account? <b className="font-semibold underline">Log in</b>
                  </>
                ) : (
                  <>
                    New here? <b className="font-semibold underline">Create account</b>
                  </>
                )}
              </button>
            </p>
          </>
        )}
      </div>

      <button type="button" onClick={onSwitchToProviders} className="cn-link min-h-[44px]">
        I am an agent or landlord →
      </button>
    </section>
  );
}
