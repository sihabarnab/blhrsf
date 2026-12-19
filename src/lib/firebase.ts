import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  onSnapshot,
  query,
  where,
  limit,
  getDocFromServer,
  updateDoc,
  deleteDoc,
  writeBatch,
  Firestore
} from 'firebase/firestore';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { LegalAidCase, CommitteeMember, MembershipApplication } from '../types';

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with custom database ID if present, otherwise default
export const db: Firestore = getFirestore(
  app,
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : undefined
);

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Validate Firestore connection on boot
 */
export async function testFirebaseConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or initializing. Local cache active.');
    }
    return false;
  }
}

// Auto-run non-blocking connection check on import
testFirebaseConnection().catch(() => {
  // Non-fatal startup check
});

export interface FirebaseApplicationPayload {
  trackingNumber: string;
  fullName: string;
  fatherOrHusbandName: string;
  nidOrBirthReg: string;
  phone: string;
  email?: string;
  division: string;
  district: string;
  upazila: string;
  incidentDate?: string;
  caseCategory: string;
  briefDescription: string;
  reliefSought?: string;
  monthlyIncome?: string;
  status: 'submitted' | 'under_review' | 'assigned' | 'in_court' | 'resolved' | 'rejected';
  createdAt: string;
}

export interface FirebaseCaseRecord {
  trackingNumber: string;
  title: string;
  applicantName?: string;
  district: string;
  category: string;
  status: 'submitted' | 'under_review' | 'investigation' | 'in_court' | 'resolved' | 'closed';
  hearingDate?: string;
  assignedLawyer?: string;
  summary?: string;
  lastUpdated: string;
}

export interface FirebaseDonationRecord {
  id?: string;
  donorName: string;
  amount: number;
  paymentMethod: string;
  createdAt: string;
  phone?: string;
  email?: string;
  transactionId?: string;
  purpose?: string;
}

const VALID_CASE_STATUSES: FirebaseCaseRecord['status'][] = [
  'submitted',
  'under_review',
  'investigation',
  'in_court',
  'resolved',
  'closed',
];

const VALID_MEMBER_STATUSES = ['active', 'honorary', 'leave', 'removed', 'inactive'];

/**
 * Convert Firestore Case record to frontend LegalAidCase type
 */
export function mapFirestoreToLegalAidCase(data: Record<string, any>): LegalAidCase {
  const statusMap: Record<string, LegalAidCase['status']> = {
    submitted: 'Received',
    Received: 'Received',
    under_review: 'Under Review',
    'Under Review': 'Under Review',
    investigation: 'Under Review',
    assigned: 'Lawyer Assigned',
    'Lawyer Assigned': 'Lawyer Assigned',
    in_court: 'Court Filing / Salish',
    'Court Filing / Salish': 'Court Filing / Salish',
    resolved: 'Resolved',
    Resolved: 'Resolved',
    closed: 'Resolved',
  };

  return {
    trackingId: data.trackingNumber || data.trackingId || 'BLHRSF-UNKNOWN',
    submittedAt: data.createdAt || data.submittedAt || data.lastUpdated || new Date().toISOString(),
    category: data.caseCategory || data.category || 'legal_aid_access',
    victimName: data.fullName || data.applicantName || data.victimName || 'Confidential Citizen',
    complainantName: data.fullName || data.complainantName || data.applicantName || data.victimName || 'Confidential Citizen',
    phone: data.phone || '',
    district: data.district || 'ঢাকা',
    division: data.division || 'ঢাকা',
    incidentDate: data.incidentDate || '',
    incidentDescription: data.summary || data.briefDescription || data.incidentDescription || '',
    urgency: data.urgency || 'high',
    status: statusMap[data.status] || 'Received',
    assignedAdvocate: data.assignedLawyer || data.assignedAdvocate || 'বিভাগীয় লিগ্যাল এইড প্যানেল আইনজীবী নিয়োগের প্রক্রিয়াধীন',
    courtName: data.courtName || `${data.district || 'ঢাকা'} জেলা জজ আদালত / ট্রাইব্যুনাল`,
    nextUpdate: data.hearingDate
      ? `পরবর্তী শুনানির তারিখ: ${data.hearingDate}`
      : data.nextUpdate || 'আবেদনটি কেন্দ্রীয় লিগ্যাল টিম পর্যালোচনা করছে',
    isConfidential: true,
  };
}

/**
 * Atomically submit Legal Aid Application + Public Case Tracking record to Firebase Firestore
 */
export async function submitLegalAidApplicationToFirebase(
  application: FirebaseApplicationPayload,
  initialCase: LegalAidCase
): Promise<{ success: boolean; trackingId: string }> {
  const cleanId = application.trackingNumber.replace(/[^a-zA-Z0-9_\-]/g, '');

  try {
    const batch = writeBatch(db);

    const cleanedApp = Object.fromEntries(
      Object.entries({
        ...application,
        trackingNumber: cleanId,
        status: 'submitted' as const,
      }).filter(([, value]) => value !== undefined && value !== '')
    );

    const appDocRef = doc(db, 'legalAidApplications', cleanId);
    batch.set(appDocRef, cleanedApp);

    const caseDocRef = doc(db, 'cases', cleanId);
    batch.set(caseDocRef, {
      trackingNumber: cleanId,
      title: `${application.caseCategory} - ${application.district}`.slice(0, 250),
      applicantName: application.fullName.slice(0, 150),
      district: application.district.slice(0, 50),
      category: application.caseCategory.slice(0, 100),
      status: 'submitted',
      assignedLawyer: (initialCase.assignedAdvocate || 'Under Assignment').slice(0, 150),
      summary: application.briefDescription.substring(0, 300),
      lastUpdated: new Date().toISOString(),
    });

    await batch.commit();
    return { success: true, trackingId: cleanId };
  } catch (error) {
    console.warn('Firestore application write fallback:', buildFirestoreErrorInfo(error, OperationType.WRITE, `legalAidApplications/${cleanId}`));
    return { success: false, trackingId: cleanId };
  }
}

/**
 * Fetch a single case by Tracking ID from Firestore
 */
export async function getCaseByTrackingIdFromFirebase(trackingId: string): Promise<LegalAidCase | null> {
  const cleanId = trackingId.trim().toUpperCase().replace(/[^a-zA-Z0-9_\-]/g, '');
  if (!cleanId) return null;

  try {
    const caseDocRef = doc(db, 'cases', cleanId);
    const snap = await getDoc(caseDocRef);
    if (snap.exists()) {
      return mapFirestoreToLegalAidCase(snap.data());
    }

    const altId = trackingId.trim().replace(/[^a-zA-Z0-9_\-]/g, '');
    if (altId && altId !== cleanId) {
      const altSnap = await getDoc(doc(db, 'cases', altId));
      if (altSnap.exists()) {
        return mapFirestoreToLegalAidCase(altSnap.data());
      }
    }
  } catch (error) {
    console.warn('Error fetching case from Firestore:', buildFirestoreErrorInfo(error, OperationType.GET, `cases/${cleanId}`));
  }
  return null;
}

/**
 * Fetch all Cases from Firestore (status-bounded query matching security rules)
 */
export async function fetchAllCasesFromFirebase(): Promise<FirebaseCaseRecord[]> {
  try {
    const casesCol = collection(db, 'cases');
    const q = query(casesCol, where('status', 'in', VALID_CASE_STATUSES), limit(100));
    const snap = await getDocs(q);
    const results: FirebaseCaseRecord[] = [];
    snap.forEach((docSnap) => {
      results.push(docSnap.data() as FirebaseCaseRecord);
    });
    return results;
  } catch (error) {
    console.warn('Failed to fetch cases from Firestore:', buildFirestoreErrorInfo(error, OperationType.LIST, 'cases'));
    return [];
  }
}

/**
 * Update a Case in Firestore (Admin Action)
 */
export async function updateCaseInFirebase(
  trackingNumber: string,
  updates: Partial<FirebaseCaseRecord>
): Promise<boolean> {
  const cleanId = trackingNumber.trim().toUpperCase().replace(/[^a-zA-Z0-9_\-]/g, '');
  try {
    const caseRef = doc(db, 'cases', cleanId);
    const cleanUpdates = Object.fromEntries(
      Object.entries({
        ...updates,
        lastUpdated: new Date().toISOString(),
      }).filter(([, value]) => value !== undefined)
    );
    await updateDoc(caseRef, cleanUpdates);
    return true;
  } catch (error) {
    console.error('Failed to update case in Firestore:', buildFirestoreErrorInfo(error, OperationType.UPDATE, `cases/${cleanId}`));
    return false;
  }
}

/**
 * Fetch all Legal Aid Applications from Firestore (Admin Only)
 */
export async function fetchAllApplicationsFromFirebase(): Promise<FirebaseApplicationPayload[]> {
  try {
    const appsCol = collection(db, 'legalAidApplications');
    const q = query(appsCol, limit(100));
    const snap = await getDocs(q);
    const results: FirebaseApplicationPayload[] = [];
    snap.forEach((docSnap) => {
      results.push(docSnap.data() as FirebaseApplicationPayload);
    });
    return results;
  } catch (error) {
    console.warn('Failed to fetch applications from Firestore:', buildFirestoreErrorInfo(error, OperationType.LIST, 'legalAidApplications'));
    return [];
  }
}

/**
 * Update an Application's status in Firestore (Admin Only)
 */
export async function updateApplicationStatusInFirebase(
  trackingNumber: string,
  newStatus: FirebaseApplicationPayload['status'],
  assignedLawyer?: string
): Promise<boolean> {
  const cleanId = trackingNumber.trim().toUpperCase().replace(/[^a-zA-Z0-9_\-]/g, '');
  try {
    const appRef = doc(db, 'legalAidApplications', cleanId);
    await updateDoc(appRef, {
      status: newStatus,
    });

    const caseRef = doc(db, 'cases', cleanId);
    const caseStatusMap: Record<string, FirebaseCaseRecord['status']> = {
      submitted: 'submitted',
      under_review: 'under_review',
      assigned: 'under_review',
      in_court: 'in_court',
      resolved: 'resolved',
      rejected: 'closed',
    };

    const caseUpdates: Record<string, any> = {
      status: caseStatusMap[newStatus] || 'under_review',
      lastUpdated: new Date().toISOString(),
    };
    if (assignedLawyer) {
      caseUpdates.assignedLawyer = assignedLawyer;
    }

    try {
      await updateDoc(caseRef, caseUpdates);
    } catch {
      // Ignore if synchronized case document is absent
    }

    return true;
  } catch (error) {
    console.error('Failed to update application status:', buildFirestoreErrorInfo(error, OperationType.UPDATE, `legalAidApplications/${cleanId}`));
    return false;
  }
}

/**
 * Fetch all Donations from Firestore (Admin Only)
 */
export async function fetchAllDonationsFromFirebase(): Promise<FirebaseDonationRecord[]> {
  try {
    const donCol = collection(db, 'donations');
    const q = query(donCol, limit(100));
    const snap = await getDocs(q);
    const list: FirebaseDonationRecord[] = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as FirebaseDonationRecord);
    });
    return list;
  } catch (error) {
    console.warn('Failed to fetch donations:', buildFirestoreErrorInfo(error, OperationType.LIST, 'donations'));
    return [];
  }
}

/**
 * Record a public charitable donation in Firestore
 */
export async function saveDonationToFirebase(donation: {
  donorName: string;
  phone?: string;
  email?: string;
  amount: number;
  paymentMethod: string;
  transactionId?: string;
  purpose?: string;
}): Promise<boolean> {
  const docId = `DON-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    const docRef = doc(db, 'donations', docId);
    await setDoc(docRef, {
      donorName: (donation.donorName.trim() || 'Anonymous Supporter').slice(0, 150),
      amount: Number(donation.amount),
      paymentMethod: donation.paymentMethod.slice(0, 50),
      createdAt: new Date().toISOString(),
      ...(donation.phone ? { phone: donation.phone.trim().slice(0, 20) } : {}),
      ...(donation.email ? { email: donation.email.trim().slice(0, 100) } : {}),
      ...(donation.transactionId ? { transactionId: donation.transactionId.trim().slice(0, 100) } : {}),
      ...(donation.purpose ? { purpose: donation.purpose.trim().slice(0, 150) } : {}),
    });
    return true;
  } catch (error) {
    console.warn('Failed to save donation to Firestore:', buildFirestoreErrorInfo(error, OperationType.CREATE, `donations/${docId}`));
    return false;
  }
}

/**
 * Submit Contact Secretariat Inquiry to Firestore
 */
export async function submitContactMessageToFirebase(payload: {
  fullName: string;
  phone: string;
  email?: string;
  district: string;
  subject: string;
  message: string;
}): Promise<{ success: boolean; messageId: string }> {
  const messageId = `MSG-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    await setDoc(doc(db, 'contactMessages', messageId), {
      fullName: payload.fullName.trim().slice(0, 150),
      phone: payload.phone.trim().slice(0, 30),
      ...(payload.email?.trim() ? { email: payload.email.trim().slice(0, 100) } : {}),
      district: payload.district.trim().slice(0, 50),
      subject: payload.subject.trim().slice(0, 200),
      message: payload.message.trim().slice(0, 5000),
      status: 'Unread',
      submittedAt: new Date().toISOString(),
    });
    return { success: true, messageId };
  } catch (error) {
    console.warn('Failed to submit contact message:', buildFirestoreErrorInfo(error, OperationType.CREATE, `contactMessages/${messageId}`));
    return { success: false, messageId };
  }
}

/**
 * Fetch extra live petition signature counts from /petitionStats (no PII)
 */
export async function fetchPetitionStatsFromFirebase(): Promise<Record<string, number>> {
  try {
    const q = query(
      collection(db, 'petitionStats'),
      where('petitionId', 'in', ['pet-1', 'pet-2', 'pet-3', 'pet-4'])
    );
    const snap = await getDocs(q);
    const counts: Record<string, number> = {};
    snap.forEach((d) => {
      const data = d.data();
      if (data.petitionId && typeof data.count === 'number') {
        counts[data.petitionId] = data.count;
      }
    });
    return counts;
  } catch (error) {
    console.warn('Failed to fetch petition stats:', buildFirestoreErrorInfo(error, OperationType.LIST, 'petitionStats'));
    return {};
  }
}

/**
 * Sign an urgent appeal petition atomically with PII isolation & public counter sync
 */
export async function signPetitionInFirebase(payload: {
  petitionId: string;
  signerName: string;
  signerEmail: string;
  district?: string;
}): Promise<{ success: boolean; newExtraCount?: number }> {
  const signatureId = `SIG-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    const statRef = doc(db, 'petitionStats', payload.petitionId);
    const statSnap = await getDoc(statRef);
    const currentCount = statSnap.exists() && typeof statSnap.data()?.count === 'number'
      ? Number(statSnap.data().count)
      : 0;
    const nextCount = currentCount + 1;
    const now = new Date().toISOString();

    const batch = writeBatch(db);
    if (statSnap.exists()) {
      batch.update(statRef, {
        count: nextCount,
        updatedAt: now,
      });
    } else {
      batch.set(statRef, {
        petitionId: payload.petitionId,
        count: 1,
        updatedAt: now,
      });
    }

    batch.set(doc(db, 'petitionSignatures', signatureId), {
      petitionId: payload.petitionId,
      signerName: payload.signerName.trim().slice(0, 150),
      signerEmail: payload.signerEmail.trim().slice(0, 100),
      ...(payload.district?.trim() ? { district: payload.district.trim().slice(0, 50) } : {}),
      signedAt: now,
    });

    await batch.commit();
    return { success: true, newExtraCount: statSnap.exists() ? nextCount : 1 };
  } catch (error) {
    console.warn('Failed to save petition signature:', buildFirestoreErrorInfo(error, OperationType.WRITE, `petitionSignatures/${signatureId}`));
    return { success: false };
  }
}

/**
 * Subscribe to monthly BLHRSF bulletin via Firestore
 */
export async function subscribeNewsletterInFirebase(
  email: string,
  source = 'footer'
): Promise<{ success: boolean }> {
  const subscriberId = `SUB-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    await setDoc(doc(db, 'newsletterSubscribers', subscriberId), {
      email: email.trim().toLowerCase().slice(0, 100),
      subscribedAt: new Date().toISOString(),
      source: source.slice(0, 50),
    });
    return { success: true };
  } catch (error) {
    console.warn('Failed to subscribe newsletter:', buildFirestoreErrorInfo(error, OperationType.CREATE, `newsletterSubscribers/${subscriberId}`));
    return { success: false };
  }
}

/**
 * Subscribe to Real-Time Case updates from Firestore (status-bounded to satisfy rules)
 */
export function subscribeToLiveCases(
  onUpdate: (cases: LegalAidCase[]) => void,
  fallbackCases: LegalAidCase[]
): () => void {
  try {
    const casesCollection = collection(db, 'cases');
    const casesQuery = query(
      casesCollection,
      where('status', 'in', VALID_CASE_STATUSES),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      casesQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const remoteCases: LegalAidCase[] = [];
          snapshot.forEach((d) => {
            remoteCases.push(mapFirestoreToLegalAidCase(d.data()));
          });

          const map = new Map<string, LegalAidCase>();
          fallbackCases.forEach((c) => map.set(c.trackingId.toUpperCase(), c));
          remoteCases.forEach((c) => map.set(c.trackingId.toUpperCase(), c));

          onUpdate(Array.from(map.values()));
        } else {
          onUpdate(fallbackCases);
        }
      },
      (error) => {
        console.warn('Firestore live cases fallback:', buildFirestoreErrorInfo(error, OperationType.LIST, 'cases'));
        onUpdate(fallbackCases);
      }
    );

    return unsubscribe;
  } catch (err) {
    console.warn('Failed to subscribe to live cases:', err);
    onUpdate(fallbackCases);
    return () => {};
  }
}

/**
 * Seed Test Data (Admin Action)
 */
export async function seedTestCasesToFirebase(): Promise<{ success: boolean; count: number; cases: string[] }> {
  const testCasesData: Array<{ app: FirebaseApplicationPayload; caseRecord: FirebaseCaseRecord }> = [
    {
      app: {
        trackingNumber: 'BLHRSF-2026-DHK-001',
        fullName: 'মোছাঃ শিরীন আক্তার',
        fatherOrHusbandName: 'মোঃ আবুল কাশেম',
        nidOrBirthReg: '19882691234567891',
        phone: '01712849201',
        email: 'shirin.worker@blhrsf.test',
        division: 'ঢাকা',
        district: 'ঢাকা',
        upazila: 'সাভার',
        incidentDate: '২০২৬-০১-১০',
        caseCategory: 'শ্রমিক অধিকার ও বকেয়া মজুরি',
        briefDescription: 'সাভার ইপিজেড সংলগ্ন পোশাক কারখানায় ৩ মাসের বকেয়া বেতন পরিশোধ না করে বেআইনিভাবে ৪২ জন শ্রমিককে বরখাস্ত করা হয়েছে। শ্রম আইনের ২০ ধারা মোতাবেক ক্ষতিপূরণ ও পাওনা আদায়ে আইনি সহায়তা প্রার্থনা।',
        reliefSought: 'বকেয়া বেতন ও আইনানুগ ক্ষতিপূরণ আদায়',
        monthlyIncome: '১৫,০০০ - ২০,০০০ টাকা',
        status: 'in_court',
        createdAt: '2026-01-15T10:00:00.000Z',
      },
      caseRecord: {
        trackingNumber: 'BLHRSF-2026-DHK-001',
        title: 'সাভার ইপিজেড সংলগ্ন শ্রমিক মজুরি বকেয়া ও বেআইনি বরখাস্তের প্রতিকার',
        applicantName: 'মোছাঃ শিরীন আক্তার',
        district: 'ঢাকা',
        category: 'শ্রমিক অধিকার',
        status: 'in_court',
        hearingDate: '২৮ মে ২০২৬',
        assignedLawyer: 'এডভোকেট রফিকুল ইসলাম (সুপ্রিম কোর্ট ও ঢাকা জজ কোর্ট)',
        summary: '২য় শ্রম আদালত, ঢাকায় বকেয়া পাওনা ও ক্ষতিপূরণ আদায়ে বিএলএইচআরএসএফ প্যানেল আইনজীবীর মাধ্যমে মামলা দায়ের সম্পন্ন। নোটিশ জারি হয়েছে।',
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      app: {
        trackingNumber: 'BLHRSF-2026-CTG-002',
        fullName: 'সন্তোষ কুমার দে',
        fatherOrHusbandName: 'মৃত অবনী মোহন দে',
        nidOrBirthReg: '19751512345678902',
        phone: '01819345678',
        email: 'santosh.ctg@blhrsf.test',
        division: 'চট্টগ্রাম',
        district: 'চট্টগ্রাম',
        upazila: 'সীতাকুণ্ড',
        incidentDate: '২০২৬-০২-০৪',
        caseCategory: 'সংখ্যালঘু অধিকার ও ভূমি জবরদখল প্রতিরোধ',
        briefDescription: 'সীতাকুণ্ডে বসতভিটা ও পৈত্রিক চাষের জমি স্থানীয় প্রভাবশালী ভূমিদস্যুরা জাল দলিলের মাধ্যমে দখলের চেষ্টা চালাচ্ছে এবং শারীরিক হুমকি দিচ্ছে। পরিবারের নিরাপত্তা ও আইনি সুরক্ষা চাই।',
        reliefSought: 'পৈত্রিক ভিটামাটি রক্ষা ও স্থায়ী নিষেধাজ্ঞা',
        monthlyIncome: '১৮,০০০ টাকা',
        status: 'under_review',
        createdAt: '2026-02-06T11:30:00.000Z',
      },
      caseRecord: {
        trackingNumber: 'BLHRSF-2026-CTG-002',
        title: 'সীতাকুণ্ডে সংখ্যালঘু পরিবারের পৈত্রিক বসতভিটা দখল প্রতিরোধ ও সুরক্ষা',
        applicantName: 'সন্তোষ কুমার দে',
        district: 'চট্টগ্রাম',
        category: 'সংখ্যালঘু অধিকার ও ভূমি বিরোধ',
        status: 'under_review',
        hearingDate: '১৫ মে ২০২৬',
        assignedLawyer: 'এডভোকেট প্রণব চৌধুরী (চট্টগ্রাম জেলা বার)',
        summary: 'সহকারী কমিশনার (ভূমি) ও স্থানীয় প্রশাসনের সাথে যোগাযোগ করে দখল প্রচেষ্টা বন্ধে প্রতিবেদন দাখিলের নির্দেশ জারি করানো হয়েছে।',
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      app: {
        trackingNumber: 'BLHRSF-2026-SYL-003',
        fullName: 'বাসন্তী রবিদাস',
        fatherOrHusbandName: 'বিমল রবিদাস',
        nidOrBirthReg: '19925812345678903',
        phone: '01734567890',
        email: 'basanti.syl@blhrsf.test',
        division: 'সিলেট',
        district: 'মৌলভীবাজার',
        upazila: 'শ্রীমঙ্গল',
        incidentDate: '২০২৬-০২-২০',
        caseCategory: 'চা বাগান নারী শ্রমিক স্বাস্থ্য ও মাতৃত্বকালীন অধিকার',
        briefDescription: 'শ্রীমঙ্গলের পাহাড়ি চা বাগানে কর্মরত অবস্থায় মাতৃত্বকালীন ছুটি ও সরকার নির্ধারিত ভাতা থেকে বঞ্চিত করা হয়েছে এবং চিকিৎসাসেবা প্রদান করা হয়নি। ন্যায়বিচার কামনা করছি।',
        reliefSought: 'মাতৃত্বকালীন আইনানুগ ভাতা ও স্বাস্থ্য সুরক্ষা অধিকার',
        monthlyIncome: '১২,০০০ টাকা',
        status: 'assigned',
        createdAt: '2026-02-25T09:15:00.000Z',
      },
      caseRecord: {
        trackingNumber: 'BLHRSF-2026-SYL-003',
        title: 'শ্রীমঙ্গল চা বাগান নারী শ্রমিকদের মাতৃত্বকালীন স্বাস্থ্য অধিকার ও ভাতা',
        applicantName: 'বাসন্তী রবিদাস',
        district: 'মৌলভীবাজার',
        category: 'নারী ও স্বাস্থ্য অধিকার',
        status: 'under_review',
        hearingDate: '২০ মে ২০২৬',
        assignedLawyer: 'এডভোকেট সৈয়দ নুরুল হুদা (সিলেট বিভাগীয় প্যানেল প্রধান)',
        summary: 'মানবাধিকার ফাউন্ডেশনের পক্ষ থেকে বাগান কর্তৃপক্ষকে আইনি নোটিশ প্রদান করা হয়েছে এবং কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরে আবেদন দাখিল।',
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      app: {
        trackingNumber: 'BLHRSF-2026-RAJ-004',
        fullName: 'সাবিনা খাতুন',
        fatherOrHusbandName: 'মোঃ রফিকুল ইসলাম',
        nidOrBirthReg: '19967612345678904',
        phone: '01923456781',
        email: 'sabina.raj@blhrsf.test',
        division: 'রাজশাহী',
        district: 'রাজশাহী',
        upazila: 'চারঘাট',
        incidentDate: '২০২৫-১১-১২',
        caseCategory: 'যৌতুক নিরোধ ও পারিবারিক সহিংসতা প্রতিরোধ',
        briefDescription: 'যৌতুকের দাবিতে শারীরিক নির্যাতন ও বাড়ি থেকে বের করে দেওয়া হয়। বিএলএইচআরএসএফ-এর নারী সেল এ আবেদন করে মামলা পরিচালনা ও খোরপোষ নিষ্পত্তির সহায়তা প্রার্থী।',
        reliefSought: 'দেনমোহর, ভরণপোষণ এবং শিশুর আইনি হেফাজত',
        monthlyIncome: '১০,০০০ টাকার কম',
        status: 'resolved',
        createdAt: '2025-11-20T14:20:00.000Z',
      },
      caseRecord: {
        trackingNumber: 'BLHRSF-2026-RAJ-004',
        title: 'চারঘাটে পারিবারিক সহিংসতা ও যৌতুক নিরোধে সফল সালিশি ও নিষ্পত্তি',
        applicantName: 'সাবিনা খাতুন',
        district: 'রাজশাহী',
        category: 'নারী ও শিশু অধিকার',
        status: 'resolved',
        hearingDate: 'নিষ্পন্ন',
        assignedLawyer: 'এডভোকেট মোসাঃ নাসরিন জাহান (রাজশাহী জজ কোর্ট)',
        summary: 'পারিবারিক আদালত ও লিগ্যাল এইড সেলের যৌথ সালিশে ভিকটিমকে ৪,৫০,০০০/- টাকার দেনমোহর ও খোরপোষ এককালীন হস্তান্তরপূর্বক সম্মানের সাথে বিরোধ নিষ্পত্তি সম্পন্ন।',
        lastUpdated: new Date().toISOString(),
      },
    },
    {
      app: {
        trackingNumber: 'BLHRSF-2026-BAR-005',
        fullName: 'মোবারক হোসেন মাঝি',
        fatherOrHusbandName: 'মৃত ছায়েদ আলী মাঝি',
        nidOrBirthReg: '19800912345678905',
        phone: '01756789012',
        email: 'mobarak.bhola@blhrsf.test',
        division: 'বরিশাল',
        district: 'ভোলা',
        upazila: 'ভোলা সদর',
        incidentDate: '২০২৬-০৩-০১',
        caseCategory: 'পরিবেশ ও ক্ষুদ্র জেলে সম্প্রদায়ের জীবিকা সুরক্ষা',
        briefDescription: 'মেঘনা নদীর উন্মুক্ত মোহনায় শত বছর ধরে স্থানীয় সাধারণ জেলেরা মাছ ধরে জীবন নির্বাহ করলেও অবৈধ ইজারার নামে জলমহাল চাঁদাবাজ চক্র তাদের মাছ ধরতে বাধা দিচ্ছে ও জাল ছিঁড়ে ফেলছে।',
        reliefSought: 'উন্মুক্ত জলাশয়ে ঐতিহ্যবাহী জেলেদের অধিকার সংরক্ষণ',
        monthlyIncome: '১৪,০০০ টাকা',
        status: 'in_court',
        createdAt: '2026-03-05T08:45:00.000Z',
      },
      caseRecord: {
        trackingNumber: 'BLHRSF-2026-BAR-005',
        title: 'মেঘনা মোহনায় ক্ষুদ্র জেলেদের উন্মুক্ত জলাশয়ে জীবিকা ও মাছ ধরার অধিকার',
        applicantName: 'মোবারক হোসেন মাঝি',
        district: 'ভোলা',
        category: 'পরিবেশ ও জীবিকা অধিকার',
        status: 'in_court',
        hearingDate: '০৪ জুন ২০২৬',
        assignedLawyer: 'এডভোকেট কাজী তানভীর আহমেদ (সুপ্রিম কোর্ট হাইকোর্ট বিভাগ)',
        summary: 'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশনের পক্ষে হাইকোর্টে জনস্বার্থমূলক রিট পিটিশন দায়ের প্রেক্ষিতে ৩ মাসের অন্তর্বর্তীকালীন স্থগিতাদেশ জারি।',
        lastUpdated: new Date().toISOString(),
      },
    },
  ];

  const testDonations: FirebaseDonationRecord[] = [
    {
      donorName: 'আলহাজ্ব কবির হোসেন ভূঁইয়া',
      amount: 25000,
      paymentMethod: 'bKash Merchant',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      phone: '01711-889900',
      purpose: 'গরিব কারাবন্দীদের জামিন ও আইনি সহায়তা তহবিল',
    },
    {
      donorName: 'ব্যারিস্টার তানভীর মাহমুদ',
      amount: 50000,
      paymentMethod: 'City Bank Transfer',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      purpose: 'সুপ্রিম কোর্ট মানবাধিকার জনস্বার্থ মামলা (PIL) ফান্ড',
    },
    {
      donorName: 'ড. শাহীনুর রহমান',
      amount: 15000,
      paymentMethod: 'Nagad Online',
      createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
      purpose: 'সিলেট চা-বাগান নারী ও শিশু অধিকার সহায়তা সেল',
    },
  ];

  let insertedCount = 0;
  const trackingList: string[] = [];

  for (const item of testCasesData) {
    try {
      const cleanId = item.caseRecord.trackingNumber;
      await setDoc(doc(db, 'cases', cleanId), item.caseRecord);
      await setDoc(doc(db, 'legalAidApplications', cleanId), item.app);
      insertedCount++;
      trackingList.push(cleanId);
    } catch (err) {
      console.warn(`Failed to seed case ${item.caseRecord.trackingNumber}:`, err);
    }
  }

  for (const don of testDonations) {
    try {
      const donId = `DON-SEED-${Math.floor(1000 + Math.random() * 9000)}`;
      await setDoc(doc(db, 'donations', donId), {
        donorName: don.donorName,
        amount: don.amount,
        paymentMethod: don.paymentMethod,
        createdAt: don.createdAt,
        ...(don.phone ? { phone: don.phone } : {}),
        ...(don.purpose ? { purpose: don.purpose } : {}),
      });
    } catch (err) {
      console.warn('Failed to seed donation:', err);
    }
  }

  const testApplications: MembershipApplication[] = [
    {
      applicationId: 'MEM-2026-8801',
      fullNameBn: 'এডভোকেট মোঃ নাজমুল হুদা',
      fullNameEn: 'Advocate Md. Nazmul Huda',
      nid: '19872691523456789',
      profession: 'আইনজীবী (সুপ্রিম কোর্ট হাইকোর্ট বিভাগ)',
      phone: '01711-234567',
      email: 'adv.nazmul.huda@lawbd.org',
      district: 'ঢাকা',
      division: 'ঢাকা',
      membershipType: 'panel_lawyer',
      experience: '১২ বছর — ফৌজদারি মামলা, জামিন শুনানি ও মানবাধিকার জনস্বার্থ মামলা (PIL)',
      motivation: 'বিনা পারিশ্রমিকে অসহায় কারাবন্দী ও নির্যাতিত প্রান্তিক মানুষের আইনি সুরক্ষায় নিজেকে নিয়োজিত রাখতে চাই।',
      status: 'pending',
      submittedAt: new Date(Date.now() - 86400000 * 1.5).toISOString(),
    },
    {
      applicationId: 'MEM-2026-8802',
      fullNameBn: 'ব্যারিস্টার ফারহানা ইয়াসমিন',
      fullNameEn: 'Barrister Farhana Yasmin',
      nid: '19922695511223344',
      profession: 'ব্যারিস্টার-অ্যাট-ল ও মানবাধিকার গবেষক',
      phone: '01819-987654',
      email: 'farhana.yasmin.barrister@outlook.com',
      district: 'ঢাকা',
      division: 'ঢাকা',
      membershipType: 'central_committee',
      experience: '৮ বছর — নারী ও শিশু অধিকার, সাইবার অপরাধ ও ডিজিটাল নিরাপত্তা আইন',
      motivation: 'ফাউন্ডেশনের কেন্দ্রীয় নীতি নির্ধারণ ও আইনি গবেষণা উইং-এ সক্রিয় ভূমিকা পালনের ইচ্ছা।',
      status: 'pending',
      submittedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ];

  for (const app of testApplications) {
    try {
      await setDoc(doc(db, 'membershipApplications', app.applicationId), app);
    } catch (err) {
      console.warn('Failed to seed membership application:', err);
    }
  }

  return { success: insertedCount > 0, count: insertedCount, cases: trackingList };
}

/**
 * Authentication Helpers
 */
export async function loginWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Google Auth Popup failed:', error);
    throw error;
  }
}

export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuthUser(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

/**
 * Super Admin White-List configuration (matched with Firestore security rules)
 */
export const SUPER_ADMIN_EMAILS = [
  'sihabarnab123@gmail.com',
  'info@blhrsf.bd',
  'admin@blhrsf.bd',
];

/**
 * Verify whether an email address is an authorized Super Admin
 */
export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return SUPER_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

/**
 * Submit Membership Application to Firebase Firestore
 */
export async function submitMembershipApplicationToFirebase(
  data: Omit<MembershipApplication, 'applicationId' | 'status' | 'submittedAt'>
): Promise<{ success: boolean; applicationId: string }> {
  const applicationId = `MEM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    const docRef = doc(db, 'membershipApplications', applicationId);
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined && value !== '')
    ) as Omit<MembershipApplication, 'applicationId' | 'status' | 'submittedAt'>;
    const newApp: MembershipApplication = {
      ...cleanedData,
      applicationId,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };
    await setDoc(docRef, newApp);
    return { success: true, applicationId };
  } catch (error) {
    console.error('Failed to submit membership application:', buildFirestoreErrorInfo(error, OperationType.CREATE, `membershipApplications/${applicationId}`));
    return { success: false, applicationId };
  }
}

/**
 * Fetch all Membership Applications from Firestore (Admin Only)
 */
export async function fetchAllMembershipApplicationsFromFirebase(): Promise<MembershipApplication[]> {
  try {
    const q = query(collection(db, 'membershipApplications'), limit(100));
    const snap = await getDocs(q);
    const results: MembershipApplication[] = [];
    snap.forEach((d) => {
      results.push(d.data() as MembershipApplication);
    });
    return results;
  } catch (error) {
    console.warn('Failed to fetch membership applications:', buildFirestoreErrorInfo(error, OperationType.LIST, 'membershipApplications'));
    return [];
  }
}

/**
 * Update Membership Application Status (Admin Only)
 */
export async function updateMembershipApplicationStatusInFirebase(
  applicationId: string,
  newStatus: 'pending' | 'approved' | 'rejected',
  assignedDetails?: { memberCode?: string; designation?: string }
): Promise<boolean> {
  try {
    const docRef = doc(db, 'membershipApplications', applicationId);
    await updateDoc(docRef, {
      status: newStatus,
      ...(newStatus === 'approved' ? { approvedAt: new Date().toISOString() } : {}),
      ...(assignedDetails?.memberCode ? { assignedMemberCode: assignedDetails.memberCode } : {}),
      ...(assignedDetails?.designation ? { assignedDesignation: assignedDetails.designation } : {}),
    });
    return true;
  } catch (error) {
    console.error('Failed to update membership application status:', buildFirestoreErrorInfo(error, OperationType.UPDATE, `membershipApplications/${applicationId}`));
    return false;
  }
}

/**
 * Fetch all Committee Members from Firestore (status-bounded to satisfy rules)
 */
export async function fetchAllCommitteeMembersFromFirebase(): Promise<CommitteeMember[]> {
  try {
    const q = query(
      collection(db, 'committeeMembers'),
      where('status', 'in', VALID_MEMBER_STATUSES),
      limit(100)
    );
    const snap = await getDocs(q);
    const list: CommitteeMember[] = [];
    snap.forEach((d) => {
      const data = d.data();
      list.push({
        id: data.id || d.id,
        rank: Number(data.rank) || 99,
        name: {
          bn: data.nameBn || data.name?.bn || 'সদস্য',
          en: data.nameEn || data.name?.en || 'Member',
        },
        designation: {
          bn: data.designationBn || data.designation?.bn || 'কার্যনির্বাহী সদস্য',
          en: data.designationEn || data.designation?.en || 'Executive Member',
        },
        category: (data.category as any) || 'executive_members',
        avatarUrl: data.avatarUrl,
        phone: data.mobile || data.phone,
        nid: data.nid,
        bloodGroup: data.bloodGroup,
        email: data.email,
        location: data.location,
        division: data.division,
        district: data.district,
        upazila: data.upazila,
        memberCode: data.memberCode,
        status: data.status || 'active',
      });
    });
    list.sort((a, b) => a.rank - b.rank);
    return list;
  } catch (error) {
    console.warn('Failed to fetch committee members from Firestore:', buildFirestoreErrorInfo(error, OperationType.LIST, 'committeeMembers'));
    return [];
  }
}

/**
 * Save / Update a Committee Member in Firestore (Admin Action)
 */
export async function saveCommitteeMemberToFirebase(member: CommitteeMember): Promise<boolean> {
  try {
    const docRef = doc(db, 'committeeMembers', member.id);
    await setDoc(docRef, {
      id: member.id,
      rank: Number(member.rank),
      nameBn: member.name.bn,
      nameEn: member.name.en,
      designationBn: member.designation.bn,
      designationEn: member.designation.en,
      memberCode: member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`,
      status: member.status || 'active',
      category: member.category || 'executive_members',
      ...(member.phone?.trim() ? { mobile: member.phone.trim().slice(0, 30) } : {}),
      ...(member.nid?.trim() ? { nid: member.nid.trim().slice(0, 30) } : {}),
      ...(member.bloodGroup?.trim() ? { bloodGroup: member.bloodGroup.trim().slice(0, 10) } : {}),
      ...(member.email?.trim() ? { email: member.email.trim().slice(0, 100) } : {}),
      ...(member.avatarUrl ? { avatarUrl: member.avatarUrl } : {}),
      ...(member.location?.trim() ? { location: member.location.trim().slice(0, 150) } : {}),
      ...(member.division?.trim() ? { division: member.division.trim().slice(0, 50) } : {}),
      ...(member.district?.trim() ? { district: member.district.trim().slice(0, 50) } : {}),
      ...(member.upazila?.trim() ? { upazila: member.upazila.trim().slice(0, 50) } : {}),
    });
    return true;
  } catch (error) {
    console.error('Failed to save committee member to Firestore:', buildFirestoreErrorInfo(error, OperationType.WRITE, `committeeMembers/${member.id}`));
    return false;
  }
}

/**
 * Remove or Deactivate Committee Member in Firestore (Admin Action)
 */
export async function removeCommitteeMemberFromFirebase(
  memberId: string,
  hardDelete: boolean = false
): Promise<boolean> {
  try {
    const docRef = doc(db, 'committeeMembers', memberId);
    if (hardDelete) {
      await deleteDoc(docRef);
    } else {
      await updateDoc(docRef, {
        status: 'removed',
        removedAt: new Date().toISOString(),
      });
    }
    return true;
  } catch (error) {
    console.error('Failed to remove committee member:', buildFirestoreErrorInfo(error, OperationType.UPDATE, `committeeMembers/${memberId}`));
    return false;
  }
}

/**
 * Subscribe to Live Committee Members from Firestore (status-bounded to satisfy rules)
 */
export function subscribeToLiveCommitteeMembers(
  onUpdate: (members: CommitteeMember[]) => void,
  fallbackMembers: CommitteeMember[]
): () => void {
  try {
    const membersCollection = query(
      collection(db, 'committeeMembers'),
      where('status', 'in', VALID_MEMBER_STATUSES),
      limit(100)
    );
    const unsubscribe = onSnapshot(
      membersCollection,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: CommitteeMember[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            list.push({
              id: data.id || d.id,
              rank: Number(data.rank) || 99,
              name: {
                bn: data.nameBn || data.name?.bn || 'সদস্য',
                en: data.nameEn || data.name?.en || 'Member',
              },
              designation: {
                bn: data.designationBn || data.designation?.bn || 'কার্যনির্বাহী সদস্য',
                en: data.designationEn || data.designation?.en || 'Executive Member',
              },
              category: (data.category as any) || 'executive_members',
              avatarUrl: data.avatarUrl,
              phone: data.mobile || data.phone,
              nid: data.nid,
              bloodGroup: data.bloodGroup,
              email: data.email,
              location: data.location,
              division: data.division,
              district: data.district,
              upazila: data.upazila,
              memberCode: data.memberCode,
              status: data.status || 'active',
            });
          });
          list.sort((a, b) => a.rank - b.rank);
          onUpdate(list);
        } else {
          onUpdate(fallbackMembers);
        }
      },
      (error) => {
        console.warn('Firestore committee live listener fallback:', buildFirestoreErrorInfo(error, OperationType.LIST, 'committeeMembers'));
        onUpdate(fallbackMembers);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('Failed to subscribe to live committee members:', err);
    onUpdate(fallbackMembers);
    return () => {};
  }
}
