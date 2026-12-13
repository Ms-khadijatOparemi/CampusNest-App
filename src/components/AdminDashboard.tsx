import { useEffect, useMemo, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PHOTO_PRESETS } from '../data/catalogListings';
import { DoodleGlyph, HeroSticker } from './DoodleWallpaper';
import {
  AccuracyReview,
  InspectionEnquiry,
  InteractionType,
  ListingStatus,
  PropertyListing,
  UserProfile,
  formatNaira,
  formatTelHref,
  formatWhatsAppUrl,
} from '../types/campusnest';

type AdminTab = 'queue' | 'properties' | 'activity' | 'students' | 'providers' | 'reviews';

type InspectedTarget =
  | { kind: 'queue'; id: string }
  | { kind: 'property'; id: string }
  | { kind: 'activity'; id: string }
  | { kind: 'student'; id: string }
  | { kind: 'provider'; id: string }
  | { kind: 'review'; id: string };

interface AdminDashboardProps {
  isAdmin: boolean;
  signedInEmail?: string | null;
  signedInName?: string | null;
  listings: PropertyListing[];
  enquiries: InspectionEnquiry[];
  reviews: AccuracyReview[];
  users: UserProfile[];
  onSignInAdminWithGoogle: () => Promise<void>;
  onSignOutAdmin: () => Promise<void>;
  onBackToApp: () => void;
  onUpdateListingStatus: (
    listing: PropertyListing,
    nextStatus: ListingStatus,
  ) => Promise<void>;
  onDeleteListing: (listing: PropertyListing) => Promise<void>;
  onUpdateEnquiryStatus: (
    enquiry: InspectionEnquiry,
    nextStatus: 'scheduled' | 'rented_confirmed' | 'declined',
  ) => Promise<void>;
}

function CardHamburgerButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={active}
      aria-label={label}
      onClick={onClick}
      className={`min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
        active ? 'bg-[var(--pop)] text-[var(--pop-tx)]' : 'bg-[var(--card)] text-[var(--tx)]'
      }`}
    >
      <Menu className="w-5 h-5" />
    </button>
  );
}

export function AdminDashboard({
  isAdmin,
  signedInEmail,
  signedInName,
  listings,
  enquiries,
  reviews,
  users,
  onSignInAdminWithGoogle,
  onSignOutAdmin,
  onBackToApp,
  onUpdateListingStatus,
  onDeleteListing,
  onUpdateEnquiryStatus,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('queue');
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [inspectedTarget, setInspectedTarget] = useState<InspectedTarget | null>(null);

  const [propertyStatusFilter, setPropertyStatusFilter] = useState<'all' | ListingStatus>('all');
  const [propertySearch, setPropertySearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [activityChannelFilter, setActivityChannelFilter] = useState<'all' | InteractionType>('all');
  const [activityStatusFilter, setActivityStatusFilter] = useState<
    'all' | 'pending' | 'scheduled' | 'rented_confirmed' | 'declined'
  >('all');
  const [activitySearch, setActivitySearch] = useState('');

  const [studentSearch, setStudentSearch] = useState('');
  const [providerSearch, setProviderSearch] = useState('');

  const [busyId, setBusyId] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const adminDisplayName =
    signedInName?.trim() || (signedInEmail ? signedInEmail.split('@')[0] : 'Admin');
  const adminShortName = adminDisplayName.split(' ')[0] || 'Admin';

  useEffect(() => {
    if (!navMenuOpen && !inspectedTarget && !profileModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNavMenuOpen(false);
        setProfileModalOpen(false);
        setInspectedTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navMenuOpen, inspectedTarget, profileModalOpen]);

  const userById = useMemo(() => {
    const map = new Map<string, UserProfile>();
    for (const u of users) map.set(u.uid, u);
    return map;
  }, [users]);

  const listingById = useMemo(() => {
    const map = new Map<string, PropertyListing>();
    for (const l of listings) map.set(l.id, l);
    return map;
  }, [listings]);

  const resolveProviderPhone = (listing?: PropertyListing, providerId?: string): string => {
    if (listing?.contactPhone) return listing.contactPhone;
    const pid = listing?.providerId || providerId;
    if (pid) return userById.get(pid)?.phone || '';
    return '';
  };

  const verifyingListings = useMemo(
    () => listings.filter((l) => l.status === 'verifying'),
    [listings],
  );
  const liveListings = useMemo(
    () => listings.filter((l) => l.status === 'live'),
    [listings],
  );
  const rentedListings = useMemo(
    () => listings.filter((l) => l.status === 'rented'),
    [listings],
  );

  const registeredStudents = useMemo(
    () => users.filter((u) => u.role === 'student'),
    [users],
  );
  const registeredProviders = useMemo(
    () => users.filter((u) => u.role === 'provider'),
    [users],
  );

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return registeredStudents;
    return registeredStudents.filter((u) => {
      const hay =
        `${u.fullName} ${u.email} ${u.phone} ${u.preferences?.institution ?? ''} ${u.preferences?.preferredArea ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [registeredStudents, studentSearch]);

  const filteredProviders = useMemo(() => {
    const q = providerSearch.trim().toLowerCase();
    if (!q) return registeredProviders;
    return registeredProviders.filter((u) => {
      const hay =
        `${u.fullName} ${u.providerType} ${u.email} ${u.phone} ${u.idDocType ?? ''} ${u.idNumber ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [registeredProviders, providerSearch]);

  const filteredProperties = useMemo(() => {
    const q = propertySearch.trim().toLowerCase();
    return listings.filter((item) => {
      if (propertyStatusFilter !== 'all' && item.status !== propertyStatusFilter) return false;
      if (q) {
        const hay =
          `${item.title} ${item.address} ${item.institution} ${item.providerName} ${item.propertyType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [listings, propertyStatusFilter, propertySearch]);

  const filteredActivity = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      const ch = item.interactionType || 'enquiry';
      if (activityChannelFilter !== 'all' && ch !== activityChannelFilter) return false;
      if (activityStatusFilter !== 'all' && item.status !== activityStatusFilter) return false;
      if (q) {
        const relatedListing = listingById.get(item.listingId);
        const hay =
          `${item.studentName} ${item.studentPhone} ${item.listingTitle} ${relatedListing?.providerName ?? ''} ${item.message ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enquiries, activityChannelFilter, activityStatusFilter, activitySearch, listingById]);

  const navSections: Array<{
    key: AdminTab;
    emoji: string;
    label: string;
    count: number;
  }> = [
    {
      key: 'queue',
      emoji: '⏳',
      label: 'Verification queue',
      count: verifyingListings.length,
    },
    {
      key: 'properties',
      emoji: '🏘️',
      label: 'All properties',
      count: listings.length,
    },
    {
      key: 'activity',
      emoji: '💬',
      label: 'Activities',
      count: enquiries.length,
    },
    {
      key: 'students',
      emoji: '🎓',
      label: 'Registered students',
      count: registeredStudents.length,
    },
    {
      key: 'providers',
      emoji: '🔑',
      label: 'Registered providers',
      count: registeredProviders.length,
    },
    {
      key: 'reviews',
      emoji: '⭐',
      label: 'Post-rental reviews',
      count: reviews.length,
    },
  ];

  if (!isAdmin) {
    return (
      <section className="space-y-4">
        <button type="button" onClick={onBackToApp} className="cn-link min-h-[44px]">
          ← Back to CampusNest
        </button>

        <HeroSticker doodle="house" tag="Admin desk 🛡️" title="CampusNest Operations" />

        <div className="cn-card space-y-3.5">
          <h2 className="text-[18px] font-semibold">Sign in to open Admin Desk</h2>

          {authError && (
            <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={authBusy}
            onClick={async () => {
              setAuthError('');
              setAuthBusy(true);
              try {
                await onSignInAdminWithGoogle();
              } catch (err) {
                setAuthError(
                  err instanceof Error ? err.message : 'Google sign-in could not be opened.',
                );
              } finally {
                setAuthBusy(false);
              }
            }}
            className="cn-btn w-full"
          >
            {authBusy ? 'Signing in...' : 'Continue with Google as Admin'}
          </button>
        </div>
      </section>
    );
  }

  const inspectedQueueListing =
    inspectedTarget?.kind === 'queue' ? listingById.get(inspectedTarget.id) : undefined;
  const inspectedProperty =
    inspectedTarget?.kind === 'property' ? listingById.get(inspectedTarget.id) : undefined;
  const inspectedActivity =
    inspectedTarget?.kind === 'activity'
      ? enquiries.find((e) => e.id === inspectedTarget.id)
      : undefined;
  const inspectedStudent =
    inspectedTarget?.kind === 'student'
      ? registeredStudents.find((s) => s.uid === inspectedTarget.id)
      : undefined;
  const inspectedProvider =
    inspectedTarget?.kind === 'provider'
      ? registeredProviders.find((p) => p.uid === inspectedTarget.id)
      : undefined;
  const inspectedReview =
    inspectedTarget?.kind === 'review'
      ? reviews.find((r) => r.id === inspectedTarget.id)
      : undefined;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={navMenuOpen}
            aria-label="Open admin sections menu"
            onClick={() => setNavMenuOpen((v) => !v)}
            className={`min-h-[44px] px-3 rounded-[14px] border-2 border-[var(--ln)] flex items-center gap-2 text-[14px] font-semibold cursor-pointer ${
              navMenuOpen ? 'bg-[var(--pop)] text-[var(--pop-tx)]' : 'bg-[var(--card)] text-[var(--tx)]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>Menu</span>
          </button>
          <span className="cn-tag">🛡️ Admin desk</span>
        </div>
        <button
          type="button"
          onClick={() => setProfileModalOpen(true)}
          aria-label="Open admin profile"
          className="cn-chip min-h-[44px] py-1 px-3 text-[13px]"
        >
          👤 {adminShortName}
        </button>
      </div>

      {/* Floating Overlay Hamburger Drawer (does NOT push page content down) */}
      {navMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin sections"
          onClick={() => setNavMenuOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-start justify-start p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] cn-card space-y-3 mt-10"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[16px] font-semibold">Admin sections</div>
              <button
                type="button"
                aria-label="Close sections menu"
                onClick={() => setNavMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {navSections.map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(sec.key);
                    setNavMenuOpen(false);
                  }}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-[14px] border-2 border-[var(--ln)] flex items-center justify-between gap-2 text-left text-[14px] font-semibold cursor-pointer ${
                    activeTab === sec.key
                      ? 'bg-[var(--pop)] text-[var(--pop-tx)]'
                      : 'bg-[var(--card)] text-[var(--tx)]'
                  }`}
                >
                  <span>
                    {sec.emoji} {sec.label}
                  </span>
                  <span className="cn-tag tabular-nums">{sec.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <HeroSticker doodle="house" tag="Operations 🛡️" title="Admin Dashboard" />
      <p className="text-[14px] text-[var(--mut)]">
        Verify properties, track student enquiries, calls, chats, and rentals, and manage registered students and providers.
      </p>

      {/* Only 3 summary cards: Pending review, Live rooms, Activities */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('queue')}
          className={`cn-card text-center py-2.5 px-2 cursor-pointer transition-colors ${
            activeTab === 'queue' ? 'bg-[var(--pop)] text-[var(--pop-tx)]' : ''
          }`}
        >
          <div className="text-[22px] font-semibold tabular-nums">{verifyingListings.length}</div>
          <div className="text-[13px] opacity-80">Pending review</div>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('properties');
            setPropertyStatusFilter('live');
          }}
          className={`cn-card text-center py-2.5 px-2 cursor-pointer transition-colors ${
            activeTab === 'properties' ? 'bg-[var(--pop)] text-[var(--pop-tx)]' : ''
          }`}
        >
          <div className="text-[22px] font-semibold tabular-nums">{liveListings.length}</div>
          <div className="text-[13px] opacity-80">Live rooms</div>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('activity')}
          className={`cn-card text-center py-2.5 px-2 cursor-pointer transition-colors ${
            activeTab === 'activity' ? 'bg-[var(--pop)] text-[var(--pop-tx)]' : ''
          }`}
        >
          <div className="text-[22px] font-semibold tabular-nums">{enquiries.length}</div>
          <div className="text-[13px] opacity-80">Activities</div>
        </button>
      </div>

      {/* TAB 1: Verification queue */}
      {activeTab === 'queue' && (
        <div className="space-y-3">
          {verifyingListings.length === 0 ? (
            <div className="cn-card text-center py-8 space-y-2">
              <p className="text-[16px] font-semibold">Verification queue is clear ✔</p>
              <p className="text-[13px] text-[var(--mut)]">
                New properties submitted by agents or landlords appear here for field check and approval.
              </p>
            </div>
          ) : (
            verifyingListings.map((listing) => {
              const isOpen =
                inspectedTarget?.kind === 'queue' && inspectedTarget.id === listing.id;
              return (
                <div key={listing.id} className="cn-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="cn-tag">⏳ Awaiting verification</span>
                        <span className="text-[13px] text-[var(--mut)] tabular-nums">
                          {listing.institution} · {listing.walkMinutes} min walk
                        </span>
                      </div>
                      <h3 className="text-[18px] font-semibold">{listing.title}</h3>
                      <p className="text-[13px] text-[var(--mut)]">
                        {listing.propertyType} · {listing.address} · Listed by {listing.providerName} (
                        {listing.providerRole})
                      </p>
                      <div className="text-[15px] font-semibold tabular-nums">
                        {formatNaira(listing.rentAmount)} / {listing.rentPeriod}
                      </div>
                    </div>

                    <CardHamburgerButton
                      active={isOpen}
                      label={`Open actions and details for ${listing.title}`}
                      onClick={() => setInspectedTarget({ kind: 'queue', id: listing.id })}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: All properties */}
      {activeTab === 'properties' && (
        <div className="space-y-3.5">
          <input
            type="search"
            value={propertySearch}
            onChange={(e) => setPropertySearch(e.target.value)}
            placeholder="Search by property, area, school, or provider..."
            className="cn-input"
          />

          <div className="flex flex-wrap gap-2">
            {([
              ['all', `All (${listings.length})`],
              ['verifying', `Verifying (${verifyingListings.length})`],
              ['live', `Live (${liveListings.length})`],
              ['rented', `Rented (${rentedListings.length})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPropertyStatusFilter(key)}
                className={`cn-chip ${propertyStatusFilter === key ? 'cn-chip-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredProperties.length === 0 ? (
            <div className="cn-card text-center py-8 text-[14px] text-[var(--mut)]">
              No properties match those filters.
            </div>
          ) : (
            <div
              className="grid gap-[14px] items-start"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}
            >
              {filteredProperties.map((listing) => {
                const isOpen =
                  inspectedTarget?.kind === 'property' && inspectedTarget.id === listing.id;
                const listingEvents = enquiries.filter((e) => e.listingId === listing.id);
                const enquiryCount = listingEvents.filter(
                  (e) => !e.interactionType || e.interactionType === 'enquiry',
                ).length;
                const callCount = listingEvents.filter((e) => e.interactionType === 'call').length;
                const chatCount = listingEvents.filter((e) => e.interactionType === 'chat').length;
                const confirmedEnq = listingEvents.find((e) => e.status === 'rented_confirmed');
                const rentedName =
                  listing.rentedByName || confirmedEnq?.studentName || '';

                return (
                  <div key={listing.id} className="cn-listing-card flex flex-col gap-2.5">
                    {listing.illustration ? (
                      <div className="cn-thumb w-full flex items-center justify-center">
                        <div className="w-full max-w-[150px]">
                          <DoodleGlyph
                            name={listing.illustration}
                            color="#ffffff"
                            className="w-full h-auto"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="aspect-[16/10] rounded-[16px] overflow-hidden border border-[var(--ln)] bg-[var(--pop)]">
                        <img
                          src={listing.photos[0] || PHOTO_PRESETS[0].url}
                          alt={listing.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <span className="cn-tag">
                          {listing.status === 'live'
                            ? '✔ Live'
                            : listing.status === 'verifying'
                              ? '⏳ Verifying'
                              : '✔ Rented'}
                        </span>
                        <h3 className="text-[16px] font-semibold">{listing.title}</h3>
                        <p className="text-[13px] text-[var(--mut)]">
                          {listing.providerName} ({listing.providerRole}) · {listing.institution}
                        </p>
                        <div className="text-[15px] font-semibold tabular-nums">
                          {formatNaira(listing.rentAmount)} / {listing.rentPeriod}
                        </div>
                        <div className="text-[13px] text-[var(--mut)] tabular-nums">
                          {enquiryCount} enquiries · {callCount} calls · {chatCount} chats
                        </div>
                        {listing.status === 'rented' && rentedName && (
                          <div className="text-[13px] font-semibold text-[var(--acc)]">
                            Rented by: {rentedName}
                          </div>
                        )}
                      </div>

                      <CardHamburgerButton
                        active={isOpen}
                        label={`Open property actions for ${listing.title}`}
                        onClick={() => setInspectedTarget({ kind: 'property', id: listing.id })}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Activities Table with Filter Bar */}
      {activeTab === 'activity' && (
        <div className="space-y-3.5">
          <div>
            <h2 className="text-[18px] font-semibold">
              Activities ({filteredActivity.length})
            </h2>
            <p className="text-[13px] text-[var(--mut)]">
              Filter by activity type, stage, or search to view enquiries, calls, and WhatsApp chats.
            </p>
          </div>

          <div className="cn-card space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="search"
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                placeholder="Search student, room, provider..."
                className="cn-input"
              />
              <select
                aria-label="Filter by activity type"
                value={activityChannelFilter}
                onChange={(e) =>
                  setActivityChannelFilter(e.target.value as 'all' | InteractionType)
                }
                className="cn-input"
              >
                <option value="all">All activities</option>
                <option value="enquiry">Enquiries only</option>
                <option value="call">Calls only</option>
                <option value="chat">WhatsApp chats only</option>
              </select>
              <select
                aria-label="Filter by activity stage"
                value={activityStatusFilter}
                onChange={(e) =>
                  setActivityStatusFilter(
                    e.target.value as
                      | 'all'
                      | 'pending'
                      | 'scheduled'
                      | 'rented_confirmed'
                      | 'declined',
                  )
                }
                className="cn-input"
              >
                <option value="all">All stages</option>
                <option value="pending">New</option>
                <option value="scheduled">Inspection set</option>
                <option value="rented_confirmed">Rented</option>
                <option value="declined">Declined</option>
              </select>
            </div>
            {(activitySearch ||
              activityChannelFilter !== 'all' ||
              activityStatusFilter !== 'all') && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setActivitySearch('');
                    setActivityChannelFilter('all');
                    setActivityStatusFilter('all');
                  }}
                  className="cn-link text-[13px]"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {filteredActivity.length === 0 ? (
            <div className="cn-card text-center py-8 text-[14px] text-[var(--mut)]">
              No student enquiries, calls, or chats match those filters.
            </div>
          ) : (
            <div className="cn-card p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b-2 border-[var(--ln)] bg-[var(--pop)] text-[var(--pop-tx)]">
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Activity</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Student</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Property & Provider</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Date / Slot</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Stage</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Contact</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap text-right">Menu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActivity.map((item) => {
                      const isOpen =
                        inspectedTarget?.kind === 'activity' && inspectedTarget.id === item.id;
                      const ch = item.interactionType || 'enquiry';
                      const chLabel =
                        ch === 'call' ? '📞 Call' : ch === 'chat' ? '💬 Chat' : '📨 Enquiry';
                      const studentTel = formatTelHref(item.studentPhone);
                      const studentWa = formatWhatsAppUrl(item.studentPhone);
                      const relatedListing = listingById.get(item.listingId);
                      const stageText =
                        item.status === 'rented_confirmed'
                          ? 'Rented'
                          : item.status === 'scheduled'
                            ? 'Inspection set'
                            : item.status === 'declined'
                              ? 'Declined'
                              : 'New';

                      return (
                        <tr
                          key={item.id}
                          className="border-b border-dashed border-[var(--ln)] last:border-b-0 align-middle"
                        >
                          <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                            {chLabel}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-semibold">{item.studentName}</div>
                            <div className="text-[12px] text-[var(--mut)] tabular-nums">
                              {item.studentPhone}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="font-semibold">{item.listingTitle}</div>
                            {relatedListing?.providerName && (
                              <div className="text-[12px] text-[var(--mut)]">
                                {relatedListing.providerName}
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                            {item.preferredDay} · {item.preferredTime}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="cn-tag">{stageText}</span>
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              {studentTel && (
                                <a
                                  href={studentTel}
                                  className="cn-btn-secondary min-h-[36px] py-1 px-2.5 text-[12px]"
                                >
                                  📞 Call
                                </a>
                              )}
                              {studentWa && (
                                <a
                                  href={studentWa}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="cn-btn-secondary min-h-[36px] py-1 px-2.5 text-[12px]"
                                >
                                  💬 WhatsApp
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <CardHamburgerButton
                              active={isOpen}
                              label={`Open activity actions for ${item.studentName}`}
                              onClick={() =>
                                setInspectedTarget({ kind: 'activity', id: item.id })
                              }
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Separate Table of Registered Students */}
      {activeTab === 'students' && (
        <div className="space-y-3.5">
          <div>
            <h2 className="text-[18px] font-semibold">
              Registered Students ({registeredStudents.length})
            </h2>
            <p className="text-[13px] text-[var(--mut)]">
              All student accounts registered on CampusNest. Tap ☰ on any row to view preferences and activity.
            </p>
          </div>

          <input
            type="search"
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            placeholder="Search students by name, email, phone, or school..."
            className="cn-input"
          />

          {filteredStudents.length === 0 ? (
            <div className="cn-card text-center py-8 text-[14px] text-[var(--mut)]">
              No registered students found.
            </div>
          ) : (
            <div className="cn-card p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b-2 border-[var(--ln)] bg-[var(--pop)] text-[var(--pop-tx)]">
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Student</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Phone</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Email</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">School</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Contact</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap text-right">Menu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((stu) => {
                      const isOpen =
                        inspectedTarget?.kind === 'student' && inspectedTarget.id === stu.uid;
                      const stuTel = formatTelHref(stu.phone);
                      const stuWa = formatWhatsAppUrl(stu.phone);
                      return (
                        <tr
                          key={stu.uid}
                          className="border-b border-dashed border-[var(--ln)] last:border-b-0 align-middle"
                        >
                          <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                            {stu.fullName}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                            {stu.phone || '—'}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{stu.email}</td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {stu.preferences?.institution || 'All'}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              {stuTel && (
                                <a
                                  href={stuTel}
                                  className="cn-btn-secondary min-h-[36px] py-1 px-2.5 text-[12px]"
                                >
                                  📞 Call
                                </a>
                              )}
                              {stuWa && (
                                <a
                                  href={stuWa}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="cn-btn-secondary min-h-[36px] py-1 px-2.5 text-[12px]"
                                >
                                  💬 WhatsApp
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <CardHamburgerButton
                              active={isOpen}
                              label={`Open details for student ${stu.fullName}`}
                              onClick={() =>
                                setInspectedTarget({ kind: 'student', id: stu.uid })
                              }
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Separate Table of Registered Providers */}
      {activeTab === 'providers' && (
        <div className="space-y-3.5">
          <div>
            <h2 className="text-[18px] font-semibold">
              Registered Providers ({registeredProviders.length})
            </h2>
            <p className="text-[13px] text-[var(--mut)]">
              All landlords and agents registered on CampusNest. Tap ☰ on any row to view their listed properties.
            </p>
          </div>

          <input
            type="search"
            value={providerSearch}
            onChange={(e) => setProviderSearch(e.target.value)}
            placeholder="Search providers by name, type, ID, email, or phone..."
            className="cn-input"
          />

          {filteredProviders.length === 0 ? (
            <div className="cn-card text-center py-8 text-[14px] text-[var(--mut)]">
              No registered providers found.
            </div>
          ) : (
            <div className="cn-card p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b-2 border-[var(--ln)] bg-[var(--pop)] text-[var(--pop-tx)]">
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Provider</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Type</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Phone</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Email</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Verification ID</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Listings</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap">Contact</th>
                      <th className="py-3 px-3 font-semibold whitespace-nowrap text-right">Menu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProviders.map((prov) => {
                      const isOpen =
                        inspectedTarget?.kind === 'provider' && inspectedTarget.id === prov.uid;
                      const provTel = formatTelHref(prov.phone);
                      const provWa = formatWhatsAppUrl(prov.phone);
                      const provListings = listings.filter((l) => l.providerId === prov.uid);

                      return (
                        <tr
                          key={prov.uid}
                          className="border-b border-dashed border-[var(--ln)] last:border-b-0 align-middle"
                        >
                          <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                            {prov.fullName}
                          </td>
                          <td className="py-2.5 px-3 capitalize whitespace-nowrap">
                            {prov.providerType || 'provider'}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                            {prov.phone || '—'}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">{prov.email}</td>
                          <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                            {prov.idNumber
                              ? `${prov.idDocType || 'ID'} · ${prov.idNumber}`
                              : 'Pending'}
                          </td>
                          <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">
                            {provListings.length}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              {provTel && (
                                <a
                                  href={provTel}
                                  className="cn-btn-secondary min-h-[36px] py-1 px-2.5 text-[12px]"
                                >
                                  📞 Call
                                </a>
                              )}
                              {provWa && (
                                <a
                                  href={provWa}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="cn-btn-secondary min-h-[36px] py-1 px-2.5 text-[12px]"
                                >
                                  💬 WhatsApp
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <CardHamburgerButton
                              active={isOpen}
                              label={`Open listings for provider ${prov.fullName}`}
                              onClick={() =>
                                setInspectedTarget({ kind: 'provider', id: prov.uid })
                              }
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: Post-Rental Accuracy Reviews */}
      {activeTab === 'reviews' && (
        <div className="space-y-3">
          <h2 className="text-[18px] font-semibold">Student post-rental reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <div className="cn-card text-center py-6 text-[14px] text-[var(--mut)]">
              No post-rental accuracy reviews submitted yet.
            </div>
          ) : (
            reviews.map((rev) => {
              const isOpen =
                inspectedTarget?.kind === 'review' && inspectedTarget.id === rev.id;
              const relatedListing = listingById.get(rev.listingId);

              return (
                <div key={rev.id} className="cn-card">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold">{rev.studentFirstName}</span>
                        <span className="cn-tag tabular-nums">{rev.accuracyScore}/5 accurate</span>
                      </div>
                      <div className="text-[12px] text-[var(--mut)]">
                        {relatedListing?.title
                          ? `${relatedListing.title} (${rev.listingId})`
                          : `Listing ID: ${rev.listingId}`}
                      </div>
                    </div>

                    <CardHamburgerButton
                      active={isOpen}
                      label={`Open review details for ${rev.studentFirstName}`}
                      onClick={() => setInspectedTarget({ kind: 'review', id: rev.id })}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Floating Overlay Modal for ANY Card / Row ☰ Menu (never pushes page content down) */}
      {(inspectedQueueListing ||
        inspectedProperty ||
        inspectedActivity ||
        inspectedStudent ||
        inspectedProvider ||
        inspectedReview) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin item details and actions"
          onClick={() => {
            setInspectedTarget(null);
            setConfirmDeleteId(null);
          }}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] max-h-[85vh] overflow-y-auto cn-card space-y-3.5"
          >
            {inspectedQueueListing && (() => {
              const listing = inspectedQueueListing;
              const providerPhone = resolveProviderPhone(listing);
              const telHref = formatTelHref(providerPhone);
              const waHref = formatWhatsAppUrl(
                providerPhone,
                `Hi ${listing.providerName}, this is CampusNest Admin regarding verification for "${listing.title}".`,
              );
              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="cn-tag">⏳ Awaiting verification</span>
                      <h3 className="text-[18px] font-semibold mt-1">{listing.title}</h3>
                      <p className="text-[13px] text-[var(--mut)]">
                        {listing.providerName} ({listing.providerRole}) · {listing.institution}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setInspectedTarget(null)}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Address</span>
                      <span className="font-semibold text-right">{listing.address}</span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Rent (per {listing.rentPeriod})</span>
                      <span className="font-semibold tabular-nums">{formatNaira(listing.rentAmount)}</span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Total to move in</span>
                      <span className="font-semibold tabular-nums">{formatNaira(listing.totalMoveIn)}</span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Inspection fee (one-time)</span>
                      <span className="font-semibold tabular-nums">
                        {listing.inspectionFee === 0 ? 'Free' : formatNaira(listing.inspectionFee)}
                      </span>
                    </div>
                  </div>

                  <div className="text-[13px] text-[var(--mut)]">
                    Walkthrough video: {listing.hasWalkthroughVideo ? 'Provided ✔' : 'Not provided'} ·{' '}
                    {listing.photos.length} {listing.photos.length === 1 ? 'photo' : 'photos'} ·{' '}
                    {listing.roomsAvailable} {listing.roomsAvailable === 1 ? 'room' : 'rooms'}
                  </div>

                  {(telHref || waHref) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {telHref && (
                        <a href={telHref} className="cn-btn-secondary text-[13px] flex-1">
                          📞 Call provider
                        </a>
                      )}
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="cn-btn-secondary text-[13px] flex-1"
                        >
                          💬 WhatsApp provider
                        </a>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    {confirmDeleteId === listing.id ? (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={async () => {
                          setBusyId(listing.id);
                          try {
                            await onDeleteListing(listing);
                            setConfirmDeleteId(null);
                            setInspectedTarget(null);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn-secondary text-[13px]"
                      >
                        {busyId === listing.id ? 'Removing...' : 'Confirm delete'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(listing.id)}
                        className="cn-btn-secondary text-[13px]"
                      >
                        Remove
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busyId === listing.id}
                      onClick={async () => {
                        setBusyId(listing.id);
                        try {
                          await onUpdateListingStatus(listing, 'live');
                          setInspectedTarget(null);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="cn-btn text-[14px]"
                    >
                      {busyId === listing.id ? 'Publishing...' : 'Publish live ✔'}
                    </button>
                  </div>
                </>
              );
            })()}

            {inspectedProperty && (() => {
              const listing = inspectedProperty;
              const listingEvents = enquiries.filter((e) => e.listingId === listing.id);
              const confirmedEnq = listingEvents.find((e) => e.status === 'rented_confirmed');
              const rentedPhone = listing.rentedByPhone || confirmedEnq?.studentPhone || '';
              const providerPhone = resolveProviderPhone(listing);

              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="cn-tag">
                        {listing.status === 'live'
                          ? '✔ Live'
                          : listing.status === 'verifying'
                            ? '⏳ Verifying'
                            : '✔ Rented'}
                      </span>
                      <h3 className="text-[18px] font-semibold mt-1">{listing.title}</h3>
                      <p className="text-[13px] text-[var(--mut)]">
                        {listing.providerName} ({listing.providerRole}) · {listing.institution}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setInspectedTarget(null)}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="text-[13px] space-y-1">
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Address</span>
                      <span className="font-semibold text-right">{listing.address}</span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Total to move in</span>
                      <span className="font-semibold tabular-nums">
                        {formatNaira(listing.totalMoveIn)}
                      </span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Inspection fee</span>
                      <span className="font-semibold tabular-nums">
                        {formatNaira(listing.inspectionFee)}
                      </span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Rooms available</span>
                      <span className="font-semibold tabular-nums">{listing.roomsAvailable}</span>
                    </div>
                  </div>

                  {(providerPhone || rentedPhone) && (
                    <div className="flex flex-wrap gap-2">
                      {providerPhone && (
                        <>
                          <a
                            href={formatTelHref(providerPhone)}
                            className="cn-btn-secondary text-[13px]"
                          >
                            📞 Call provider
                          </a>
                          <a
                            href={formatWhatsAppUrl(
                              providerPhone,
                              `Hi ${listing.providerName}, this is CampusNest Admin checking in on "${listing.title}".`,
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="cn-btn-secondary text-[13px]"
                          >
                            💬 WhatsApp provider
                          </a>
                        </>
                      )}
                      {listing.status === 'rented' && rentedPhone && (
                        <>
                          <a
                            href={formatTelHref(rentedPhone)}
                            className="cn-btn-secondary text-[13px]"
                          >
                            📞 Call student
                          </a>
                          <a
                            href={formatWhatsAppUrl(rentedPhone)}
                            target="_blank"
                            rel="noreferrer"
                            className="cn-btn-secondary text-[13px]"
                          >
                            💬 WhatsApp student
                          </a>
                        </>
                      )}
                    </div>
                  )}

                  {listingEvents.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[13px] font-semibold">Student activity on this room</div>
                      {listingEvents.map((ev) => {
                        const evTel = formatTelHref(ev.studentPhone);
                        const evWa = formatWhatsAppUrl(ev.studentPhone);
                        return (
                          <div key={ev.id} className="cn-photo-card text-[13px] space-y-1">
                            <div className="flex items-center justify-between gap-2 font-semibold">
                              <span>
                                {ev.interactionType === 'call'
                                  ? '📞 Call'
                                  : ev.interactionType === 'chat'
                                    ? '💬 Chat'
                                    : '📨 Enquiry'}{' '}
                                · {ev.studentName}
                              </span>
                              <span className="text-[12px] text-[var(--mut)] capitalize">
                                {ev.status.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="text-[var(--mut)] tabular-nums">
                              {ev.studentPhone} · {ev.preferredDay} ({ev.preferredTime})
                            </div>
                            {ev.message && <p>{ev.message}</p>}
                            {(evTel || evWa) && (
                              <div className="flex flex-wrap gap-3 pt-0.5">
                                {evTel && (
                                  <a
                                    href={evTel}
                                    className="cn-link min-h-[36px] flex items-center text-[13px]"
                                  >
                                    📞 Call student
                                  </a>
                                )}
                                {evWa && (
                                  <a
                                    href={evWa}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="cn-link min-h-[36px] flex items-center text-[13px]"
                                  >
                                    💬 WhatsApp student
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    {listing.status !== 'live' && (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={async () => {
                          setBusyId(listing.id);
                          try {
                            await onUpdateListingStatus(listing, 'live');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn flex-1 text-[13px]"
                      >
                        Set Live ✔
                      </button>
                    )}
                    {listing.status === 'live' && (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={async () => {
                          setBusyId(listing.id);
                          try {
                            await onUpdateListingStatus(listing, 'verifying');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn-secondary flex-1 text-[13px]"
                      >
                        Pause to verifying
                      </button>
                    )}
                    {listing.status !== 'rented' && (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={async () => {
                          setBusyId(listing.id);
                          try {
                            await onUpdateListingStatus(listing, 'rented');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn-secondary flex-1 text-[13px]"
                      >
                        Mark rented
                      </button>
                    )}
                    {confirmDeleteId === listing.id ? (
                      <button
                        type="button"
                        disabled={busyId === listing.id}
                        onClick={async () => {
                          setBusyId(listing.id);
                          try {
                            await onDeleteListing(listing);
                            setConfirmDeleteId(null);
                            setInspectedTarget(null);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn-secondary text-[13px]"
                      >
                        Confirm delete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(listing.id)}
                        className="cn-btn-secondary text-[13px]"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </>
              );
            })()}

            {inspectedActivity && (() => {
              const item = inspectedActivity;
              const studentTel = formatTelHref(item.studentPhone);
              const studentWa = formatWhatsAppUrl(item.studentPhone);
              const relatedListing = listingById.get(item.listingId);
              const providerPhone = resolveProviderPhone(relatedListing, item.providerId);
              const providerTel = formatTelHref(providerPhone);
              const providerWa = formatWhatsAppUrl(providerPhone);

              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="cn-tag capitalize">{item.status.replace('_', ' ')}</span>
                      <h3 className="text-[18px] font-semibold mt-1">
                        {item.studentName} · {item.studentPhone}
                      </h3>
                      <p className="text-[13px] text-[var(--mut)]">
                        {item.listingTitle} · {item.preferredDay} ({item.preferredTime})
                        {relatedListing?.providerName
                          ? ` · Provider: ${relatedListing.providerName}`
                          : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setInspectedTarget(null)}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {item.message && <p className="text-[14px]">{item.message}</p>}

                  <div className="flex flex-wrap items-center gap-2">
                    {studentTel && (
                      <a href={studentTel} className="cn-btn-secondary text-[13px]">
                        📞 Call student
                      </a>
                    )}
                    {studentWa && (
                      <a
                        href={studentWa}
                        target="_blank"
                        rel="noreferrer"
                        className="cn-btn-secondary text-[13px]"
                      >
                        💬 WhatsApp student
                      </a>
                    )}
                    {providerTel && (
                      <a href={providerTel} className="cn-btn-secondary text-[13px]">
                        📞 Call provider
                      </a>
                    )}
                    {providerWa && (
                      <a
                        href={providerWa}
                        target="_blank"
                        rel="noreferrer"
                        className="cn-btn-secondary text-[13px]"
                      >
                        💬 WhatsApp provider
                      </a>
                    )}
                    {item.status !== 'scheduled' && item.status !== 'rented_confirmed' && (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={async () => {
                          setBusyId(item.id);
                          try {
                            await onUpdateEnquiryStatus(item, 'scheduled');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn-secondary text-[13px]"
                      >
                        Set inspection
                      </button>
                    )}
                    {item.status !== 'rented_confirmed' && (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={async () => {
                          setBusyId(item.id);
                          try {
                            await onUpdateEnquiryStatus(item, 'rented_confirmed');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="cn-btn text-[13px]"
                      >
                        Confirm rental
                      </button>
                    )}
                  </div>
                </>
              );
            })()}

            {inspectedStudent && (() => {
              const stu = inspectedStudent;
              const stuTel = formatTelHref(stu.phone);
              const stuWa = formatWhatsAppUrl(stu.phone);
              const stuEnquiries = enquiries.filter((e) => e.studentId === stu.uid);
              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="cn-tag">🎓 Student</span>
                      <h3 className="text-[18px] font-semibold mt-1">{stu.fullName}</h3>
                      <p className="text-[13px] text-[var(--mut)] tabular-nums">
                        {stu.phone || 'No phone'} · {stu.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setInspectedTarget(null)}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="text-[13px] space-y-1">
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Preferred school</span>
                      <span className="font-semibold">{stu.preferences?.institution || 'All'}</span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Preferred area</span>
                      <span className="font-semibold">{stu.preferences?.preferredArea || 'Any'}</span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Max budget</span>
                      <span className="font-semibold tabular-nums">
                        {stu.preferences?.maxRent ? formatNaira(stu.preferences.maxRent) : 'Flexible'}
                      </span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Activity count</span>
                      <span className="font-semibold tabular-nums">{stuEnquiries.length}</span>
                    </div>
                  </div>

                  {(stuTel || stuWa) && (
                    <div className="flex flex-wrap gap-2">
                      {stuTel && (
                        <a href={stuTel} className="cn-btn-secondary text-[13px] flex-1">
                          📞 Call student
                        </a>
                      )}
                      {stuWa && (
                        <a
                          href={stuWa}
                          target="_blank"
                          rel="noreferrer"
                          className="cn-btn-secondary text-[13px] flex-1"
                        >
                          💬 WhatsApp student
                        </a>
                      )}
                    </div>
                  )}
                </>
              );
            })()}

            {inspectedProvider && (() => {
              const prov = inspectedProvider;
              const provTel = formatTelHref(prov.phone);
              const provWa = formatWhatsAppUrl(prov.phone);
              const provListings = listings.filter((l) => l.providerId === prov.uid);

              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="cn-tag capitalize">🔑 {prov.providerType || 'provider'}</span>
                      <h3 className="text-[18px] font-semibold mt-1">{prov.fullName}</h3>
                      <p className="text-[13px] text-[var(--mut)] tabular-nums">
                        {prov.phone || 'No phone'} · {prov.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setInspectedTarget(null)}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="text-[13px] space-y-1">
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Verification ID</span>
                      <span className="font-semibold tabular-nums">
                        {prov.idNumber ? `${prov.idDocType || 'ID'} · ${prov.idNumber}` : 'Pending'}
                      </span>
                    </div>
                    <div className="cn-price-row">
                      <span className="text-[var(--mut)]">Listed properties</span>
                      <span className="font-semibold tabular-nums">{provListings.length}</span>
                    </div>
                  </div>

                  {provListings.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[13px] font-semibold">Properties</div>
                      <div className="flex flex-wrap gap-2">
                        {provListings.map((pl) => (
                          <button
                            key={pl.id}
                            type="button"
                            onClick={() => {
                              setActiveTab('properties');
                              setInspectedTarget({ kind: 'property', id: pl.id });
                            }}
                            className="cn-tag cursor-pointer"
                          >
                            {pl.title} · {pl.status}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(provTel || provWa) && (
                    <div className="flex flex-wrap gap-2">
                      {provTel && (
                        <a href={provTel} className="cn-btn-secondary text-[13px] flex-1">
                          📞 Call provider
                        </a>
                      )}
                      {provWa && (
                        <a
                          href={provWa}
                          target="_blank"
                          rel="noreferrer"
                          className="cn-btn-secondary text-[13px] flex-1"
                        >
                          💬 WhatsApp provider
                        </a>
                      )}
                    </div>
                  )}
                </>
              );
            })()}

            {inspectedReview && (() => {
              const rev = inspectedReview;
              const revStudentPhone = userById.get(rev.studentId)?.phone || '';
              const revTel = formatTelHref(revStudentPhone);
              const revWa = formatWhatsAppUrl(revStudentPhone);
              const relatedListing = listingById.get(rev.listingId);
              const provPhone = resolveProviderPhone(relatedListing);
              const provTel = formatTelHref(provPhone);
              const provWa = formatWhatsAppUrl(provPhone);

              return (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="cn-tag tabular-nums">{rev.accuracyScore}/5 accurate</span>
                      <h3 className="text-[18px] font-semibold mt-1">{rev.studentFirstName}</h3>
                      <p className="text-[13px] text-[var(--mut)]">
                        {relatedListing?.title
                          ? `${relatedListing.title} (${rev.listingId})`
                          : `Listing ID: ${rev.listingId}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => setInspectedTarget(null)}
                      className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {rev.comment && <p className="text-[14px]">{rev.comment}</p>}

                  {(revTel || revWa || provTel || provWa) && (
                    <div className="flex flex-wrap gap-2">
                      {revTel && (
                        <a href={revTel} className="cn-btn-secondary text-[13px]">
                          📞 Call student
                        </a>
                      )}
                      {revWa && (
                        <a
                          href={revWa}
                          target="_blank"
                          rel="noreferrer"
                          className="cn-btn-secondary text-[13px]"
                        >
                          💬 WhatsApp student
                        </a>
                      )}
                      {provTel && (
                        <a href={provTel} className="cn-btn-secondary text-[13px]">
                          📞 Call provider
                        </a>
                      )}
                      {provWa && (
                        <a
                          href={provWa}
                          target="_blank"
                          rel="noreferrer"
                          className="cn-btn-secondary text-[13px]"
                        >
                          💬 WhatsApp provider
                        </a>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Admin Profile Modal (Sign out lives inside admin profile) */}
      {profileModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin profile"
          onClick={() => setProfileModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] max-h-[85vh] overflow-y-auto cn-card space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="cn-tag">🛡️ Admin profile</span>
                <h3 className="text-[18px] font-semibold mt-1">{adminDisplayName}</h3>
                {signedInEmail && (
                  <p className="text-[13px] text-[var(--mut)]">{signedInEmail}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setProfileModalOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-[12px] border-2 border-[var(--ln)] bg-[var(--card)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={async () => {
                setProfileModalOpen(false);
                await onSignOutAdmin();
              }}
              className="cn-btn-secondary w-full"
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
