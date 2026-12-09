import { useState } from 'react';
import {
  FACILITIES,
  INSTITUTIONS,
  PROPERTY_TYPES,
  PropertyType,
  StudentPreferences,
} from '../types/campusnest';

interface PreferencesViewProps {
  initialPreferences: StudentPreferences;
  saving?: boolean;
  onSave: (prefs: StudentPreferences) => void;
}

const MUST_HAVE_LABELS: Record<string, string> = {
  'Water supply': '💧 Water supply',
  'Steady power': '⚡ Steady power',
  Security: '🔒 Security',
};

export function PreferencesView({
  initialPreferences,
  saving = false,
  onSave,
}: PreferencesViewProps) {
  const [institution, setInstitution] = useState(initialPreferences.institution);
  const [preferredArea, setPreferredArea] = useState(initialPreferences.preferredArea);
  const [minRentText, setMinRentText] = useState(
    initialPreferences.minRent > 0 ? String(initialPreferences.minRent) : '',
  );
  const [maxRentText, setMaxRentText] = useState(
    initialPreferences.maxRent > 0 ? String(initialPreferences.maxRent) : '',
  );
  const [roomTypes, setRoomTypes] = useState<PropertyType[]>(initialPreferences.roomTypes);
  const [mustHave, setMustHave] = useState<string[]>(initialPreferences.mustHave);

  const toggleRoomType = (type: PropertyType) => {
    setRoomTypes((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type],
    );
  };

  const toggleFacility = (facility: string) => {
    setMustHave((prev) =>
      prev.includes(facility) ? prev.filter((item) => item !== facility) : [...prev, facility],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = Number(minRentText.replace(/[^0-9]/g, '')) || 0;
    const maxVal = Number(maxRentText.replace(/[^0-9]/g, '')) || 0;
    onSave({
      institution,
      preferredArea: preferredArea.trim().slice(0, 100),
      minRent: minVal,
      maxRent: maxVal,
      roomTypes,
      mustHave,
    });
  };

  const prefFacilities = FACILITIES.slice(0, 3);

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-[22px] font-semibold text-[var(--tx)]">Your preferences 🎯</h1>
        <p className="text-[14px] text-[var(--mut)]">
          What are you looking for? You can change it later.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="cn-card space-y-4">
        <div className="space-y-1">
          <label htmlFor="s2-inst" className="block text-[14px] font-semibold text-[var(--tx)]">
            Your institution
          </label>
          <select
            id="s2-inst"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="cn-input"
          >
            {INSTITUTIONS.map((inst) => (
              <option key={inst} value={inst}>
                {inst === 'All institutions' ? 'Select institution (All)' : inst}
              </option>
            ))}
            <option value="coming-soon" disabled>
              Other institutions coming
            </option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="s2-area" className="block text-[14px] font-semibold text-[var(--tx)]">
            Preferred area
          </label>
          <input
            id="s2-area"
            type="text"
            maxLength={100}
            value={preferredArea}
            onChange={(e) => setPreferredArea(e.target.value)}
            placeholder="Any area near campus"
            className="cn-input"
          />
          <p className="text-[13px] text-[var(--mut)]">
            Type a street or area you like, or leave blank to see everything.
          </p>
        </div>

        <div className="space-y-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="s2-min" className="block text-[14px] font-semibold text-[var(--tx)] mb-1">
                Min rent / year
              </label>
              <input
                id="s2-min"
                type="text"
                inputMode="numeric"
                value={minRentText}
                onChange={(e) => setMinRentText(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="₦ 150,000"
                className="cn-input tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="s2-max" className="block text-[14px] font-semibold text-[var(--tx)] mb-1">
                Max rent / year
              </label>
              <input
                id="s2-max"
                type="text"
                inputMode="numeric"
                value={maxRentText}
                onChange={(e) => setMaxRentText(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="₦ 400,000"
                className="cn-input tabular-nums"
              />
            </div>
          </div>
          <p className="text-[13px] text-[var(--mut)]">Numbers only. Rent is per year.</p>
        </div>

        <div className="space-y-2">
          <span className="block text-[14px] font-semibold text-[var(--tx)]">Room type</span>
          <div className="flex flex-wrap gap-2">
            {PROPERTY_TYPES.map((type) => {
              const selected = roomTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleRoomType(type)}
                  className={`cn-chip ${selected ? 'cn-chip-active' : ''}`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-[14px] font-semibold text-[var(--tx)]">Must have</span>
          <div className="flex flex-wrap gap-2">
            {prefFacilities.map((facility) => {
              const checked = mustHave.includes(facility);
              return (
                <button
                  key={facility}
                  type="button"
                  onClick={() => toggleFacility(facility)}
                  className={`cn-chip ${checked ? 'cn-chip-active' : ''}`}
                >
                  {MUST_HAVE_LABELS[facility] || facility}
                </button>
              );
            })}
          </div>
        </div>

        <button type="submit" disabled={saving} className="cn-btn w-full">
          {saving ? 'Saving...' : 'Show verified listings'}
        </button>
      </form>
    </section>
  );
}
