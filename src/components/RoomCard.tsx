import { CSSProperties, useState } from 'react';
import { DoodleGlyph } from './DoodleWallpaper';
import { PropertyListing, formatNaira } from '../types/campusnest';

interface RoomCardProps {
  listing: PropertyListing;
  reviewSummary?: { count: number; avgScore: number };
  onSelect: (listing: PropertyListing) => void;
}

export function RoomCard({ listing, reviewSummary, onSelect }: RoomCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const customPhoto = !listing.illustration && listing.photos[0];
  const doodleName = listing.illustration || 'bed';

  return (
    <article className="cn-listing-card flex flex-col">
      <button
        type="button"
        onClick={() => onSelect(listing)}
        className="text-left flex flex-col flex-1 gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--pop)] rounded-[14px]"
      >
        {customPhoto && !imgFailed ? (
          <div className="aspect-[16/10] w-full rounded-[16px] overflow-hidden border border-[var(--ln)] bg-[var(--pop)]">
            <img
              src={customPhoto}
              alt={listing.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="cn-thumb w-full flex items-center justify-center">
            <div
              className="w-full max-w-[180px] animate-cn-bob"
              style={{ '--dur': '5s' } as CSSProperties}
            >
              <DoodleGlyph name={doodleName} color="#ffffff" className="w-full h-auto" />
            </div>
          </div>
        )}

        <div className="flex-1 flex flex-col justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="cn-tag">✔ Verified</span>
              <span className="text-[12px] font-medium text-[var(--mut)]">
                {listing.institution}
              </span>
            </div>
            <h3 className="text-[16px] font-semibold text-[var(--tx)] leading-snug">
              {listing.title}
            </h3>
            <p className="text-[13px] text-[var(--mut)]">
              {listing.address} · {listing.walkMinutes} min to campus
              {reviewSummary && reviewSummary.count > 0
                ? ` · ${reviewSummary.avgScore.toFixed(1)}/5 accurate`
                : ''}
            </p>
          </div>

          <div className="space-y-0.5 pt-1">
            <div className="text-[16px] font-semibold text-[var(--tx)] tabular-nums">
              {formatNaira(listing.rentAmount)} / {listing.rentPeriod}
            </div>
            <div className="text-[13px] text-[var(--mut)] tabular-nums">
              Inspection fee {listing.inspectionFee === 0 ? 'Free' : formatNaira(listing.inspectionFee)} · one-time
            </div>
            <div className="text-[13px] font-semibold text-[var(--acc)] tabular-nums">
              Total to move in: {formatNaira(listing.totalMoveIn)}
            </div>
          </div>
        </div>
      </button>
    </article>
  );
}
