import { Publication } from '../types';

export const samplePublications: Publication[] = [
  {
    id: 'pub-01',
    title: {
      bn: 'বাংলাদেশ মানবাধিকার পরিস্থিতি বার্ষিক প্রতিবেদন ২০২৫-২০২৬',
      en: 'Bangladesh Annual Human Rights Situation Report 2025-2026'
    },
    subtitle: {
      bn: 'মৌলিক অধিকারের সংরক্ষণ, বিচারহীনতা নিরসন এবং আইনি সংস্কারের চিত্র',
      en: 'Defending Fundamental Freedoms, Ending Impunity & Strategic Legal Reforms'
    },
    year: 2026,
    pages: 218,
    fileSize: '14.2 MB',
    coverImage: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80',
    description: {
      bn: 'বিএলএইচআরএসএফ-এর বার্ষিক গবেষণা প্রতিবেদন যাতে ৬৪টি জেলায় মানবাধিকার লঙ্ঘন, রিট পিটিশন এবং আইনি সহায়তার পরিসংখ্যান সংকলিত হয়েছে।',
      en: 'Comprehensive flagship annual evaluation documenting rights violations, prison conditions, judicial reforms, and pro-bono defense across 64 districts.'
    },
    topics: ['freedom_of_speech', 'extrajudicial_justice', 'women_and_children', 'prison_reform']
  },
  {
    id: 'pub-02',
    title: {
      bn: 'নারী ও শিশু নির্যাতন প্রতিরোধে আইনি সহায়তার নির্দেশিকা ও হ্যান্ডবুক',
      en: 'Practical Handbook for Legal Aid & Protection Against Gender-Based Violence'
    },
    subtitle: {
      bn: 'তৃণমূল পর্যায়ে ভুক্তভোগী নারী ও প্যারালিগ্যাল কর্মীদের জন্য রেফারেন্স গাইড',
      en: 'Grassroots Paralegal & Defense Counsel Reference on Domestic Violence Litigation'
    },
    year: 2025,
    pages: 140,
    fileSize: '8.6 MB',
    coverImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
    description: {
      bn: 'পারিবারিক সহিংসতা ও যৌতুক মামলায় আইনি প্রক্রিয়ার ধাপ, ভিকটিম সাপোর্ট এবং জরুরি সুরক্ষা আদেশের নিয়মাবলি।',
      en: 'Step-by-step procedural manual covering protective orders, victim welfare funds, and mediation standards in Bangladesh courts.'
    },
    topics: ['women_and_children', 'legal_aid_access']
  },
  {
    id: 'pub-03',
    title: {
      bn: 'গণমাধ্যমের স্বাধীনতা ও সাইবার আইনি পর্যালোচনা ২০২৫',
      en: 'Media Freedom & Cyber Security Law Compendium 2025'
    },
    subtitle: {
      bn: 'সাংবাদিকদের সুরক্ষা ও মুক্তমত প্রকাশের অধিকার বাস্তবায়ন সংক্রান্ত গবেষণা',
      en: 'Legal Analysis of Freedom of Expression and Online Expression in Bangladesh'
    },
    year: 2025,
    pages: 96,
    fileSize: '6.4 MB',
    coverImage: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=600&q=80',
    description: {
      bn: 'সাইবার আইনের বিভিন্ন ধারার অপপ্রয়োগ এবং সাংবাদিকদের আইনি অধিকার সুরক্ষায় উচ্চ আদালতের যুগান্তকারী রায়ের সারসংক্ষেপ।',
      en: 'A legal brief detailing jurisprudence, landmark Supreme Court bail decisions, and policy reform roadmaps for digital security laws.'
    },
    topics: ['freedom_of_speech', 'digital_security']
  }
];
