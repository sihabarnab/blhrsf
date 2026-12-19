import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  X, 
  Search, 
  Filter, 
  RefreshCw, 
  Database, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Gavel, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  FileText, 
  Lock, 
  LogOut, 
  LogIn, 
  ArrowRight, 
  TrendingUp, 
  Sparkles, 
  HeartHandshake, 
  ChevronRight, 
  Eye, 
  Edit3, 
  Save, 
  ExternalLink,
  Shield,
  Layers,
  Check,
  UserPlus,
  Users,
  Trash2,
  Award,
  UserCheck,
  UserX,
  Briefcase,
  AlertTriangle
} from 'lucide-react';
import { 
  fetchAllCasesFromFirebase, 
  fetchAllApplicationsFromFirebase, 
  fetchAllDonationsFromFirebase, 
  updateCaseInFirebase, 
  updateApplicationStatusInFirebase, 
  seedTestCasesToFirebase, 
  getCaseByTrackingIdFromFirebase,
  fetchAllMembershipApplicationsFromFirebase,
  updateMembershipApplicationStatusInFirebase,
  fetchAllCommitteeMembersFromFirebase,
  saveCommitteeMemberToFirebase,
  removeCommitteeMemberFromFirebase,
  loginWithGoogle,
  logoutFirebase,
  subscribeToAuthUser,
  isAuthorizedAdminEmail,
  FirebaseCaseRecord,
  FirebaseApplicationPayload,
  FirebaseDonationRecord
} from '../lib/firebase';
import { centralCommitteeMembers } from '../data/committee';
import { Language, LegalAidCase, CommitteeMember, MembershipApplication, CommitteeCategory } from '../types';
import { LocationCascadeFields } from './LocationCascadeFields';
import { buildLocationString, formatMemberLocationText, resolveMemberLocation } from '../data/bangladeshLocations';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onOpenCaseTrackerWithId?: (trackingId: string) => void;
}

type TabType = 'overview' | 'applications' | 'cases' | 'committee' | 'donations' | 'verification';

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  language,
  onOpenCaseTrackerWithId
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [adminBearerToken, setAdminBearerToken] = useState<string | null>(null);
  const [adminStatusInfo, setAdminStatusInfo] = useState<{
    checked: boolean;
    mode: 'express' | 'static';
    source: 'env' | 'claimed' | 'unclaimed';
    configured: boolean;
  }>({
    checked: false,
    mode: 'static',
    source: 'unclaimed',
    configured: false
  });
  const [passcode, setPasscode] = useState('');
  const [claimPasscode, setClaimPasscode] = useState('');
  const [claimConfirmPasscode, setClaimConfirmPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Data states
  const [cases, setCases] = useState<FirebaseCaseRecord[]>([]);
  const [applications, setApplications] = useState<FirebaseApplicationPayload[]>([]);
  const [donations, setDonations] = useState<FirebaseDonationRecord[]>([]);
  const [membershipApps, setMembershipApps] = useState<MembershipApplication[]>([]);
  const [committeeList, setCommitteeList] = useState<CommitteeMember[]>(centralCommitteeMembers);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  const [committeeSubTab, setCommitteeSubTab] = useState<'applications' | 'members'>('applications');

  // Selected item for detail view / editing
  const [selectedApp, setSelectedApp] = useState<FirebaseApplicationPayload | null>(null);
  const [editingCase, setEditingCase] = useState<FirebaseCaseRecord | null>(null);
  const [isSavingCase, setIsSavingCase] = useState(false);

  // Membership Application Approval State
  const [selectedMembershipForApproval, setSelectedMembershipForApproval] = useState<MembershipApplication | null>(null);
  const [approvalRank, setApprovalRank] = useState<number>(28);
  const [approvalDesignationBn, setApprovalDesignationBn] = useState('');
  const [approvalDesignationEn, setApprovalDesignationEn] = useState('');
  const [approvalCategory, setApprovalCategory] = useState<CommitteeCategory>('executive_members');
  const [approvalMemberCode, setApprovalMemberCode] = useState('');
  const [isProcessingApproval, setIsProcessingApproval] = useState(false);
  const [memberAppToReject, setMemberAppToReject] = useState<MembershipApplication | null>(null);
  const [isRejectingMemberApp, setIsRejectingMemberApp] = useState(false);

  // Member Removal Confirmation & Feedback States
  const [memberToRemove, setMemberToRemove] = useState<CommitteeMember | null>(null);
  const [isRemovingMember, setIsRemovingMember] = useState(false);
  const [removeSuccessNotice, setRemoveSuccessNotice] = useState<{
    name: string;
    designation: string;
    memberCode: string;
    time: string;
  } | null>(null);
  const [memberStatusFilter, setMemberStatusFilter] = useState<'all' | 'active' | 'removed'>('all');

  // Direct New Committee Member Modal State
  const [isDirectMemberModalOpen, setIsDirectMemberModalOpen] = useState(false);
  const [newDirectMember, setNewDirectMember] = useState<Partial<CommitteeMember>>({
    rank: 28,
    category: 'executive_members',
    status: 'active'
  });
  const [directNameBn, setDirectNameBn] = useState('');
  const [directNameEn, setDirectNameEn] = useState('');
  const [directDesigBn, setDirectDesigBn] = useState('');
  const [directDesigEn, setDirectDesigEn] = useState('');
  const [directPhone, setDirectPhone] = useState('');
  const [directNid, setDirectNid] = useState('');
  const [directBloodGroup, setDirectBloodGroup] = useState('');
  const [directEmail, setDirectEmail] = useState('');
  const [directDivision, setDirectDivision] = useState('Dhaka');
  const [directDistrict, setDirectDistrict] = useState('ঢাকা');
  const [directUpazila, setDirectUpazila] = useState('');

  // Edit Existing Committee Member State (for updating Mobile, NID, Blood Group, Location)
  const [editingMember, setEditingMember] = useState<CommitteeMember | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editNid, setEditNid] = useState('');
  const [editBloodGroup, setEditBloodGroup] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDivision, setEditDivision] = useState('Dhaka');
  const [editDistrict, setEditDistrict] = useState('ঢাকা');
  const [editUpazila, setEditUpazila] = useState('');
  const [isSavingMemberEdit, setIsSavingMemberEdit] = useState(false);

  // Live Verification Tool state
  const [verifyTrackingInput, setVerifyTrackingInput] = useState('BLHRSF-2026-DHK-001');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<LegalAidCase | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  // Listen to Auth State
  useEffect(() => {
    const unsub = subscribeToAuthUser((user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  // Fetch data when authenticated or authorized
  const loadDashboardData = async () => {
    setIsLoadingData(true);
    try {
      const [remoteCases, remoteApps, remoteDonations, remoteMembershipApps, remoteMembers] = await Promise.all([
        fetchAllCasesFromFirebase(),
        fetchAllApplicationsFromFirebase(),
        fetchAllDonationsFromFirebase(),
        fetchAllMembershipApplicationsFromFirebase(),
        fetchAllCommitteeMembersFromFirebase()
      ]);
      setCases(remoteCases);
      setApplications(remoteApps);
      setDonations(remoteDonations);
      setMembershipApps(remoteMembershipApps);

      if (remoteMembers.length > 0) {
        setCommitteeList(remoteMembers);
      } else {
        setCommitteeList(centralCommitteeMembers);
      }
    } catch (err) {
      console.warn('Dashboard data loading error:', err);
    } finally {
      setIsLoadingData(false);
    }
  };

  const isGoogleAdmin = Boolean(
    currentUser &&
    currentUser.emailVerified &&
    isAuthorizedAdminEmail(currentUser.email)
  );
  const isAccessAllowed = isGoogleAdmin || Boolean(adminBearerToken);

  // Fetch Express admin status when modal opens
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/status');
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          if (!cancelled) {
            setAdminStatusInfo({ checked: true, mode: 'static', source: 'unclaimed', configured: false });
          }
          return;
        }
        const data = await res.json();
        if (!cancelled && data?.mode === 'express') {
          setAdminStatusInfo({
            checked: true,
            mode: 'express',
            source: data.source || 'unclaimed',
            configured: Boolean(data.configured)
          });
        }
      } catch {
        if (!cancelled) {
          setAdminStatusInfo({ checked: true, mode: 'static', source: 'unclaimed', configured: false });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && isAccessAllowed) {
      loadDashboardData();
    }
  }, [isOpen, isAccessAllowed]);

  const [authErrorReason, setAuthErrorReason] = useState<string | null>(null);
  const [isChangingPasscode, setIsChangingPasscode] = useState(false);
  const [newPasscodeSetting, setNewPasscodeSetting] = useState('');
  const [isSavingPasscode, setIsSavingPasscode] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleClaimPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError(false);
    setAuthErrorReason(null);

    if (claimPasscode.trim().length < 8) {
      setPasscodeError(true);
      setAuthErrorReason('নিরাপত্তার স্বার্থে পাসকোড কমপক্ষে ৮ অক্ষরের হতে হবে।');
      return;
    }
    if (claimPasscode.trim() !== claimConfirmPasscode.trim()) {
      setPasscodeError(true);
      setAuthErrorReason('উভয় পাসকোড মিলছে না। অনুগ্রহ করে একই পাসকোড দিন।');
      return;
    }

    setIsAuthLoading(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: claimPasscode.trim() })
      });
      const data = await res.json();
      if (res.ok && data?.token) {
        setAdminBearerToken(data.token);
        setAdminStatusInfo(prev => ({ ...prev, source: 'claimed', configured: true }));
        setClaimPasscode('');
        setClaimConfirmPasscode('');
        showToast('১ম বারের মতো অ্যাডমিন পাসকোড নির্ধারিত ও প্যানেল আনলক হয়েছে।');
      } else {
        setPasscodeError(true);
        setAuthErrorReason(data?.error || 'পাসকোড সেট করা সম্ভব হয়নি।');
      }
    } catch {
      setPasscodeError(true);
      setAuthErrorReason('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError(false);
    setAuthErrorReason(null);
    setIsAuthLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setPasscodeError(true);
        setAuthErrorReason('এই হোস্টিংয়ে সার্ভার পাসকোড এন্ডপয়েন্ট সক্রিয় নয়। অনুগ্রহ করে গুগল অ্যাডমিন সাইন-ইন ব্যবহার করুন।');
        return;
      }
      const data = await res.json();
      if (res.ok && data?.authorized && data?.token) {
        setAdminBearerToken(data.token);
        setPasscode('');
        setPasscodeError(false);
        showToast('অ্যাডমিন প্যানেল সফলভাবে আনলক হয়েছে।');
      } else {
        setPasscodeError(true);
        setAuthErrorReason(data?.error || 'ভুল পাসকোড প্রদান করা হয়েছে।');
      }
    } catch (err) {
      console.error('Admin Auth Check Failed:', err);
      setPasscodeError(true);
      setAuthErrorReason('ভেরিফিকেশনে ত্রুটি দেখা দিয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsAuthLoading(true);
    setAuthErrorReason(null);
    setPasscodeError(false);
    try {
      const user = await loginWithGoogle();
      if (user) {
        if (user.emailVerified && isAuthorizedAdminEmail(user.email)) {
          showToast(`স্বাগতম অ্যাডমিন, ${user.displayName || user.email}!`);
        } else {
          await logoutFirebase();
          setPasscodeError(true);
          setAuthErrorReason(`অননুমোদিত অথবা যাচাইবিহীন ইমেইল (${user.email || 'Unknown'})! শুধুমাত্র অনুমোদিত এক্সিকিউটিভ অ্যাডমিন অ্যাকাউন্ট অনুমোদিত।`);
        }
      }
    } catch (err: any) {
      console.warn('Google Sign-in failed:', err);
      setPasscodeError(true);
      setAuthErrorReason('ব্রাউজারে গুগল সাইন-ইন পপআপ সম্পন্ন করা যায়নি। পপআপ অনুমতি দিয়ে পুনরায় চেষ্টা করুন।');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleUpdatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasscodeSetting || newPasscodeSetting.trim().length < 8) {
      showToast('পাসকোড কমপক্ষে ৮ অক্ষরের হতে হবে।');
      return;
    }
    if (!adminBearerToken) {
      showToast('পাসকোড পরিবর্তনের জন্য সার্ভার পাসকোড সেশন প্রয়োজন।');
      return;
    }
    setIsSavingPasscode(true);
    try {
      const res = await fetch('/api/admin/change-passcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminBearerToken}`
        },
        body: JSON.stringify({ newPasscode: newPasscodeSetting.trim() })
      });
      const data = await res.json();
      if (res.ok && data?.updated) {
        if (data.token) setAdminBearerToken(data.token);
        showToast('সার্ভার সেশন পাসকোড সফলভাবে পরিবর্তন করা হয়েছে!');
        setNewPasscodeSetting('');
        setIsChangingPasscode(false);
      } else {
        showToast(data?.error || 'পাসকোড পরিবর্তনে সমস্যা হয়েছে।');
      }
    } catch (err) {
      console.error('Update passcode error:', err);
      showToast('পাসকোড পরিবর্তন ব্যর্থ হয়েছে।');
    } finally {
      setIsSavingPasscode(false);
    }
  };

  const handleLogout = async () => {
    await logoutFirebase();
    setAdminBearerToken(null);
    setPasscode('');
    showToast('অ্যাডমিন সেশন সফলভাবে লগআউট হয়েছে।');
  };

  // Seed 5 Realistic Cases
  const handleSeedData = async () => {
    setIsSeeding(true);
    try {
      const result = await seedTestCasesToFirebase();
      if (result.success) {
        showToast(`সফলভাবে ${result.count}টি বাস্তবসম্মত আইনি সহায়তা কেস ও অনুদান রেকর্ড ফায়ারবেজে সিড করা হয়েছে!`);
        await loadDashboardData();
      } else {
        showToast('ডেটা সিড সম্পন্ন হয়েছে।');
      }
    } catch (err) {
      console.error('Seeding error:', err);
      showToast('ডেটা সিডিংয়ে ত্রুটি হয়েছে।');
    } finally {
      setIsSeeding(false);
    }
  };

  // Sync Initial 27 Members to Firestore
  const handleSyncCommitteeToFirestore = async () => {
    setIsLoadingData(true);
    let synced = 0;
    try {
      for (const m of centralCommitteeMembers) {
        const ok = await saveCommitteeMemberToFirebase({
          ...m,
          status: 'active',
          memberCode: `BLHRSF-CEC-${m.rank.toString().padStart(3, '0')}`
        });
        if (ok) synced++;
      }
      showToast(`কেন্দ্রীয় কমিটির ${synced} জন সদস্যকে ফায়ারবেজ Firestore-এ সিঙ্ক করা হয়েছে!`);
      await loadDashboardData();
    } catch (err) {
      console.error('Failed to sync committee:', err);
      showToast('কমিটি সিঙ্ক করতে সমস্যা হয়েছে।');
    } finally {
      setIsLoadingData(false);
    }
  };

  // Verify Single Case Live
  const handleVerifyCaseLive = async (targetId?: string) => {
    const idToTest = targetId || verifyTrackingInput;
    if (!idToTest.trim()) return;

    setIsVerifying(true);
    setVerificationResult(null);
    setVerificationError(null);

    try {
      const caseDoc = await getCaseByTrackingIdFromFirebase(idToTest.trim());
      if (caseDoc) {
        setVerificationResult(caseDoc);
        showToast(`ফায়ারবেস থেকে ${idToTest.trim()} কেস সফলভাবে লাইভ যাচাই হয়েছে!`);
      } else {
        setVerificationError(`ট্র্যাকিং আইডি "${idToTest.trim()}" দিয়ে ফায়ারবেজ ডাটাবেজে কোনো রেকর্ড পাওয়া যায়নি। অনুগ্রহ করে প্রথমে টেস্ট ডেটা সিড করুন।`);
      }
    } catch (err: any) {
      setVerificationError(`ফায়ারবেজ যাচাইয়ের সময় ত্রুটি: ${err.message || 'অজ্ঞাত সমস্যা'}`);
    } finally {
      setIsVerifying(false);
    }
  };

  // Save Case Edits
  const handleSaveCaseEdit = async () => {
    if (!editingCase) return;
    setIsSavingCase(true);
    try {
      const success = await updateCaseInFirebase(editingCase.trackingNumber, {
        status: editingCase.status,
        assignedLawyer: editingCase.assignedLawyer,
        hearingDate: editingCase.hearingDate,
        summary: editingCase.summary
      });

      if (success) {
        showToast(`কেস ${editingCase.trackingNumber} সফলভাবে ফায়ারবেজে আপডেট করা হয়েছে!`);
        setCases(prev => prev.map(c => c.trackingNumber === editingCase.trackingNumber ? editingCase : c));
        setEditingCase(null);
      } else {
        showToast('কেস আপডেটে সমস্যা হয়েছে। পুনরায় চেষ্টা করুন।');
      }
    } catch (err) {
      console.error('Save case error:', err);
      showToast('আপডেটে ত্রুটি ঘটেছে।');
    } finally {
      setIsSavingCase(false);
    }
  };

  // Quick Application Status Update
  const handleUpdateAppStatus = async (trackingNumber: string, newStatus: FirebaseApplicationPayload['status'], lawyer?: string) => {
    try {
      const success = await updateApplicationStatusInFirebase(trackingNumber, newStatus, lawyer);
      if (success) {
        showToast(`আবেদন ${trackingNumber}-এর স্ট্যাটাস "${newStatus}" এ রূপান্তরিত হয়েছে!`);
        setApplications(prev => prev.map(a => a.trackingNumber === trackingNumber ? { ...a, status: newStatus } : a));
        if (selectedApp && selectedApp.trackingNumber === trackingNumber) {
          setSelectedApp(prev => prev ? { ...prev, status: newStatus } : null);
        }
        await loadDashboardData();
      }
    } catch (err) {
      console.error('Update app status error:', err);
      showToast('স্ট্যাটাস আপডেটে সমস্যা হয়েছে।');
    }
  };

  // Open Approval Modal for Membership Application
  const handleOpenApproveMembership = (app: MembershipApplication) => {
    setSelectedMembershipForApproval(app);
    const nextRank = committeeList.length + 1;
    setApprovalRank(nextRank);
    setApprovalMemberCode(`BLHRSF-CEC-${nextRank.toString().padStart(3, '0')}`);
    
    if (app.membershipType === 'panel_lawyer') {
      setApprovalDesignationBn('প্যানেল আইনজীবী');
      setApprovalDesignationEn('Panel Advocate');
      setApprovalCategory('secretaries');
    } else if (app.membershipType === 'central_committee') {
      setApprovalDesignationBn('সহ-সম্পাদক / নির্বাহী সদস্য');
      setApprovalDesignationEn('Assistant Secretary / Executive Member');
      setApprovalCategory('secretaries');
    } else if (app.membershipType === 'district_executive') {
      setApprovalDesignationBn('জেলা / উপজেলা নির্বাহী সদস্য');
      setApprovalDesignationEn('District / Upazila Executive Member');
      setApprovalCategory('executive_members');
    } else {
      setApprovalDesignationBn('মানবাধিকার কর্মী / সাধারণ সদস্য');
      setApprovalDesignationEn('Human Rights Activist / General Member');
      setApprovalCategory('executive_members');
    }
  };

  // Submit Approval and Create Committee Member
  const handleConfirmMembershipApproval = async () => {
    if (!selectedMembershipForApproval) return;
    setIsProcessingApproval(true);

    try {
      const memberId = `cm-${Date.now().toString().slice(-6)}`;
      const newMember: CommitteeMember = {
        id: memberId,
        rank: Number(approvalRank),
        name: {
          bn: selectedMembershipForApproval.fullNameBn,
          en: selectedMembershipForApproval.fullNameEn
        },
        designation: {
          bn: approvalDesignationBn || 'কার্যনির্বাহী সদস্য',
          en: approvalDesignationEn || 'Executive Member'
        },
        category: approvalCategory,
        phone: selectedMembershipForApproval.phone,
        nid: selectedMembershipForApproval.nid,
        ...(selectedMembershipForApproval.bloodGroup ? { bloodGroup: selectedMembershipForApproval.bloodGroup } : {}),
        email: selectedMembershipForApproval.email,
        division: selectedMembershipForApproval.division,
        district: selectedMembershipForApproval.district,
        ...(selectedMembershipForApproval.upazila ? { upazila: selectedMembershipForApproval.upazila } : {}),
        location: buildLocationString(
          selectedMembershipForApproval.division,
          selectedMembershipForApproval.district,
          selectedMembershipForApproval.upazila
        ),
        avatarUrl: selectedMembershipForApproval.avatarUrl,
        memberCode: approvalMemberCode || `BLHRSF-CEC-${approvalRank.toString().padStart(3, '0')}`,
        status: 'active'
      };

      // 1. Save new member in Firestore /committeeMembers
      const saved = await saveCommitteeMemberToFirebase(newMember);

      // 2. Update Application Status to 'approved'
      await updateMembershipApplicationStatusInFirebase(
        selectedMembershipForApproval.applicationId, 
        'approved', 
        {
          memberCode: newMember.memberCode,
          designation: newMember.designation.bn
        }
      );

      if (saved) {
        showToast(`সদস্যপদ অনুমোদিত! ${newMember.name.bn} সফলভাবে কমিটিতে অন্তর্ভুক্ত হয়েছেন (আইডি: ${newMember.memberCode})`);
        setSelectedMembershipForApproval(null);
        await loadDashboardData();
      }
    } catch (err) {
      console.error('Membership approval error:', err);
      showToast('অনুমোদনে ত্রুটি হয়েছে।');
    } finally {
      setIsProcessingApproval(false);
    }
  };

  // Prompt rejection confirmation modal
  const handlePromptRejectMembership = (app: MembershipApplication) => {
    setMemberAppToReject(app);
  };

  // Confirm rejection of Membership Application
  const handleConfirmRejectMembership = async () => {
    if (!memberAppToReject) return;
    setIsRejectingMemberApp(true);
    try {
      const ok = await updateMembershipApplicationStatusInFirebase(memberAppToReject.applicationId, 'rejected');
      if (ok) {
        showToast('আবেদনটি বাতিল হিসেবে চিহ্নিত করা হয়েছে।');
        setMemberAppToReject(null);
        await loadDashboardData();
      } else {
        showToast('আবেদন বাতিল করতে অনুমতি বা নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে গুগল অ্যাডমিন হিসেবে সাইন-ইন নিশ্চিত করুন।');
      }
    } catch (err) {
      console.error('Error rejecting membership:', err);
      showToast('বাতিল করতে সমস্যা হয়েছে।');
    } finally {
      setIsRejectingMemberApp(false);
    }
  };

  // Direct Committee Member Addition
  const handleCreateDirectMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directNameBn.trim() || !directDesigBn.trim()) {
      showToast('অনুগ্রহ করে নাম ও পদবি লিখুন।');
      return;
    }

    try {
      const rank = Number(newDirectMember.rank) || (committeeList.length + 1);
      const memberId = `cm-${Date.now().toString().slice(-6)}`;
      const member: CommitteeMember = {
        id: memberId,
        rank,
        name: {
          bn: directNameBn.trim(),
          en: directNameEn.trim() || directNameBn.trim()
        },
        designation: {
          bn: directDesigBn.trim(),
          en: directDesigEn.trim() || 'Executive Member'
        },
        category: (newDirectMember.category as any) || 'executive_members',
        phone: directPhone.trim(),
        ...(directNid.trim() ? { nid: directNid.trim() } : {}),
        ...(directBloodGroup ? { bloodGroup: directBloodGroup } : {}),
        email: directEmail.trim(),
        division: directDivision || 'Dhaka',
        district: directDistrict || 'ঢাকা',
        ...(directUpazila.trim() ? { upazila: directUpazila.trim() } : {}),
        location: buildLocationString(directDivision, directDistrict, directUpazila),
        memberCode: `BLHRSF-CEC-${rank.toString().padStart(3, '0')}`,
        status: 'active'
      };

      const ok = await saveCommitteeMemberToFirebase(member);
      if (ok) {
        showToast(`${member.name.bn} সরাসরি কমিটিতে যুক্ত হয়েছেন!`);
        setIsDirectMemberModalOpen(false);
        setDirectNameBn('');
        setDirectNameEn('');
        setDirectDesigBn('');
        setDirectDesigEn('');
        setDirectPhone('');
        setDirectNid('');
        setDirectBloodGroup('');
        setDirectEmail('');
        setDirectDivision('Dhaka');
        setDirectDistrict('ঢাকা');
        setDirectUpazila('');
        await loadDashboardData();
      }
    } catch (err) {
      console.error('Direct member creation error:', err);
      showToast('সদস্য তৈরিতে সমস্যা হয়েছে।');
    }
  };

  // Open Edit Modal for Existing Member (Blood Group, NID, Mobile, Location)
  const handleOpenEditMember = (member: CommitteeMember) => {
    const resolved = resolveMemberLocation(member);
    setEditingMember(member);
    setEditPhone(member.phone || '');
    setEditNid(member.nid || '');
    setEditBloodGroup(member.bloodGroup || '');
    setEditEmail(member.email || '');
    setEditLocation(member.location || 'Dhaka, Bangladesh');
    setEditDivision(resolved.divisionKey === '__unassigned__' ? 'Dhaka' : resolved.divisionKey);
    setEditDistrict(resolved.districtKey === '__unassigned__' ? 'ঢাকা' : resolved.districtBn);
    setEditUpazila(member.upazila || '');
  };

  const handleSaveMemberEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || isSavingMemberEdit) return;
    setIsSavingMemberEdit(true);
    try {
      const updatedMember: CommitteeMember = {
        ...editingMember,
        phone: editPhone.trim() || undefined,
        nid: editNid.trim() || undefined,
        bloodGroup: editBloodGroup || undefined,
        email: editEmail.trim() || undefined,
        division: editDivision.trim() || undefined,
        district: editDistrict.trim() || undefined,
        upazila: editUpazila.trim() || undefined,
        location: editLocation.trim() || buildLocationString(editDivision, editDistrict, editUpazila),
      };
      const ok = await saveCommitteeMemberToFirebase(updatedMember);
      if (ok) {
        showToast(`${updatedMember.name.bn}-এর তথ্য (NID / মোবাইল / রক্তের গ্রুপ) আপডেট হয়েছে!`);
        setEditingMember(null);
        await loadDashboardData();
      } else {
        showToast('সদস্যের তথ্য আপডেটে সমস্যা হয়েছে। গুগল অ্যাডমিন সাইন-ইন নিশ্চিত করুন।');
      }
    } catch (err) {
      console.error('Member edit error:', err);
      showToast('তথ্য সংরক্ষণে ত্রুটি হয়েছে।');
    } finally {
      setIsSavingMemberEdit(false);
    }
  };

  // Prompt confirmation dialog before removing a member
  const handlePromptRemoveMember = (member: CommitteeMember) => {
    setMemberToRemove(member);
  };

  // Confirmed removal action from modal
  const handleConfirmRemoveMember = async () => {
    if (!memberToRemove) return;
    setIsRemovingMember(true);
    const target = memberToRemove;

    try {
      const ok = await removeCommitteeMemberFromFirebase(target.id, false);
      if (ok) {
        const info = {
          name: target.name.bn,
          designation: target.designation.bn,
          memberCode: target.memberCode || `BLHRSF-CEC-${target.rank.toString().padStart(3, '0')}`,
          time: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
        };
        setMemberToRemove(null);
        setRemoveSuccessNotice(info);
        showToast(`${info.name}-কে কমিটি প্যানেল থেকে সফলভাবে অব্যাহতি দেওয়া হয়েছে।`);
        await loadDashboardData();
      } else {
        showToast('সদস্য বাদ দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } catch (err) {
      console.error('Remove member error:', err);
      showToast('সদস্য বাদ দিতে সমস্যা হয়েছে।');
    } finally {
      setIsRemovingMember(false);
    }
  };

  // Reactivate a removed member
  const handleReactivateMember = async (member: CommitteeMember) => {
    try {
      const ok = await saveCommitteeMemberToFirebase({
        ...member,
        status: 'active'
      });
      if (ok) {
        showToast(`${member.name.bn}-এর সদস্যপদ পুনরায় সক্রিয় করা হয়েছে!`);
        await loadDashboardData();
      }
    } catch (err) {
      console.error('Reactivate member error:', err);
      showToast('সদস্যপদ সক্রিয় করতে সমস্যা হয়েছে।');
    }
  };

  if (!isOpen) return null;

  // Filtered lists
  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.caseCategory.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatusFilter === 'all' || app.status === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredCases = cases.filter(c => {
    const matchesSearch = 
      c.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.assignedLawyer && c.assignedLawyer.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = selectedStatusFilter === 'all' || c.status === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredMembers = committeeList.filter(m => {
    const matchesSearch = 
      m.name.bn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.name.en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.designation.bn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.memberCode && m.memberCode.toLowerCase().includes(searchQuery.toLowerCase()));

    if (memberStatusFilter === 'active') {
      return matchesSearch && m.status !== 'removed';
    }
    if (memberStatusFilter === 'removed') {
      return matchesSearch && m.status === 'removed';
    }
    return matchesSearch;
  });

  const pendingMembershipCount = membershipApps.filter(a => a.status === 'pending').length;
  const activeMembersCount = committeeList.filter(m => m.status !== 'removed').length;
  const totalAppsCount = applications.length;
  const inCourtCount = cases.filter(c => c.status === 'in_court').length;
  const resolvedCount = cases.filter(c => c.status === 'resolved' || c.status === 'closed').length;
  const totalDonationAmount = donations.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="relative bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-neutral-300 flex flex-col my-auto max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-4 right-4 z-50 bg-neutral-900 text-white px-4 py-2.5 rounded-lg shadow-xl border border-emerald-500/40 flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-top-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Modal Header */}
        <div className="bg-neutral-900 text-white px-5 py-4 flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#c8102e] flex items-center justify-center font-bold text-white shadow">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold tracking-tight">
                  {language === 'bn' ? 'বিএলএইচআরএসএফ সেন্ট্রাল অ্যাডমিন ম্যানেজমেন্ট' : 'BLHRSF Central Admin Management'}
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-emerald-400 border border-neutral-700">
                  FIRESTORE LIVE
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                {language === 'bn' 
                  ? 'কমিটি সদস্য অন্তর্ভুক্তি/অব্যাহতি, আবেদন অনুমোদন ও কেস ট্র্যাকার পর্যবেক্ষণ' 
                  : 'Committee Members, Membership Approvals, Case Tracking & Oversight'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isAccessAllowed && (
              <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 bg-neutral-800/80 px-3 py-1.5 rounded-md border border-neutral-700 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-neutral-300 font-mono text-[11px]">
                    {isGoogleAdmin ? currentUser?.email : 'Executive Session'}
                  </span>
                </div>

                {adminBearerToken && adminStatusInfo.mode === 'express' && adminStatusInfo.source !== 'env' && (
                  <button
                    onClick={() => setIsChangingPasscode(!isChangingPasscode)}
                    className="px-2.5 py-1.5 text-xs bg-neutral-800 hover:bg-neutral-700 text-amber-300 rounded border border-neutral-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="পাসকোড পরিবর্তন করুন"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">পাসকোড পরিবর্তন</span>
                  </button>
                )}

                <button 
                  onClick={handleLogout}
                  className="p-1.5 bg-neutral-800 hover:bg-red-950/60 text-neutral-400 hover:text-red-400 rounded border border-neutral-700 transition-colors cursor-pointer"
                  title="লগআউট"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            <button 
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate if not logged in */}
        {!isAccessAllowed ? (
          <div className="w-full flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6 flex flex-col items-center justify-center text-center">
            <div className="w-full max-w-sm flex flex-col items-center my-auto">
              {/* Top Back to Home Button */}
              <div className="w-full flex justify-start mb-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 font-medium transition-colors cursor-pointer py-0.5"
                >
                  <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                  <span>মূল ওয়েবসাইটে ফিরে যান</span>
                </button>
              </div>

              {/* Lock Icon */}
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-red-50 text-[#c8102e] flex items-center justify-center mb-2.5 border border-red-200 shadow-xs">
                <Lock className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-neutral-900 mb-1 tracking-tight font-editorial">
                {language === 'bn' ? 'সুরক্ষিত অ্যাডমিন প্যানেল' : 'Secure Admin Portal'}
              </h3>
              <p className="text-[11px] sm:text-xs text-neutral-500 mb-4 leading-relaxed">
                {language === 'bn'
                  ? 'কমিটি সদস্যপদ অনুমোদন, প্যানেল ব্যবস্থাপনা ও কেস পরিচালনার জন্য অনুমোদিত লগইন প্রয়োজন।'
                  : 'Verified executive authentication required to manage confidential applications and live cases.'}
              </p>

              {/* Standard Google Sign In */}
              <button
                onClick={handleGoogleLogin}
                disabled={isAuthLoading}
                className="w-full bg-neutral-900 hover:bg-black text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2.5 text-xs sm:text-sm transition-all shadow cursor-pointer border border-neutral-800"
              >
                <LogIn className="w-4 h-4 text-emerald-400" />
                <span>{isAuthLoading ? 'যাচাই করা হচ্ছে...' : 'গুগল দিয়ে সাইন-ইন করুন (Google Auth)'}</span>
              </button>

              {adminStatusInfo.checked && adminStatusInfo.mode === 'express' ? (
                <>
                  <div className="relative w-full my-3.5 flex items-center justify-center">
                    <div className="border-t border-neutral-200 w-full"></div>
                    <span className="absolute bg-white px-3 text-[11px] text-neutral-400 uppercase font-semibold tracking-wider">
                      {adminStatusInfo.source === 'unclaimed' ? 'অথবা ১ম বারের পাসকোড সেট' : 'অথবা সার্ভার পাসকোড'}
                    </span>
                  </div>

                  {adminStatusInfo.source === 'unclaimed' ? (
                    <form onSubmit={handleClaimPasscode} className="w-full space-y-2.5 text-left">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-neutral-700">নতুন অ্যাডমিন পাসকোড সেট করুন (ন্যূনতম ৮ অক্ষর)</label>
                        <input
                          type="password"
                          value={claimPasscode}
                          onChange={(e) => {
                            setClaimPasscode(e.target.value);
                            setPasscodeError(false);
                            setAuthErrorReason(null);
                          }}
                          placeholder="কমপক্ষে ৮ অক্ষরের শক্তিশালী পাসকোড"
                          required
                          minLength={8}
                          className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c8102e] transition-shadow placeholder:text-neutral-400"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-neutral-700">পাসকোড নিশ্চিত করুন</label>
                        <input
                          type="password"
                          value={claimConfirmPasscode}
                          onChange={(e) => {
                            setClaimConfirmPasscode(e.target.value);
                            setPasscodeError(false);
                            setAuthErrorReason(null);
                          }}
                          placeholder="পুনরায় পাসকোড লিখুন"
                          required
                          minLength={8}
                          className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c8102e] transition-shadow placeholder:text-neutral-400"
                        />
                      </div>
                      {passcodeError && authErrorReason && (
                        <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <span>{authErrorReason}</span>
                        </div>
                      )}
                      <button
                        type="submit"
                        disabled={isAuthLoading}
                        className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all shadow cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-300" />
                        <span>{isAuthLoading ? 'সংরক্ষণ হচ্ছে...' : 'পাসকোড সেট ও প্যানেল আনলক করুন'}</span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handlePasscodeLogin} className="w-full space-y-2.5">
                      <div className="text-left space-y-1">
                        <label className="text-[11px] font-bold text-neutral-700">গোপন অ্যাডমিন পাসকোড</label>
                        <input
                          type="password"
                          value={passcode}
                          onChange={(e) => {
                            setPasscode(e.target.value);
                            setPasscodeError(false);
                            setAuthErrorReason(null);
                          }}
                          placeholder="আপনার গোপন পাসকোড লিখুন"
                          required
                          className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#c8102e] transition-shadow placeholder:text-neutral-400"
                        />
                      </div>

                      {passcodeError && (
                        <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 text-left flex items-start gap-2 animate-in fade-in">
                          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                          <span>{authErrorReason || 'ভুল পাসকোড প্রদান করা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isAuthLoading}
                        className="w-full bg-[#c8102e] hover:bg-[#a50d24] text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all shadow cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-300" />
                        <span>{isAuthLoading ? 'যাচাই হচ্ছে...' : 'সুরক্ষিত প্যানেল আনলক করুন'}</span>
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <div className="w-full mt-4 space-y-2">
                  {passcodeError && authErrorReason && (
                    <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 text-left flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                      <span>{authErrorReason}</span>
                    </div>
                  )}
                  <p className="text-[11px] text-neutral-500 bg-neutral-50 border border-neutral-200 rounded-lg p-2.5 leading-relaxed">
                    সকল ডাটাবেস রেকর্ড সুরক্ষিত রাখতে শুধুমাত্র অনুমোদিত ফাউন্ডেশন ইমেইল দিয়ে Google Auth সাইন-ইন অনুমোদিত।
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Main Dashboard Content */
          <div className="flex-1 flex flex-col min-h-0 bg-neutral-50">
            {/* Firebase Auth Notice Banner when logged in via Express Passcode only */}
            {!isGoogleAdmin && adminBearerToken && (
              <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 text-amber-900">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>
                    লাইভ ফায়ারবেজ ডাটাবেসে গোপনীয় আবেদন পড়া ও পরিবর্তন সেভ করতে অনুগ্রহ করে গুগল অ্যাডমিন অ্যাকাউন্টে সাইন-ইন করুন।
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  className="bg-neutral-900 hover:bg-black text-white px-3 py-1 rounded text-[11px] font-semibold cursor-pointer flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                  <span>গুগল সাইন-ইন</span>
                </button>
              </div>
            )}

            {/* Inline Passcode Change Banner */}
            {isChangingPasscode && (
              <div className="bg-amber-50 border-b border-amber-200 px-5 py-3 text-xs flex flex-wrap items-center justify-between gap-3 animate-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
                  <span className="font-semibold text-amber-900">
                    সার্ভার অ্যাডমিন পাসকোড পরিবর্তন:
                  </span>
                </div>

                <form onSubmit={handleUpdatePasscode} className="flex items-center gap-2 flex-wrap">
                  <input
                    type="password"
                    value={newPasscodeSetting}
                    onChange={(e) => setNewPasscodeSetting(e.target.value)}
                    placeholder="নতুন পাসকোড (কমপক্ষে ৮ অক্ষর)"
                    minLength={8}
                    required
                    className="bg-white px-3 py-1.5 rounded border border-amber-300 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={isSavingPasscode}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-1.5 rounded text-xs transition-colors cursor-pointer"
                  >
                    {isSavingPasscode ? 'সংরক্ষণ হচ্ছে...' : 'সেভ করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsChangingPasscode(false);
                      setNewPasscodeSetting('');
                    }}
                    className="text-neutral-500 hover:text-neutral-800 px-2 py-1"
                  >
                    বাতিল
                  </button>
                </form>
              </div>
            )}

            {/* Top Navigation Tabs */}
            <div className="bg-white border-b border-neutral-200 px-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 overflow-x-auto py-2">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    activeTab === 'overview'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>সার্বিক ওভারভিউ</span>
                </button>

                {/* TAB: COMMITTEE & MEMBERSHIP MANAGEMENT */}
                <button
                  onClick={() => setActiveTab('committee')}
                  className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap relative ${
                    activeTab === 'committee'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-amber-500" />
                  <span>কমিটি ও সদস্যপদ ব্যবস্থাপনা</span>
                  {pendingMembershipCount > 0 && (
                    <span className="bg-[#c8102e] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {pendingMembershipCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('applications')}
                  className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    activeTab === 'applications'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>আইনি সহায়তা আবেদন ({applications.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('cases')}
                  className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    activeTab === 'cases'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <Gavel className="w-3.5 h-3.5 text-amber-500" />
                  <span>লাইভ কেস ট্র্যাকার পরিচালনা ({cases.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('donations')}
                  className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    activeTab === 'donations'
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <HeartHandshake className="w-3.5 h-3.5 text-[#c8102e]" />
                  <span>অনুদান রেকর্ড ({donations.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('verification')}
                  className={`px-3 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    activeTab === 'verification'
                      ? 'bg-[#c8102e] text-white'
                      : 'text-[#c8102e] hover:bg-red-50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>টেস্ট ডেটা সিডার</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 py-2">
                <button
                  onClick={loadDashboardData}
                  disabled={isLoadingData}
                  className="p-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded text-xs font-medium transition-colors flex items-center gap-1"
                  title="Reload Live Firestore Data"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">রিফ্রেশ</span>
                </button>
              </div>
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Metric Cards Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
                    <div className="bg-white p-3.5 rounded-lg border border-neutral-200 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500 mb-1">
                        <span className="text-xs font-semibold">সদস্যপদের আবেদন</span>
                        <UserPlus className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="text-2xl font-bold text-neutral-900">{membershipApps.length}</div>
                      <p className="text-[11px] text-amber-600 font-medium mt-0.5">{pendingMembershipCount}টি অপেক্ষমাণ</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-lg border border-neutral-200 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500 mb-1">
                        <span className="text-xs font-semibold">কমিটি সদস্যবৃন্দ</span>
                        <Users className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="text-2xl font-bold text-neutral-900">{activeMembersCount}</div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">সক্রিয় ডিজিটাল আইডি</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-lg border border-neutral-200 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500 mb-1">
                        <span className="text-xs font-semibold">আইনি সহায়তা আবেদন</span>
                        <FileText className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="text-2xl font-bold text-neutral-900">{totalAppsCount}</div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">নাগরিক অভিযোগ নথি</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-lg border border-neutral-200 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500 mb-1">
                        <span className="text-xs font-semibold">আদালতে চলমান কেস</span>
                        <Gavel className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="text-2xl font-bold text-neutral-900">{inCourtCount}</div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">বিচার প্রক্রিয়ায়</p>
                    </div>

                    <div className="bg-white p-3.5 rounded-lg border border-neutral-200 shadow-sm">
                      <div className="flex items-center justify-between text-neutral-500 mb-1">
                        <span className="text-xs font-semibold">আইনি তহবিল</span>
                        <HeartHandshake className="w-4 h-4 text-[#c8102e]" />
                      </div>
                      <div className="text-xl font-bold text-[#c8102e]">
                        ৳{totalDonationAmount.toLocaleString('en-IN')}
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-0.5">মোট অনুদান রেকর্ড</p>
                    </div>
                  </div>

                  {/* Dynamic Committee Management Banner */}
                  <div className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white p-5 rounded-xl shadow-md border border-neutral-700 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono uppercase tracking-wide">
                          Dynamic Committee & Panel
                        </span>
                        <span className="text-xs text-neutral-400">নতুন সদস্য অন্তর্ভুক্তি ও প্যানেল ব্যবস্থাপনা</span>
                      </div>
                      <h3 className="text-base font-bold">
                        সদস্যপদের আবেদন পর্যালোচনা ও কমিটি সদস্যদের নিয়ন্ত্রণ করুন
                      </h3>
                      <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
                        যে কেউ সদস্যপদ ফর্মের মাধ্যমে আবেদন করলে এখানে প্রদর্শিত হবে। আপনি যাচাই করে অনুমোদন দিতে পারেন এবং অফিসিয়াল মেম্বার কোড ইস্যু করতে পারেন। এছাড়া কেউ প্যানেল থেকে চলে যেতে চাইলে তাৎক্ষণিক বাদ দিতে পারেন।
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => {
                          setActiveTab('committee');
                          setCommitteeSubTab('applications');
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold px-4 py-2 rounded-lg text-xs transition-all shadow cursor-pointer flex items-center gap-1.5"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>আবেদন পর্যালোচনা ({pendingMembershipCount})</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveTab('committee');
                          setCommitteeSubTab('members');
                        }}
                        className="bg-neutral-700 hover:bg-neutral-600 text-white font-semibold px-3.5 py-2 rounded-lg text-xs transition-colors flex items-center gap-1.5"
                      >
                        <Users className="w-4 h-4 text-emerald-400" />
                        <span>কমিটি সদস্যবৃন্দ ({committeeList.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Recent Applications Snapshot */}
                  <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/50">
                      <div className="flex items-center gap-2">
                        <UserPlus className="w-4 h-4 text-amber-600" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                          সর্বশেষ সদস্যপদ আবেদনসমূহ (Pending Membership Registry)
                        </h4>
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab('committee');
                          setCommitteeSubTab('applications');
                        }}
                        className="text-xs font-semibold text-[#c8102e] hover:underline flex items-center gap-1"
                      >
                        <span>সকল আবেদন ({membershipApps.length})</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="divide-y divide-neutral-200">
                      {membershipApps.length === 0 ? (
                        <div className="p-8 text-center text-neutral-500 text-xs">
                          এখনও কোনো নতুন সদস্যপদের আবেদন জমা পড়েনি। সাধারণ নাগরিক ও আইনজীবীরা ওয়েবসাইটের সদস্য আবেদন ফর্ম পূরণ করলে এখানে দেখতে পাবেন।
                        </div>
                      ) : (
                        membershipApps.slice(0, 5).map((app) => (
                          <div key={app.applicationId} className="p-4 hover:bg-neutral-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                                {app.avatarUrl ? (
                                  <img src={app.avatarUrl} alt={app.fullNameBn} className="w-full h-full object-cover" />
                                ) : (
                                  <User className="w-5 h-5 text-neutral-400" />
                                )}
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono text-xs font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-300">
                                    {app.applicationId}
                                  </span>
                                  <span className="text-xs font-bold text-neutral-900">
                                    {app.fullNameBn} ({app.fullNameEn})
                                  </span>
                                  <span className="text-neutral-400">•</span>
                                  <span className="text-xs text-neutral-600 font-medium">
                                    {app.profession}
                                  </span>
                                </div>
                                <p className="text-xs text-neutral-600">
                                  জেলা: <strong className="text-neutral-800">{app.district}</strong> • ফোন: <strong className="text-neutral-800">{app.phone}</strong>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                                app.status === 'approved' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                                app.status === 'rejected' ? 'bg-red-50 text-red-800 border-red-300' :
                                'bg-amber-50 text-amber-800 border-amber-300'
                              }`}>
                                {app.status === 'approved' ? 'অনুমোদিত' : app.status === 'rejected' ? 'বাতিল' : 'পর্যালোচনাধীন (Pending)'}
                              </span>

                              {app.status === 'pending' && (
                                <button
                                  onClick={() => {
                                    setActiveTab('committee');
                                    setCommitteeSubTab('applications');
                                    handleOpenApproveMembership(app);
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1 rounded shadow-xs"
                                >
                                  অনুমোদন করুন
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: COMMITTEE & MEMBERSHIP MANAGEMENT */}
              {activeTab === 'committee' && (
                <div className="space-y-4">
                  {/* Sub Tab Switcher & Action Center */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-lg border border-neutral-200">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCommitteeSubTab('applications')}
                        className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          committeeSubTab === 'applications'
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>নতুন সদস্যপদ আবেদনসমূহ ({membershipApps.length})</span>
                      </button>

                      <button
                        onClick={() => setCommitteeSubTab('members')}
                        className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          committeeSubTab === 'members'
                            ? 'bg-neutral-900 text-white'
                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>কমিটি সদস্যবৃন্দ পরিচালনা ({committeeList.length})</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      {committeeSubTab === 'members' && (
                        <>
                          <button
                            onClick={handleSyncCommitteeToFirestore}
                            disabled={isLoadingData}
                            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold px-2.5 py-1.5 rounded border border-neutral-300 transition-colors flex items-center gap-1"
                            title="Sync default 27 Central Executive Members to Firestore"
                          >
                            <Database className="w-3.5 h-3.5 text-blue-600" />
                            <span>২৭ সদস্য সিঙ্ক</span>
                          </button>

                          <button
                            onClick={() => {
                              setNewDirectMember({
                                rank: committeeList.length + 1,
                                category: 'executive_members',
                                status: 'active'
                              });
                              setIsDirectMemberModalOpen(true);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1.5 shadow-xs"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>+ সরাসরি সদস্য যোগ করুন</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Sub-View A: Membership Applications Review */}
                  {committeeSubTab === 'applications' && (
                    <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-neutral-100 text-neutral-600 font-semibold border-b border-neutral-200">
                              <th className="py-2.5 px-3">আবেদন আইডি</th>
                              <th className="py-2.5 px-3">নাম ও পেশা</th>
                              <th className="py-2.5 px-3">ফোন ও ইমেইল</th>
                              <th className="py-2.5 px-3">আবেদনকৃত স্তর</th>
                              <th className="py-2.5 px-3">জেলা</th>
                              <th className="py-2.5 px-3">স্ট্যাটাস</th>
                              <th className="py-2.5 px-3 text-right">সিদ্ধান্ত / অ্যাকশন</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-200">
                            {membershipApps.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-8 text-center text-neutral-500">
                                  এখনও কোনো সদস্যপদের আবেদন জমা পড়েনি।
                                </td>
                              </tr>
                            ) : (
                              membershipApps.map((app) => (
                                <tr key={app.applicationId} className="hover:bg-neutral-50 transition-colors">
                                  <td className="py-2.5 px-3 font-mono font-bold text-neutral-900">
                                    {app.applicationId}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-9 h-9 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                                        {app.avatarUrl ? (
                                          <img src={app.avatarUrl} alt={app.fullNameBn} className="w-full h-full object-cover" />
                                        ) : (
                                          <User className="w-4 h-4 text-neutral-400" />
                                        )}
                                      </div>
                                      <div>
                                        <div className="font-bold text-neutral-900">{app.fullNameBn}</div>
                                        <div className="text-[11px] text-neutral-500">{app.fullNameEn} • {app.profession}</div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3 text-neutral-700">
                                    <div>{app.phone}</div>
                                    <div className="text-[11px] text-neutral-500">{app.email || 'ইমেইল নেই'}</div>
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span className="bg-neutral-100 px-2 py-0.5 rounded text-[11px] font-medium text-neutral-800 border border-neutral-200">
                                      {app.membershipType === 'panel_lawyer' ? 'প্যানেল আইনজীবী' :
                                       app.membershipType === 'central_committee' ? 'কেন্দ্রীয় কমিটি' :
                                       app.membershipType === 'district_executive' ? 'জেলা / উপজেলা নির্বাহী' :
                                       'মানবাধিকার কর্মী / সাধারণ সদস্য'}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-neutral-700">
                                    {app.upazila ? `${app.upazila}, ` : ''}{app.district} ({app.division})
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                                      app.status === 'approved' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                                      app.status === 'rejected' ? 'bg-red-50 text-red-800 border-red-300' :
                                      'bg-amber-50 text-amber-800 border-amber-300'
                                    }`}>
                                      {app.status === 'approved' ? 'Approved' : app.status === 'rejected' ? 'Rejected' : 'Pending'}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      {app.status === 'pending' ? (
                                        <>
                                          <button
                                            onClick={() => handleOpenApproveMembership(app)}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded text-[11px] font-bold transition-colors shadow-xs"
                                            title="Approve & Assign to Committee"
                                          >
                                            অনুমোদন
                                          </button>
                                          <button
                                            onClick={() => handlePromptRejectMembership(app)}
                                            className="bg-neutral-200 hover:bg-red-100 text-neutral-700 hover:text-red-700 px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer"
                                            title="Reject Application"
                                          >
                                            বাতিল
                                          </button>
                                        </>
                                      ) : (
                                        <span className="text-[11px] text-neutral-500 font-mono">
                                          {app.assignedMemberCode || 'সম্পন্ন'}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Sub-View B: Committee Members Management */}
                  {committeeSubTab === 'members' && (
                    <div className="space-y-3">
                      {/* Active Status Alert Banner when a member is removed */}
                      {removeSuccessNotice && (
                        <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3.5 flex items-start justify-between gap-3 text-xs text-emerald-900 animate-in slide-in-from-top-2">
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-emerald-950">
                                সদস্য সফলভাবে প্যানেল থেকে অপসারিত হয়েছেন
                              </p>
                              <p className="text-emerald-800 text-[11px] mt-0.5">
                                <strong>{removeSuccessNotice.name}</strong> ({removeSuccessNotice.designation}, কোড: <span className="font-mono">{removeSuccessNotice.memberCode}</span>)-কে কমিটি থেকে অব্যাহতি দেওয়া হয়েছে এবং ফায়ারবেস ক্লাউড ডাটাবেস আপডেট করা হয়েছে।
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setRemoveSuccessNotice(null)}
                            className="p-1 hover:bg-emerald-100 rounded text-emerald-700 cursor-pointer"
                            title="বিজ্ঞপ্তি বন্ধ করুন"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {/* Search & Status Filters */}
                      <div className="bg-white p-3 rounded-lg border border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="relative w-full sm:w-72">
                          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                          <input 
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="সদস্যের নাম বা পদবি দিয়ে খুঁজুন..."
                            className="w-full pl-9 pr-3 py-1.5 text-xs border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                          />
                        </div>

                        {/* Status Filter Buttons */}
                        <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end text-xs">
                          <button
                            type="button"
                            onClick={() => setMemberStatusFilter('all')}
                            className={`px-2.5 py-1 rounded font-semibold transition-colors cursor-pointer ${
                              memberStatusFilter === 'all'
                                ? 'bg-neutral-900 text-white'
                                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                            }`}
                          >
                            সকল ({committeeList.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setMemberStatusFilter('active')}
                            className={`px-2.5 py-1 rounded font-semibold transition-colors cursor-pointer ${
                              memberStatusFilter === 'active'
                                ? 'bg-emerald-800 text-white'
                                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            }`}
                          >
                            সক্রিয় ({committeeList.filter(m => m.status !== 'removed').length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setMemberStatusFilter('removed')}
                            className={`px-2.5 py-1 rounded font-semibold transition-colors cursor-pointer ${
                              memberStatusFilter === 'removed'
                                ? 'bg-red-800 text-white'
                                : 'bg-red-50 text-red-800 hover:bg-red-100'
                            }`}
                          >
                            অব্যাহতিপ্রাপ্ত ({committeeList.filter(m => m.status === 'removed').length})
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredMembers.length === 0 ? (
                          <div className="col-span-full py-10 bg-white rounded-lg border border-neutral-200 text-center text-neutral-500 text-xs">
                            কোনো সদস্যের রেকর্ড পাওয়া যায়নি।
                          </div>
                        ) : (
                          filteredMembers.map((member) => (
                            <div 
                              key={member.id} 
                              className={`bg-white rounded-lg border p-4 shadow-sm flex flex-col justify-between transition-all ${
                                member.status === 'removed' ? 'opacity-70 border-red-200 bg-red-50/20' : 'border-neutral-200 hover:border-neutral-400'
                              }`}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-xs font-bold text-neutral-900 bg-neutral-100 px-2 py-0.5 rounded border border-neutral-200">
                                    {member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`}
                                  </span>

                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                                    member.status === 'removed' 
                                      ? 'bg-red-100 text-red-800 border-red-300' 
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  }`}>
                                    {member.status === 'removed' ? 'প্যানেল থেকে অপসারিত' : 'সক্রিয় (Active)'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2.5">
                                  <div className="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                                    {member.avatarUrl ? (
                                      <img src={member.avatarUrl} alt={member.name.bn} className="w-full h-full object-cover" />
                                    ) : (
                                      <User className="w-5 h-5 text-neutral-400" />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-neutral-900 truncate">
                                      {member.name.bn}
                                    </h4>
                                    <p className="text-xs text-neutral-500 font-medium truncate">
                                      {member.name.en}
                                    </p>
                                  </div>
                                </div>

                                <div className="text-xs bg-neutral-50 p-2.5 rounded border border-neutral-100 space-y-1">
                                  <div className="font-semibold text-neutral-800 flex items-center gap-1.5">
                                    <Award className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                                    <span>{member.designation.bn}</span>
                                  </div>
                                  <div className="text-[11px] text-neutral-500">
                                    {member.designation.en} • ক্রম: #{member.rank}
                                  </div>
                                  <div className="text-[11px] text-neutral-600 flex items-center gap-1 mt-1">
                                    <MapPin className="w-3 h-3 text-[#c8102e] flex-shrink-0" />
                                    <span className="truncate">{formatMemberLocationText(member, 'bn')}</span>
                                  </div>
                                  {member.phone && (
                                    <div className="text-[11px] text-neutral-600 flex items-center gap-1 mt-1 font-mono">
                                      <Phone className="w-3 h-3 text-neutral-400" />
                                      <span>{member.phone}</span>
                                    </div>
                                  )}
                                  {(member.bloodGroup || member.nid) && (
                                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                                      {member.bloodGroup && (
                                        <span className="px-1.5 py-0.5 rounded bg-red-50 text-[#c8102e] border border-red-200 font-bold font-mono">
                                          Blood: {member.bloodGroup}
                                        </span>
                                      )}
                                      {member.nid && (
                                        <span className="px-1.5 py-0.5 rounded bg-white text-neutral-700 border border-neutral-200 font-mono">
                                          NID: {member.nid}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Card Actions: Edit, Remove or Reactivate */}
                              <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditMember(member)}
                                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-semibold px-2.5 py-1 rounded border border-neutral-200 transition-colors flex items-center gap-1 cursor-pointer"
                                  title="আইডি কার্ডের তথ্য (মোবাইল, NID, রক্তের গ্রুপ) সংশোধন করুন"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  <span>সংশোধন</span>
                                </button>

                                {member.status === 'removed' ? (
                                  <button
                                    onClick={() => handleReactivateMember(member)}
                                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded border border-emerald-200 transition-colors flex items-center gap-1 cursor-pointer"
                                  >
                                    <UserCheck className="w-3 h-3" />
                                    <span>পুনরায় যুক্ত করুন</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handlePromptRemoveMember(member)}
                                    className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded border border-red-200 transition-colors flex items-center gap-1 cursor-pointer"
                                    title="প্যানেল থেকে সদস্য বাদ দেওয়ার জন্য নিশ্চিতকরণ ফর্ম খুলুন"
                                  >
                                    <UserX className="w-3 h-3" />
                                    <span>প্যানেল থেকে বাদ দিন</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* APPROVAL MODAL */}
                  {selectedMembershipForApproval && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b pb-3">
                          <div>
                            <span className="text-[10px] font-mono uppercase bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-bold">
                              সদস্যপদ অনুমোদন ফর্ম
                            </span>
                            <h3 className="text-sm font-bold text-neutral-900 mt-1">
                              {selectedMembershipForApproval.fullNameBn} ({selectedMembershipForApproval.applicationId})
                            </h3>
                          </div>
                          <button 
                            onClick={() => setSelectedMembershipForApproval(null)}
                            className="p-1 hover:bg-neutral-100 rounded"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">কমিটি ক্রম (Rank):</label>
                              <input 
                                type="number" 
                                value={approvalRank}
                                onChange={(e) => {
                                  const r = Number(e.target.value);
                                  setApprovalRank(r);
                                  setApprovalMemberCode(`BLHRSF-CEC-${r.toString().padStart(3, '0')}`);
                                }}
                                className="w-full border border-neutral-300 rounded p-2 text-xs font-mono font-bold"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">অফিসিয়াল মেম্বার কোড:</label>
                              <input 
                                type="text" 
                                value={approvalMemberCode}
                                onChange={(e) => setApprovalMemberCode(e.target.value)}
                                className="w-full border border-neutral-300 rounded p-2 text-xs font-mono font-bold text-[#c8102e]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">কমিটিতে নির্ধারিত পদবি (বাংলায়):</label>
                            <input 
                              type="text" 
                              value={approvalDesignationBn}
                              onChange={(e) => setApprovalDesignationBn(e.target.value)}
                              placeholder="যেমন: মানব কল্যাণ কর্মকর্তা / মানবাধিকার কর্মী / প্যানেল আইনজীবী / নির্বাহী সদস্য"
                              className="w-full border border-neutral-300 rounded p-2 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">Designation (English):</label>
                            <input 
                              type="text" 
                              value={approvalDesignationEn}
                              onChange={(e) => setApprovalDesignationEn(e.target.value)}
                              placeholder="e.g. Human Rights Activist / Welfare Officer / Panel Advocate"
                              className="w-full border border-neutral-300 rounded p-2 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">কমিটি ক্যাটাগরি:</label>
                            <select
                              value={approvalCategory}
                              onChange={(e) => setApprovalCategory(e.target.value as any)}
                              className="w-full border border-neutral-300 rounded p-2 text-xs font-medium"
                            >
                              <option value="top_leadership">শীর্ষ নেতৃত্ব (Top Leadership)</option>
                              <option value="secretariat">সচিবালয় ও মহাসচিব সেল (Secretariat)</option>
                              <option value="secretaries">সম্পাদকীয় প্যানেল (Secretaries)</option>
                              <option value="executive_members">কার্যনির্বাহী সদস্য (Executive Members)</option>
                            </select>
                          </div>

                          <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-neutral-600 flex items-center gap-3">
                            <div className="w-14 h-14 rounded-lg bg-white border border-neutral-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                              {selectedMembershipForApproval.avatarUrl ? (
                                <img
                                  src={selectedMembershipForApproval.avatarUrl}
                                  alt={selectedMembershipForApproval.fullNameBn}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <User className="w-6 h-6 text-neutral-400" />
                              )}
                            </div>
                            <div className="space-y-1">
                              <span className="font-bold text-neutral-800 block">আবেদনকারীর প্রোফাইল:</span>
                              <p>পেশা: {selectedMembershipForApproval.profession} • জেলা: {selectedMembershipForApproval.district}</p>
                              <p>
                                ফোন: {selectedMembershipForApproval.phone} • এনআইডি: {selectedMembershipForApproval.nid}
                                {selectedMembershipForApproval.bloodGroup ? ` • রক্তের গ্রুপ: ${selectedMembershipForApproval.bloodGroup}` : ''}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedMembershipForApproval(null)}
                            className="px-3 py-1.5 rounded text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                          >
                            বাতিল
                          </button>

                          <button
                            type="button"
                            onClick={handleConfirmMembershipApproval}
                            disabled={isProcessingApproval}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 shadow"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isProcessingApproval ? 'অনুমোদন হচ্ছে...' : 'অনুমোদন ও কমিটিতে অন্তর্ভুক্ত করুন'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DIRECT MEMBER CREATION MODAL */}
                  {isDirectMemberModalOpen && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b pb-3">
                          <h3 className="text-sm font-bold text-neutral-900">
                            সরাসরি নতুন কমিটি সদস্য যোগ করুন
                          </h3>
                          <button 
                            onClick={() => setIsDirectMemberModalOpen(false)}
                            className="p-1 hover:bg-neutral-100 rounded"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <form onSubmit={handleCreateDirectMember} className="space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">নাম (বাংলায়) *</label>
                              <input 
                                type="text"
                                required
                                value={directNameBn}
                                onChange={(e) => setDirectNameBn(e.target.value)}
                                placeholder="সদস্যের নাম লিখুন"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">Name (English)</label>
                              <input 
                                type="text"
                                value={directNameEn}
                                onChange={(e) => setDirectNameEn(e.target.value)}
                                placeholder="Name in English"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">পদবি (বাংলায়) *</label>
                              <input 
                                type="text"
                                required
                                value={directDesigBn}
                                onChange={(e) => setDirectDesigBn(e.target.value)}
                                placeholder="যেমন: সহ-সম্পাদক"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">Designation (English)</label>
                              <input 
                                type="text"
                                value={directDesigEn}
                                onChange={(e) => setDirectDesigEn(e.target.value)}
                                placeholder="e.g. Assistant Secretary"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">ক্রম / Rank:</label>
                              <input 
                                type="number"
                                value={newDirectMember.rank}
                                onChange={(e) => setNewDirectMember({ ...newDirectMember, rank: Number(e.target.value) })}
                                className="w-full border border-neutral-300 rounded p-2 text-xs font-mono font-bold"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">ক্যাটাগরি:</label>
                              <select
                                value={newDirectMember.category}
                                onChange={(e) => setNewDirectMember({ ...newDirectMember, category: e.target.value as any })}
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              >
                                <option value="top_leadership">শীর্ষ নেতৃত্ব</option>
                                <option value="secretariat">সচিবালয়</option>
                                <option value="secretaries">সম্পাদকীয় প্যানেল</option>
                                <option value="executive_members">কার্যনির্বাহী সদস্য</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">মোবাইল নম্বর:</label>
                              <input 
                                type="tel"
                                value={directPhone}
                                onChange={(e) => setDirectPhone(e.target.value)}
                                placeholder="০১৭XXXXXXXX"
                                className="w-full border border-neutral-300 rounded p-2 text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">এনআইডি (NID) নম্বর:</label>
                              <input 
                                type="text"
                                value={directNid}
                                onChange={(e) => setDirectNid(e.target.value)}
                                placeholder="১০ বা ১৭ ডিজিট"
                                className="w-full border border-neutral-300 rounded p-2 text-xs font-mono"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">রক্তের গ্রুপ (Blood Group):</label>
                              <select
                                value={directBloodGroup}
                                onChange={(e) => setDirectBloodGroup(e.target.value)}
                                className="w-full border border-neutral-300 rounded p-2 text-xs bg-white"
                              >
                                <option value="">নির্বাচন করুন</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                              </select>
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">ইমেইল:</label>
                              <input 
                                type="email"
                                value={directEmail}
                                onChange={(e) => setDirectEmail(e.target.value)}
                                placeholder="member@blhrsf.bd"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                          </div>

                          <LocationCascadeFields
                            division={directDivision}
                            district={directDistrict}
                            upazila={directUpazila}
                            onChangeDivision={setDirectDivision}
                            onChangeDistrict={setDirectDistrict}
                            onChangeUpazila={setDirectUpazila}
                            compact
                            required
                            divisionLabel="বিভাগ"
                            districtLabel="জেলা"
                            upazilaLabel="উপজেলা / থানা"
                          />

                          <div className="pt-3 border-t flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setIsDirectMemberModalOpen(false)}
                              className="px-3.5 py-1.5 rounded text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                            >
                              বাতিল
                            </button>

                            <button
                              type="submit"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-1.5 rounded text-xs font-bold shadow"
                            >
                              কমিটিতে যুক্ত করুন
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* EDIT EXISTING MEMBER CREDENTIALS MODAL (Blood Group, NID, Mobile, Location) */}
                  {editingMember && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between border-b pb-3">
                          <div>
                            <h3 className="text-sm font-bold text-neutral-900">
                              সদস্যের আইডি কার্ড তথ্য সংশোধন
                            </h3>
                            <p className="text-[11px] text-neutral-500">
                              {editingMember.name.bn} • {editingMember.memberCode || `BLHRSF-CEC-${editingMember.rank.toString().padStart(3, '0')}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => !isSavingMemberEdit && setEditingMember(null)}
                            className="p-1 hover:bg-neutral-100 rounded cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <form onSubmit={handleSaveMemberEdit} className="space-y-3 text-xs">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">রক্তের গ্রুপ:</label>
                              <select
                                value={editBloodGroup}
                                onChange={(e) => setEditBloodGroup(e.target.value)}
                                className="w-full border border-neutral-300 rounded p-2 text-xs bg-white font-semibold"
                              >
                                <option value="">নির্বাচন করুন</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                              </select>
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">মোবাইল নম্বর:</label>
                              <input
                                type="tel"
                                value={editPhone}
                                onChange={(e) => setEditPhone(e.target.value)}
                                placeholder="০১৭XXXXXXXX"
                                className="w-full border border-neutral-300 rounded p-2 text-xs font-mono"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">জাতীয় পরিচয়পত্র (NID) নম্বর:</label>
                            <input
                              type="text"
                              value={editNid}
                              onChange={(e) => setEditNid(e.target.value)}
                              placeholder="১০, ১৩ বা ১৭ ডিজিট"
                              className="w-full border border-neutral-300 rounded p-2 text-xs font-mono"
                            />
                          </div>

                          <LocationCascadeFields
                            division={editDivision}
                            district={editDistrict}
                            upazila={editUpazila}
                            onChangeDivision={(val) => {
                              setEditDivision(val);
                              setEditLocation(buildLocationString(val, editDistrict, editUpazila));
                            }}
                            onChangeDistrict={(val) => {
                              setEditDistrict(val);
                              setEditLocation(buildLocationString(editDivision, val, editUpazila));
                            }}
                            onChangeUpazila={(val) => {
                              setEditUpazila(val);
                              setEditLocation(buildLocationString(editDivision, editDistrict, val));
                            }}
                            compact
                            divisionLabel="বিভাগ"
                            districtLabel="জেলা"
                            upazilaLabel="উপজেলা / থানা"
                          />

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">ইমেইল:</label>
                              <input
                                type="email"
                                value={editEmail}
                                onChange={(e) => setEditEmail(e.target.value)}
                                placeholder="member@blhrsf.bd"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="font-semibold text-neutral-700 block mb-1">কর্মস্থল / অবস্থান:</label>
                              <input
                                type="text"
                                value={editLocation}
                                onChange={(e) => setEditLocation(e.target.value)}
                                placeholder="Dhaka, Bangladesh"
                                className="w-full border border-neutral-300 rounded p-2 text-xs"
                              />
                            </div>
                          </div>

                          <div className="pt-3 border-t flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingMember(null)}
                              className="px-3.5 py-1.5 rounded text-xs font-semibold text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                            >
                              বাতিল
                            </button>
                            <button
                              type="submit"
                              disabled={isSavingMemberEdit}
                              className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-4 py-1.5 rounded text-xs font-bold shadow flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>{isSavingMemberEdit ? 'সংরক্ষণ হচ্ছে...' : 'তথ্য সংরক্ষণ করুন'}</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* MEMBER REMOVAL CONFIRMATION MODAL */}
                  {memberToRemove && (
                    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
                      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 space-y-4 animate-in zoom-in-95 duration-150">
                        
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                              <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-neutral-900">
                                প্যানেল থেকে অব্যাহতি নিশ্চিতকরণ
                              </h3>
                              <p className="text-xs text-neutral-500">
                                সদস্যপদ প্রত্যাহার ও ডাটাবেস আপডেট
                              </p>
                            </div>
                          </div>
                          <button 
                            onClick={() => !isRemovingMember && setMemberToRemove(null)}
                            disabled={isRemovingMember}
                            className="p-1 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Target Member Summary Card */}
                        <div className="p-3.5 bg-red-50/60 rounded-lg border border-red-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-red-800 bg-white px-2 py-0.5 rounded border border-red-200">
                              {memberToRemove.memberCode || `BLHRSF-CEC-${memberToRemove.rank.toString().padStart(3, '0')}`}
                            </span>
                            <span className="text-[11px] font-semibold text-neutral-500">
                              র‍্যাঙ্ক: #{memberToRemove.rank}
                            </span>
                          </div>

                          <div>
                            <h4 className="text-sm font-bold text-neutral-900">
                              {memberToRemove.name.bn}
                            </h4>
                            <p className="text-xs text-neutral-600 font-medium">
                              {memberToRemove.name.en}
                            </p>
                          </div>

                          <div className="text-xs text-neutral-700 font-semibold flex items-center gap-1.5 pt-1.5 border-t border-red-100">
                            <Award className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                            <span>{memberToRemove.designation.bn}</span>
                            <span className="text-neutral-400 font-normal">•</span>
                            <span className="text-[11px] text-neutral-500 font-normal">{memberToRemove.designation.en}</span>
                          </div>
                        </div>

                        {/* Warning Details */}
                        <div className="text-xs text-neutral-600 space-y-1.5 bg-neutral-50 p-3 rounded-lg border border-neutral-200">
                          <p className="font-bold text-neutral-800">
                            আপনি কি নিশ্চিত যে এই সদস্যকে পরিষদ বা লিগ্যাল এইড প্যানেল থেকে বাদ দিতে চান?
                          </p>
                          <ul className="list-disc list-inside space-y-1 text-[11px] text-neutral-600">
                            <li>উক্ত সদস্যের প্রোফাইল মূল ওয়েবসাইট ও সক্রিয় কমিটি তালিকা থেকে তাৎক্ষণিকভাবে প্রত্যাহার করা হবে।</li>
                            <li>ডিজিটাল কিউআর কোড বা আইডি ভেরিফিকেশনে তার স্ট্যাটাস <strong className="text-red-700">'REVOKED / সদস্যপদ প্রত্যাহারকৃত'</strong> হিসেবে প্রদর্শিত হবে।</li>
                            <li>প্রয়োজনে পরবর্তীতে আপনি অ্যাডমিন প্যানেল থেকে তাকে আবার সক্রিয় করতে পারবেন।</li>
                          </ul>
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-2 flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => setMemberToRemove(null)}
                            disabled={isRemovingMember}
                            className="px-4 py-2 rounded-lg text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors cursor-pointer"
                          >
                            না, বাতিল করুন
                          </button>

                          <button
                            type="button"
                            onClick={handleConfirmRemoveMember}
                            disabled={isRemovingMember}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isRemovingMember ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>অব্যাহতি কার্যকর হচ্ছে...</span>
                              </>
                            ) : (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                <span>হ্যাঁ, নিশ্চিতভাবে বাদ দিন</span>
                              </>
                            )}
                          </button>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* MEMBERSHIP APPLICATION REJECT CONFIRMATION MODAL */}
                  {memberAppToReject && (
                    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
                      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
                              <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-neutral-900">
                                সদস্যপদ আবেদন বাতিল নিশ্চিতকরণ
                              </h3>
                              <p className="text-xs text-neutral-500">
                                {memberAppToReject.applicationId}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => !isRejectingMemberApp && setMemberAppToReject(null)}
                            className="p-1 hover:bg-neutral-100 rounded text-neutral-400 hover:text-neutral-600 cursor-pointer"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 text-xs space-y-1">
                          <div className="font-bold text-neutral-900">{memberAppToReject.fullNameBn}</div>
                          <div className="text-neutral-600">{memberAppToReject.profession} • {memberAppToReject.district}</div>
                        </div>

                        <p className="text-xs text-neutral-600">
                          আপনি কি নিশ্চিত যে এই সদস্যপদ আবেদনটি বাতিল (Rejected) হিসেবে চিহ্নিত করতে চান?
                        </p>

                        <div className="pt-2 flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => setMemberAppToReject(null)}
                            disabled={isRejectingMemberApp}
                            className="px-4 py-2 rounded-lg text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 cursor-pointer"
                          >
                            ফিরে যান
                          </button>
                          <button
                            type="button"
                            onClick={handleConfirmRejectMembership}
                            disabled={isRejectingMemberApp}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {isRejectingMemberApp ? 'বাতিল হচ্ছে...' : 'হ্যাঁ, আবেদন বাতিল করুন'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* MEMBER REMOVAL SUCCESS MODAL */}
                  {removeSuccessNotice && (
                    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
                      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-4 animate-in zoom-in-95 duration-150 text-center">
                        
                        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                            অব্যাহতি সফলভাবে সম্পন্ন হয়েছে
                          </span>
                          <h3 className="text-base font-bold text-neutral-900 pt-1">
                            প্যানেল থেকে সদস্যকে অব্যাহতি দেওয়া হয়েছে
                          </h3>
                        </div>

                        <div className="p-3.5 bg-neutral-50 rounded-lg border border-neutral-200 text-left text-xs space-y-1.5">
                          <div className="flex items-center justify-between text-neutral-500 text-[11px]">
                            <span>সদস্য কোড:</span>
                            <span className="font-mono font-bold text-neutral-900 bg-white px-1.5 py-0.5 rounded border border-neutral-200">{removeSuccessNotice.memberCode}</span>
                          </div>
                          <div className="flex items-center justify-between text-neutral-500 text-[11px]">
                            <span>সদস্যের নাম:</span>
                            <span className="font-bold text-neutral-900">{removeSuccessNotice.name}</span>
                          </div>
                          <div className="flex items-center justify-between text-neutral-500 text-[11px]">
                            <span>পদবি:</span>
                            <span className="font-medium text-neutral-800">{removeSuccessNotice.designation}</span>
                          </div>
                          <div className="flex items-center justify-between text-neutral-500 text-[11px]">
                            <span>কার্যকর সময়:</span>
                            <span className="font-mono text-neutral-700">{removeSuccessNotice.time}</span>
                          </div>
                        </div>

                        <p className="text-xs text-neutral-600 leading-relaxed">
                          উক্ত সদস্যের স্ট্যাটাস ফায়ারবেস ক্লাউড ডাটাবেসে সফলভাবে <strong>'Removed'</strong> হিসেবে সংরক্ষিত হয়েছে। তিনি মূল ওয়েবসাইটের সক্রিয় কার্যনির্বাহী পরিষদ থেকে অপসারিত হয়েছেন।
                        </p>

                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => setRemoveSuccessNotice(null)}
                            className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-colors cursor-pointer shadow"
                          >
                            ঠিক আছে, ধন্যবাদ
                          </button>
                        </div>

                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* TAB 3: APPLICATIONS MANAGEMENT */}
              {activeTab === 'applications' && (
                <div className="space-y-4">
                  {/* Filters Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-lg border border-neutral-200">
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                      <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="নাম, ফোন, জেলা বা ট্র্যাকিং আইডি..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <span className="text-xs text-neutral-500 font-medium">স্ট্যাটাস:</span>
                      <select 
                        value={selectedStatusFilter}
                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        className="text-xs border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none"
                      >
                        <option value="all">সকল আবেদন</option>
                        <option value="submitted">নতুন জমাকৃত (submitted)</option>
                        <option value="under_review">পর্যালোচনাধীন (under_review)</option>
                        <option value="assigned">আইনজীবী নিয়োজিত (assigned)</option>
                        <option value="in_court">আদালতে শুনানিতে (in_court)</option>
                        <option value="resolved">নিষ্পন্ন (resolved)</option>
                      </select>
                    </div>
                  </div>

                  {/* Applications Table */}
                  <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-neutral-100 text-neutral-600 font-semibold border-b border-neutral-200">
                            <th className="py-2.5 px-3">ট্র্যাকিং নম্বর</th>
                            <th className="py-2.5 px-3">আবেদনকারী ও পিতা/স্বামী</th>
                            <th className="py-2.5 px-3">ঠিকানা / জেলা</th>
                            <th className="py-2.5 px-3">মামলার ধরন</th>
                            <th className="py-2.5 px-3">স্ট্যাটাস</th>
                            <th className="py-2.5 px-3 text-right">পদক্ষেপ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {filteredApplications.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-neutral-500">
                                কোনো আবেদন পাওয়া যায়নি।
                              </td>
                            </tr>
                          ) : (
                            filteredApplications.map((app) => (
                              <tr key={app.trackingNumber} className="hover:bg-neutral-50 transition-colors">
                                <td className="py-2.5 px-3 font-mono font-bold text-neutral-900">
                                  {app.trackingNumber}
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-medium text-neutral-900">{app.fullName}</div>
                                  <div className="text-[11px] text-neutral-500">{app.fatherOrHusbandName} • {app.phone}</div>
                                </td>
                                <td className="py-2.5 px-3 text-neutral-700">
                                  {app.upazila}, {app.district} ({app.division})
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="font-medium text-neutral-800">{app.caseCategory}</span>
                                </td>
                                <td className="py-2.5 px-3">
                                  <select
                                    value={app.status}
                                    onChange={(e) => handleUpdateAppStatus(app.trackingNumber, e.target.value as any)}
                                    className="text-[11px] font-semibold border border-neutral-300 rounded px-2 py-1 bg-white cursor-pointer"
                                  >
                                    <option value="submitted">submitted (নতুন)</option>
                                    <option value="under_review">under_review (পর্যালোচনা)</option>
                                    <option value="assigned">assigned (আইনজীবী)</option>
                                    <option value="in_court">in_court (আদালত)</option>
                                    <option value="resolved">resolved (নিষ্পন্ন)</option>
                                    <option value="rejected">rejected (বাতিল)</option>
                                  </select>
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <button
                                    onClick={() => setSelectedApp(app)}
                                    className="bg-neutral-900 hover:bg-black text-white px-2.5 py-1 rounded text-[11px] font-semibold transition-colors"
                                  >
                                    নথি দেখুন
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Application Detail Modal / Drawer */}
                  {selectedApp && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                      <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-neutral-200 max-h-[85vh] overflow-y-auto space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                          <div>
                            <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-neutral-100 rounded text-neutral-600">
                              আবেদন ডসিয়ার
                            </span>
                            <h3 className="text-base font-bold text-neutral-900 mt-1">
                              {selectedApp.fullName} — {selectedApp.trackingNumber}
                            </h3>
                          </div>
                          <button 
                            onClick={() => setSelectedApp(null)}
                            className="p-1 hover:bg-neutral-100 rounded"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-neutral-500 font-medium">পিতা / স্বামীর নাম:</span>
                            <p className="font-semibold text-neutral-900">{selectedApp.fatherOrHusbandName}</p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">জাতীয় পরিচয়পত্র / জন্ম নিবন্ধন:</span>
                            <p className="font-semibold text-neutral-900 font-mono">{selectedApp.nidOrBirthReg}</p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">মোবাইল ফোন:</span>
                            <p className="font-semibold text-neutral-900">{selectedApp.phone}</p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">ঠিকানা:</span>
                            <p className="font-semibold text-neutral-900">
                              {selectedApp.upazila}, {selectedApp.district}, {selectedApp.division}
                            </p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">মামলার বিষয়শ্রেণী:</span>
                            <p className="font-semibold text-neutral-900">{selectedApp.caseCategory}</p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">প্রত্যাশিত প্রতিকার:</span>
                            <p className="font-semibold text-neutral-900">{selectedApp.reliefSought || 'আইনি পরামর্শ ও প্রতিনিধিত্ব'}</p>
                          </div>
                        </div>

                        <div className="bg-neutral-50 p-3.5 rounded-lg border border-neutral-200">
                          <span className="text-xs font-bold text-neutral-700 block mb-1">অভিযোগের পূর্ণাঙ্গ বিবরণ:</span>
                          <p className="text-xs text-neutral-800 leading-relaxed whitespace-pre-wrap">
                            {selectedApp.briefDescription}
                          </p>
                        </div>

                        <div className="pt-3 border-t flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-neutral-600 font-semibold">স্ট্যাটাস পরিবর্তন:</span>
                            <select
                              value={selectedApp.status}
                              onChange={(e) => handleUpdateAppStatus(selectedApp.trackingNumber, e.target.value as any)}
                              className="text-xs border border-neutral-300 rounded px-2.5 py-1 font-semibold"
                            >
                              <option value="submitted">submitted</option>
                              <option value="under_review">under_review</option>
                              <option value="assigned">assigned</option>
                              <option value="in_court">in_court</option>
                              <option value="resolved">resolved</option>
                            </select>
                          </div>

                          <button
                            onClick={() => setSelectedApp(null)}
                            className="bg-neutral-900 text-white px-4 py-1.5 rounded text-xs font-semibold"
                          >
                            বন্ধ করুন
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: CASES MANAGEMENT */}
              {activeTab === 'cases' && (
                <div className="space-y-4">
                  {/* Search and Filters */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-lg border border-neutral-200">
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                      <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="কেস অনুসন্ধান..."
                        className="w-full pl-9 pr-3 py-1.5 text-xs border border-neutral-300 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-neutral-500 font-medium">স্ট্যাটাস:</span>
                      <select 
                        value={selectedStatusFilter}
                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        className="text-xs border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none"
                      >
                        <option value="all">সকল কেস</option>
                        <option value="submitted">submitted</option>
                        <option value="under_review">under_review</option>
                        <option value="in_court">in_court</option>
                        <option value="resolved">resolved</option>
                      </select>
                    </div>
                  </div>

                  {/* Cases Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredCases.map((c) => (
                      <div key={c.trackingNumber} className="bg-white rounded-lg border border-neutral-200 p-4 shadow-sm flex flex-col justify-between hover:border-neutral-400 transition-colors">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded border border-neutral-200">
                              {c.trackingNumber}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                              c.status === 'in_court' ? 'bg-amber-50 text-amber-800 border-amber-300' :
                              c.status === 'resolved' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                              'bg-blue-50 text-blue-800 border-blue-300'
                            }`}>
                              {c.status}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold text-neutral-900 leading-snug">
                            {c.title}
                          </h4>

                          <div className="text-xs text-neutral-600 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                              <span>জেলা: <strong className="text-neutral-800">{c.district}</strong></span>
                            </div>
                            {c.assignedLawyer && (
                              <div className="flex items-center gap-1.5">
                                <Gavel className="w-3.5 h-3.5 text-amber-500" />
                                <span>প্যানেল আইনজীবী: <span className="text-neutral-800 font-medium">{c.assignedLawyer}</span></span>
                              </div>
                            )}
                            {c.hearingDate && (
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                                <span>পরবর্তী শুনানি / আপডেট: <span className="text-neutral-800 font-medium">{c.hearingDate}</span></span>
                              </div>
                            )}
                          </div>

                          {c.summary && (
                            <p className="text-xs text-neutral-700 bg-neutral-50 p-2.5 rounded border border-neutral-100 line-clamp-2">
                              {c.summary}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 mt-3 border-t border-neutral-100 flex items-center justify-between">
                          <button
                            onClick={() => {
                              if (onOpenCaseTrackerWithId) {
                                onOpenCaseTrackerWithId(c.trackingNumber);
                              }
                            }}
                            className="text-xs text-neutral-600 hover:text-neutral-900 font-medium flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>নাগরিক ভিউ</span>
                          </button>

                          <button
                            onClick={() => setEditingCase({ ...c })}
                            className="bg-neutral-900 hover:bg-black text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1 shadow-sm"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>সম্পাদনা করুন</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Edit Case Modal */}
                  {editingCase && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl border border-neutral-200 space-y-4">
                        <div className="flex items-center justify-between border-b pb-3">
                          <h3 className="text-sm font-bold text-neutral-900">
                            কেস আপডেট: {editingCase.trackingNumber}
                          </h3>
                          <button 
                            onClick={() => setEditingCase(null)}
                            className="p-1 hover:bg-neutral-100 rounded"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="space-y-3 text-xs">
                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">স্ট্যাটাস:</label>
                            <select
                              value={editingCase.status}
                              onChange={(e) => setEditingCase({ ...editingCase, status: e.target.value as any })}
                              className="w-full border border-neutral-300 rounded p-2 text-xs font-semibold"
                            >
                              <option value="submitted">submitted (নতুন গ্রহণ)</option>
                              <option value="under_review">under_review (পর্যালোচনা)</option>
                              <option value="investigation">investigation (তদন্তাধীন)</option>
                              <option value="in_court">in_court (আদালতে বিচারাধীন)</option>
                              <option value="resolved">resolved (সফল নিষ্পত্তি)</option>
                              <option value="closed">closed (বন্ধ)</option>
                            </select>
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">নিযুক্ত প্যানেল আইনজীবী:</label>
                            <input 
                              type="text"
                              value={editingCase.assignedLawyer || ''}
                              onChange={(e) => setEditingCase({ ...editingCase, assignedLawyer: e.target.value })}
                              placeholder="যেমন: এডভোকেট রফিকুল ইসলাম (সুপ্রিম কোর্ট বার)"
                              className="w-full border border-neutral-300 rounded p-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">পরবর্তী শুনানির তারিখ / পর্যায়:</label>
                            <input 
                              type="text"
                              value={editingCase.hearingDate || ''}
                              onChange={(e) => setEditingCase({ ...editingCase, hearingDate: e.target.value })}
                              placeholder="যেমন: ২৮ মে ২০২৬ (শ্রম আদালত-২)"
                              className="w-full border border-neutral-300 rounded p-2 text-xs"
                            />
                          </div>

                          <div>
                            <label className="font-semibold text-neutral-700 block mb-1">সর্বশেষ অগ্রগতির বিবরণ (পাবলিক ট্র্যাকিংয়ে প্রদর্শিত হবে):</label>
                            <textarea 
                              rows={3}
                              value={editingCase.summary || ''}
                              onChange={(e) => setEditingCase({ ...editingCase, summary: e.target.value })}
                              className="w-full border border-neutral-300 rounded p-2 text-xs"
                            />
                          </div>
                        </div>

                        <div className="pt-3 border-t flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingCase(null)}
                            className="px-3.5 py-1.5 rounded text-xs font-semibold text-neutral-600 hover:bg-neutral-100"
                          >
                            বাতিল
                          </button>

                          <button
                            type="button"
                            onClick={handleSaveCaseEdit}
                            disabled={isSavingCase}
                            className="bg-[#c8102e] hover:bg-[#a50d24] text-white px-4 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 shadow"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{isSavingCase ? 'সংরক্ষণ হচ্ছে...' : 'ফায়ারবেজে সেভ করুন'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: DONATIONS */}
              {activeTab === 'donations' && (
                <div className="space-y-4">
                  <div className="bg-white p-5 rounded-lg border border-neutral-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                        আইনি সহায়তা ও বন্দী প্রতিরক্ষা তহবিল
                      </h4>
                      <div className="text-3xl font-extrabold text-[#c8102e] mt-1">
                        ৳{totalDonationAmount.toLocaleString('en-IN')}
                      </div>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        ফায়ারবেজ <code className="bg-neutral-100 px-1 py-0.5 rounded text-neutral-800 font-mono">/donations</code> কালেকশনে মোট {donations.length}টি সফল পেমেন্ট রেকর্ড
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        অডিট ভেরিফাইড
                      </span>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-neutral-100 text-neutral-600 font-semibold border-b border-neutral-200">
                          <th className="py-2.5 px-3">দাতার নাম</th>
                          <th className="py-2.5 px-3">পরিমাণ</th>
                          <th className="py-2.5 px-3">পেমেন্ট মেথড</th>
                          <th className="py-2.5 px-3">উদ্দেশ্য / ফান্ড</th>
                          <th className="py-2.5 px-3 text-right">তারিখ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200">
                        {donations.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-neutral-500">
                              এখনও কোনো অনুদান রেকর্ড পাওয়া যায়নি।
                            </td>
                          </tr>
                        ) : (
                          donations.map((d, idx) => (
                            <tr key={d.id || idx} className="hover:bg-neutral-50">
                              <td className="py-2.5 px-3 font-semibold text-neutral-900">
                                {d.donorName}
                              </td>
                              <td className="py-2.5 px-3 font-bold text-neutral-900 font-mono">
                                ৳{Number(d.amount).toLocaleString('en-IN')}
                              </td>
                              <td className="py-2.5 px-3">
                                <span className="bg-neutral-100 px-2 py-0.5 rounded text-[11px] font-medium text-neutral-700 border border-neutral-200">
                                  {d.paymentMethod}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 text-neutral-600">
                                {d.purpose || 'সাধারণ আইনি সহায়তা তহবিল'}
                              </td>
                              <td className="py-2.5 px-3 text-right text-neutral-500 font-mono text-[11px]">
                                {new Date(d.createdAt).toLocaleDateString('bn-BD')}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 6: SEEDER & LIVE VERIFICATION */}
              {activeTab === 'verification' && (
                <div className="space-y-6">
                  {/* Step 1: Seeder Box */}
                  <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                        1
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-900">
                          ফায়ারবেজে টেস্ট ডেটা সিডিং (Prepopulate Realistic Cases)
                        </h4>
                        <p className="text-xs text-neutral-500">
                          নিচের বাটনে ক্লিক করলে ৫টি বাংলাদেশী মানবাধিকার ও আইনি সহায়তা কেস ফায়ারবেজে লিখিত হবে।
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-2.5 bg-neutral-50 rounded border border-neutral-200">
                        <span className="font-mono font-bold text-neutral-900 block">BLHRSF-2026-DHK-001</span>
                        <span className="text-neutral-600">সাভার ইপিজেড শ্রমিক বকেয়া মজুরি (ঢাকা)</span>
                      </div>
                      <div className="p-2.5 bg-neutral-50 rounded border border-neutral-200">
                        <span className="font-mono font-bold text-neutral-900 block">BLHRSF-2026-CTG-002</span>
                        <span className="text-neutral-600">সীতাকুণ্ড সংখ্যালঘু ভিটা রক্ষা (চট্টগ্রাম)</span>
                      </div>
                      <div className="p-2.5 bg-neutral-50 rounded border border-neutral-200">
                        <span className="font-mono font-bold text-neutral-900 block">BLHRSF-2026-SYL-003</span>
                        <span className="text-neutral-600">শ্রীমঙ্গল চা-বাগান নারী শ্রমিক স্বাস্থ্য (সিলেট)</span>
                      </div>
                      <div className="p-2.5 bg-neutral-50 rounded border border-neutral-200">
                        <span className="font-mono font-bold text-neutral-900 block">BLHRSF-2026-RAJ-004</span>
                        <span className="text-neutral-600">চারঘাট যৌতুক ও পারিবারিক বিরোধ (রাজশাহী)</span>
                      </div>
                      <div className="p-2.5 bg-neutral-50 rounded border border-neutral-200">
                        <span className="font-mono font-bold text-neutral-900 block">BLHRSF-2026-BAR-005</span>
                        <span className="text-neutral-600">মেঘনা মোহনায় জেলেদের জীবিকার রিট (বরিশাল)</span>
                      </div>
                    </div>

                    <button
                      onClick={handleSeedData}
                      disabled={isSeeding}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-lg text-xs flex items-center gap-2 shadow cursor-pointer"
                    >
                      <Database className={`w-4 h-4 ${isSeeding ? 'animate-spin' : ''}`} />
                      <span>{isSeeding ? 'ফায়ারবেজে ডেটা ইনসার্ট হচ্ছে...' : 'এখনই ডেটা সিড করুন (Seed Database)'}</span>
                    </button>
                  </div>

                  {/* Step 2: Interactive Real-time Verifier */}
                  <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        2
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-900">
                          লাইভ ফায়ারবেজ ট্র্যাকিং ভেরিফায়ার (Live Query Test)
                        </h4>
                        <p className="text-xs text-neutral-500">
                          সরাসরি ফায়ারবেজ Firestore-এর <code className="bg-neutral-100 px-1 py-0.5 rounded font-mono">/cases</code> থেকে রিয়েলটাইমে ডেটা কুয়েরি করে যাচাই করুন।
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-2">
                      <input 
                        type="text"
                        value={verifyTrackingInput}
                        onChange={(e) => setVerifyTrackingInput(e.target.value)}
                        placeholder="ট্র্যাকিং আইডি লিখুন (যেমন: BLHRSF-2026-DHK-001)"
                        className="flex-1 px-3.5 py-2 text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 font-mono font-bold"
                      />
                      <button
                        onClick={() => handleVerifyCaseLive()}
                        disabled={isVerifying}
                        className="w-full sm:w-auto bg-neutral-900 hover:bg-black text-white px-5 py-2 rounded-lg text-xs font-bold transition-all shadow cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Search className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                        <span>{isVerifying ? 'কুয়েরি হচ্ছে...' : 'ফায়ারবেজে লাইভ যাচাই করুন'}</span>
                      </button>
                    </div>

                    {/* Quick Pick Buttons */}
                    <div className="flex items-center gap-2 flex-wrap text-xs text-neutral-500">
                      <span>কুইক টেস্ট:</span>
                      {['BLHRSF-2026-DHK-001', 'BLHRSF-2026-CTG-002', 'BLHRSF-2026-SYL-003', 'BLHRSF-2026-RAJ-004', 'BLHRSF-2026-BAR-005'].map((id) => (
                        <button
                          key={id}
                          onClick={() => {
                            setVerifyTrackingInput(id);
                            handleVerifyCaseLive(id);
                          }}
                          className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-mono text-[11px] px-2 py-0.5 rounded border border-neutral-300 transition-colors cursor-pointer"
                        >
                          {id}
                        </button>
                      ))}
                    </div>

                    {/* Verification Result Output */}
                    {verificationResult && (
                      <div className="mt-4 p-4 bg-emerald-50/70 border border-emerald-300 rounded-xl space-y-3 animate-in fade-in">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-emerald-800">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            <span className="font-bold text-xs uppercase tracking-wide">
                              ফায়ারবেজ থেকে সফলভাবে ডেটা পাওয়া গেছে (Live Verified)
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              if (onOpenCaseTrackerWithId) {
                                onOpenCaseTrackerWithId(verificationResult.trackingId);
                              }
                            }}
                            className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1 rounded text-xs font-semibold flex items-center gap-1 shadow-sm"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>নাগরিক ট্র্যাকার প্রিভিউ ওপেন করুন</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-white p-3 rounded-lg border border-emerald-200">
                          <div>
                            <span className="text-neutral-500 font-medium">ট্র্যাকিং নম্বর:</span>
                            <p className="font-mono font-bold text-neutral-900">{verificationResult.trackingId}</p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">বর্তমান স্ট্যাটাস:</span>
                            <p className="font-bold text-neutral-900">
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                                {verificationResult.status}
                              </span>
                            </p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">আবেদনকারী / ভিকটিম:</span>
                            <p className="font-semibold text-neutral-900">{verificationResult.victimName}</p>
                          </div>
                          <div>
                            <span className="text-neutral-500 font-medium">জেলা ও ট্রাইব্যুনাল:</span>
                            <p className="font-semibold text-neutral-900">{verificationResult.district} ({verificationResult.courtName})</p>
                          </div>
                          <div className="col-span-1 md:col-span-2">
                            <span className="text-neutral-500 font-medium">নিযুক্ত প্যানেল আইনজীবী:</span>
                            <p className="font-semibold text-neutral-900">{verificationResult.assignedAdvocate}</p>
                          </div>
                          <div className="col-span-1 md:col-span-2">
                            <span className="text-neutral-500 font-medium">সারসংক্ষেপ ও অগ্রগতি:</span>
                            <p className="text-neutral-800 leading-relaxed">{verificationResult.incidentDescription}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {verificationError && (
                      <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-xs">
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                        <span>{verificationError}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="bg-neutral-100 border-t border-neutral-200 px-5 py-2.5 flex items-center justify-between text-[11px] text-neutral-500">
          <span>বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সাপোর্ট ফাউন্ডেশন (BLHRSF) • কেন্দ্রীয় লিগ্যাল টিম</span>
          <span className="font-mono">DB: ai-studio-blhrsfbangladesh</span>
        </div>
      </div>
    </div>
  );
};
