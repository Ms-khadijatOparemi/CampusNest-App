import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User as FirebaseUser, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthSheet } from './components/AuthSheet';
import { DoodleWallpaper } from './components/DoodleWallpaper';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ConfettiBurst, ToastBanner } from './components/FeedbackEffects';
import { PreferencesView } from './components/PreferencesView';
import { ProviderPortal, ProviderScreenId } from './components/ProviderPortal';
import { RoomCard } from './components/RoomCard';
import {
  ConfirmRentalScreen,
  InspectionScreen,
  RoomDetailScreen,
} from './components/RoomFlowScreens';
import { StudentOnboardingScreen } from './components/StudentOnboardingScreen';
import { CATALOG_LISTINGS } from './data/catalogListings';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from './firebase';
import {
  AccuracyReview,
  DEFAULT_PREFERENCES,
  INSTITUTIONS,
  InspectionEnquiry,
  ListingStatus,
  PropertyListing,
  PropertyType,
  ProviderType,
  RentPeriod,
  SEARCH_FILTER_TYPES,
  StudentPreferences,
  UserProfile,
  UserRole,
  formatNaira,
} from './types/campusnest';

type ScreenId =
  | 's1'
  | 's2'
  | 's3'
  | 's4'
  | 's5'
  | 's6'
  | 'admin'
  | ProviderScreenId;

const VALID_SCREENS = new Set<ScreenId>([
  's1',
  's2',
  's3',
  's4',
  's5',
  's6',
  'admin',
  'a1',
  'a2',
  'a3',
  'a4',
  'a5',
  'a6',
]);

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

const STARTER_PROVIDER_LISTINGS: PropertyListing[] = [
  { ...CATALOG_LISTINGS[0], id: 'demo_prov_live_1', providerId: 'local_provider', status: 'live' },
  { ...CATALOG_LISTINGS[1], id: 'demo_prov_live_2', providerId: 'local_provider', status: 'live' },
  {
    ...CATALOG_LISTINGS[2],
    id: 'demo_prov_verifying_1',
    providerId: 'local_provider',
    status: 'verifying',
  },
  {
    ...CATALOG_LISTINGS[3],
    id: 'demo_prov_rented_1',
    providerId: 'local_provider',
    status: 'rented',
    roomsAvailable: 0,
    rentedByName: 'Kemi O.',
    rentedByPhone: '0809 551 2044',
    rentedByStudentId: 'demo_stu_4',
  },
];

const STARTER_PROVIDER_ENQUIRIES: InspectionEnquiry[] = [
  {
    id: 'demo_enq_1',
    listingId: 'demo_prov_live_1',
    listingTitle: CATALOG_LISTINGS[0].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_1',
    studentName: 'Tolu A.',
    studentPhone: '0803 412 8891',
    preferredDay: '2026-12-10',
    preferredTime: 'Morning',
    message: 'Hi, is this still available?',
    inspectionFee: 3000,
    status: 'pending',
    reviewSubmitted: false,
    interactionType: 'enquiry',
  },
  {
    id: 'demo_call_1',
    listingId: 'demo_prov_live_1',
    listingTitle: CATALOG_LISTINGS[0].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_5',
    studentName: 'Damilola S.',
    studentPhone: '0812 781 0043',
    preferredDay: '2026-12-09',
    preferredTime: 'Direct',
    message: 'Called to confirm borehole water schedule',
    inspectionFee: 3000,
    status: 'pending',
    reviewSubmitted: false,
    interactionType: 'call',
  },
  {
    id: 'demo_chat_1',
    listingId: 'demo_prov_live_1',
    listingTitle: CATALOG_LISTINGS[0].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_1',
    studentName: 'Tolu A.',
    studentPhone: '0803 412 8891',
    preferredDay: '2026-12-09',
    preferredTime: 'Direct',
    message: 'WhatsApp chat about inspection time',
    inspectionFee: 3000,
    status: 'pending',
    reviewSubmitted: false,
    interactionType: 'chat',
  },
  {
    id: 'demo_enq_2',
    listingId: 'demo_prov_live_2',
    listingTitle: CATALOG_LISTINGS[1].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_2',
    studentName: 'Chidi N.',
    studentPhone: '0814 902 1173',
    preferredDay: 'Saturday',
    preferredTime: 'Afternoon',
    message: 'Inspection: Saturday, afternoon',
    inspectionFee: 2000,
    status: 'scheduled',
    reviewSubmitted: false,
    interactionType: 'enquiry',
  },
  {
    id: 'demo_chat_2',
    listingId: 'demo_prov_live_2',
    listingTitle: CATALOG_LISTINGS[1].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_6',
    studentName: 'Zainab B.',
    studentPhone: '0805 219 4480',
    preferredDay: '2026-12-08',
    preferredTime: 'Direct',
    message: 'WhatsApp chat asking about move-in fees',
    inspectionFee: 2000,
    status: 'pending',
    reviewSubmitted: false,
    interactionType: 'chat',
  },
  {
    id: 'demo_enq_3',
    listingId: 'demo_prov_live_1',
    listingTitle: CATALOG_LISTINGS[0].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_3',
    studentName: 'Amina K.',
    studentPhone: '0706 334 5902',
    preferredDay: '2026-12-12',
    preferredTime: 'Afternoon',
    message: 'Did this student take the room?',
    inspectionFee: 3000,
    status: 'scheduled',
    reviewSubmitted: false,
    interactionType: 'enquiry',
  },
  {
    id: 'demo_enq_4',
    listingId: 'demo_prov_rented_1',
    listingTitle: CATALOG_LISTINGS[3].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_4',
    studentName: 'Kemi O.',
    studentPhone: '0809 551 2044',
    preferredDay: '2026-12-04',
    preferredTime: 'Morning',
    message: 'Confirmed inspection and paid move-in total',
    inspectionFee: 5000,
    status: 'rented_confirmed',
    reviewSubmitted: true,
    interactionType: 'enquiry',
  },
  {
    id: 'demo_call_2',
    listingId: 'demo_prov_rented_1',
    listingTitle: CATALOG_LISTINGS[3].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_4',
    studentName: 'Kemi O.',
    studentPhone: '0809 551 2044',
    preferredDay: '2026-12-03',
    preferredTime: 'Direct',
    message: 'Called provider directly',
    inspectionFee: 5000,
    status: 'rented_confirmed',
    reviewSubmitted: true,
    interactionType: 'call',
  },
  {
    id: 'demo_chat_3',
    listingId: 'demo_prov_rented_1',
    listingTitle: CATALOG_LISTINGS[3].title,
    providerId: 'local_provider',
    studentId: 'demo_stu_7',
    studentName: 'Ibrahim M.',
    studentPhone: '0703 884 1920',
    preferredDay: '2026-12-02',
    preferredTime: 'Direct',
    message: 'WhatsApp chat about apartment availability',
    inspectionFee: 5000,
    status: 'declined',
    reviewSubmitted: false,
    interactionType: 'chat',
  },
];

function CampusNestApp() {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('campusnest_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore
    }
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('campusnest_theme', next ? 'dark' : 'light');
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const toastTimer = useRef<number | null>(null);

  const triggerToast = useCallback((msg: string, withConfetti = false) => {
    setToastMessage(msg);
    if (withConfetti) {
      setConfettiKey((k) => k + 1);
    }
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [localSessionProfile, setLocalSessionProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('campusnest_local_profile_v1');
      if (saved) return JSON.parse(saved) as UserProfile;
    } catch {
      // Ignore
    }
    return null;
  });

  const [screen, setScreenState] = useState<ScreenId>(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace(/^#\/?/, '').toLowerCase() as ScreenId;
      if (VALID_SCREENS.has(h)) return h;
      const p = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() as ScreenId;
      if (VALID_SCREENS.has(p)) return p;
    }
    try {
      const saved = localStorage.getItem('campusnest_local_profile_v1');
      if (saved) return 's3';
    } catch {
      // Ignore
    }
    return 's1';
  });

  const navigate = useCallback((next: ScreenId) => {
    setScreenState(next);
    if (typeof window !== 'undefined') {
      if (window.location.hash.replace(/^#\/?/, '').toLowerCase() !== next) {
        window.location.hash = next;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onLocationChange = () => {
      const h = window.location.hash.replace(/^#\/?/, '').toLowerCase() as ScreenId;
      if (VALID_SCREENS.has(h)) {
        setScreenState(h);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      const p = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase() as ScreenId;
      if (VALID_SCREENS.has(p)) {
        setScreenState(p);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  const [preferences, setPreferences] = useState<StudentPreferences>(() => {
    try {
      const saved = localStorage.getItem('campusnest_prefs_v1');
      if (saved) return { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) };
    } catch {
      // Ignore
    }
    return DEFAULT_PREFERENCES;
  });

  const [localStudentEnquiries, setLocalStudentEnquiries] = useState<InspectionEnquiry[]>([]);
  const [localReviews, setLocalReviews] = useState<AccuracyReview[]>([]);
  const [localProviderListings, setLocalProviderListings] =
    useState<PropertyListing[]>(STARTER_PROVIDER_LISTINGS);
  const [localProviderEnquiries, setLocalProviderEnquiries] =
    useState<InspectionEnquiry[]>(STARTER_PROVIDER_ENQUIRIES);

  const [searchText, setSearchText] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<PropertyType | 'All'>('All');

  const [liveListings, setLiveListings] = useState<PropertyListing[]>([]);
  const [providerListings, setProviderListings] = useState<PropertyListing[]>([]);
  const [verifyingQueue, setVerifyingQueue] = useState<PropertyListing[]>([]);
  const [adminAllListings, setAdminAllListings] = useState<PropertyListing[]>([]);
  const [adminAllEnquiries, setAdminAllEnquiries] = useState<InspectionEnquiry[]>([]);
  const [adminAllReviews, setAdminAllReviews] = useState<AccuracyReview[]>([]);
  const [adminAllUsers, setAdminAllUsers] = useState<UserProfile[]>([]);
  const [studentEnquiries, setStudentEnquiries] = useState<InspectionEnquiry[]>([]);
  const [providerEnquiries, setProviderEnquiries] = useState<InspectionEnquiry[]>([]);
  const [reviews, setReviews] = useState<AccuracyReview[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  const [selectedRoom, setSelectedRoom] = useState<PropertyListing>(CATALOG_LISTINGS[0]);
  const [activeEnquiryId, setActiveEnquiryId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authDefaultRole, setAuthDefaultRole] = useState<UserRole>('student');
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Demo mode: any verified Google sign-in email can access the Admin Dashboard
  const isAdmin = Boolean(firebaseUser?.emailVerified);
  const activeProfile = userProfile ?? localSessionProfile;
  const hasStudentSession = Boolean(firebaseUser && userProfile) || Boolean(localSessionProfile);
  const providerSessionReady = Boolean(
    activeProfile && activeProfile.role === 'provider' && activeProfile.idNumber,
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let cancelled = false;
    const isTransientOffline = (err: unknown) => {
      const code = (err as { code?: string } | null)?.code;
      const msg = err instanceof Error ? err.message : String(err);
      return (
        code === 'unavailable' ||
        msg.includes('the client is offline') ||
        msg.includes('Could not reach Cloud Firestore')
      );
    };

    async function loadPublicCatalog() {
      setLoadingRooms(true);
      try {
        const liveQ = query(
          collection(db, 'listings'),
          where('status', '==', 'live'),
          limit(40),
        );
        const liveSnap = await getDocs(liveQ);
        if (!cancelled) {
          setLiveListings(liveSnap.docs.map((d) => d.data() as PropertyListing));
        }
      } catch (error) {
        if (!isTransientOffline(error)) {
          handleFirestoreError(error, OperationType.LIST, 'listings');
        }
      } finally {
        if (!cancelled) setLoadingRooms(false);
      }

      try {
        const revQ = query(
          collection(db, 'reviews'),
          where('tookRoom', '==', true),
          limit(50),
        );
        const revSnap = await getDocs(revQ);
        if (!cancelled) {
          setReviews(revSnap.docs.map((d) => d.data() as AccuracyReview));
        }
      } catch (error) {
        if (!isTransientOffline(error)) {
          handleFirestoreError(error, OperationType.LIST, 'reviews');
        }
      }
    }
    void loadPublicCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const uid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setUserProfile(null);
      setStudentEnquiries([]);
      setProviderEnquiries([]);
      setProviderListings([]);
      setVerifyingQueue([]);
      return;
    }

    const userRef = doc(db, 'users', uid);
    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setUserProfile(data);
          if (data.preferences) {
            setPreferences({ ...DEFAULT_PREFERENCES, ...data.preferences });
          }
        } else {
          setUserProfile(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      },
    );

    const studentEnqQ = query(
      collection(db, 'enquiries'),
      where('studentId', '==', uid),
      limit(30),
    );
    const unsubStudentEnq = onSnapshot(
      studentEnqQ,
      (snap) => {
        setStudentEnquiries(snap.docs.map((d) => d.data() as InspectionEnquiry));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'enquiries');
      },
    );

    const providerEnqQ = query(
      collection(db, 'enquiries'),
      where('providerId', '==', uid),
      limit(30),
    );
    const unsubProviderEnq = onSnapshot(
      providerEnqQ,
      (snap) => {
        setProviderEnquiries(snap.docs.map((d) => d.data() as InspectionEnquiry));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'enquiries');
      },
    );

    const providerListQ = query(
      collection(db, 'listings'),
      where('providerId', '==', uid),
      limit(30),
    );
    const unsubProviderList = onSnapshot(
      providerListQ,
      (snap) => {
        setProviderListings(snap.docs.map((d) => d.data() as PropertyListing));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'listings');
      },
    );

    return () => {
      unsubProfile();
      unsubStudentEnq();
      unsubProviderEnq();
      unsubProviderList();
    };
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setVerifyingQueue([]);
      setAdminAllListings([]);
      setAdminAllEnquiries([]);
      setAdminAllReviews([]);
      setAdminAllUsers([]);
      return;
    }

    const unsubListings = onSnapshot(
      query(collection(db, 'listings'), limit(100)),
      (snap) => {
        const docs = snap.docs.map((d) => d.data() as PropertyListing);
        setAdminAllListings(docs);
        setVerifyingQueue(docs.filter((item) => item.status === 'verifying'));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'listings');
      },
    );

    const unsubEnquiries = onSnapshot(
      query(collection(db, 'enquiries'), limit(100)),
      (snap) => {
        setAdminAllEnquiries(snap.docs.map((d) => d.data() as InspectionEnquiry));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'enquiries');
      },
    );

    const unsubReviews = onSnapshot(
      query(collection(db, 'reviews'), limit(100)),
      (snap) => {
        setAdminAllReviews(snap.docs.map((d) => d.data() as AccuracyReview));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      },
    );

    const unsubUsers = onSnapshot(
      query(collection(db, 'users'), limit(100)),
      (snap) => {
        setAdminAllUsers(snap.docs.map((d) => d.data() as UserProfile));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      },
    );

    return () => {
      unsubListings();
      unsubEnquiries();
      unsubReviews();
      unsubUsers();
    };
  }, [authReady, uid, isAdmin]);

  const combinedReviews = useMemo(
    () => [...localReviews, ...reviews],
    [localReviews, reviews],
  );

  const combinedStudentEnquiries = useMemo(
    () => (firebaseUser ? studentEnquiries : localStudentEnquiries),
    [firebaseUser, studentEnquiries, localStudentEnquiries],
  );

  const combinedProviderListings = useMemo(
    () =>
      firebaseUser
        ? providerListings.length > 0
          ? providerListings
          : localProviderListings
        : localProviderListings,
    [firebaseUser, providerListings, localProviderListings],
  );

  const combinedProviderEnquiries = useMemo(
    () =>
      firebaseUser
        ? providerEnquiries.length > 0
          ? providerEnquiries
          : localProviderEnquiries
        : localProviderEnquiries,
    [firebaseUser, providerEnquiries, localProviderEnquiries],
  );

  const allVerifiedRooms = useMemo(() => {
    const map = new Map<string, PropertyListing>();
    for (const item of liveListings) {
      map.set(item.id, item);
    }
    for (const item of CATALOG_LISTINGS) {
      if (!map.has(item.id)) map.set(item.id, item);
    }
    return Array.from(map.values());
  }, [liveListings]);

  const filteredRooms = useMemo(() => {
    const areaNeedle = preferences.preferredArea.trim().toLowerCase();
    const searchNeedle = searchText.trim().toLowerCase();

    return allVerifiedRooms.filter((room) => {
      if (
        preferences.institution !== 'All institutions' &&
        room.institution !== preferences.institution
      ) {
        return false;
      }
      if (areaNeedle && !room.address.toLowerCase().includes(areaNeedle)) {
        return false;
      }
      if (searchNeedle) {
        const hay = `${room.title} ${room.address} ${room.institution} ${room.propertyType}`.toLowerCase();
        if (!hay.includes(searchNeedle)) return false;
      }
      if (selectedTypeFilter !== 'All' && room.propertyType !== selectedTypeFilter) {
        return false;
      }
      if (
        preferences.roomTypes.length > 0 &&
        !preferences.roomTypes.includes(room.propertyType)
      ) {
        return false;
      }
      const annualRent =
        room.rentPeriod === 'month'
          ? room.rentAmount * 12
          : room.rentPeriod === 'semester'
            ? room.rentAmount * 2
            : room.rentAmount;
      if (preferences.minRent > 0 && annualRent < preferences.minRent) {
        return false;
      }
      if (preferences.maxRent > 0 && annualRent > preferences.maxRent) {
        return false;
      }
      if (
        preferences.mustHave.length > 0 &&
        !preferences.mustHave.every((req) => room.facilities.includes(req))
      ) {
        return false;
      }
      return true;
    });
  }, [allVerifiedRooms, preferences, searchText, selectedTypeFilter]);

  const reviewStatsByListing = useMemo(() => {
    const grouped = new Map<string, { count: number; total: number }>();
    for (const rev of combinedReviews) {
      const current = grouped.get(rev.listingId) ?? { count: 0, total: 0 };
      grouped.set(rev.listingId, {
        count: current.count + 1,
        total: current.total + rev.accuracyScore,
      });
    }
    const result = new Map<string, { count: number; avgScore: number }>();
    grouped.forEach((val, key) => {
      result.set(key, { count: val.count, avgScore: val.total / val.count });
    });
    return result;
  }, [combinedReviews]);

  const persistLocalProfile = (next: UserProfile | null) => {
    setLocalSessionProfile(next);
    try {
      if (next) {
        localStorage.setItem('campusnest_local_profile_v1', JSON.stringify(next));
      } else {
        localStorage.removeItem('campusnest_local_profile_v1');
      }
    } catch {
      // Ignore
    }
  };

  const handleGoogleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    persistLocalProfile(null);
    setAuthOpen(false);
    navigate('s1');
  };

  const handleSaveProfile = async (data: {
    role: UserRole;
    providerType: ProviderType;
    fullName: string;
    phone: string;
    email: string;
    idDocType?: string;
    idNumber?: string;
  }) => {
    const activeAuthUser = auth.currentUser ?? firebaseUser;
    const profilePayload: UserProfile = {
      uid: activeAuthUser?.uid ?? 'local_user',
      role: data.role,
      providerType: data.providerType,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      idDocType: data.idDocType ?? '',
      idNumber: data.idNumber ?? '',
      preferences,
    };
    persistLocalProfile(profilePayload);

    if (!activeAuthUser) return;
    const path = `users/${activeAuthUser.uid}`;
    const ref = doc(db, 'users', activeAuthUser.uid);
    try {
      const existingSnap = userProfile ? null : await getDoc(ref);
      const existsInDb = Boolean(userProfile || existingSnap?.exists());
      if (existsInDb) {
        await updateDoc(ref, {
          role: data.role,
          providerType: data.providerType,
          fullName: data.fullName,
          phone: data.phone,
          email: data.email,
          idDocType: data.idDocType ?? '',
          idNumber: data.idNumber ?? '',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          uid: activeAuthUser.uid,
          role: data.role,
          providerType: data.providerType,
          fullName: data.fullName,
          phone: data.phone,
          email: data.email,
          idDocType: data.idDocType ?? '',
          idNumber: data.idNumber ?? '',
          preferences,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleCompleteStudentAuth = async (payload: {
    mode: 'signup' | 'login';
    fullName: string;
    phone: string;
    email: string;
  }) => {
    await handleSaveProfile({
      role: 'student',
      providerType: '',
      fullName: payload.fullName,
      phone: payload.phone,
      email: payload.email,
    });
    if (payload.mode === 'signup') {
      triggerToast('Welcome to CampusNest! 🎓', true);
      navigate('s2');
    } else {
      triggerToast('Welcome back 👋');
      navigate('s3');
    }
  };

  const handleCompleteProviderOnboarding = async (payload: {
    mode: 'signup' | 'login';
    providerType: 'landlord' | 'agent';
    fullName: string;
    phone: string;
    email: string;
    idDocType: string;
    idNumber: string;
  }) => {
    await handleSaveProfile({
      role: 'provider',
      providerType: payload.providerType,
      fullName: payload.fullName,
      phone: payload.phone,
      email: payload.email,
      idDocType: payload.idDocType,
      idNumber: payload.idNumber,
    });
    triggerToast('Account created 🔑');
    navigate('a2');
  };

  const handleSavePreferences = async (nextPrefs: StudentPreferences) => {
    setPreferences(nextPrefs);
    try {
      localStorage.setItem('campusnest_prefs_v1', JSON.stringify(nextPrefs));
    } catch {
      // Ignore
    }

    if (firebaseUser && userProfile) {
      setSavingPrefs(true);
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          preferences: nextPrefs,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } finally {
        setSavingPrefs(false);
      }
    }
  };

  const handleRecordDirectContact = (payload: {
    listing: PropertyListing;
    channel: 'call' | 'chat';
  }) => {
    const contactId = makeSafeId(payload.channel === 'call' ? 'call' : 'chat');
    const studentName = (activeProfile?.fullName || 'Student guest').slice(0, 100);
    const studentPhone = (activeProfile?.phone || '08000000000').slice(0, 24);
    const todayIso = new Date().toISOString().split('T')[0];
    const message =
      payload.channel === 'call'
        ? 'Called provider directly'
        : 'Started WhatsApp chat';

    const newItem: InspectionEnquiry = {
      id: contactId,
      listingId: payload.listing.id,
      listingTitle: payload.listing.title.slice(0, 120),
      providerId: payload.listing.providerId,
      studentId: firebaseUser?.uid ?? 'local_user',
      studentName,
      studentPhone,
      preferredDay: todayIso,
      preferredTime: 'Direct',
      message,
      inspectionFee: payload.listing.inspectionFee,
      status: 'pending',
      reviewSubmitted: false,
      interactionType: payload.channel,
    };

    if (firebaseUser && userProfile) {
      void setDoc(doc(db, 'enquiries', contactId), {
        ...newItem,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, `enquiries/${contactId}`);
      });
    } else {
      setLocalStudentEnquiries((prev) => [newItem, ...prev]);
      setLocalProviderEnquiries((prev) => [newItem, ...prev]);
    }
  };

  const handleSubmitEnquiry = async (payload: {
    listing: PropertyListing;
    preferredDay: string;
    preferredTime: string;
    message: string;
  }): Promise<string> => {
    const enquiryId = makeSafeId('enq');
    const studentName = (activeProfile?.fullName || 'Student').slice(0, 100);
    const studentPhone = (activeProfile?.phone || '08000000000').slice(0, 24);

    if (firebaseUser && userProfile) {
      const path = `enquiries/${enquiryId}`;
      try {
        await setDoc(doc(db, 'enquiries', enquiryId), {
          id: enquiryId,
          listingId: payload.listing.id,
          listingTitle: payload.listing.title.slice(0, 120),
          providerId: payload.listing.providerId,
          studentId: firebaseUser.uid,
          studentName,
          studentPhone,
          preferredDay: payload.preferredDay.slice(0, 40),
          preferredTime: payload.preferredTime.slice(0, 40),
          message: payload.message.slice(0, 500),
          inspectionFee: payload.listing.inspectionFee,
          status: 'pending',
          reviewSubmitted: false,
          interactionType: 'enquiry',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      const localItem: InspectionEnquiry = {
        id: enquiryId,
        listingId: payload.listing.id,
        listingTitle: payload.listing.title,
        providerId: payload.listing.providerId,
        studentId: 'local_user',
        studentName,
        studentPhone,
        preferredDay: payload.preferredDay,
        preferredTime: payload.preferredTime,
        message: payload.message,
        inspectionFee: payload.listing.inspectionFee,
        status: 'pending',
        reviewSubmitted: false,
        interactionType: 'enquiry',
      };
      setLocalStudentEnquiries((prev) => [localItem, ...prev]);
      setLocalProviderEnquiries((prev) => [localItem, ...prev]);
    }

    triggerToast('Enquiry sent! Expect a call soon 📞', true);
    navigate('s3');
    return enquiryId;
  };

  const handleSubmitRentalReview = async (payload: {
    listing: PropertyListing;
    accuracyScore: number;
    comment: string;
  }) => {
    const reviewId = makeSafeId('rev');
    const firstName = (activeProfile?.fullName || 'Student').split(' ')[0] || 'Student';
    const matchingEnquiry =
      combinedStudentEnquiries.find((e) => e.id === activeEnquiryId) ||
      combinedStudentEnquiries.find((e) => e.listingId === payload.listing.id && !e.reviewSubmitted);

    if (firebaseUser && userProfile && matchingEnquiry) {
      try {
        await setDoc(doc(db, 'reviews', reviewId), {
          id: reviewId,
          listingId: payload.listing.id,
          enquiryId: matchingEnquiry.id,
          studentId: firebaseUser.uid,
          studentFirstName: firstName.slice(0, 50),
          accuracyScore: payload.accuracyScore,
          comment: payload.comment.slice(0, 500),
          tookRoom: true,
          serviceFeeAcknowledged: true,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'enquiries', matchingEnquiry.id), {
          reviewSubmitted: true,
          status: 'rented_confirmed',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `reviews/${reviewId}`);
      }
    } else if (matchingEnquiry) {
      setLocalStudentEnquiries((prev) =>
        prev.map((item) =>
          item.id === matchingEnquiry.id
            ? { ...item, reviewSubmitted: true, status: 'rented_confirmed' }
            : item,
        ),
      );
      setLocalProviderEnquiries((prev) =>
        prev.map((item) =>
          item.id === matchingEnquiry.id
            ? { ...item, reviewSubmitted: true, status: 'rented_confirmed' }
            : item,
        ),
      );
    }

    setLocalProviderListings((prev) =>
      prev.map((l) =>
        l.id === payload.listing.id
          ? {
              ...l,
              status: 'rented',
              roomsAvailable: 0,
              rentedByName: activeProfile?.fullName || firstName,
              rentedByPhone: activeProfile?.phone || '',
              rentedByStudentId: firebaseUser?.uid ?? 'local_user',
            }
          : l,
      ),
    );

    setLocalReviews((prev) => [
      {
        id: reviewId,
        listingId: payload.listing.id,
        enquiryId: matchingEnquiry?.id ?? makeSafeId('enq'),
        studentId: firebaseUser?.uid ?? 'local_user',
        studentFirstName: firstName,
        accuracyScore: payload.accuracyScore,
        comment: payload.comment,
        tookRoom: true,
        serviceFeeAcknowledged: true,
      },
      ...prev,
    ]);
    triggerToast('Rental confirmed! Welcome home 🏡', true);
    navigate('s3');
  };

  const handleCreateListing = async (payload: {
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
  }) => {
    const listingId = makeSafeId('room');
    const firestoreListing: PropertyListing = {
      id: listingId,
      providerId: firebaseUser?.uid ?? 'local_provider',
      providerName: (activeProfile?.fullName || 'Provider').slice(0, 100),
      providerRole: activeProfile?.providerType === 'agent' ? 'agent' : 'landlord',
      ...(activeProfile?.phone ? { contactPhone: activeProfile.phone.slice(0, 24) } : {}),
      title: payload.title,
      propertyType: payload.propertyType,
      address: payload.address,
      institution: payload.institution,
      walkMinutes: payload.walkMinutes,
      roomsAvailable: payload.roomsAvailable,
      facilities: payload.facilities.slice(0, 8),
      photos: payload.photos.slice(0, 6),
      hasWalkthroughVideo: payload.hasWalkthroughVideo,
      rentAmount: payload.rentAmount,
      rentPeriod: payload.rentPeriod,
      agencyFee: payload.agencyFee,
      agreementFee: payload.agreementFee,
      cautionFee: payload.cautionFee,
      serviceCharge: payload.serviceCharge,
      inspectionFee: payload.inspectionFee,
      totalMoveIn: payload.totalMoveIn,
      status: 'verifying',
    };

    if (firebaseUser && userProfile) {
      const path = `listings/${listingId}`;
      try {
        await setDoc(doc(db, 'listings', listingId), {
          ...firestoreListing,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      setLocalProviderListings((prev) => [
        {
          ...firestoreListing,
          videoUrl: payload.videoUrl,
          videoFileName: payload.videoFileName,
        },
        ...prev,
      ]);
    }
    triggerToast('Submitted! We will visit to verify 🔎', true);
  };

  const handleUpdateEnquiryStatus = async (
    enquiry: InspectionEnquiry,
    nextStatus: 'scheduled' | 'rented_confirmed' | 'declined',
  ) => {
    if (firebaseUser && userProfile && !enquiry.id.startsWith('demo_')) {
      try {
        await updateDoc(doc(db, 'enquiries', enquiry.id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        if (nextStatus === 'rented_confirmed' && !enquiry.listingId.startsWith('catalog_')) {
          const listing =
            providerListings.find((l) => l.id === enquiry.listingId) ||
            adminAllListings.find((l) => l.id === enquiry.listingId);
          if (listing && listing.status === 'live') {
            await updateDoc(doc(db, 'listings', listing.id), {
              status: 'rented',
              roomsAvailable: 0,
              rentedByName: enquiry.studentName.slice(0, 100),
              rentedByPhone: enquiry.studentPhone.slice(0, 24),
              rentedByStudentId: enquiry.studentId.slice(0, 128),
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiry.id}`);
      }
    } else {
      setLocalProviderEnquiries((prev) =>
        prev.map((item) => (item.id === enquiry.id ? { ...item, status: nextStatus } : item)),
      );
      if (nextStatus === 'rented_confirmed') {
        setLocalProviderListings((prev) =>
          prev.map((l) =>
            l.id === enquiry.listingId
              ? {
                  ...l,
                  status: 'rented',
                  roomsAvailable: 0,
                  rentedByName: enquiry.studentName,
                  rentedByPhone: enquiry.studentPhone,
                  rentedByStudentId: enquiry.studentId,
                }
              : l,
          ),
        );
      }
    }
    if (nextStatus === 'rented_confirmed') {
      triggerToast('Marked as rented 🎉 We will follow up', true);
    } else {
      triggerToast('Noted, thanks 💪');
    }
  };

  const handleMarkListingRented = async (
    listing: PropertyListing,
    renter?: {
      studentName: string;
      studentPhone?: string;
      studentId?: string;
      enquiryId?: string;
    },
  ) => {
    const cleanName = (renter?.studentName || '').trim().slice(0, 100);
    const cleanPhone = (renter?.studentPhone || '').trim().slice(0, 24);
    const cleanStudentId = (renter?.studentId || '').trim().slice(0, 128);

    if (firebaseUser && userProfile && !listing.id.startsWith('demo_')) {
      try {
        await updateDoc(doc(db, 'listings', listing.id), {
          status: 'rented',
          roomsAvailable: 0,
          ...(cleanName ? { rentedByName: cleanName } : {}),
          ...(cleanPhone ? { rentedByPhone: cleanPhone } : {}),
          ...(cleanStudentId ? { rentedByStudentId: cleanStudentId } : {}),
          updatedAt: serverTimestamp(),
        });
        if (renter?.enquiryId && !renter.enquiryId.startsWith('demo_')) {
          await updateDoc(doc(db, 'enquiries', renter.enquiryId), {
            status: 'rented_confirmed',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `listings/${listing.id}`);
      }
    } else {
      setLocalProviderListings((prev) =>
        prev.map((l) =>
          l.id === listing.id
            ? {
                ...l,
                status: 'rented',
                roomsAvailable: 0,
                ...(cleanName ? { rentedByName: cleanName } : {}),
                ...(cleanPhone ? { rentedByPhone: cleanPhone } : {}),
                ...(cleanStudentId ? { rentedByStudentId: cleanStudentId } : {}),
              }
            : l,
        ),
      );
      if (renter?.enquiryId) {
        setLocalProviderEnquiries((prev) =>
          prev.map((item) =>
            item.id === renter.enquiryId ? { ...item, status: 'rented_confirmed' } : item,
          ),
        );
      }
    }
    triggerToast('Marked as rented 🎉 We will follow up', true);
  };

  const handleAdminApproveListing = async (listing: PropertyListing) => {
    await handleAdminUpdateListingStatus(listing, 'live');
  };

  const handleAdminUpdateListingStatus = async (
    listing: PropertyListing,
    nextStatus: ListingStatus,
  ) => {
    try {
      await updateDoc(doc(db, 'listings', listing.id), {
        status: nextStatus,
        ...(nextStatus === 'rented' ? { roomsAvailable: 0 } : {}),
        updatedAt: serverTimestamp(),
      });
      if (nextStatus === 'live') {
        setLiveListings((prev) =>
          prev.some((l) => l.id === listing.id)
            ? prev.map((l) => (l.id === listing.id ? { ...l, status: 'live' } : l))
            : [{ ...listing, status: 'live' }, ...prev],
        );
        triggerToast('Property is now live ✔', true);
      } else if (nextStatus === 'verifying') {
        setLiveListings((prev) => prev.filter((l) => l.id !== listing.id));
        triggerToast('Moved back to verification');
      } else {
        setLiveListings((prev) => prev.filter((l) => l.id !== listing.id));
        triggerToast('Marked as rented ✔');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `listings/${listing.id}`);
    }
  };

  const handleAdminDeleteListing = async (listing: PropertyListing) => {
    try {
      await deleteDoc(doc(db, 'listings', listing.id));
      setLiveListings((prev) => prev.filter((l) => l.id !== listing.id));
      triggerToast('Property removed');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `listings/${listing.id}`);
    }
  };

  const openProfile = (role: UserRole) => {
    setAuthDefaultRole(role);
    setAuthOpen(true);
  };

  const isProviderScreen = /^a[1-6]$/.test(screen);
  const isAdminScreen = screen === 'admin';

  return (
    <div className="relative min-h-screen">
      <DoodleWallpaper />
      <ConfettiBurst burstKey={confettiKey} />
      <ToastBanner message={toastMessage} />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Top bar matching Part 6 (.top) */}
        <header className="w-full max-w-[760px] mx-auto px-4 pt-4 pb-1 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              navigate(
                isAdminScreen
                  ? 'admin'
                  : isProviderScreen
                    ? 'a2'
                    : hasStudentSession
                      ? 's3'
                      : 's1',
              )
            }
            className="flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span aria-hidden="true" className="text-xl">🏠</span>
            <span className="cn-logo">CampusNest</span>
          </button>

          <div className="ml-auto flex items-center gap-2">
            {activeProfile && !isAdminScreen && (
              <button
                type="button"
                onClick={() => openProfile(isProviderScreen ? 'provider' : 'student')}
                aria-label="View profile"
                className="cn-chip min-h-[44px] py-1 px-3 text-[13px]"
              >
                👤 {activeProfile.fullName.split(' ')[0]}
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="min-h-[44px] min-w-[44px] rounded-full border-2 border-[var(--ln)] bg-[var(--card)] text-[var(--tx)] flex items-center justify-center text-base cursor-pointer"
            >
              🌗
            </button>
          </div>
        </header>

        {/* Centered 760px Content Column */}
        <main
          className={`flex-1 w-full max-w-[760px] mx-auto px-4 pt-3 ${
            isAdminScreen ? 'pb-8' : 'pb-[110px]'
          }`}
        >
          {screen === 's1' && (
            <StudentOnboardingScreen
              firebaseUser={firebaseUser}
              activeProfile={activeProfile}
              enquiries={combinedStudentEnquiries}
              initialFullName={activeProfile?.fullName}
              initialPhone={activeProfile?.phone}
              initialEmail={activeProfile?.email}
              onCompleteStudentAuth={handleCompleteStudentAuth}
              onGoogleQuickContinue={async (enteredPhone) => {
                await handleGoogleSignIn();
                const currentUser = auth.currentUser;
                if (enteredPhone && currentUser) {
                  const display = currentUser.displayName?.trim() || '';
                  await handleSaveProfile({
                    role: 'student',
                    providerType: '',
                    fullName: display.length >= 2 ? display.slice(0, 100) : 'CampusNest Student',
                    phone: enteredPhone.slice(0, 24),
                    email: (currentUser.email || 'student@campusnest.app').slice(0, 120),
                  });
                }
                triggerToast('Welcome to CampusNest! 🎓', true);
                navigate('s2');
              }}
              onOpenProfileModal={() => openProfile('student')}
              onSignOut={handleSignOut}
              onSwitchToProviders={() => navigate(providerSessionReady ? 'a2' : 'a1')}
              onGoToReviewFromEnquiry={(enq) => {
                const match =
                  allVerifiedRooms.find((r) => r.id === enq.listingId) || CATALOG_LISTINGS[0];
                setSelectedRoom(match);
                setActiveEnquiryId(enq.id);
                navigate('s6');
              }}
            />
          )}

          {screen === 's2' && (
            <PreferencesView
              initialPreferences={preferences}
              saving={savingPrefs}
              onSave={async (nextPrefs) => {
                await handleSavePreferences(nextPrefs);
                navigate('s3');
              }}
            />
          )}

          {screen === 's3' && (
            <section className="space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <h1 className="text-[22px] font-semibold">Verified rooms ✅</h1>
                  <p className="text-[14px] text-[var(--mut)]">
                    Near your institution
                    {preferences.institution !== 'All institutions'
                      ? ` · ${preferences.institution}`
                      : ''}
                    {preferences.maxRent > 0 ? ` · Max ${formatNaira(preferences.maxRent)}/yr` : ''}
                  </p>
                </div>
                <select
                  aria-label="Filter by institution"
                  value={preferences.institution}
                  onChange={(e) =>
                    void handleSavePreferences({ ...preferences, institution: e.target.value })
                  }
                  className="min-h-[44px] px-3 rounded-[14px] border-2 border-[var(--ln)] bg-[var(--card)] text-[14px] font-medium"
                >
                  {INSTITUTIONS.map((inst) => (
                    <option key={inst} value={inst}>
                      {inst}
                    </option>
                  ))}
                  <option value="coming-soon" disabled>
                    Other institutions coming
                  </option>
                </select>
              </div>

              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search street, area, or school..."
                className="cn-input"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTypeFilter('All')}
                  className={`cn-chip ${selectedTypeFilter === 'All' ? 'cn-chip-active' : ''}`}
                >
                  All
                </button>
                {SEARCH_FILTER_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedTypeFilter(type)}
                    className={`cn-chip ${selectedTypeFilter === type ? 'cn-chip-active' : ''}`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <b className="block text-[14px] font-semibold tabular-nums">
                {filteredRooms.length} verified listings
              </b>

              {loadingRooms ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[14px]">
                  {[1, 2].map((n) => (
                    <div key={n} className="cn-card h-64 animate-pulse" />
                  ))}
                </div>
              ) : filteredRooms.length === 0 ? (
                <div className="cn-card text-center space-y-3 py-8">
                  <p className="text-[16px] font-semibold">No verified rooms match those filters</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText('');
                      setSelectedTypeFilter('All');
                      void handleSavePreferences(DEFAULT_PREFERENCES);
                    }}
                    className="cn-btn"
                  >
                    Show all verified listings
                  </button>
                </div>
              ) : (
                <div
                  className="grid gap-[14px]"
                  style={{
                    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  }}
                >
                  {filteredRooms.map((room) => (
                    <RoomCard
                      key={room.id}
                      listing={room}
                      reviewSummary={reviewStatsByListing.get(room.id)}
                      onSelect={(picked) => {
                        setSelectedRoom(picked);
                        navigate('s4');
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {screen === 's4' && (
            <RoomDetailScreen
              listing={selectedRoom}
              reviews={combinedReviews}
              onBack={() => navigate('s3')}
              onContactProvider={() => navigate('s5')}
              onTookThisRoom={() => navigate('s6')}
            />
          )}

          {screen === 's5' && (
            <InspectionScreen
              listing={selectedRoom}
              hasStudentSession={hasStudentSession}
              onBack={() => navigate('s4')}
              onRequireSignIn={() => navigate('s1')}
              onRecordDirectContact={handleRecordDirectContact}
              onSubmitEnquiry={handleSubmitEnquiry}
            />
          )}

          {screen === 's6' && (
            <ConfirmRentalScreen
              listing={selectedRoom}
              hasStudentSession={hasStudentSession}
              onBack={() => navigate('s4')}
              onRequireSignIn={() => navigate('s1')}
              onConfirmRental={async ({ accuracyScore, comment }) => {
                await handleSubmitRentalReview({
                  listing: selectedRoom,
                  accuracyScore,
                  comment,
                });
              }}
              onStillSearching={() => navigate('s3')}
            />
          )}

          {isProviderScreen && (
            <ProviderPortal
              screen={screen as ProviderScreenId}
              onNavigate={(next) => navigate(next)}
              isAdmin={isAdmin}
              userProfile={activeProfile}
              providerSessionReady={providerSessionReady}
              providerListings={combinedProviderListings}
              providerEnquiries={combinedProviderEnquiries}
              reviews={combinedReviews}
              verifyingQueue={verifyingQueue}
              onCompleteProviderOnboarding={handleCompleteProviderOnboarding}
              onCreateListing={handleCreateListing}
              onSaveDraft={() => triggerToast('Draft saved ✏️')}
              onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
              onMarkListingRented={handleMarkListingRented}
              onAdminApproveListing={handleAdminApproveListing}
            />
          )}
          {screen === 'admin' && (
            <AdminDashboard
              isAdmin={isAdmin}
              signedInEmail={firebaseUser?.email}
              signedInName={firebaseUser?.displayName}
              listings={adminAllListings}
              enquiries={adminAllEnquiries}
              reviews={adminAllReviews}
              users={adminAllUsers}
              onSignInAdminWithGoogle={handleGoogleSignIn}
              onSignOutAdmin={async () => {
                if (firebaseUser) {
                  await signOut(auth);
                }
                persistLocalProfile(null);
              }}
              onBackToApp={() => navigate(hasStudentSession ? 's3' : 's1')}
              onUpdateListingStatus={handleAdminUpdateListingStatus}
              onDeleteListing={handleAdminDeleteListing}
              onUpdateEnquiryStatus={handleUpdateEnquiryStatus}
            />
          )}
        </main>

        {/* Role-Based Fixed Bottom Nav matching Part 2 & Part 6 (hidden on admin route) */}
        {!isAdminScreen && (
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-[var(--ln)] bg-[var(--card)] backdrop-blur-md pb-safe"
          >
            <div className="w-full max-w-[760px] mx-auto px-3 pt-2 flex justify-center gap-1.5">
              {(isProviderScreen
                ? ([
                    ['a2', '🏘️', 'Listings'],
                    ['a6', '💬', 'Enquiries'],
                    ['a3', '➕', 'Add'],
                  ] as const)
                : ([
                    ['s3', '🔍', 'Search'],
                    ['s2', '🎯', 'Prefs'],
                    ['s1', '👤', 'Account'],
                  ] as const)
              ).map(([target, emoji, label]) => {
                const active = screen === target;
                return (
                  <button
                    key={target}
                    type="button"
                    onClick={() => navigate(target)}
                    className={`flex-1 max-w-[160px] min-h-[48px] rounded-[16px] px-1.5 py-1 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--pop)] text-[var(--pop-tx)] outline-2 outline-[var(--ln)]'
                        : 'text-[var(--tx)]'
                    }`}
                  >
                    <span aria-hidden="true" className="text-[20px] leading-tight block">
                      {emoji}
                    </span>
                    <span className="text-[11px] font-medium">{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>

      {/* Profile Sheet */}
      <AuthSheet
        key={`${authOpen}-${firebaseUser?.uid ?? 'anon'}-${authDefaultRole}-${activeProfile?.role ?? 'none'}`}
        open={authOpen}
        firebaseUser={firebaseUser}
        profile={activeProfile}
        defaultRole={authDefaultRole}
        onClose={() => setAuthOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onSaveProfile={async (data) => {
          await handleSaveProfile(data);
          triggerToast('Profile updated ✔');
        }}
        onEditPreferences={() => {
          setAuthOpen(false);
          navigate('s2');
        }}
        onSignOut={handleSignOut}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CampusNestApp />
    </ErrorBoundary>
  );
}
