import { FoundationService, FoundationEvent } from '../types';
import salishImg from '../assets/images/blhrsf_salish_mediation_1788351707622.jpg';
import servicesBannerImg from '../assets/images/blhrsf_services_banner_1788351691956.jpg';
import courtLegalAidImg from '../assets/images/court_legal_aid_1794239698386.jpg';
import womenChildImg from '../assets/images/blhrsf_women_child_1788351723800.jpg';
import legalWorkshopImg from '../assets/images/legal_awareness_workshop_1794239682664.jpg';
import emergencyReliefImg from '../assets/images/emergency_relief_aid_1794239660894.jpg';

export const foundationServices: FoundationService[] = [
  {
    id: 'service-1',
    title: {
      bn: 'পারিবারিক বিরোধ নিষ্পত্তি ও সালিশ (Family Dispute Resolution)',
      en: 'Family Dispute Resolution & Mediation (Salish)'
    },
    shortDescription: {
      bn: 'দেনমোহর, ভরণপোষণ, দাম্পত্য কলহ এবং পারিবারিক সম্পত্তি বিরোধে বিজ্ঞ সালিশ বোর্ডের মাধ্যমে বিকল্প বিরোধ নিষ্পত্তি (ADR)।',
      en: 'Alternative dispute resolution (ADR) and amicable mediation for dowry, maintenance, marital disputes, and inheritance conflicts.'
    },
    fullDescription: {
      bn: 'বাংলাদেশ লিগ্যাল এন্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশনের অভিজ্ঞ সালিশ ও মধ্যস্থতাকারী প্যানেল উভয় পক্ষের সম্মতিতে আদালতের দীর্ঘসূত্রিতা পরিহার করে দ্রুত, পক্ষপাতহীন ও বিনামূল্যে পারিবারিক বিরোধ মীমাংসা নিশ্চিত করে।',
      en: 'BLHRSF’s dedicated mediation council resolves domestic and family disagreements peacefully, bypassing protracted court litigation through lawful alternative dispute resolution.'
    },
    image: salishImg,
    badge: {
      bn: 'বিকল্প বিরোধ নিষ্পত্তি (ADR)',
      en: 'Alternative Dispute Resolution'
    },
    features: {
      bn: [
        'দেনমোহর ও খোরপোষ আদায়ে সহায়তা',
        'দাম্পত্য পুনর্মিলন ও আপোষ নিষ্পত্তি',
        'সন্তানের হেফাজত ও অভিভাবকত্ব মধ্যস্থতা',
        'উভয়পক্ষের সম্মতিতে রেজিস্টার্ড সালিশ নামা'
      ],
      en: [
        'Dower & Maintenance settlement',
        'Marital counseling & reconciliation',
        'Child custody & guardianship mediation',
        'Legally executed amicable settlement deed'
      ]
    },
    hotline: '+880 1711-667788',
    targetBeneficiaries: {
      bn: 'অসহায় নারী, পরিবার ও প্রান্তিক দম্পতি',
      en: 'Vulnerable women, families & underprivileged couples'
    }
  },
  {
    id: 'service-2',
    title: {
      bn: 'মানবাধিকার সহায়তা ও অনুসন্ধান (Human Rights Assistance)',
      en: 'Human Rights Protection & Field Fact-Finding'
    },
    shortDescription: {
      bn: 'নির্যাতন, গুম, বেআইনি আটক, ভূমি দখল ও ক্ষমতার অপব্যবহারের বিরুদ্ধে তৃণমূল অনুসন্ধান এবং প্রত্যক্ষ লিগ্যাল প্রটেকশন।',
      en: 'Investigative fact-finding, urgent legal intervention, and defense against arbitrary detention, torture, and unlawful land grabbing.'
    },
    fullDescription: {
      bn: 'দেশের যেকোনো প্রান্তে মানবাধিকার লঙ্ঘনের ঘটনা ঘটলে আমাদের কেন্দ্রীয় ও জেলা অনুসন্ধান উইং ঘটনাস্থলে উপস্থিত হয়ে তথ্য প্রমাণ সংগ্রহ করে, ভুক্তভোগীকে তাৎক্ষণিক নিরাপত্তা দেয় এবং সংশ্লিষ্ট কর্তৃপক্ষের বিরুদ্ধে আইনি পদক্ষেপ গ্রহণ করে।',
      en: 'Our dedicated field investigation units deploy across Bangladesh to document rights violations, provide on-ground protection, and initiate legal proceedings against perpetrators.'
    },
    image: servicesBannerImg,
    badge: {
      bn: 'তদন্ত ও অনুসন্ধান উইং',
      en: 'Investigation & Fact-Finding Wing'
    },
    features: {
      bn: [
        '২৪/৭ মানবাধিকার জরুরি সহায়তা সেল',
        'নিরপেক্ষ ফ্যাক্ট-ফাইন্ডিং রিপোর্ট প্রণয়ন',
        'থানায় জিডি, মামলা দায়ের ও লিগ্যাল নোটিশ',
        'ভুক্তভোগী ও সাক্ষীদের নিরাপত্তা সহায়তা'
      ],
      en: [
        '24/7 Human Rights Rapid Response Cell',
        'Independent investigative fact-finding reports',
        'Police complaints, case filing & legal notices',
        'Victim & witness protection coordination'
      ]
    },
    hotline: '+880 1711-889900',
    targetBeneficiaries: {
      bn: 'নিপীড়িত নাগরিক, সংখ্যালঘু ও অধিকারবঞ্চিত মানুষ',
      en: 'Oppressed citizens, minority groups & marginalized communities'
    }
  },
  {
    id: 'service-3',
    title: {
      bn: 'বিনামূল্যে আইনি পরামর্শ ও মামলা পরিচালনা (Legal Advice)',
      en: 'Free Legal Aid & Court Defense'
    },
    shortDescription: {
      bn: 'সুপ্রিম কোর্ট ও জেলা জজ কোর্টের অভিজ্ঞ আইনজীবীদের মাধ্যমে দরিদ্র বিচারপ্রার্থীদের জন্য সম্পূর্ণ বিনামূল্যে আইনি সেবা।',
      en: 'Complete pro-bono legal consultation, case evaluation, and court representation by Supreme Court and District Court advocates.'
    },
    fullDescription: {
      bn: 'অর্থের অভাবে যেন কোনো নাগরিক ন্যায়বিচার থেকে বঞ্চিত না হয়, সেজন্য দেওয়ানি ও ফৌজদারি উভয় ধরনের মামলায় ফাউন্ডেশনের ১,৪৫০+ তালিকাভুক্ত প্যানেল আইনজীবী বিনামূল্যে আদালতে মামলা পরিচালনা ও জামিন শুনানি করেন।',
      en: 'Ensuring financial hardship never denies justice. Our network of over 1,450 accredited panel advocates provides free court representation and bail hearings.'
    },
    image: courtLegalAidImg,
    badge: {
      bn: 'প্রো-বোনো লিগ্যাল এইড',
      en: 'Pro-Bono Legal Aid'
    },
    features: {
      bn: [
        'প্রাথমিক আইনি পরামর্শ ও কেস স্টাডি',
        'আদালতে বিনামূল্যে আইনজীবী নিয়োগ',
        'কারাগারে থাকা বন্দীদের জামিন সহায়তা',
        'রিট ও মৌলিক অধিকার সুরক্ষা পিটিশন'
      ],
      en: [
        'Initial legal counsel & case evaluation',
        'Pro-bono advocate appointment in court',
        'Prison bail and legal release defense',
        'Constitutional writ petitions for basic rights'
      ]
    },
    hotline: '+880 1711-223344',
    targetBeneficiaries: {
      bn: 'দরিদ্র বিচারপ্রার্থী, অসচ্ছল শ্রমিক ও কারাবন্দী',
      en: 'Underprivileged litigants, workers & indigent prisoners'
    }
  },
  {
    id: 'service-4',
    title: {
      bn: 'নারী ও শিশু সুরক্ষা সেল (Women & Child Protection)',
      en: 'Women & Child Rights Protection & Rehabilitation'
    },
    shortDescription: {
      bn: 'যৌতুক, শারীরিক ও মানসিক নির্যাতন, বাল্যবিয়ে এবং সাইবার অপরাধের বিরুদ্ধে নারীদের তাৎক্ষণিক সুরক্ষা ও আইনি সহায়তা।',
      en: 'Dedicated legal defense, shelter coordination, and emergency response against domestic violence, dowry, child marriage, and cyber abuse.'
    },
    fullDescription: {
      bn: 'নারী ও শিশুদের অধিকার সুরক্ষায় বিশেষ সেল গঠন করে নারী আইনজীবীদের তত্ত্বাবধানে আইনি কাউন্সিলিং, ট্রমা সাপোর্ট এবং আদালতে নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে জোরালো আইনি প্রতিনিধিত্ব প্রদান করা হয়।',
      en: 'Specialized women-led legal counseling desks offering rapid crisis response, psychosocial support, and rigorous representation in Women & Children Repression Prevention Tribunals.'
    },
    image: womenChildImg,
    badge: {
      bn: 'নারী ও শিশু ডেস্ক',
      en: 'Women & Child Desk'
    },
    features: {
      bn: [
        'নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে মামলা',
        'বাল্যবিয়ে প্রতিরোধে তাৎক্ষণিক হস্তক্ষেপ',
        'সাইবার বুলিং ও ব্ল্যাকমেইল প্রতিরোধ সেল',
        'নিরাপদ আশ্রয় ও মানসিক স্বাস্থ্য কাউন্সেলিং'
      ],
      en: [
        'Legal prosecution in Special Tribunals',
        'Rapid field intervention against child marriage',
        'Anti-cyberbullying & online harassment desk',
        'Shelter access & trauma counseling'
      ]
    },
    hotline: '+880 1711-556677',
    targetBeneficiaries: {
      bn: 'নির্যাতনের শিকার নারী, কন্যাশিশু ও কিশোরী',
      en: 'Abused women, children & adolescent girls'
    }
  },
  {
    id: 'service-5',
    title: {
      bn: 'আইন সচেতনতা ও কর্মশালা (Legal Awareness Workshops)',
      en: 'Legal Rights Awareness & Community Education'
    },
    shortDescription: {
      bn: 'তৃণমূল পর্যায়ে সংবিধান, নাগরিক অধিকার ও লিগ্যাল এইড প্রাপ্তির উপায় সম্পর্কে সচেতনতামূলক সেমিনার, লিফলেট বিতরণ ও ক্যাম্প।',
      en: 'Grassroots training workshops, civic education seminars, and human rights legal literacy campaigns across communities.'
    },
    fullDescription: {
      bn: 'আইন না জানার কারণে যাতে সাধারণ মানুষ শোষিত না হয়, সেজন্য স্কুল-কলেজ, বিশ্ববিদ্যালয় ও গ্রামীণ হাট-বাজারে নিয়মিত মানবাধিকার ও আইন সচেতনতামূলক কর্মশালা ও মুক্ত আলোচনা সেশন আয়োজন করা হয়।',
      en: 'Empowering citizens with legal literacy through structured community seminars, educational brochures, and open legal aid clinics across all 64 districts.'
    },
    image: legalWorkshopImg,
    badge: {
      bn: 'গণসচেতনতা কর্মসূচি',
      en: 'Public Awareness Program'
    },
    features: {
      bn: [
        'জেলা ও উপজেলা পর্যায়ে সচেতনতা র্যালি',
        'আইন সহায়ক পুস্তিকা ও হ্যান্ডবুক প্রকাশ',
        'শিক্ষার্থীদের জন্য মৌলিক অধিকার কর্মশালা',
        'কমিউনিটি লিডার ও জনপ্রতিনিধিদের প্রশিক্ষণ'
      ],
      en: [
        'District & Upazila legal literacy rallies',
        'Publication of simplified rights handbooks',
        'Constitutional rights workshops for youth',
        'Training for community leaders and activists'
      ]
    },
    hotline: '+880 1711-334455',
    targetBeneficiaries: {
      bn: 'শিক্ষার্থী, যুবসমাজ ও তৃণমূল জনগোষ্ঠী',
      en: 'Students, youth, community elders & rural citizens'
    }
  },
  {
    id: 'service-6',
    title: {
      bn: 'ত্রাণ, দুর্যোগ ও মানবাধিকার জরুরি সহায়তা (Emergency Aid & Relief)',
      en: 'Humanitarian Relief & Crisis Legal Assistance'
    },
    shortDescription: {
      bn: 'বন্যা, নদীভাঙন, অগ্নিকাণ্ড ও জাতীয় সংকটে ক্ষতিগ্রস্ত মানুষের পাশে ত্রাণ বিতরণ এবং বাসস্থান-সম্পত্তির আইনি অধিকার সুরক্ষা।',
      en: 'Disaster response, humanitarian food & medical aid packages, and legal recovery protection for climate-displaced citizens.'
    },
    fullDescription: {
      bn: 'প্রাকৃতিক বা মানবসৃষ্ট দুর্যোগের সময় প্রান্তিক জনগোষ্ঠীর বেঁচে থাকার মৌলিক অধিকার নিশ্চিত করতে খাদ্য, বস্ত্র ও বিশুদ্ধ পানি সরবরাহের পাশাপাশি পুনর্বাসন ও ভূমি অধিকারের আইনি সুরক্ষা প্রদান করা হয়।',
      en: 'Standing with vulnerable citizens during natural calamities, delivering essential survival relief alongside legal protection for rehabilitation and resettlement.'
    },
    image: emergencyReliefImg,
    badge: {
      bn: 'মানবিক ও জরুরি সেল',
      en: 'Humanitarian Response'
    },
    features: {
      bn: [
        'জরুরি খাদ্য ও চিকিৎসা সামগ্রী বিতরণ',
        'দুর্যোগকবলিতদের আশ্রয় ও পুনর্বাসন সহায়তা',
        'নদীভাঙন ও ভূমিহীনদের আইনি পরামর্শ',
        'ক্ষতিপূরণ আদায়ে সরকারি সমন্বয়'
      ],
      en: [
        'Emergency food & medical supply distribution',
        'Shelter access & rehabilitation coordination',
        'Land rights aid for climate-displaced people',
        'Compensation advocacy with local administration'
      ]
    },
    hotline: '+880 1711-667788',
    targetBeneficiaries: {
      bn: 'বন্যা ও দুর্যোগকবলিত মানুষ, বাস্তুচ্যুত পরিবার',
      en: 'Flood & disaster victims, displaced rural families'
    }
  }
];

export const foundationEvents: FoundationEvent[] = [
  {
    id: 'event-1',
    title: {
      bn: 'বিশ্ব মানবাধিকার দিবস ও জাতীয় প্রতিনিধি সম্মেলন ২০২৬',
      en: 'World Human Rights Day & National Delegate Summit 2026'
    },
    date: '২০২৬-০৮-১৫',
    location: {
      bn: 'সুপ্রিম কোর্ট বার অডিটোরিয়াম, ঢাকা',
      en: 'Supreme Court Bar Auditorium, Dhaka'
    },
    category: 'Conference',
    image: '/uploads/gallery_photos/1784742001_6a61007149b94.jpg',
    summary: {
      bn: 'দেশের সকল জেলা থেকে আগত আইনজীবী, মানবাধিকার কর্মী ও প্রতিনিধিদের উপস্থিতিতে বিচারহীনতার সংস্কৃতি দূরীকরণ ও আইনি সহায়তার প্রসারে আলোচনা।',
      en: 'Gathering of over 500 advocates and human rights monitors from across 64 districts discussing justice accessibility and constitutional safeguards.'
    },
    attendeesCount: 520
  },
  {
    id: 'event-2',
    title: {
      bn: 'সুপ্রিম কোর্ট ও জেলা বার সমন্বয় সম্মেলন ও লিগ্যাল এইড ক্যাম্পেইন',
      en: 'Supreme Court & District Bar Coordination & Legal Aid Camp'
    },
    date: '২০২৬-০৭-২৮',
    location: {
      bn: 'বাংলাদেশ সুপ্রিম কোর্ট চত্বর, ঢাকা',
      en: 'Supreme Court Premises, Dhaka'
    },
    category: 'Mediation',
    image: '/uploads/gallery_photos/1784741868_6a60ffecf12e7.jpg',
    summary: {
      bn: 'একযোগে ৪২টি পারিবারিক বিরোধের সফল আপোষ নিষ্পত্তি ও আইনি দলিল সম্পাদন সম্পন্ন।',
      en: 'Successful amicable resolution of 42 domestic disputes and execution of registered settlement deeds.'
    },
    attendeesCount: 280
  },
  {
    id: 'event-3',
    title: {
      bn: 'বাংলাদেশ লিগ্যাল এন্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন প্রতিনিধি সভা',
      en: 'BLHRSF National Executive & Regional Delegate Assembly'
    },
    date: '২০২৬-০৬-১০',
    location: {
      bn: 'কেন্দ্রীয় সম্মেলন কক্ষ, ঢাকা',
      en: 'Central Conference Hall, Dhaka'
    },
    category: 'Awareness',
    image: '/uploads/gallery_photos/1784741551_6a60feaf91ef3.jpg',
    summary: {
      bn: 'তৃণমূল পর্যায়ে মানবাধিকার কর্মীদের প্রশিক্ষণ, সুরক্ষা ও আইনি সহায়তা সম্প্রসারণ কর্মশালা।',
      en: 'Field human rights monitors training, activist defense, and countrywide legal protection roadmap.'
    },
    attendeesCount: 350
  },
  {
    id: 'event-4',
    title: {
      bn: 'আন্তর্জাতিক মানবাধিকার ফোরাম ও প্রবীণ-নারী অধিকার সুরক্ষা ক্যাম্প',
      en: 'Human Rights Protection Outreach & Elder-Women Aid Camp'
    },
    date: '২০২৬-০৫-১৮',
    location: {
      bn: 'চট্টগ্রাম ও সিলেট বিভাগীয় অঞ্চল',
      en: 'Chattogram & Sylhet Division Regions'
    },
    category: 'Relief',
    image: '/uploads/gallery_photos/1784741947_6a61003b922cc.jpg',
    summary: {
      bn: '১,২০০ পরিবারের মাঝে জরুরি আইনি অধিকার সংক্রান্ত সেবা ও সুরক্ষা পরামর্শ বিতরণ।',
      en: 'Delivered rights advocacy and pro-bono consultation to over 1,200 vulnerable families.'
    },
    attendeesCount: 1200
  }
];
