import { CSSProperties, useState } from 'react';
import { DoodleGlyph, HeroSticker } from './DoodleWallpaper';
import {
  AccuracyReview,
  PropertyListing,
  formatNaira,
  formatTelHref,
  formatWhatsAppUrl,
} from '../types/campusnest';

const FACILITY_ICONS: Record<string, string> = {
  'Water supply': '💧 Water supply',
  'Steady power': '⚡ Steady power',
  Security: '🔒 Security',
  'Fenced compound': '🧱 Fenced compound',
  'Own bathroom': '🚿 Own bathroom',
  Kitchen: '🍳 Kitchen',
};

export function RoomDetailScreen({
  listing,
  reviews,
  onBack,
  onContactProvider,
  onTookThisRoom,
}: {
  listing: PropertyListing;
  reviews: AccuracyReview[];
  onBack: () => void;
  onContactProvider: () => void;
  onTookThisRoom: () => void;
}) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const listingReviews = reviews.filter((r) => r.listingId === listing.id);
  const customPhotos = !listing.illustration && listing.photos.length > 0;
  const doodleName = listing.illustration || 'bed';

  const priceRows = [
    { label: `Rent (per ${listing.rentPeriod})`, amount: listing.rentAmount },
    { label: 'Agency fee', amount: listing.agencyFee },
    { label: 'Agreement fee', amount: listing.agreementFee },
    { label: 'Caution fee', amount: listing.cautionFee },
    { label: 'Service charge', amount: listing.serviceCharge },
  ];

  return (
    <section className="space-y-4">
      <button type="button" onClick={onBack} className="cn-link min-h-[44px]">
        ← Back
      </button>

      <div className="cn-card space-y-3">
        {customPhotos ? (
          <div className="space-y-2">
            <div className="aspect-[16/10] w-full rounded-[16px] overflow-hidden border border-[var(--ln)] bg-[var(--pop)]">
              <img
                src={listing.photos[activePhotoIndex] ?? listing.photos[0]}
                alt={listing.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            {listing.photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {listing.photos.map((photo, idx) => (
                  <button
                    key={`${photo}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`w-14 h-12 rounded-[10px] overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === activePhotoIndex ? 'border-[var(--ln)]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="cn-thumb w-full flex items-center justify-center">
            <div
              className="w-full max-w-[200px] animate-cn-bob"
              style={{ '--dur': '5s' } as CSSProperties}
            >
              <DoodleGlyph name={doodleName} color="#ffffff" className="w-full h-auto" />
            </div>
          </div>
        )}

        {listing.videoUrl && (
          <div className="cn-photo-card space-y-2">
            <div className="text-[13px] font-semibold">🎬 Walkthrough video</div>
            <video
              controls
              playsInline
              src={listing.videoUrl}
              className="w-full rounded-[12px] border border-[var(--ln)] max-h-60 bg-black"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="cn-tag">✔ Verified</span>
          <span className="text-[13px] text-[var(--mut)]">Visited by the CampusNest team</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-[22px] font-semibold leading-tight">{listing.title}</h1>
          <p className="text-[14px] text-[var(--mut)]">
            {listing.address} · {listing.walkMinutes} min to campus · {listing.institution}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {listing.facilities.map((facility) => (
            <span key={facility} className="cn-tag">
              {FACILITY_ICONS[facility] || facility}
            </span>
          ))}
        </div>
      </div>

      <div className="cn-card space-y-2">
        <div className="text-[14px] font-semibold">Price breakdown</div>
        <div>
          {priceRows.map((row) => (
            <div key={row.label} className="cn-price-row">
              <span className="text-[var(--mut)]">{row.label}</span>
              <span className="font-semibold tabular-nums">{formatNaira(row.amount)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2.5 pb-1">
            <span className="text-[16px] font-semibold">Total to move in</span>
            <span className="text-[16px] font-semibold tabular-nums">
              {formatNaira(listing.totalMoveIn)}
            </span>
          </div>
          <div className="cn-price-row border-t-2 border-dashed border-[var(--ln)] pt-2">
            <span className="text-[var(--mut)]">Inspection fee</span>
            <span className="font-semibold tabular-nums text-[var(--acc)]">
              {listing.inspectionFee === 0 ? 'Free' : formatNaira(listing.inspectionFee)}
            </span>
          </div>
          <p className="text-[13px] text-[var(--mut)] pt-1">One-time, paid before viewing</p>
        </div>
      </div>

      {listingReviews.length > 0 && (
        <div className="cn-card space-y-2.5">
          <div className="text-[14px] font-semibold">Student accuracy notes</div>
          {listingReviews.map((review) => (
            <div
              key={review.id}
              className="pt-2 border-t-2 border-dashed border-[var(--ln)] first:border-t-0 first:pt-0 space-y-1"
            >
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold">{review.studentFirstName}</span>
                <span className="cn-tag">{review.accuracyScore}/5 accurate</span>
              </div>
              {review.comment && <p className="text-[14px]">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="cn-card space-y-2">
        <span className="text-[13px] text-[var(--mut)]">Listed by</span>
        <h3 className="text-[16px] font-semibold">{listing.providerName}</h3>
        <p className="text-[13px] text-[var(--mut)]">
          Agent or landlord · identity checked
        </p>
        <button type="button" onClick={onContactProvider} className="cn-btn w-full">
          Contact provider 📞
        </button>
        <div>
          <button type="button" onClick={onTookThisRoom} className="cn-link min-h-[44px]">
            I took this room →
          </button>
        </div>
      </div>
    </section>
  );
}

const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening'] as const;

export function InspectionScreen({
  listing,
  hasStudentSession,
  onBack,
  onRequireSignIn,
  onRecordDirectContact,
  onSubmitEnquiry,
}: {
  listing: PropertyListing;
  hasStudentSession: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
  onRecordDirectContact: (payload: {
    listing: PropertyListing;
    channel: 'call' | 'chat';
  }) => void;
  onSubmitEnquiry: (payload: {
    listing: PropertyListing;
    preferredDay: string;
    preferredTime: string;
    message: string;
  }) => Promise<string>;
}) {
  const todayIso = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [preferredDay, setPreferredDay] = useState(todayIso);
  const [preferredTime, setPreferredTime] = useState<string>(TIME_SLOTS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');

  const rawPhone = listing.contactPhone || '+2348030000000';
  const telHref = formatTelHref(rawPhone);
  const waHref = formatWhatsAppUrl(
    rawPhone,
    `Hi ${listing.providerName}, I saw "${listing.title}" on CampusNest and want to arrange an inspection.`,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!hasStudentSession) {
      onRequireSignIn();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitEnquiry({
        listing,
        preferredDay,
        preferredTime,
        message: message.trim().slice(0, 500),
      });
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-4">
      <button type="button" onClick={onBack} className="cn-link min-h-[44px]">
        ← Back
      </button>

      <h1 className="text-[22px] font-semibold">Arrange an inspection 📅</h1>

      <div className="cn-card space-y-3">
        <div>
          <h3 className="text-[16px] font-semibold">{listing.title}</h3>
          <p className="text-[13px] text-[var(--mut)] tabular-nums">
            {listing.providerName} · {formatNaira(listing.rentAmount)} / {listing.rentPeriod}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={telHref}
            onClick={() => onRecordDirectContact({ listing, channel: 'call' })}
            className="cn-btn-secondary"
          >
            📞 Call
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => onRecordDirectContact({ listing, channel: 'chat' })}
            className="cn-btn-secondary"
          >
            💬 WhatsApp
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="cn-card space-y-4">
        <div className="text-[14px] font-semibold">Or send an enquiry</div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label htmlFor="s5-day" className="block text-[14px] font-semibold">
              Preferred day
            </label>
            <input
              id="s5-day"
              type="date"
              required
              value={preferredDay}
              onChange={(e) => setPreferredDay(e.target.value)}
              className="cn-input"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="s5-time" className="block text-[14px] font-semibold">
              Preferred time
            </label>
            <select
              id="s5-time"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="cn-input"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="s5-msg" className="block text-[14px] font-semibold">
            Message (optional)
          </label>
          <textarea
            id="s5-msg"
            rows={3}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask about availability or anything not listed"
            className="cn-input min-h-[88px]"
          />
          <p className="text-[13px] text-[var(--mut)]">
            Say what you want to check, e.g. water supply or move-in date.
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[16px] font-semibold">
            <span>Inspection fee</span>
            <span className="tabular-nums">
              {listing.inspectionFee === 0 ? 'Free' : formatNaira(listing.inspectionFee)}
            </span>
          </div>
          <p className="text-[13px] text-[var(--mut)]">
            One-time. Paid once, before the viewing, and not charged again for this property.
          </p>
        </div>

        {errorText && (
          <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
            {errorText}
          </p>
        )}

        <button type="submit" disabled={submitting} className="cn-btn w-full">
          {!hasStudentSession
            ? 'Continue to send enquiry'
            : submitting
              ? 'Sending...'
              : 'Send enquiry 📨'}
        </button>
      </form>
    </section>
  );
}

export function ConfirmRentalScreen({
  listing,
  hasStudentSession,
  onBack,
  onRequireSignIn,
  onConfirmRental,
  onStillSearching,
}: {
  listing: PropertyListing;
  hasStudentSession: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
  onConfirmRental: (payload: { accuracyScore: number; comment: string }) => Promise<void>;
  onStillSearching: () => void;
}) {
  const [tookRoom, setTookRoom] = useState<'yes' | 'no'>('yes');
  const [accuracyScore, setAccuracyScore] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tookRoom === 'no') {
      onStillSearching();
      return;
    }
    if (!hasStudentSession) {
      onRequireSignIn();
      return;
    }

    setErrorText('');
    setSubmitting(true);
    try {
      await onConfirmRental({
        accuracyScore,
        comment: comment.trim().slice(0, 500),
      });
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Could not save feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-4">
      <button type="button" onClick={onBack} className="cn-link min-h-[44px]">
        ← Back
      </button>

      <HeroSticker doodle="couch" title="Did you take this room?" />

      <div className="cn-card space-y-3">
        <div>
          <h3 className="text-[16px] font-semibold">{listing.title}</h3>
          <p className="text-[13px] text-[var(--mut)] tabular-nums">
            {listing.providerName} · {formatNaira(listing.rentAmount)} / {listing.rentPeriod}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTookRoom('yes')}
            className={`cn-chip ${tookRoom === 'yes' ? 'cn-chip-active' : ''}`}
          >
            🎉 Yes, I took it
          </button>
          <button
            type="button"
            onClick={() => setTookRoom('no')}
            className={`cn-chip ${tookRoom === 'no' ? 'cn-chip-active' : ''}`}
          >
            🔎 No, still searching
          </button>
        </div>

        <div className="cn-price-row">
          <span className="text-[var(--mut)]">Service fee</span>
          <span className="font-semibold tabular-nums">₦3,000</span>
        </div>
        <p className="text-[13px] text-[var(--mut)]">
          Charged once, only after a successful rental. Rent is paid directly to the provider.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="cn-card space-y-3.5">
        {tookRoom === 'yes' && (
          <>
            <div className="space-y-2">
              <span className="block text-[14px] font-semibold">
                How accurate was the listing?
              </span>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setAccuracyScore(score)}
                    className={`cn-chip px-0 tabular-nums ${
                      accuracyScore === score ? 'cn-chip-active' : ''
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between text-[13px] text-[var(--mut)]">
                <span>Not accurate</span>
                <span>Fully accurate</span>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="s6-note" className="block text-[14px] font-semibold">
                Anything future students should know? (optional)
              </label>
              <textarea
                id="s6-note"
                rows={3}
                maxLength={500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="e.g. Water runs daily, power cuts at night, landlord is friendly"
                className="cn-input min-h-[88px]"
              />
              <p className="text-[13px] text-[var(--mut)]">
                Share what you wish you had known. Be honest and kind.
              </p>
            </div>
          </>
        )}

        {errorText && (
          <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
            {errorText}
          </p>
        )}

        <button type="submit" disabled={submitting} className="cn-btn w-full">
          {tookRoom === 'no' ? 'Back to rooms' : submitting ? 'Confirming...' : 'Confirm rental'}
        </button>
      </form>
    </section>
  );
}
