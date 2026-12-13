import { useMemo, useRef, useState } from 'react';
import { PHOTO_PRESETS } from '../data/catalogListings';
import { DoodleGlyph, HeroSticker } from './DoodleWallpaper';
import { sendEmailVerificationCode, verifyEmailVerificationCode } from '../utils/emailOtp';
import {
  AccuracyReview,
  FACILITIES,
  InspectionEnquiry,
  InteractionType,
  PROPERTY_INSTITUTIONS,
  PROPERTY_TYPES,
  PropertyListing,
  PropertyType,
  RentPeriod,
  UserProfile,
  VALIDATION_LIMITS,
  formatNaira,
  formatTelHref,
  formatWhatsAppUrl,
} from '../types/campusnest';

export type ProviderScreenId = 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a6';

interface ProviderPortalProps {
  screen: ProviderScreenId;
  onNavigate: (next: ProviderScreenId | 's1') => void;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  providerSessionReady: boolean;
  providerListings: PropertyListing[];
  providerEnquiries: InspectionEnquiry[];
  reviews: AccuracyReview[];
  verifyingQueue: PropertyListing[];
  onCompleteProviderOnboarding: (payload: {
    mode: 'signup' | 'login';
    providerType: 'landlord' | 'agent';
    fullName: string;
    phone: string;
    email: string;
    idDocType: string;
    idNumber: string;
  }) => Promise<void>;
  onCreateListing: (payload: {
    title: string;
    propertyType: PropertyType;
    address: string;
    institution: string;
    walkMinutes: number;
    roomsAvailable: number;
    facilities: string[];
    photos: string[];
    hasWalkthroughVideo: boolean;
    videoUrl?: string;
    videoFileName?: string;
    rentAmount: number;
    rentPeriod: RentPeriod;
    agencyFee: number;
    agreementFee: number;
    cautionFee: number;
    serviceCharge: number;
    inspectionFee: number;
    totalMoveIn: number;
  }) => Promise<void>;
  onSaveDraft: () => void;
  onUpdateEnquiryStatus: (
    enquiry: InspectionEnquiry,
    nextStatus: 'scheduled' | 'rented_confirmed' | 'declined',
  ) => Promise<void>;
  onMarkListingRented: (
    listing: PropertyListing,
    renter?: {
      studentName: string;
      studentPhone?: string;
      studentId?: string;
      enquiryId?: string;
    },
  ) => Promise<void>;
  onAdminApproveListing: (listing: PropertyListing) => Promise<void>;
}

interface PhotoAreaSlot {
  id: string;
  label: string;
  required: boolean;
  presetUrl: string;
  photos: string[];
}

export function ProviderPortal({
  screen,
  onNavigate,
  isAdmin,
  userProfile,
  providerSessionReady,
  providerListings,
  providerEnquiries,
  reviews,
  verifyingQueue,
  onCompleteProviderOnboarding,
  onCreateListing,
  onSaveDraft,
  onUpdateEnquiryStatus,
  onMarkListingRented,
  onAdminApproveListing,
}: ProviderPortalProps) {
  // A1 onboarding state
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [providerType, setProviderType] = useState<'landlord' | 'agent'>(
    userProfile?.providerType === 'landlord' ? 'landlord' : 'agent',
  );
  const [provFullName, setProvFullName] = useState(userProfile?.fullName ?? '');
  const [provPhone, setProvPhone] = useState(userProfile?.phone ?? '');
  const [provEmail, setProvEmail] = useState(userProfile?.email ?? '');
  const [provPassword, setProvPassword] = useState('');
  const [idDocType, setIdDocType] = useState(userProfile?.idDocType || 'National ID (NIN)');
  const [idNumber, setIdNumber] = useState(userProfile?.idNumber ?? '');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [provVerifyStep, setProvVerifyStep] = useState(false);
  const [provEnteredCode, setProvEnteredCode] = useState('');
  const [provCodeNotice, setProvCodeNotice] = useState('');
  const [provSendingCode, setProvSendingCode] = useState(false);

  // A2 / A6 filters & expandable card state
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'verifying' | 'rented'>('all');
  const [enquiryFilter, setEnquiryFilter] = useState<'all' | 'pending' | 'scheduled' | 'rented_confirmed'>('all');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [cardChannelFilter, setCardChannelFilter] = useState<Record<string, 'all' | InteractionType>>({});
  const [rentPickerListingId, setRentPickerListingId] = useState<string | null>(null);
  const [outsideTenantName, setOutsideTenantName] = useState('');

  // A3 Step 1 photo areas + 50MB max walkthrough video
  const [photoAreas, setPhotoAreas] = useState<PhotoAreaSlot[]>([
    { id: 'living', label: 'Living area', required: true, presetUrl: PHOTO_PRESETS[0].url, photos: [] },
    { id: 'bedroom_1', label: 'Bedroom', required: true, presetUrl: PHOTO_PRESETS[1].url, photos: [] },
    { id: 'bathroom', label: 'Bathroom', required: true, presetUrl: PHOTO_PRESETS[5].url, photos: [] },
    { id: 'compound', label: 'Compound', required: true, presetUrl: PHOTO_PRESETS[4].url, photos: [] },
    { id: 'kitchen', label: 'Kitchen', required: false, presetUrl: PHOTO_PRESETS[3].url, photos: [] },
  ]);
  const [bedroomCount, setBedroomCount] = useState(1);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [videoSizeBytes, setVideoSizeBytes] = useState(0);
  const [videoError, setVideoError] = useState('');
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const hasWalkthroughVideo = Boolean(videoPreviewUrl);

  const [title, setTitle] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('Self-contain');
  const [address, setAddress] = useState('');
  const [institution, setInstitution] = useState<string>(PROPERTY_INSTITUTIONS[0]);
  const [walkMinutesText, setWalkMinutesText] = useState('');
  const [roomsAvailableText, setRoomsAvailableText] = useState('');
  const [facilities, setFacilities] = useState<string[]>(['Water supply', 'Security']);

  // A4 Step 2 costs (start blank with placeholders)
  const [rentAmountText, setRentAmountText] = useState('');
  const [rentPeriod, setRentPeriod] = useState<RentPeriod>('year');
  const [agencyFeeText, setAgencyFeeText] = useState('');
  const [agreementFeeText, setAgreementFeeText] = useState('');
  const [cautionFeeText, setCautionFeeText] = useState('');
  const [serviceChargeText, setServiceChargeText] = useState('');
  const [inspectionFeeText, setInspectionFeeText] = useState('');

  // A5 Step 3 confirmations
  const [confirmCompleteCosts, setConfirmCompleteCosts] = useState(false);
  const [confirmVerificationTerms, setConfirmVerificationTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const getEffectiveStatus = (listing: PropertyListing) => {
    const hasConfirmedEnquiry = providerEnquiries.some(
      (item) => item.listingId === listing.id && item.status === 'rented_confirmed',
    );
    const hasConfirmedReview = reviews.some(
      (r) => r.listingId === listing.id && r.tookRoom,
    );
    return listing.status === 'rented' || hasConfirmedEnquiry || hasConfirmedReview
      ? 'rented'
      : listing.status;
  };

  const liveCount = useMemo(
    () => providerListings.filter((l) => getEffectiveStatus(l) === 'live').length,
    [providerListings, providerEnquiries, reviews],
  );
  const verifyingCount = useMemo(
    () => providerListings.filter((l) => getEffectiveStatus(l) === 'verifying').length,
    [providerListings, providerEnquiries, reviews],
  );
  const openEnquiryCount = useMemo(
    () => providerEnquiries.filter((e) => e.status === 'pending' || e.status === 'scheduled').length,
    [providerEnquiries],
  );

  const filteredListings = useMemo(() => {
    if (statusFilter === 'all') return providerListings;
    return providerListings.filter((l) => getEffectiveStatus(l) === statusFilter);
  }, [providerListings, providerEnquiries, reviews, statusFilter]);

  const filteredEnquiries = useMemo(() => {
    if (enquiryFilter === 'all') return providerEnquiries;
    return providerEnquiries.filter((e) => e.status === enquiryFilter);
  }, [providerEnquiries, enquiryFilter]);

  const completedRequiredItems = useMemo(() => {
    const reqIds = ['living', 'bedroom_1', 'bathroom', 'compound'];
    const photoDone = reqIds.filter(
      (id) => (photoAreas.find((a) => a.id === id)?.photos.length ?? 0) >= 1,
    ).length;
    return photoDone + (hasWalkthroughVideo ? 1 : 0);
  }, [photoAreas, hasWalkthroughVideo]);

  const allSelectedPhotos = useMemo(
    () => photoAreas.flatMap((a) => a.photos).slice(0, 6),
    [photoAreas],
  );

  const toNum = (val: string) => Number(val.replace(/[^0-9]/g, '')) || 0;
  const rentAmount = toNum(rentAmountText);
  const agencyFee = toNum(agencyFeeText);
  const agreementFee = toNum(agreementFeeText);
  const cautionFee = toNum(cautionFeeText);
  const serviceCharge = toNum(serviceChargeText);
  const inspectionFee = toNum(inspectionFeeText);
  const totalMoveIn = rentAmount + agencyFee + agreementFee + cautionFee + serviceCharge;

  const handleProviderOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (!provEmail.trim().includes('@') || provEmail.trim().length < 5) {
      setAuthError('Enter a valid email address.');
      return;
    }

    if (authMode === 'signup') {
      if (provFullName.trim().length < 2) {
        setAuthError('Must match the name on your ID.');
        return;
      }
      if (provPhone.trim().length < 7) {
        setAuthError('Phone number is required for calls and WhatsApp.');
        return;
      }
      if (provPassword.length < 6 || !/[a-zA-Z]/.test(provPassword) || !/[0-9]/.test(provPassword)) {
        setAuthError('Mix letters and numbers to keep it safe.');
        return;
      }
      if (idNumber.trim().length < 3) {
        setAuthError('Enter your ID reference for verification.');
        return;
      }

      setProvSendingCode(true);
      try {
        const result = await sendEmailVerificationCode({
          email: provEmail.trim(),
          fullName: provFullName.trim(),
          role: 'provider',
        });
        setProvEnteredCode('');
        setProvCodeNotice(result.message);
        setProvVerifyStep(true);
      } catch (err) {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Could not send verification code to your email.',
        );
      } finally {
        setProvSendingCode(false);
      }
      return;
    } else if (provPassword.length < 4) {
      setAuthError('Enter your password to log in.');
      return;
    }

    setAuthBusy(true);
    try {
      await onCompleteProviderOnboarding({
        mode: authMode,
        providerType,
        fullName: provFullName.trim() || 'Provider',
        phone: provPhone.trim() || '08000000000',
        email: provEmail.trim(),
        idDocType,
        idNumber: idNumber.trim() || 'VERIFIED-ID',
      });
      onNavigate('a2');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not complete provider setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyProviderCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      await verifyEmailVerificationCode({
        email: provEmail.trim(),
        code: provEnteredCode.trim(),
      });
      await onCompleteProviderOnboarding({
        mode: 'signup',
        providerType,
        fullName: provFullName.trim(),
        phone: provPhone.trim(),
        email: provEmail.trim(),
        idDocType,
        idNumber: idNumber.trim(),
      });
      setProvVerifyStep(false);
      onNavigate('a2');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not complete provider setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  const toggleFacility = (facility: string) => {
    setFacilities((prev) =>
      prev.includes(facility) ? prev.filter((f) => f !== facility) : [...prev, facility],
    );
  };

  const addPhotoToArea = (areaId: string, files: FileList | null) => {
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) return;
          setPhotoAreas((prev) =>
            prev.map((area) =>
              area.id === areaId && area.photos.length < 4
                ? { ...area, photos: [...area.photos, dataUrl] }
                : area,
            ),
          );
        };
        reader.readAsDataURL(file);
      });
      return;
    }

    setPhotoAreas((prev) =>
      prev.map((area) =>
        area.id === areaId && area.photos.length < 4
          ? { ...area, photos: [...area.photos, area.presetUrl] }
          : area,
      ),
    );
  };

  const removePhotoFromArea = (areaId: string, index: number) => {
    setPhotoAreas((prev) =>
      prev.map((area) =>
        area.id === areaId
          ? { ...area, photos: area.photos.filter((_, i) => i !== index) }
          : area,
      ),
    );
  };

  const addAnotherBedroom = () => {
    if (bedroomCount >= 4) return;
    const nextNum = bedroomCount + 1;
    setBedroomCount(nextNum);
    setPhotoAreas((prev) => {
      const lastBedIdx = prev.reduce(
        (acc, item, i) => (item.id.startsWith('bedroom_') ? i : acc),
        1,
      );
      const next = [...prev];
      next.splice(lastBedIdx + 1, 0, {
        id: `bedroom_${nextNum}`,
        label: `Bedroom ${nextNum}`,
        required: false,
        presetUrl: PHOTO_PRESETS[2].url,
        photos: [],
      });
      return next;
    });
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setVideoError('');
    if (!file) return;

    const isVideo =
      file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|avi|mkv)$/i.test(file.name);
    if (!isVideo) {
      setVideoError('Please pick a video file (MP4, MOV, or WebM).');
      e.target.value = '';
      return;
    }

    if (file.size > VALIDATION_LIMITS.maxVideoBytes) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      setVideoError(`Video must be 50MB max (selected file is ${sizeMb}MB).`);
      e.target.value = '';
      return;
    }

    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setVideoPreviewUrl(nextUrl);
    setVideoFileName(file.name);
    setVideoSizeBytes(file.size);
    e.target.value = '';
  };

  const clearVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoPreviewUrl(null);
    setVideoFileName('');
    setVideoSizeBytes(0);
    setVideoError('');
    if (videoInputRef.current) {
      videoInputRef.current.value = '';
    }
  };

  const goToCostsStep = () => {
    setFormError('');
    if (title.trim().length > 0 && title.trim().length < 4) {
      setFormError('Enter a property title (at least 4 characters).');
      return;
    }
    onNavigate('a4');
  };

  const handleSubmitProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!confirmCompleteCosts || !confirmVerificationTerms) {
      setFormError('Please tick both confirmations before submitting.');
      return;
    }

    const finalTitle = (title.trim() || 'Your new listing').slice(0, 120);
    const finalAddress = (address.trim() || 'Near campus road').slice(0, 180);
    const finalWalk = Math.max(1, toNum(walkMinutesText) || 8);
    const finalRooms = Math.max(1, toNum(roomsAvailableText) || 1);
    const finalRent = Math.max(1000, rentAmount || 300000);
    const finalTotal = finalRent + agencyFee + agreementFee + cautionFee + serviceCharge;

    setSubmitting(true);
    try {
      const safePhotos = (allSelectedPhotos.length > 0 ? allSelectedPhotos : [PHOTO_PRESETS[0].url]).map(
        (p) => (p.startsWith('data:') || p.startsWith('blob:') ? PHOTO_PRESETS[0].url : p),
      );
      await onCreateListing({
        title: finalTitle,
        propertyType,
        address: finalAddress,
        institution,
        walkMinutes: finalWalk,
        roomsAvailable: finalRooms,
        facilities,
        photos: safePhotos,
        hasWalkthroughVideo,
        videoUrl: videoPreviewUrl ?? undefined,
        videoFileName: videoFileName || undefined,
        rentAmount: finalRent,
        rentPeriod,
        agencyFee,
        agreementFee,
        cautionFee,
        serviceCharge,
        inspectionFee,
        totalMoveIn: finalTotal,
      });
      setTitle('');
      setAddress('');
      setWalkMinutesText('');
      setRoomsAvailableText('');
      setRentAmountText('');
      setAgencyFeeText('');
      setAgreementFeeText('');
      setCautionFeeText('');
      setServiceChargeText('');
      setInspectionFeeText('');
      setConfirmCompleteCosts(false);
      setConfirmVerificationTerms(false);
      setVideoPreviewUrl(null);
      setVideoFileName('');
      setVideoSizeBytes(0);
      setVideoError('');
      setPhotoAreas((prev) => prev.map((a) => ({ ...a, photos: [] })));
      onNavigate('a2');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not submit property.');
    } finally {
      setSubmitting(false);
    }
  };

  // A1: Register as provider
  if (screen === 'a1' || !providerSessionReady) {
    return (
      <section className="space-y-4">
        <HeroSticker doodle="house" tag="Providers 🔑" title="Join as a provider" />
        <p className="text-[14px] text-[var(--mut)]">
          Students only see verified listings, so we check your ID and visit each property.
        </p>

        <div className="cn-card space-y-4">
          {provVerifyStep ? (
            <form onSubmit={handleVerifyProviderCode} className="space-y-4">
              <div className="space-y-1">
                <span className="cn-tag">✉️ Email verification</span>
                <h2 className="text-[18px] font-semibold">Check your email</h2>
                <p className="text-[14px] text-[var(--mut)]">
                  {provCodeNotice || `We sent a 6-digit code to ${provEmail.trim()}.`} Check your inbox and spam folder, then enter it below.
                </p>
              </div>

              <div className="space-y-1">
                <label htmlFor="a1-otp" className="block text-[14px] font-semibold">
                  6-digit code
                </label>
                <input
                  id="a1-otp"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={provEnteredCode}
                  onChange={(e) => setProvEnteredCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  className="cn-input text-center text-[18px] tracking-widest font-semibold tabular-nums"
                />
              </div>

              {authError && (
                <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy || provEnteredCode.length < 6}
                className="cn-btn w-full"
              >
                {authBusy ? 'Verifying...' : 'Verify & get access'}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setProvVerifyStep(false);
                    setAuthError('');
                  }}
                  className="cn-link min-h-[44px]"
                >
                  ← Edit email or details
                </button>
                <button
                  type="button"
                  disabled={provSendingCode}
                  onClick={async () => {
                    setAuthError('');
                    setProvSendingCode(true);
                    try {
                      const result = await sendEmailVerificationCode({
                        email: provEmail.trim(),
                        fullName: provFullName.trim(),
                        role: 'provider',
                      });
                      setProvEnteredCode('');
                      setProvCodeNotice(result.message);
                    } catch (err) {
                      setAuthError(
                        err instanceof Error
                          ? err.message
                          : 'Could not resend verification code.',
                      );
                    } finally {
                      setProvSendingCode(false);
                    }
                  }}
                  className="cn-link min-h-[44px]"
                >
                  {provSendingCode ? 'Sending...' : 'Resend code'}
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleProviderOnboardingSubmit} className="space-y-3.5">
                {authMode === 'signup' && (
                  <>
                    <div className="space-y-2">
                      <span className="block text-[14px] font-semibold">I am a</span>
                      <div className="flex flex-wrap gap-2">
                        {(['agent', 'landlord'] as const).map((type) => (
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

                    <div className="space-y-1">
                      <label htmlFor="a1-name" className="block text-[14px] font-semibold">
                        Full name
                      </label>
                      <input
                        id="a1-name"
                        type="text"
                        required
                        maxLength={100}
                        value={provFullName}
                        onChange={(e) => setProvFullName(e.target.value)}
                        placeholder="Your full name"
                        className="cn-input"
                      />
                      <p className="text-[13px] text-[var(--mut)]">Must match the name on your ID.</p>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="a1-phone" className="block text-[14px] font-semibold">
                        Phone number (for calls and WhatsApp) <span className="text-[var(--acc)]">*</span>
                      </label>
                      <input
                        id="a1-phone"
                        type="tel"
                        required
                        maxLength={24}
                        value={provPhone}
                        onChange={(e) => setProvPhone(e.target.value)}
                        placeholder="080 0000 0000"
                        className="cn-input tabular-nums"
                      />
                      <p className="text-[13px] text-[var(--mut)]">
                        Students will contact you on this number.
                      </p>
                    </div>
                  </>
                )}

                <div className="space-y-1">
                  <label htmlFor="a1-email" className="block text-[14px] font-semibold">
                    Email
                  </label>
                  <input
                    id="a1-email"
                    type="email"
                    required
                    maxLength={120}
                    value={provEmail}
                    onChange={(e) => setProvEmail(e.target.value)}
                    placeholder="name@email.com"
                    className="cn-input"
                  />
                  <p className="text-[13px] text-[var(--mut)]">
                    We send enquiries and verification updates here.
                  </p>
                </div>

                <div className="space-y-1">
                  <label htmlFor="a1-pass" className="block text-[14px] font-semibold">
                    Password
                  </label>
                  <input
                    id="a1-pass"
                    type="password"
                    required
                    value={provPassword}
                    onChange={(e) => setProvPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="cn-input"
                  />
                  <p className="text-[13px] text-[var(--mut)]">
                    Mix letters and numbers to keep it safe.
                  </p>
                </div>

                {authMode === 'signup' && (
                  <div className="space-y-2">
                    <span className="block text-[14px] font-semibold">ID for verification</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        aria-label="ID type"
                        value={idDocType}
                        onChange={(e) => setIdDocType(e.target.value)}
                        className="cn-input"
                      >
                        <option value="National ID (NIN)">National ID (NIN)</option>
                        <option value="Voter Card">Voter Card</option>
                        <option value="Driver Licence">Driver Licence</option>
                        <option value="International Passport">International Passport</option>
                      </select>
                      <input
                        type="text"
                        maxLength={40}
                        value={idNumber}
                        onChange={(e) => setIdNumber(e.target.value)}
                        placeholder="e.g. 49201847210"
                        className="cn-input tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {authError && (
                  <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
                    {authError}
                  </p>
                )}

                <button type="submit" disabled={authBusy || provSendingCode} className="cn-btn w-full">
                  {provSendingCode
                    ? 'Sending code to email...'
                    : authBusy
                      ? 'Verifying...'
                      : authMode === 'signup'
                        ? 'Create account'
                        : 'Log in'}
                </button>
              </form>

              <p className="text-center text-[14px]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthMode((prev) => (prev === 'signup' ? 'login' : 'signup'));
                  }}
                  className="min-h-[44px] cursor-pointer"
                >
                  {authMode === 'signup' ? (
                    <>
                      Already registered? <b className="font-semibold underline">Log in</b>
                    </>
                  ) : (
                    <>
                      New provider? <b className="font-semibold underline">Join as a provider</b>
                    </>
                  )}
                </button>
              </p>
            </>
          )}
        </div>

        <button type="button" onClick={() => onNavigate('s1')} className="cn-link min-h-[44px]">
          ← I am a student
        </button>
      </section>
    );
  }

  // A2: My properties
  if (screen === 'a2') {
    return (
      <section className="space-y-4">
        <div className="space-y-1">
          <h1 className="text-[22px] font-semibold">My properties 🏘️</h1>
          <p className="text-[13px] text-[var(--mut)]">
            Agent or landlord account · {userProfile?.fullName || provFullName || 'Provider'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('live')}
            className="cn-card text-center py-2.5 px-2 cursor-pointer"
          >
            <div className="text-[22px] font-semibold tabular-nums">{liveCount}</div>
            <div className="text-[13px] text-[var(--mut)]">Live</div>
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('verifying')}
            className="cn-card text-center py-2.5 px-2 cursor-pointer"
          >
            <div className="text-[22px] font-semibold tabular-nums">{verifyingCount}</div>
            <div className="text-[13px] text-[var(--mut)]">Verifying</div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('a6')}
            className="cn-card text-center py-2.5 px-2 cursor-pointer"
          >
            <div className="text-[22px] font-semibold tabular-nums">{openEnquiryCount}</div>
            <div className="text-[13px] text-[var(--mut)]">Enquiries</div>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            ['all', 'All'],
            ['live', 'Live'],
            ['verifying', 'Pending'],
            ['rented', 'Rented'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`cn-chip ${statusFilter === key ? 'cn-chip-active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        {filteredListings.length === 0 ? (
          <div className="cn-card text-center space-y-3 py-8">
            <p className="text-[16px] font-semibold">No properties in this view</p>
          </div>
        ) : (
          <div
            className="grid gap-[14px] items-start"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}
          >
            {filteredListings.map((listing) => {
              const isExpanded = Boolean(expandedCards[listing.id]);
              const listingInteractions = providerEnquiries.filter(
                (item) => item.listingId === listing.id,
              );
              const enquiryItems = listingInteractions.filter(
                (item) => !item.interactionType || item.interactionType === 'enquiry',
              );
              const callItems = listingInteractions.filter(
                (item) => item.interactionType === 'call',
              );
              const chatItems = listingInteractions.filter(
                (item) => item.interactionType === 'chat',
              );
              const activeChannel = cardChannelFilter[listing.id] || 'all';
              const shownInteractions =
                activeChannel === 'all'
                  ? listingInteractions
                  : activeChannel === 'enquiry'
                    ? enquiryItems
                    : activeChannel === 'call'
                      ? callItems
                      : chatItems;

              const confirmedEnquiry = listingInteractions.find(
                (item) => item.status === 'rented_confirmed',
              );
              const confirmedReview = reviews.find(
                (r) => r.listingId === listing.id && r.tookRoom,
              );
              const rentedByStudentName =
                (listing.rentedByStudentId ? listing.rentedByName : '') ||
                confirmedEnquiry?.studentName ||
                confirmedReview?.studentFirstName ||
                '';
              const rentedByStudentPhone =
                (listing.rentedByStudentId ? listing.rentedByPhone : '') ||
                confirmedEnquiry?.studentPhone ||
                '';
              const rentedByAnyName =
                rentedByStudentName || listing.rentedByName || '';
              const effectiveStatus =
                listing.status === 'rented' || Boolean(confirmedEnquiry) || Boolean(confirmedReview)
                  ? 'rented'
                  : listing.status;

              const uniqueStudentsMap = new Map<string, InspectionEnquiry>();
              for (const item of listingInteractions) {
                if (item.status === 'declined') continue;
                const key = `${item.studentId}-${item.studentName}`;
                if (!uniqueStudentsMap.has(key)) {
                  uniqueStudentsMap.set(key, item);
                }
              }
              const candidateStudents = Array.from(uniqueStudentsMap.values());

              const stageLabel =
                effectiveStatus === 'verifying'
                  ? 'Stage 1 of 3 · Verification pending'
                  : effectiveStatus === 'live'
                    ? 'Stage 2 of 3 · Live & open to students'
                    : 'Stage 3 of 3 · Rented';
              const stageSummary =
                effectiveStatus === 'verifying'
                  ? 'CampusNest team visit is pending before students can see this listing.'
                  : effectiveStatus === 'live'
                    ? `${listing.roomsAvailable} ${listing.roomsAvailable === 1 ? 'room' : 'rooms'} available for inspection.`
                    : rentedByStudentName
                      ? `Rented by student ${rentedByStudentName}.`
                      : rentedByAnyName
                        ? `Rented by ${rentedByAnyName}.`
                        : 'Marked as rented.';

              return (
                <div
                  key={listing.id}
                  className={`cn-listing-card flex flex-col justify-between gap-2.5 ${
                    isExpanded ? 'col-span-full' : ''
                  }`}
                >
                  {listing.illustration ? (
                    <div className="cn-thumb w-full flex items-center justify-center">
                      <div className="w-full max-w-[160px]">
                        <DoodleGlyph name={listing.illustration} color="#ffffff" className="w-full h-auto" />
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

                  <div className="space-y-1.5">
                    <span className="cn-tag">
                      {effectiveStatus === 'live'
                        ? '✔ Live'
                        : effectiveStatus === 'verifying'
                          ? '⏳ Awaiting verification'
                          : '✔ Rented'}
                    </span>
                    <h3 className="text-[16px] font-semibold">{listing.title}</h3>
                    <p className="text-[13px] text-[var(--mut)]">
                      {listing.address} · {listing.walkMinutes} min to campus
                    </p>
                    <div className="text-[16px] font-semibold tabular-nums">
                      {formatNaira(listing.rentAmount)} / {listing.rentPeriod}
                    </div>
                    <div className="text-[13px] text-[var(--mut)] tabular-nums">
                      Inspection fee {formatNaira(listing.inspectionFee)} · one-time
                    </div>

                    <div className="text-[13px] font-medium tabular-nums pt-0.5">
                      {enquiryItems.length} {enquiryItems.length === 1 ? 'enquiry' : 'enquiries'} ·{' '}
                      {callItems.length} {callItems.length === 1 ? 'call' : 'calls'} ·{' '}
                      {chatItems.length} {chatItems.length === 1 ? 'chat' : 'chats'}
                    </div>

                    {effectiveStatus === 'rented' && (
                      <div className="text-[13px] font-semibold text-[var(--acc)]">
                        {rentedByStudentName
                          ? `Rented by student: ${rentedByStudentName}`
                          : `Rented by: ${rentedByAnyName || 'Tenant outside CampusNest'}`}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedCards((prev) => ({
                        ...prev,
                        [listing.id]: !prev[listing.id],
                      }))
                    }
                    className="cn-btn-secondary w-full text-[13px]"
                  >
                    {isExpanded ? 'Hide details & activity ▴' : 'View details & activity ▾'}
                  </button>

                  {isExpanded && (
                    <div className="pt-3 border-t-2 border-dashed border-[var(--ln)] space-y-3.5">
                      <div className="space-y-1.5">
                        <div className="text-[13px] font-semibold uppercase tracking-wide text-[var(--mut)]">
                          Current stage
                        </div>
                        <div className="text-[15px] font-semibold">{stageLabel}</div>
                        <p className="text-[13px] text-[var(--mut)]">{stageSummary}</p>
                        <div className="grid grid-cols-3 gap-1.5 pt-1">
                          <div className="h-1.5 rounded bg-[var(--ln)]" />
                          <div
                            className={`h-1.5 rounded ${
                              effectiveStatus === 'live' || effectiveStatus === 'rented'
                                ? 'bg-[var(--ln)]'
                                : 'bg-[var(--ln)]/25'
                            }`}
                          />
                          <div
                            className={`h-1.5 rounded ${
                              effectiveStatus === 'rented' ? 'bg-[var(--ln)]' : 'bg-[var(--ln)]/25'
                            }`}
                          />
                        </div>
                      </div>

                      {effectiveStatus === 'rented' && (
                        <div className="cn-photo-card space-y-1.5">
                          <div className="text-[13px] font-semibold">Rental confirmation</div>
                          {rentedByStudentName ? (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="text-[14px] font-semibold">
                                  Rented by student: {rentedByStudentName}
                                </div>
                                {rentedByStudentPhone && (
                                  <div className="text-[13px] text-[var(--mut)] tabular-nums">
                                    {rentedByStudentPhone}
                                  </div>
                                )}
                              </div>
                              {rentedByStudentPhone && (
                                <div className="flex items-center gap-2">
                                  <a
                                    href={formatTelHref(rentedByStudentPhone)}
                                    className="cn-btn-secondary min-h-[44px] py-1.5 px-3 text-[13px]"
                                  >
                                    📞 Call
                                  </a>
                                  <a
                                    href={formatWhatsAppUrl(rentedByStudentPhone)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="cn-btn-secondary min-h-[44px] py-1.5 px-3 text-[13px]"
                                  >
                                    💬 WhatsApp
                                  </a>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-[14px]">
                              Rented by: <b className="font-semibold">{rentedByAnyName || 'Tenant outside CampusNest'}</b>
                            </p>
                          )}
                        </div>
                      )}

                      <div className="space-y-1 text-[13px]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[var(--mut)]">Property type & school</span>
                          <span className="font-semibold">
                            {listing.propertyType} · {listing.institution}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[var(--mut)]">Total to move in</span>
                          <span className="font-semibold tabular-nums">
                            {formatNaira(listing.totalMoveIn)}
                          </span>
                        </div>
                        {listing.facilities.length > 0 && (
                          <div className="text-[var(--mut)] pt-0.5">
                            Facilities: {listing.facilities.join(' · ')}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2.5 pt-2 border-t-2 border-dashed border-[var(--ln)]">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="cn-photo-card py-2 px-1">
                            <div className="text-[18px] font-semibold tabular-nums">
                              {enquiryItems.length}
                            </div>
                            <div className="text-[12px] text-[var(--mut)]">Enquiries</div>
                          </div>
                          <div className="cn-photo-card py-2 px-1">
                            <div className="text-[18px] font-semibold tabular-nums">
                              {callItems.length}
                            </div>
                            <div className="text-[12px] text-[var(--mut)]">Calls</div>
                          </div>
                          <div className="cn-photo-card py-2 px-1">
                            <div className="text-[18px] font-semibold tabular-nums">
                              {chatItems.length}
                            </div>
                            <div className="text-[12px] text-[var(--mut)]">Chats</div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {([
                            ['all', `All (${listingInteractions.length})`],
                            ['enquiry', `Enquiries (${enquiryItems.length})`],
                            ['call', `Calls (${callItems.length})`],
                            ['chat', `Chats (${chatItems.length})`],
                          ] as const).map(([key, label]) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() =>
                                setCardChannelFilter((prev) => ({
                                  ...prev,
                                  [listing.id]: key,
                                }))
                              }
                              className={`cn-chip text-[12px] py-1.5 px-3 ${
                                activeChannel === key ? 'cn-chip-active' : ''
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>

                        {shownInteractions.length === 0 ? (
                          <p className="text-[13px] text-[var(--mut)] py-2">
                            No student activity recorded in this category yet.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {shownInteractions.map((item) => {
                              const channel = item.interactionType || 'enquiry';
                              const channelLabel =
                                channel === 'call'
                                  ? '📞 Call'
                                  : channel === 'chat'
                                    ? '💬 Chat'
                                    : '📨 Enquiry';
                              const itemStatusLabel =
                                item.status === 'rented_confirmed'
                                  ? '✔ Rented'
                                  : item.status === 'scheduled'
                                    ? '📅 Inspection set'
                                    : item.status === 'declined'
                                      ? 'Not rented'
                                      : '🆕 New';
                              const telHref = formatTelHref(item.studentPhone);
                              const waHref = formatWhatsAppUrl(item.studentPhone);

                              return (
                                <div
                                  key={item.id}
                                  className="cn-photo-card space-y-1.5 text-[13px]"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-semibold">
                                      {channelLabel} · by {item.studentName}
                                    </span>
                                    <span className="text-[12px] text-[var(--mut)]">
                                      {itemStatusLabel}
                                    </span>
                                  </div>
                                  <div className="text-[var(--mut)] tabular-nums">
                                    {item.studentPhone} · {item.preferredDay} ({item.preferredTime})
                                  </div>
                                  {item.message && <p>{item.message}</p>}
                                  <div className="flex flex-wrap gap-2 pt-1">
                                    {telHref && (
                                      <a
                                        href={telHref}
                                        className="cn-link min-h-[44px] flex items-center text-[13px]"
                                      >
                                        📞 Call
                                      </a>
                                    )}
                                    {waHref && (
                                      <a
                                        href={waHref}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="cn-link min-h-[44px] flex items-center text-[13px]"
                                      >
                                        💬 WhatsApp
                                      </a>
                                    )}
                                    {effectiveStatus === 'live' && item.status !== 'declined' && (
                                      <button
                                        type="button"
                                        disabled={actionBusyId === item.id}
                                        onClick={async () => {
                                          setActionBusyId(item.id);
                                          try {
                                            await onUpdateEnquiryStatus(item, 'rented_confirmed');
                                          } finally {
                                            setActionBusyId(null);
                                          }
                                        }}
                                        className="cn-link min-h-[44px] text-[13px] ml-auto"
                                      >
                                        Rented by {item.studentName.split(' ')[0]} →
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {effectiveStatus === 'live' && (
                    rentPickerListingId === listing.id ? (
                      <div className="pt-2 border-t-2 border-dashed border-[var(--ln)] space-y-2">
                        <div className="text-[13px] font-semibold">
                          Who rented this property?
                        </div>
                        {candidateStudents.length > 0 && (
                          <div className="space-y-1.5">
                            {candidateStudents.map((stu) => (
                              <button
                                key={stu.id}
                                type="button"
                                disabled={actionBusyId === listing.id}
                                onClick={async () => {
                                  setActionBusyId(listing.id);
                                  try {
                                    await onMarkListingRented(listing, {
                                      studentName: stu.studentName,
                                      studentPhone: stu.studentPhone,
                                      studentId: stu.studentId,
                                      enquiryId: stu.id,
                                    });
                                    setRentPickerListingId(null);
                                    setOutsideTenantName('');
                                  } finally {
                                    setActionBusyId(null);
                                  }
                                }}
                                className="cn-btn w-full text-[13px]"
                              >
                                Student: {stu.studentName} ({stu.studentPhone})
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            maxLength={100}
                            value={outsideTenantName}
                            onChange={(e) => setOutsideTenantName(e.target.value)}
                            placeholder="Tenant name if outside CampusNest (optional)"
                            className="cn-input text-[14px]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setRentPickerListingId(null);
                                setOutsideTenantName('');
                              }}
                              className="cn-btn-secondary text-[13px]"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={actionBusyId === listing.id}
                              onClick={async () => {
                                setActionBusyId(listing.id);
                                try {
                                  await onMarkListingRented(listing, {
                                    studentName:
                                      outsideTenantName.trim() || 'Tenant outside CampusNest',
                                  });
                                  setRentPickerListingId(null);
                                  setOutsideTenantName('');
                                } finally {
                                  setActionBusyId(null);
                                }
                              }}
                              className="cn-btn-secondary text-[13px]"
                            >
                              Outside tenant
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={actionBusyId === listing.id}
                        onClick={() => {
                          setRentPickerListingId(listing.id);
                          setOutsideTenantName('');
                        }}
                        className="cn-btn-secondary w-full text-[13px]"
                      >
                        {actionBusyId === listing.id ? 'Updating...' : 'Mark rented'}
                      </button>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button type="button" onClick={() => onNavigate('a3')} className="cn-btn w-full">
          ➕ Add property
        </button>

        {isAdmin && verifyingQueue.length > 0 && (
          <div className="cn-card space-y-3">
            <h3 className="text-[16px] font-semibold">Verification queue</h3>
            {verifyingQueue.map((item) => (
              <div
                key={item.id}
                className="pt-2 border-t-2 border-dashed border-[var(--ln)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold truncate">{item.title}</div>
                  <div className="text-[13px] text-[var(--mut)]">
                    {item.providerName} · {item.institution}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={actionBusyId === item.id}
                  onClick={async () => {
                    setActionBusyId(item.id);
                    try {
                      await onAdminApproveListing(item);
                    } finally {
                      setActionBusyId(null);
                    }
                  }}
                  className="cn-btn min-h-[44px] text-[13px]"
                >
                  Publish live
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  // A3: Property details (Step 1 of 3)
  if (screen === 'a3') {
    return (
      <section className="space-y-4">
        <button type="button" onClick={() => onNavigate('a2')} className="cn-link min-h-[44px]">
          ← Back
        </button>

        <div>
          <div className="grid grid-cols-3 gap-1.5 mb-1.5">
            <div className="h-1.5 rounded bg-[var(--ln)]" />
            <div className="h-1.5 rounded bg-[var(--ln)]/25" />
            <div className="h-1.5 rounded bg-[var(--ln)]/25" />
          </div>
          <p className="text-[13px] text-[var(--mut)]">Step 1 of 3: Details</p>
        </div>

        <div className="space-y-1">
          <h1 className="text-[22px] font-semibold">Property details</h1>
          <p className="text-[14px] text-[var(--mut)]">
            Accurate details and photos help students trust your listing.
          </p>
        </div>

        <div className="space-y-2.5">
          <div>
            <div className="text-[14px] font-semibold">Photos and video</div>
            <p className="text-[13px] text-[var(--mut)]">
              Add clear photos for each area, plus one walkthrough video. Everything must match the real property. Tap a photo to remove it.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded bg-[var(--ln)]/25 overflow-hidden">
              <div
                className="h-full bg-[var(--ln)] transition-all"
                style={{ width: `${completedRequiredItems * 20}%` }}
              />
            </div>
            <span className="text-[13px] text-[var(--mut)] whitespace-nowrap tabular-nums">
              {completedRequiredItems} of 5 required items added
            </span>
          </div>

          {photoAreas.map((area) => {
            const slots = Math.max(3, area.photos.length + 1);
            const showSlots = area.id !== 'kitchen' || area.photos.length > 0;
            const lastBedroomId =
              photoAreas.filter((a) => a.id.startsWith('bedroom_')).slice(-1)[0]?.id;
            return (
              <div key={area.id} className="cn-photo-card space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[15px] font-semibold">{area.label}</div>
                    <div className="text-[12px] text-[var(--mut)]">
                      {area.required ? 'Required' : 'Optional'} · {area.photos.length}{' '}
                      {area.photos.length === 1 ? 'photo' : 'photos'}
                    </div>
                  </div>
                  <label className="min-h-[44px] px-4 rounded-[8px] border border-[var(--ln)] bg-[var(--card)] flex items-center text-[14px] font-semibold cursor-pointer whitespace-nowrap">
                    Add photos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => addPhotoToArea(area.id, e.target.files)}
                      className="sr-only"
                    />
                  </label>
                </div>

                {showSlots && (
                  <div className="flex flex-wrap gap-2">
                    {area.photos.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => removePhotoFromArea(area.id, idx)}
                        aria-label="Remove photo"
                        className="w-[56px] h-[56px] rounded-[8px] overflow-hidden border border-[var(--ln)] cursor-pointer p-0 bg-[var(--card)]"
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                    {Array.from({ length: slots - area.photos.length }, (_, idx) => (
                      <label
                        key={`empty-${idx}`}
                        className="w-[56px] h-[56px] rounded-[8px] border-[1.5px] border-dashed border-[var(--ln)] flex items-center justify-center text-[22px] text-[var(--mut)] cursor-pointer bg-[var(--card)]"
                      >
                        +
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => addPhotoToArea(area.id, e.target.files)}
                          className="sr-only"
                        />
                      </label>
                    ))}
                  </div>
                )}

                {area.id === lastBedroomId && bedroomCount < 4 && (
                  <button type="button" onClick={addAnotherBedroom} className="cn-link">
                    Add another bedroom
                  </button>
                )}
              </div>
            );
          })}

          {/* Walkthrough video card (50MB max) */}
          <div className="cn-photo-card space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[15px] font-semibold">Walkthrough video</div>
                <div className="text-[12px] text-[var(--mut)]">
                  Required · {hasWalkthroughVideo ? 1 : 0} {hasWalkthroughVideo ? 'video' : 'videos'} · 50MB max
                </div>
              </div>
              <label className="min-h-[44px] px-4 rounded-[8px] border border-[var(--ln)] bg-[var(--card)] flex items-center text-[14px] font-semibold cursor-pointer whitespace-nowrap">
                {hasWalkthroughVideo ? 'Replace video' : 'Add video'}
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleVideoFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            {videoError && (
              <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
                {videoError}
              </p>
            )}

            <div className="flex items-center gap-2.5">
              <div className="w-[96px] h-[56px] rounded-[8px] border-[1.5px] border-dashed border-[var(--ln)] flex items-center justify-center text-[20px] text-[var(--mut)] shrink-0 bg-[var(--card)]">
                {hasWalkthroughVideo ? '✔' : '▶'}
              </div>
              <div className="min-w-0 flex-1 text-[13px] text-[var(--mut)]">
                {hasWalkthroughVideo ? (
                  <div className="space-y-1">
                    <div className="font-semibold text-[var(--tx)] truncate">
                      {videoFileName} ({(videoSizeBytes / (1024 * 1024)).toFixed(1)} MB)
                    </div>
                    <button type="button" onClick={clearVideo} className="cn-link text-[13px]">
                      Remove video
                    </button>
                  </div>
                ) : (
                  'Start at the main compound entrance and end inside the apartment.'
                )}
              </div>
            </div>

            {videoPreviewUrl && (
              <video
                controls
                playsInline
                src={videoPreviewUrl}
                className="w-full rounded-[12px] border border-[var(--ln)] max-h-52 bg-black"
              />
            )}

            <p className="text-[12px] text-[var(--mut)]">
              Main entrance → Compound → Inside the apartment
            </p>
          </div>
        </div>

        <div className="cn-card space-y-3.5">
          <div className="space-y-1">
            <label htmlFor="a3-title" className="block text-[14px] font-semibold">
              Property title
            </label>
            <input
              id="a3-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short, clear name"
              className="cn-input"
            />
            <p className="text-[13px] text-[var(--mut)]">
              e.g. Self-contain with tiled floor. Skip words like “best” or “luxury”.
            </p>
          </div>

          <div className="space-y-1">
            <label htmlFor="a3-type" className="block text-[14px] font-semibold">
              Property type
            </label>
            <select
              id="a3-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              className="cn-input"
            >
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="a3-addr" className="block text-[14px] font-semibold">
              Address
            </label>
            <input
              id="a3-addr"
              type="text"
              maxLength={180}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street and area"
              className="cn-input"
            />
            <p className="text-[13px] text-[var(--mut)]">
              Write the street first, then the area. Students search by these.
            </p>
          </div>

          <div className="space-y-1">
            <label htmlFor="a3-inst" className="block text-[14px] font-semibold">
              Nearest institution
            </label>
            <select
              id="a3-inst"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="cn-input"
            >
              {PROPERTY_INSTITUTIONS.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
              <option value="coming-soon" disabled>
                Other institutions coming
              </option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="a3-walk" className="block text-[14px] font-semibold">
                Walk to campus
              </label>
              <input
                id="a3-walk"
                type="text"
                inputMode="numeric"
                value={walkMinutesText}
                onChange={(e) => setWalkMinutesText(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="00"
                className="cn-input tabular-nums"
              />
              <p className="text-[13px] text-[var(--mut)]">Minutes on foot, e.g. 10</p>
            </div>

            <div className="space-y-1">
              <label htmlFor="a3-rooms" className="block text-[14px] font-semibold">
                Rooms available
              </label>
              <input
                id="a3-rooms"
                type="text"
                inputMode="numeric"
                value={roomsAvailableText}
                onChange={(e) => setRoomsAvailableText(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0"
                className="cn-input tabular-nums"
              />
              <p className="text-[13px] text-[var(--mut)]">Rooms free right now</p>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-[14px] font-semibold">Facilities</span>
            <div className="grid grid-cols-2 gap-2">
              {FACILITIES.map((facility) => {
                const checked = facilities.includes(facility);
                return (
                  <label
                    key={facility}
                    className="flex items-center gap-2.5 min-h-[44px] cursor-pointer text-[14px]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFacility(facility)}
                      className="w-5 h-5 accent-[var(--g2)] shrink-0"
                    />
                    <span>{facility}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {formError && (
            <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button type="button" onClick={onSaveDraft} className="cn-btn-secondary">
              Save draft
            </button>
            <button type="button" onClick={goToCostsStep} className="cn-btn">
              Next: costs
            </button>
          </div>
        </div>
      </section>
    );
  }

  // A4: Cost breakdown (Step 2 of 3)
  if (screen === 'a4') {
    return (
      <section className="space-y-4">
        <button type="button" onClick={() => onNavigate('a3')} className="cn-link min-h-[44px]">
          ← Back
        </button>

        <div>
          <div className="grid grid-cols-3 gap-1.5 mb-1.5">
            <div className="h-1.5 rounded bg-[var(--ln)]" />
            <div className="h-1.5 rounded bg-[var(--ln)]" />
            <div className="h-1.5 rounded bg-[var(--ln)]/25" />
          </div>
          <p className="text-[13px] text-[var(--mut)]">Step 2 of 3: Costs</p>
        </div>

        <div className="space-y-1">
          <h1 className="text-[22px] font-semibold">Cost breakdown 💸</h1>
          <p className="text-[14px] text-[var(--mut)]">
            Students see these exact costs before they contact you. Leave out any that do not apply.
          </p>
        </div>

        <div className="cn-card space-y-4">
          <div className="space-y-2">
            <label htmlFor="a4-rent" className="block text-[14px] font-semibold">
              Rent amount
            </label>
            <input
              id="a4-rent"
              type="text"
              inputMode="numeric"
              value={rentAmountText}
              onChange={(e) => setRentAmountText(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="₦ 000,000"
              className="cn-input tabular-nums"
            />
            <p className="text-[13px] text-[var(--mut)]">
              The full rent for the period you pick below, e.g. 320000. Numbers only.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {(['year', 'session', 'month'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setRentPeriod(period)}
                  className={`cn-chip ${rentPeriod === period ? 'cn-chip-active' : ''}`}
                >
                  Per {period}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <span className="block text-[14px] font-semibold">Move-in fees</span>
              <p className="text-[13px] text-[var(--mut)]">
                Paid once when a student takes the room. Leave blank if none.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="a4-agency" className="block text-[13px] font-semibold mb-1">
                  Agency fee
                </label>
                <input
                  id="a4-agency"
                  type="text"
                  inputMode="numeric"
                  value={agencyFeeText}
                  onChange={(e) => setAgencyFeeText(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="₦ 0"
                  className="cn-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="a4-agreement" className="block text-[13px] font-semibold mb-1">
                  Agreement fee
                </label>
                <input
                  id="a4-agreement"
                  type="text"
                  inputMode="numeric"
                  value={agreementFeeText}
                  onChange={(e) => setAgreementFeeText(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="₦ 0"
                  className="cn-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="a4-caution" className="block text-[13px] font-semibold mb-1">
                  Caution fee
                </label>
                <input
                  id="a4-caution"
                  type="text"
                  inputMode="numeric"
                  value={cautionFeeText}
                  onChange={(e) => setCautionFeeText(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="₦ 0"
                  className="cn-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="a4-service" className="block text-[13px] font-semibold mb-1">
                  Service charge
                </label>
                <input
                  id="a4-service"
                  type="text"
                  inputMode="numeric"
                  value={serviceChargeText}
                  onChange={(e) => setServiceChargeText(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="₦ 0"
                  className="cn-input tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="a4-insp" className="block text-[14px] font-semibold">
              Inspection fee per student
            </label>
            <input
              id="a4-insp"
              type="text"
              inputMode="numeric"
              value={inspectionFeeText}
              onChange={(e) => setInspectionFeeText(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="₦ 0,000"
              className="cn-input tabular-nums"
            />
            <p className="text-[13px] text-[var(--mut)]">
              Charged once per student, before they view. Shown separately from the move-in total. Leave blank if free.
            </p>
          </div>
        </div>

        <div className="cn-card space-y-2">
          <div className="text-[14px] font-semibold">What students will see</div>
          <div className="flex items-center justify-between text-[16px] font-semibold">
            <span>Total to move in</span>
            <span className="tabular-nums">{formatNaira(totalMoveIn)}</span>
          </div>
          <p className="text-[13px] text-[var(--mut)]">
            Rent (per {rentPeriod}) + agency + agreement + caution + service
          </p>
          <div className="cn-price-row border-t-2 border-dashed border-[var(--ln)] pt-2">
            <span>Inspection fee (one-time)</span>
            <span className="font-semibold tabular-nums">{formatNaira(inspectionFee)}</span>
          </div>
          <button type="button" onClick={() => onNavigate('a5')} className="cn-btn w-full mt-2">
            Next: review
          </button>
        </div>
      </section>
    );
  }

  // A5: Review and submit (Step 3 of 3)
  if (screen === 'a5') {
    const previewTitle = title.trim() || 'Your new listing';
    return (
      <section className="space-y-4">
        <button type="button" onClick={() => onNavigate('a4')} className="cn-link min-h-[44px]">
          ← Edit costs
        </button>

        <div>
          <div className="grid grid-cols-3 gap-1.5 mb-1.5">
            <div className="h-1.5 rounded bg-[var(--ln)]" />
            <div className="h-1.5 rounded bg-[var(--ln)]" />
            <div className="h-1.5 rounded bg-[var(--ln)]" />
          </div>
          <p className="text-[13px] text-[var(--mut)]">Step 3 of 3: Review</p>
        </div>

        <div className="space-y-1">
          <h1 className="text-[22px] font-semibold">Review and submit 🔎</h1>
          <p className="text-[14px] text-[var(--mut)]">
            This is how students will see your listing once it is verified.
          </p>
        </div>

        <div className="cn-card space-y-2">
          <span className="cn-tag">⏳ Awaiting verification</span>
          <h2 className="text-[22px] font-semibold">{previewTitle}</h2>
          {videoPreviewUrl && (
            <video
              controls
              playsInline
              src={videoPreviewUrl}
              className="w-full rounded-[12px] border border-[var(--ln)] max-h-48 bg-black"
            />
          )}
          <div className="cn-price-row">
            <span>Rent (per {rentPeriod})</span>
            <b className="tabular-nums">{formatNaira(rentAmount)}</b>
          </div>
          <div className="cn-price-row">
            <span>Agency fee</span>
            <b className="tabular-nums">{formatNaira(agencyFee)}</b>
          </div>
          <div className="cn-price-row">
            <span>Agreement fee</span>
            <b className="tabular-nums">{formatNaira(agreementFee)}</b>
          </div>
          <div className="cn-price-row">
            <span>Caution fee</span>
            <b className="tabular-nums">{formatNaira(cautionFee)}</b>
          </div>
          <div className="cn-price-row">
            <span>Service charge</span>
            <b className="tabular-nums">{formatNaira(serviceCharge)}</b>
          </div>
          <div className="flex items-center justify-between pt-2 text-[16px] font-semibold">
            <span>Total to move in</span>
            <span className="tabular-nums">{formatNaira(totalMoveIn)}</span>
          </div>
          <div className="cn-price-row">
            <span>Inspection fee (one-time)</span>
            <b className="tabular-nums">{formatNaira(inspectionFee)}</b>
          </div>
        </div>

        <form onSubmit={handleSubmitProperty} className="cn-card space-y-3">
          <label className="flex items-start gap-2.5 cursor-pointer text-[14px]">
            <input
              type="checkbox"
              checked={confirmCompleteCosts}
              onChange={(e) => setConfirmCompleteCosts(e.target.checked)}
              className="w-5 h-5 mt-0.5 accent-[var(--g2)] shrink-0"
            />
            <span>
              ✔ These costs are complete. I will not charge students extra fees outside this breakdown.
            </span>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer text-[14px]">
            <input
              type="checkbox"
              checked={confirmVerificationTerms}
              onChange={(e) => setConfirmVerificationTerms(e.target.checked)}
              className="w-5 h-5 mt-0.5 accent-[var(--g2)] shrink-0"
            />
            <span>
              ✔ I understand the CampusNest team will visit to verify this property, and a referral fee applies on a successful rental.
            </span>
          </label>

          {formError && (
            <p className="text-[13px] font-semibold bg-[var(--pop)] text-[var(--pop-tx)] border-2 border-[var(--ln)] rounded-[14px] px-3 py-2">
              {formError}
            </p>
          )}

          <button type="submit" disabled={submitting} className="cn-btn w-full">
            {submitting ? 'Submitting...' : 'Submit for verification 🚀'}
          </button>
        </form>
      </section>
    );
  }

  // A6: Enquiries
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-[22px] font-semibold">Enquiries 💬</h1>
        <p className="text-[14px] text-[var(--mut)]">Students interested in your properties</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['all', 'All'],
          ['pending', 'New'],
          ['scheduled', 'Inspection set'],
          ['rented_confirmed', 'Rented'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setEnquiryFilter(key)}
            className={`cn-chip ${enquiryFilter === key ? 'cn-chip-active' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredEnquiries.length === 0 ? (
        <div className="cn-card text-center py-8 text-[14px] text-[var(--mut)]">
          No student enquiries in this filter.
        </div>
      ) : (
        <div
          className="grid gap-[14px]"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}
        >
          {filteredEnquiries.map((enq) => {
            const telHref = formatTelHref(enq.studentPhone);
            const waHref = formatWhatsAppUrl(enq.studentPhone);
            const channel = enq.interactionType || 'enquiry';
            const channelText =
              channel === 'call' ? '📞 Call' : channel === 'chat' ? '💬 Chat' : '📨 Enquiry';
            const tagLabel =
              enq.status === 'pending'
                ? '🆕 New'
                : enq.status === 'scheduled'
                  ? '📅 Inspection set'
                  : enq.status === 'rented_confirmed'
                    ? '✔ Rented confirmed'
                    : 'Not rented';
            return (
              <div key={enq.id} className="cn-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="cn-tag">{tagLabel}</span>
                  <span className="text-[12px] font-semibold text-[var(--mut)]">{channelText}</span>
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold">{enq.studentName}</h3>
                  <p className="text-[13px] text-[var(--mut)]">{enq.listingTitle}</p>
                </div>
                <p className="text-[14px] text-[var(--mut)]">
                  {enq.message || `Inspection: ${enq.preferredDay}, ${enq.preferredTime}`}
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  <a href={telHref} className="cn-btn-secondary text-[14px]">
                    📞 Call
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noreferrer"
                    className="cn-btn-secondary text-[14px]"
                  >
                    💬 WhatsApp
                  </a>
                </div>

                {enq.status !== 'rented_confirmed' && enq.status !== 'declined' && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={actionBusyId === enq.id}
                      onClick={async () => {
                        setActionBusyId(enq.id);
                        try {
                          await onUpdateEnquiryStatus(enq, 'rented_confirmed');
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="cn-btn text-[14px]"
                    >
                      Confirm rental
                    </button>
                    <button
                      type="button"
                      disabled={actionBusyId === enq.id}
                      onClick={async () => {
                        setActionBusyId(enq.id);
                        try {
                          await onUpdateEnquiryStatus(enq, 'declined');
                        } finally {
                          setActionBusyId(null);
                        }
                      }}
                      className="cn-btn-secondary text-[14px]"
                    >
                      Not rented
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="text-[13px] text-[var(--mut)]">
        Confirming marks the listing as rented. A referral fee applies to a successful rental, and the team will follow up with you.
      </p>
    </section>
  );
}
