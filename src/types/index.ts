export type Language = 'bn' | 'en';

export type ArticleCategory = 
  | 'REPORT' 
  | 'INVESTIGATION' 
  | 'DISPATCH' 
  | 'LEGAL_BRIEF' 
  | 'PRESS_RELEASE' 
  | 'URGENT_ACTION';

export type HumanRightsTopic = 
  | 'freedom_of_speech'
  | 'women_and_children'
  | 'extrajudicial_justice'
  | 'minority_rights'
  | 'labor_rights'
  | 'digital_security'
  | 'environmental_justice'
  | 'refugee_and_border'
  | 'prison_reform'
  | 'legal_aid_access';

export type BangladeshDivision = 
  | 'Dhaka'
  | 'Chattogram'
  | 'Rajshahi'
  | 'Khulna'
  | 'Barishal'
  | 'Sylhet'
  | 'Rangpur'
  | 'Mymensingh'
  | 'National';

export interface Article {
  id: string;
  category: ArticleCategory;
  topic: HumanRightsTopic;
  division: BangladeshDivision;
  district?: string;
  date: string;
  readTime: string;
  isFeatured?: boolean;
  isLeadStory?: boolean;
  image: string;
  imageCaption: {
    bn: string;
    en: string;
  };
  title: {
    bn: string;
    en: string;
  };
  summary: {
    bn: string;
    en: string;
  };
  content: {
    bn: string[];
    en: string[];
  };
  keyFindings?: {
    bn: string[];
    en: string[];
  };
  recommendations?: {
    bn: string[];
    en: string[];
  };
  legalReferences?: string[];
  author: {
    name: string;
    title: {
      bn: string;
      en: string;
    };
  };
  pdfDownloadUrl?: string;
}

export interface LegalAidCase {
  trackingId: string;
  submittedAt: string;
  category: HumanRightsTopic;
  victimName: string;
  complainantName: string;
  phone: string;
  district: string;
  division: BangladeshDivision;
  incidentDate: string;
  incidentDescription: string;
  urgency: 'high' | 'medium' | 'low';
  status: 'Received' | 'Under Review' | 'Lawyer Assigned' | 'Court Filing / Salish' | 'Resolved';
  assignedAdvocate?: string;
  courtName?: string;
  nextUpdate?: string;
  isConfidential: boolean;
}

export interface BranchOffice {
  id: string;
  district: string;
  division: BangladeshDivision;
  name: {
    bn: string;
    en: string;
  };
  address: {
    bn: string;
    en: string;
  };
  coordinator: {
    name: string;
    role: {
      bn: string;
      en: string;
    };
    phone: string;
  };
  leadAdvocate: string;
  hotline: string;
  email: string;
}

export interface PanelAdvocate {
  id: string;
  name: string;
  chamber: {
    bn: string;
    en: string;
  };
  court: 'Supreme Court of Bangladesh' | 'District & Sessions Judge Court';
  division: BangladeshDivision;
  district: string;
  specialization: {
    bn: string;
    en: string;
  };
  experienceYears: number;
  proBonoCasesHandled: number;
}

export interface Publication {
  id: string;
  title: {
    bn: string;
    en: string;
  };
  subtitle: {
    bn: string;
    en: string;
  };
  year: number;
  pages: number;
  coverImage: string;
  fileSize: string;
  description: {
    bn: string;
    en: string;
  };
  topics: HumanRightsTopic[];
}

export interface Petition {
  id: string;
  title: {
    bn: string;
    en: string;
  };
  summary: {
    bn: string;
    en: string;
  };
  targetAuthority: {
    bn: string;
    en: string;
  };
  goalSignatures: number;
  currentSignatures: number;
  deadline: string;
  demands: {
    bn: string[];
    en: string[];
  };
}

export type CommitteeCategory = 
  | 'top_leadership'
  | 'secretariat'
  | 'secretaries'
  | 'executive_members';

export interface CommitteeMember {
  id: string;
  name: {
    bn: string;
    en: string;
  };
  designation: {
    bn: string;
    en: string;
  };
  category: CommitteeCategory;
  rank: number;
  avatarUrl?: string;
  phone?: string;
  nid?: string;
  bloodGroup?: string;
  email?: string;
  location?: string;
  division?: BangladeshDivision | string;
  district?: string;
  upazila?: string;
  isKeyLeader?: boolean;
  memberCode?: string;
  status?: 'active' | 'honorary' | 'leave' | 'removed' | 'inactive';
}

export type MembershipType = 
  | 'central_committee' 
  | 'panel_lawyer' 
  | 'district_executive' 
  | 'general_member';

export interface MembershipApplication {
  applicationId: string;
  fullNameBn: string;
  fullNameEn: string;
  phone: string;
  email?: string;
  nid: string;
  bloodGroup?: string;
  profession: string;
  membershipType: MembershipType;
  division: BangladeshDivision | string;
  district: string;
  upazila?: string;
  experience?: string;
  motivation?: string;
  avatarUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  approvedAt?: string;
  assignedMemberCode?: string;
  assignedDesignation?: string;
}

export interface FoundationService {
  id: string;
  title: {
    bn: string;
    en: string;
  };
  shortDescription: {
    bn: string;
    en: string;
  };
  fullDescription: {
    bn: string;
    en: string;
  };
  image: string;
  badge: {
    bn: string;
    en: string;
  };
  features: {
    bn: string[];
    en: string[];
  };
  hotline: string;
  targetBeneficiaries: {
    bn: string;
    en: string;
  };
}

export interface FoundationEvent {
  id: string;
  title: {
    bn: string;
    en: string;
  };
  date: string;
  location: {
    bn: string;
    en: string;
  };
  category: string;
  image: string;
  summary: {
    bn: string;
    en: string;
  };
  attendeesCount?: number;
}
