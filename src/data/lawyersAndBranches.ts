import { BranchOffice, PanelAdvocate, LegalAidCase } from '../types';

export const sampleBranches: BranchOffice[] = [
  {
    id: 'br-dhaka',
    district: 'Dhaka',
    division: 'Dhaka',
    name: {
      bn: 'ঢাকা কেন্দ্রীয় ও বিভাগীয় প্রধান কার্যালয়',
      en: 'Dhaka Central & Divisional Head Office'
    },
    address: {
      bn: 'প্রধান কার্যালয়: ১৪ কোর্ট হাউজ স্ট্রীট, জাওয়াহের কমপ্লেক্স, ৩য় তলা, রুম নাম্বার: ৩০৪, কোতোয়ালি, জজ কোর্ট, ঢাকা।',
      en: 'Head Office: 14 Court House Street, Jawaher Complex, 3rd Floor, Room No: 304, Kotwali, Judge Court, Dhaka.'
    },
    coordinator: {
      name: 'Advocate Mahfuzur Rahman',
      role: {
        bn: 'বিভাগীয় প্রধান সমন্বয়কারী',
        en: 'Divisional Chief Coordinator'
      },
      phone: '+880 1676-677389'
    },
    leadAdvocate: 'Barrister K. M. Mahbubur Rahman (Supreme Court of Bangladesh)',
    hotline: '+৮৮০১৬৭৬৬৭৭৩৮৯, +৮৮০১৯১২৫৪৯৬৮৩',
    email: 'info@blhrsf.bd'
  },
  {
    id: 'br-ctg',
    district: 'Chattogram',
    division: 'Chattogram',
    name: {
      bn: 'চট্টগ্রাম বিভাগীয় ও জেলা কার্যালয়',
      en: 'Chattogram Divisional & District Office'
    },
    address: {
      bn: 'আন্দারকিল্লা ল চেম্বার্স (৪র্থ তলা), কোর্ট হিল রোড, কোতোয়ালি, চট্টগ্রাম-৪০০০',
      en: 'Andarkilla Law Chambers (4th Floor), Court Hill Road, Kotwali, Chattogram-4000'
    },
    coordinator: {
      name: 'Advocate Shahadat Hossain Chowdhury',
      role: {
        bn: 'চট্টগ্রাম বিভাগীয় সমন্বয়ক',
        en: 'Chattogram Division Coordinator'
      },
      phone: '+880 1819-223344'
    },
    leadAdvocate: 'Advocate Dilruba Begum (District Bar Association)',
    hotline: '+880 1819-223344',
    email: 'chattogram@blhrsf.bd'
  },
  {
    id: 'br-sylhet',
    district: 'Sylhet',
    division: 'Sylhet',
    name: {
      bn: 'সিলেট বিভাগীয় কার্যালয়',
      en: 'Sylhet Divisional Office'
    },
    address: {
      bn: 'জিন্দা বাজার বার টাওয়ার (৩য় তলা), কোর্ট পয়েন্ট, সিলেট-৩১০০',
      en: 'Zinda Bazar Bar Tower (3rd Floor), Court Point, Sylhet-3100'
    },
    coordinator: {
      name: 'Advocate Enamul Haque',
      role: {
        bn: 'সিলেট সমন্বয়কারী',
        en: 'Sylhet Coordinator'
      },
      phone: '+880 1712-334455'
    },
    leadAdvocate: 'Advocate Syed Abdul Karim',
    hotline: '+880 1712-334455',
    email: 'sylhet@blhrsf.bd'
  },
  {
    id: 'br-rajshahi',
    district: 'Rajshahi',
    division: 'Rajshahi',
    name: {
      bn: 'রাজশাহী বিভাগীয় কার্যালয়',
      en: 'Rajshahi Divisional Office'
    },
    address: {
      bn: 'আলুপট্টি মোড়, জজ কোর্ট রোড, বোয়ালিয়া, রাজশাহী-৬০০০',
      en: 'Alupatti More, Judge Court Road, Boalia, Rajshahi-6000'
    },
    coordinator: {
      name: 'Advocate Golam Mostafa',
      role: {
        bn: 'রাজশাহী সমন্বয়ক',
        en: 'Rajshahi Coordinator'
      },
      phone: '+880 1715-445566'
    },
    leadAdvocate: 'Advocate Nilufar Yasmin',
    hotline: '+880 1715-445566',
    email: 'rajshahi@blhrsf.bd'
  },
  {
    id: 'br-khulna',
    district: 'Khulna',
    division: 'Khulna',
    name: {
      bn: 'খুলনা বিভাগীয় কার্যালয়',
      en: 'Khulna Divisional Office'
    },
    address: {
      bn: 'কেডিএ এভিনিউ, রয়েল মোড়, খুলনা-৯১০০',
      en: 'KDA Avenue, Royal More, Khulna-9100'
    },
    coordinator: {
      name: 'Advocate Sheikh Mizanur Rahman',
      role: {
        bn: 'খুলনা সমন্বয়ক',
        en: 'Khulna Coordinator'
      },
      phone: '+880 1714-556677'
    },
    leadAdvocate: 'Advocate Gazi Kamrul Islam',
    hotline: '+880 1714-556677',
    email: 'khulna@blhrsf.bd'
  },
  {
    id: 'br-barishal',
    district: 'Barishal',
    division: 'Barishal',
    name: {
      bn: 'বরিশাল বিভাগীয় কার্যালয়',
      en: 'Barishal Divisional Office'
    },
    address: {
      bn: 'সদর রোড, জজ কোর্ট প্রাঙ্গণ, বরিশাল-৮২০০',
      en: 'Sadar Road, Judge Court Premises, Barishal-8200'
    },
    coordinator: {
      name: 'Advocate Jahangir Hossain',
      role: {
        bn: 'বরিশাল সমন্বয়ক',
        en: 'Barishal Coordinator'
      },
      phone: '+880 1713-778899'
    },
    leadAdvocate: 'Advocate Salma Akhter',
    hotline: '+880 1713-778899',
    email: 'barishal@blhrsf.bd'
  },
  {
    id: 'br-rangpur',
    district: 'Rangpur',
    division: 'Rangpur',
    name: {
      bn: 'রংপুর বিভাগীয় কার্যালয়',
      en: 'Rangpur Divisional Office'
    },
    address: {
      bn: 'জাহাজ কোম্পানি মোড়, জিলা স্কুল রোড, রংপুর-৫৪০০',
      en: 'Jahaj Company More, Zilla School Road, Rangpur-5400'
    },
    coordinator: {
      name: 'Advocate Abdul Baten Sarkar',
      role: {
        bn: 'রংপুর সমন্বয়ক',
        en: 'Rangpur Coordinator'
      },
      phone: '+880 1716-889900'
    },
    leadAdvocate: 'Advocate Monowara Begum',
    hotline: '+880 1716-889900',
    email: 'rangpur@blhrsf.bd'
  },
  {
    id: 'br-mymensingh',
    district: 'Mymensingh',
    division: 'Mymensingh',
    name: {
      bn: 'ময়মনসিংহ বিভাগীয় কার্যালয়',
      en: 'Mymensingh Divisional Office'
    },
    address: {
      bn: 'গাঙ্গিনাপাড় মোড়, টাউন হল রোড, ময়মনসিংহ-২২০০',
      en: 'Ganginarpar More, Town Hall Road, Mymensingh-2200'
    },
    coordinator: {
      name: 'Advocate Tariqul Anwar',
      role: {
        bn: 'ময়মনসিংহ সমন্বয়ক',
        en: 'Mymensingh Coordinator'
      },
      phone: '+880 1718-990011'
    },
    leadAdvocate: 'Advocate Motiur Rahman',
    hotline: '+880 1718-990011',
    email: 'mymensingh@blhrsf.bd'
  }
];

export const samplePanelAdvocates: PanelAdvocate[] = [
  {
    id: 'adv-01',
    name: 'Barrister K. M. Mahbubur Rahman',
    chamber: {
      bn: 'সুপ্রিম কোর্ট বার অ্যাসোসিয়েশন ভবন, ঢাকা',
      en: 'Supreme Court Bar Association Building, Dhaka'
    },
    court: 'Supreme Court of Bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    specialization: {
      bn: 'সাংবিধানিক রিট পিটিশন, ফৌজদারি জামিন ও জনস্বার্থ মামলা (PIL)',
      en: 'Constitutional Writs, Criminal Defense & Public Interest Litigation'
    },
    experienceYears: 24,
    proBonoCasesHandled: 420
  },
  {
    id: 'adv-02',
    name: 'Advocate Dilruba Begum',
    chamber: {
      bn: 'চট্টগ্রাম জেলা ও দায়রা জজ আদালত বার ভবন',
      en: 'Chattogram District & Sessions Judge Court Bar Building'
    },
    court: 'District & Sessions Judge Court',
    division: 'Chattogram',
    district: 'Chattogram',
    specialization: {
      bn: 'নারী ও শিশু নির্যাতন দমন, পারিবারিক সহিংসতা প্রতিরোধ ও সালিশ',
      en: 'Women & Child Protection, Domestic Violence & Civil Mediation'
    },
    experienceYears: 18,
    proBonoCasesHandled: 310
  },
  {
    id: 'adv-03',
    name: 'Advocate Shamsul Alam',
    chamber: {
      bn: 'সুপ্রিম কোর্ট চেম্বার ৩১০, সুপ্রিম কোর্ট অ্যানেক্স ভবন, ঢাকা',
      en: 'Chamber 310, Supreme Court Annex Building, Dhaka'
    },
    court: 'Supreme Court of Bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    specialization: {
      bn: 'হেফাজতে নির্যাতন নিবারণ, হেবিয়াস কর্পাস ও নাগরিক স্বাধীনতা',
      en: 'Anti-Torture Defense, Habeas Corpus & Civil Liberties'
    },
    experienceYears: 22,
    proBonoCasesHandled: 385
  },
  {
    id: 'adv-04',
    name: 'Advocate Nilufar Yasmin',
    chamber: {
      bn: 'রাজশাহী বার ভবন-১, কোর্ট এলাকা, রাজশাহী',
      en: 'Rajshahi Bar Building-1, Court Area, Rajshahi'
    },
    court: 'District & Sessions Judge Court',
    division: 'Rajshahi',
    district: 'Rajshahi',
    specialization: {
      bn: 'ভূমি অধিকার, প্রান্তিক কৃষক ও ক্ষুদ্র নৃগোষ্ঠীর আইনি সুরক্ষা',
      en: 'Land Rights, Agrarian Rights & Indigenous Legal Aid'
    },
    experienceYears: 15,
    proBonoCasesHandled: 230
  },
  {
    id: 'adv-05',
    name: 'Advocate Sheikh Mizanur Rahman',
    chamber: {
      bn: 'খুলনা জেলা আইনজীবী সমিতি ভবন, খুলনা',
      en: 'Khulna District Bar Association Building, Khulna'
    },
    court: 'District & Sessions Judge Court',
    division: 'Khulna',
    district: 'Khulna',
    specialization: {
      bn: 'শ্রম অধিকার, পরিবেশ আইন ও শ্রমিক ক্ষতিপূরণ ট্রাইব্যুনাল',
      en: 'Labor Law, Environmental Writs & Compensation Tribunals'
    },
    experienceYears: 19,
    proBonoCasesHandled: 290
  }
];

export const sampleLegalAidCases: LegalAidCase[] = [
  {
    trackingId: 'BLHRSF-2026-DH-8491',
    submittedAt: '2026-02-25 10:30 AM',
    category: 'freedom_of_speech',
    victimName: 'Md. Rafiqul Islam (Journalist)',
    complainantName: 'Md. Rafiqul Islam',
    phone: '01712-XXXXXX',
    district: 'Dhaka',
    division: 'Dhaka',
    incidentDate: '2026-02-20',
    incidentDescription: 'Harassment and arbitrary cyber complaint filed following an investigative report on public healthcare irregularities.',
    urgency: 'high',
    status: 'Lawyer Assigned',
    assignedAdvocate: 'Adv. Shamsul Alam (Supreme Court Bar)',
    courtName: 'Cyber Tribunal Dhaka & High Court Division',
    nextUpdate: 'March 10, 2026 (Bail Hearing)',
    isConfidential: true
  },
  {
    trackingId: 'BLHRSF-2026-CTG-4120',
    submittedAt: '2026-02-20 03:15 PM',
    category: 'women_and_children',
    victimName: 'Ruksana Begum',
    complainantName: 'Ruksana Begum',
    phone: '01819-XXXXXX',
    district: 'Chattogram',
    division: 'Chattogram',
    incidentDate: '2026-02-14',
    incidentDescription: 'Severe domestic violence and unlawful eviction from marital home over dowry demands.',
    urgency: 'high',
    status: 'Court Filing / Salish',
    assignedAdvocate: 'Adv. Dilruba Begum (Chattogram Bar)',
    courtName: 'Women and Children Repression Prevention Tribunal-2, Chattogram',
    nextUpdate: 'March 08, 2026 (Mediation & Maintenance Hearing)',
    isConfidential: true
  },
  {
    trackingId: 'BLHRSF-2026-RAJ-1904',
    submittedAt: '2026-02-12 11:00 AM',
    category: 'minority_rights',
    victimName: 'Soren Indigenous Family Cooperative',
    complainantName: 'Babul Soren',
    phone: '01715-XXXXXX',
    district: 'Dinajpur',
    division: 'Rangpur',
    incidentDate: '2026-02-05',
    incidentDescription: 'Attempted forcible grab of ancestral agricultural plot by influential local consortium.',
    urgency: 'medium',
    status: 'Under Review',
    assignedAdvocate: 'Adv. Rebecca Soren (Dinajpur Bar Panel)',
    courtName: 'Senior Assistant Judge Court, Dinajpur',
    nextUpdate: 'March 15, 2026 (Status Injunction Review)',
    isConfidential: false
  },
  {
    trackingId: 'BLHRSF-2026-SYL-7721',
    submittedAt: '2026-01-29 02:40 PM',
    category: 'prison_reform',
    victimName: 'Karim Ullah (Undertrial Detainee for 4 years)',
    complainantName: 'Shokina Khatun (Wife)',
    phone: '01712-XXXXXX',
    district: 'Sylhet',
    division: 'Sylhet',
    incidentDate: '2022-04-10',
    incidentDescription: 'Incarceration without trial for 4 years due to extreme poverty and lack of defense counsel.',
    urgency: 'high',
    status: 'Resolved',
    assignedAdvocate: 'Barrister K. M. Mahbubur Rahman',
    courtName: 'High Court Division (Criminal Miscellaneous Branch)',
    nextUpdate: 'Case Resolved: Secured Unconditional Ad-Interim Bail on 18 Feb 2026.',
    isConfidential: false
  }
];

export const branchOffices = sampleBranches;
export const divisionalPanelLawyers = samplePanelAdvocates;

