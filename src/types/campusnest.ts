export type UserRole = 'student' | 'provider';
export type ProviderType = '' | 'landlord' | 'agent';
export type PropertyType =
  | 'Self-contain'
  | 'Single room'
  | 'Room and parlour'
  | 'Flat'
  | 'Shared room'
  | 'Mini flat'
  | 'Shared flat';
export type RentPeriod = 'year' | 'session' | 'semester' | 'month';
export type ListingStatus = 'verifying' | 'live' | 'rented';
export type EnquiryStatus = 'pending' | 'scheduled' | 'rented_confirmed' | 'declined';
export type InteractionType = 'enquiry' | 'call' | 'chat';
export type DoodleIllustration = 'bed' | 'reader' | 'couch' | 'house';

export const INSTITUTIONS = [
  'All institutions',
  'LASU',
  'YabaTech',
  'Unilag',
] as const;

export const PROPERTY_INSTITUTIONS = ['LASU', 'YabaTech', 'Unilag'] as const;

export const PROPERTY_TYPES: PropertyType[] = [
  'Self-contain',
  'Single room',
  'Room and parlour',
  'Shared room',
  'Flat',
];

export const SEARCH_FILTER_TYPES: PropertyType[] = [
  'Self-contain',
  'Single room',
  'Room and parlour',
  'Flat',
];

export const FACILITIES = [
  'Water supply',
  'Steady power',
  'Security',
  'Fenced compound',
  'Own bathroom',
  'Kitchen',
] as const;

export const VALIDATION_LIMITS = {
  idRegex: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  fullNameMin: 2,
  fullNameMax: 100,
  phoneMin: 7,
  phoneMax: 24,
  emailMin: 5,
  emailMax: 120,
  titleMin: 4,
  titleMax: 120,
  addressMin: 4,
  addressMax: 180,
  institutionMax: 80,
  areaMax: 100,
  messageMax: 500,
  commentMax: 500,
  maxFacilities: 8,
  maxPhotos: 6,
  maxVideoBytes: 50 * 1024 * 1024,
} as const;

export interface StudentPreferences {
  institution: string;
  preferredArea: string;
  minRent: number;
  maxRent: number;
  roomTypes: PropertyType[];
  mustHave: string[];
}

export interface UserProfile {
  uid: string;
  role: UserRole;
  providerType: ProviderType;
  fullName: string;
  phone: string;
  email: string;
  idDocType?: string;
  idNumber?: string;
  preferences?: StudentPreferences;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PropertyListing {
  id: string;
  providerId: string;
  providerName: string;
  providerRole: 'landlord' | 'agent';
  contactPhone?: string;
  illustration?: DoodleIllustration;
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
  status: ListingStatus;
  rentedByName?: string;
  rentedByPhone?: string;
  rentedByStudentId?: string;
  isCatalog?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InspectionEnquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  providerId: string;
  studentId: string;
  studentName: string;
  studentPhone: string;
  preferredDay: string;
  preferredTime: string;
  message: string;
  inspectionFee: number;
  status: EnquiryStatus;
  reviewSubmitted: boolean;
  interactionType?: InteractionType;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AccuracyReview {
  id: string;
  listingId: string;
  enquiryId: string;
  studentId: string;
  studentFirstName: string;
  accuracyScore: number;
  comment: string;
  tookRoom: boolean;
  serviceFeeAcknowledged: boolean;
  createdAt?: unknown;
}

export interface AdminInvite {
  email: string;
  label?: string;
  addedBy: string;
  createdAt?: unknown;
}

export const DEFAULT_PREFERENCES: StudentPreferences = {
  institution: 'All institutions',
  preferredArea: '',
  minRent: 0,
  maxRent: 0,
  roomTypes: [],
  mustHave: [],
};

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount || 0).toLocaleString('en-NG')}`;
}

export function formatTelHref(phone?: string): string {
  const cleaned = (phone || '').trim().replace(/[^0-9+]/g, '');
  if (!cleaned) return '';
  return `tel:${cleaned}`;
}

export function formatWhatsAppUrl(phone?: string, message?: string): string {
  let digits = (phone || '').replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = `234${digits.slice(1)}`;
  }
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
