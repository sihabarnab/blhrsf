import { Article } from '../types';

export const sampleArticles: Article[] = [
  {
    id: 'art-001',
    category: 'INVESTIGATION',
    topic: 'freedom_of_speech',
    division: 'Dhaka',
    district: 'Dhaka',
    date: 'February 28, 2026',
    readTime: '8 min read',
    isLeadStory: true,
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1600&q=80',
    imageCaption: {
      bn: 'সুপ্রিম কোর্ট প্রাঙ্গণ এবং গণমাধ্যমের স্বাধীনতা রক্ষায় আইনি লড়াইয়ের মুহূর্ত। ছবি: বিএলএইচআরএসএফ ফ্যাক্ট-ফাইন্ডিং ইউনিট।',
      en: 'Supreme Court of Bangladesh premises and advocacy for press freedom. Photo: BLHRSF Fact-Finding Unit.'
    },
    title: {
      bn: 'ডিজিটাল নিরাপত্তা ও সাইবার আইনে সাংবাদিকদের হয়রানি: বিএলএইচআরএসএফ-এর অনুসন্ধানী প্রতিবেদন',
      en: 'Cyber Law Misuse & Media Freedom: BLHRSF Investigative Findings on Journalistic Harassment'
    },
    summary: {
      bn: 'বিগত ১৮ মাসে সারা দেশে সাংবাদিকদের বিরুদ্ধে দায়েরকৃত ১২৭টি সাইবার ও মানহানি মামলার আইনি বিশ্লেষণ করেছে বিএলএইচআরএসএফ। এতে দেখা গেছে ৮২% মামলাই ছিল উদ্দেশ্যপ্রণোদিত এবং তথ্য প্রকাশের অধিকার খর্ব করার অপচেষ্টা।',
      en: 'An extensive judicial review of 127 cyber and defamation lawsuits against investigative journalists across Bangladesh reveals an 82% rate of malicious filings intended to suppress investigative public reporting.'
    },
    content: {
      bn: [
        'বাংলাদেশ লিগ্যাল এইড অ্যান্ড হিউম্যান রাইটস সার্ভিসেস ফাউন্ডেশন (BLHRSF)-এর আইনি গবেষণা ও অনুসন্ধান উইং বিগত ১৮ মাসে দেশের বিভিন্ন জেলা আদালতে সাংবাদিকদের বিরুদ্ধে দায়ের হওয়া ফৌজদারি ও সাইবার মামলার তথ্য বিশ্লেষণ করেছে।',
        'তদন্তে উঠে এসেছে যে, জেলা ও উপজেলা পর্যায়ে প্রভাবশালী দুর্নীতিবাজ চক্রের বিরুদ্ধে প্রতিবেদন প্রকাশের পরপরই সাংবাদিকদের বিরুদ্ধে হয়রানিমূলক ধারায় মামলা করা হচ্ছে। এর ফলে শত শত অনুসন্ধানী সাংবাদিককে জামিনের জন্য বারবার ঢাকা ও বিভাগীয় আদালতে দৌড়াদৌড়ি করতে হচ্ছে।',
        'সংবিধানের ৩৯ অনুচ্ছেদে স্বীকৃত চিন্তা ও বিবেকের স্বাধীনতা এবং বাকস্বাধীনতা নিশ্চিত করতে বিএলএইচআরএসএফ-এর পক্ষ থেকে হাইকোর্ট বিভাগে বিশেষ রিট পিটিশন দায়ের করা হয়েছে, যাতে হয়রানিমূলক গ্রেপ্তার বন্ধে সুনির্দিষ্ট সুরক্ষা নির্দেশনা প্রদান করা হয়।'
      ],
      en: [
        'The Legal Research & Fact-Finding Directorate of BLHRSF reviewed judicial records across 64 district courts examining the spike in criminal and cyber litigation against investigative reporters.',
        'Our findings reveal a systemic pattern of punitive litigation initiated by local entities immediately following exposes on public fund misappropriation and environmental violations.',
        'Under Article 39 of the Constitution of Bangladesh, freedom of thought, conscience, and speech are fundamental rights that must be safeguarded against coercive judicial harassment.'
      ]
    },
    keyFindings: {
      bn: [
        '৮২% মামলায় প্রথম শুনানিতে কোনো সুনির্দিষ্ট প্রাথমিক সাক্ষ্য-প্রমাণ দাখিল করা হয়নি।',
        'ভুক্তভোগী সাংবাদিকদের ৬৪% ছিলেন ঢাকার বাইরের মফস্বল ও উপজেলাভিত্তিক প্রতিবেদক।',
        'বিএলএইচআরএসএফ-এর প্যানেল আইনজীবীরা ইতিমধ্যে ৮৪ জন সাংবাদিককে বিনামূল্যে আইনি জামিন সহায়তা প্রদান করেছেন।'
      ],
      en: [
        '82% of reviewed complaints lacked prima facie evidentiary substantiation at initial magistrate hearings.',
        '64% of targeted journalists operate in rural upazilas and divisional districts outside the capital.',
        'BLHRSF pro-bono defense advocates have successfully secured bail and quashment for 84 journalists to date.'
      ]
    },
    recommendations: {
      bn: [
        'গণমাধ্যমকর্মী ও মানবাধিকার কর্মীদের বিরুদ্ধে দায়েরকৃত হয়রানিমূলক সাইবার মামলা দ্রুত বিচার বিভাগীয় স্ক্রিনিংয়ের আওতায় আনা।',
        'প্রাথমিক তদন্ত ও নিরপেক্ষ জুডিশিয়াল রিভিউ ছাড়া সাংবাদিকদের তাৎক্ষণিক গ্রেপ্তার নিষিদ্ধ করা।',
        'সংবিধানের মৌলিক অধিকারের সাথে সাংঘর্ষিক কালাকানুন বাতিল বা যুগোপযোগী সংস্কার করা।'
      ],
      en: [
        'Establish mandatory judicial pre-screening for all criminal cyber complaints targeting journalists and rights defenders.',
        'Prohibit summary detentions prior to independent magistrate review.',
        'Repeal or amend outdated penal provisions conflicting with constitutional fundamental rights guarantees.'
      ]
    },
    legalReferences: [
      'Constitution of Bangladesh: Article 31, 32 & 39 (Fundamental Rights & Liberty)',
      'Universal Declaration of Human Rights (UDHR): Article 19',
      'International Covenant on Civil and Political Rights (ICCPR): Article 19'
    ],
    author: {
      name: 'Adv. M. R. Chowdhury & BLHRSF Special Investigation Team',
      title: {
        bn: 'সিনিয়র অ্যাডভোকেট ও পরিচালক (তদন্ত)',
        en: 'Senior Advocate & Director of Legal Investigations'
      }
    }
  },
  {
    id: 'art-002',
    category: 'REPORT',
    topic: 'women_and_children',
    division: 'Chattogram',
    district: 'Cox\'s Bazar',
    date: 'February 22, 2026',
    readTime: '6 min read',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'প্রান্তিক নারী ও শিশুদের জন্য বিএলএইচআরএসএফ পরিচালিত আইনি সহায়তা ও সামাজিক সুরক্ষা ক্যাম্পেইন।',
      en: 'BLHRSF legal aid & community rights advocacy campaign for marginalized women.'
    },
    title: {
      bn: 'যৌতুক ও পারিবারিক সহিংসতা প্রতিরোধে জেলা পর্যায়ে বিনামূল্যে আইনি সহায়তা জোরদার',
      en: 'Combating Gender-Based Violence: Expanding Grassroots Legal Aid Clinics across 64 Districts'
    },
    summary: {
      bn: 'নারী ও শিশু নির্যাতন দমন আইনের কার্যকর প্রয়োগ এবং গ্রামীণ নারীদের দ্রুত আইনি সেবা পৌঁছে দিতে বিএলএইচআরএসএফ-এর লিগ্যাল এইড সেল চলতি বছর ৪,২০০ টিরও বেশি সালিশ ও বিচারিক নিষ্পত্তি সম্পন্ন করেছে।',
      en: 'BLHRSF Legal Aid Division conducted 4,200+ mediations and court representations over the past year, providing pro-bono defense for vulnerable women facing domestic abuse and dowry harassment.'
    },
    content: {
      bn: [
        'পারিবারিক সহিংসতা (প্রতিরোধ ও সুরক্ষা) আইন এবং নারী ও শিশু নির্যাতন দমন ট্রাইব্যুনালে বিচারাধীন মামলাগুলো নিষ্পত্তিতে দীর্ঘসূত্রতা রোধে বিএলএইচআরএসএফ নতুন মনিটরিং সেল চালু করেছে।',
        'আমাদের জেলা লিগ্যাল এইড প্যানেল ও নারী আইনজীবী নেটওয়ার্কের মাধ্যমে থানায় জিডি দায়ের থেকে শুরু করে ট্রাইব্যুনালে বিনামূল্যে আইনজীবী নিয়োগ পর্যন্ত প্রতিটি ধাপে সহায়তা দেওয়া হচ্ছে।'
      ],
      en: [
        'To reduce delays in Domestic Violence Tribunals, BLHRSF launched specialized paralegal task forces across coastal and northern divisions.',
        'Our women lawyers network provides end-to-end legal representation from first information reports (FIR) to final judgment enforcement.'
      ]
    },
    keyFindings: {
      bn: [
        '৭৮% ক্ষেত্রে স্থানীয় কার্যকর সালিশ ও মধ্যস্থতার মাধ্যমে পারিবারিক পুনর্মিলন বা ন্যায়সঙ্গত ক্ষতিপূরণ আদায় সম্ভব হয়েছে।',
        '২৪/৭ হটলাইনে প্রাপ্ত অভিযোগের ৯২% ক্ষেত্রে ২৪ ঘণ্টার মধ্যে আইনজীবী যুক্ত করা হয়েছে।'
      ],
      en: [
        '78% of domestic dispute mediations resulted in fair civil settlement and child welfare guarantees.',
        '92% of urgent emergency hotline calls received direct advocate deployment within 24 hours.'
      ]
    },
    author: {
      name: 'Barrister Farhana Sultana',
      title: {
        bn: 'প্রধান সমন্বয়ক (নারী ও শিশু অধিকার শাখা)',
        en: 'Chief Coordinator, Women & Child Protection Wing'
      }
    }
  },
  {
    id: 'art-003',
    category: 'LEGAL_BRIEF',
    topic: 'extrajudicial_justice',
    division: 'National',
    date: 'February 15, 2026',
    readTime: '5 min read',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'হেবিয়াস কর্পাস ও ফৌজদারি রিট পিটিশনে মানবাধিকার আইনজীবীদের অবস্থান।',
      en: 'Human rights defense advocates filing Habeas Corpus writ petitions.'
    },
    title: {
      bn: 'আইনশৃঙ্খলা রক্ষাকারী বাহিনীর হেফাজতে নির্যাতন বন্ধে সুপ্রিম কোর্টের নির্দেশনা বাস্তবায়নের দাবি',
      en: 'Enforcing Anti-Torture Safeguards: Demanding Full Implementation of Supreme Court Directives'
    },
    summary: {
      bn: 'ফৌজদারি কার্যবিধির ৫৪ ও ১৬৭ ধারা সংক্রান্ত সুপ্রিম কোর্টের যুগান্তকারী নির্দেশনাবলি শতভাগ মেনে চলার আহ্বান জানিয়েছে বিএলএইচআরএসএফ। সাদা পোশাকে গ্রেপ্তার ও বিনা পরোয়ানায় আটকের বিরুদ্ধে হাইকোর্টে আবেদন।',
      en: 'BLHRSF submits a compliance review petition before the High Court Division demanding strict adherence to Supreme Court guidelines regarding Section 54/167 of the CrPC and Custodial Torture Act.'
    },
    content: {
      bn: [
        'হেফাজতে নির্যাতন ও মৃত্যু (নিবারণ) আইন ২০১৩ এর যথাযথ প্রয়োগ নিশ্চিত করতে সারা দেশের থানাগুলোতে সিসিটিভি ক্যামেরা স্থাপন ও গ্রেপ্তারকালে পরিবারের সদস্যদের অবগত করার সুপ্রিম কোর্টীয় রায় এখনো পুরোপুরি কার্যকর হয়নি।',
        'বিএলএইচআরএসএফ-এর লিগ্যাল টিম আটকদের মৌলিক অধিকার রক্ষায় নিয়মিত লিগ্যাল নোটিশ ও হেবিয়াস কর্পাস পিটিশন দাখিল করছে।'
      ],
      en: [
        'The Torture and Custodial Death (Prevention) Act of 2013 and Supreme Court mandates requiring clear identification during arrest remain vital for due process.',
        'BLHRSF litigation teams consistently file Habeas Corpus writs to locate disappeared persons and mandate judicial appearances.'
      ]
    },
    author: {
      name: 'Advocate Shamsul Alam',
      title: {
        bn: 'সিনিয়র প্যানেল আইনজীবী, সুপ্রিম কোর্ট বার',
        en: 'Senior Panel Advocate, Supreme Court Bar'
      }
    }
  },
  {
    id: 'art-004',
    category: 'DISPATCH',
    topic: 'labor_rights',
    division: 'Dhaka',
    district: 'Gazipur',
    date: 'February 10, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'তৈরি পোশাক কারখানার শ্রমিকদের মজুরি ও কর্মক্ষেত্রের নিরাপত্তা পর্যবেক্ষণ।',
      en: 'Monitoring garment sector wage compliance and workplace safety in industrial zones.'
    },
    title: {
      bn: 'শিল্পাঞ্চলে তৈরি পোশাক শ্রমিকদের নিরাপদ কর্মপরিবেশ ও বকেয়া মজুরি আদায়ে আইনি পদক্ষেপ',
      en: 'Industrial Labor Defense: Securing Unpaid Wages and Safe Working Standards for RMG Workers'
    },
    summary: {
      bn: 'গাজীপুর ও আশুলিয়া শিল্পাঞ্চলের ৩টি বন্ধ কারখানার ১,৮০০ শ্রমিকের ৪ মাসের বকেয়া মজুরি এবং গ্র্যাচুইটি আদায়ে শ্রম আদালতে মামলা পরিচালনা করছে বিএলএইচআরএসএফ।',
      en: 'Representing 1,800 workers from closed factories in Gazipur and Ashulia, BLHRSF pro-bono lawyers have filed labor tribunal claims securing unpaid wages and statutory termination benefits.'
    },
    content: {
      bn: [
        'বাংলাদেশ শ্রম আইন ২০০৬ অনুযায়ী শ্রমিকদের ন্যায্য পাওনা পরিশোধ না করে কারখানা বন্ধের অপচেষ্টা রুখতে বিএলএইচআরএসএফ শ্রম অধিদপ্তরে জরুরি সমঝোতা বৈঠক ও আদালতে মামলা পরিচালনা করছে।'
      ],
      en: [
        'Under the Bangladesh Labour Act 2006, arbitrary factory closures without clearance of workers statutory dues violate basic economic rights.'
      ]
    },
    author: {
      name: 'Tariqul Islam',
      title: {
        bn: 'শ্রম অধিকার বিষয়ক কর্মকর্তা',
        en: 'Labor Rights Program Officer'
      }
    }
  },
  {
    id: 'art-005',
    category: 'PRESS_RELEASE',
    topic: 'minority_rights',
    division: 'Rangpur',
    district: 'Dinajpur',
    date: 'February 04, 2026',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'ক্ষুদ্র নৃগোষ্ঠীর ঐতিহ্যবাহী ভূমির অধিকার সুরক্ষায় বিএলএইচআরএসএফ-এর মাঠপর্যায়ের বৈঠক।',
      en: 'BLHRSF indigenous community land rights legal assistance meeting.'
    },
    title: {
      bn: 'সমতলের ক্ষুদ্র নৃগোষ্ঠীর ভূমি দখল ও উচ্ছেদ অপচেষ্টা বন্ধে বিএলএইচআরএসএফ-এর কঠোর অবস্থান',
      en: 'Protecting Indigenous Land Rights: BLHRSF Intervenes in Northern Plain Communities Dispute'
    },
    summary: {
      bn: 'দিনাজপুর ও নওগাঁয় সাঁওতাল ও ওঁরাও সম্প্রদায়ের ঐতিহ্যগত ফসলি জমি জোরপূর্বক দখলের বিরুদ্ধে স্থানীয় প্রশাসনকে আইনি নোটিশ প্রদান এবং হাইকোর্টে নিষেধাজ্ঞা চেয়ে রিট দায়ের।',
      en: 'BLHRSF served formal legal notices to administrative authorities in Dinajpur and Naogaon seeking immediate injunctions against unlawful evictions of Santal and Oraon indigenous families.'
    },
    content: {
      bn: [
        'সংখ্যালঘু ও ক্ষুদ্র নৃগোষ্ঠীর সাংবিধানিক সুরক্ষা ও ভূমি অধিকার সংরক্ষণে বিএলএইচআরএসএফ সব সময় পাশে রয়েছে। ইতিমধ্যে ক্ষতিগ্রস্ত পরিবারের জন্য বিনামূল্যে আইনি টিম মোতায়েন করা হয়েছে।'
      ],
      en: [
        'BLHRSF stands firmly in defending constitutional protections and ancestral land rights for ethnic minorities through dedicated regional defense attorneys.'
      ]
    },
    author: {
      name: 'Advocate Rebecca Soren',
      title: {
        bn: 'সদস্য, বিএলএইচআরএসএফ সংখ্যালঘু সুরক্ষা সেল',
        en: 'Member, BLHRSF Minority Defense Cell'
      }
    }
  },
  {
    id: 'art-006',
    category: 'REPORT',
    topic: 'prison_reform',
    division: 'Rajshahi',
    district: 'Rajshahi',
    date: 'January 28, 2026',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'কারাবন্দিদের মানবাধিকার ও আইনি জামিন সংক্রান্ত সার্বিক পরিস্থিতি।',
      en: 'Advocacy for prison decongestion and undertrial prisoner legal representation.'
    },
    title: {
      bn: 'বছরের পর বছর বিনা বিচারে আটক: বিচারাধীন বন্দিদের মুক্তিতে বিশেষ আইনি সহায়তা কর্মসূচি',
      en: 'Ending Indefinite Pre-Trial Detention: Special Legal Defense for Long-Term Undertrial Prisoners'
    },
    summary: {
      bn: 'দেশের কেন্দ্রীয় ও জেলা কারাগারগুলোতে অর্থ ও আইনজীবীর অভাবে বছরের পর বছর ধরে আটকে থাকা ৩৫০ জন নিঃস্ব বন্দিকে আইনি লড়াইয়ের মাধ্যমে জামিনে মুক্ত করেছে বিএলএইচআরএসএফ।',
      en: 'Through its National Prison Access Initiative, BLHRSF advocates have secured the release on bail of over 350 indigent undertrial prisoners incarcerated for years without formal trials.'
    },
    content: {
      bn: [
        'অনেক সাধারণ নাগরিক সামান্য চুরির সন্দেহ বা ভুয়া মামলায় কেবল আইনজীবী ফি দিতে না পারায় ১০ থেকে ১৫ বছর ধরে জেল খাটছেন। এটি মানবাধিকারের চরম লঙ্ঘন। বিএলএইচআরএসএফ এমন বন্দিদের তালিকা করে সুপ্রিম কোর্ট ও সেশন কোর্ট থেকে নিয়মিত জামিন নিচ্ছে।'
      ],
      en: [
        'Countless indigent citizens languish behind bars simply due to inability to afford legal representation. BLHRSF systematically reviews prison rosters to petition the High Court Division for immediate bail.'
      ]
    },
    author: {
      name: 'Barrister K. M. Mahbubur Rahman',
      title: {
        bn: 'প্রধান আইনজীবী (সুপ্রিম কোর্ট ইউনিট)',
        en: 'Chief Advocate, Supreme Court Unit'
      }
    }
  },
  {
    id: 'art-007',
    category: 'INVESTIGATION',
    topic: 'environmental_justice',
    division: 'Khulna',
    district: 'Bagerhat',
    date: 'January 19, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'উপকূলীয় নদী ও সুন্দরবন সংলগ্ন পরিবেশগত আইন লঙ্ঘন তদন্ত।',
      en: 'Environmental fact-finding on coastal river encroachment and industrial pollution.'
    },
    title: {
      bn: 'উপকূলীয় নদী দখল ও শিল্প বর্জ্য দূষণ: পরিবেশ আদালতে বিএলএইচআরএসএফ-এর জনস্বার্থ মামলা',
      en: 'Coastal River Encroachment & Industrial Toxic Waste: Public Interest Litigation in Environment Court'
    },
    summary: {
      bn: 'পশুর ও রূপসা নদীর তীরবর্তী অবৈধ স্থাপনা উচ্ছেদ এবং অপরিশোধিত কেমিক্যাল বর্জ্য ফেলা বন্ধে পরিবেশ অধিদপ্তরের প্রতি জরুরি নির্দেশনা জারির দাবিতে রিট পিটিশন।',
      en: 'High Court issues historic show-cause rule upon authorities following a BLHRSF writ petition to halt illegal chemical dumping in the Pashur and Rupsha river ecosystems.'
    },
    content: {
      bn: [
        'পরিবেশ সংরক্ষণ আইন ১৯৯৫ এর সুস্পষ্ট লঙ্ঘন করে গড়ে ওঠা ৫৮টি অবৈধ শিল্প প্রতিষ্ঠানের তালিকা আদালতে পেশ করেছে বিএলএইচআরএসএফ গবেষণা দল।'
      ],
      en: [
        'BLHRSF environmental researchers submitted geo-tagged evidence of 58 non-compliant industrial units discharging untreated effluents into critical ecological zones.'
      ]
    },
    author: {
      name: 'Dr. Anisur Rahman & Environmental Legal Team',
      title: {
        bn: 'পরিবেশ ও ভূমি আইন বিশেষজ্ঞ',
        en: 'Environmental & Land Law Specialist'
      }
    }
  },
  {
    id: 'art-008',
    category: 'DISPATCH',
    topic: 'refugee_and_border',
    division: 'Chattogram',
    district: 'Cox\'s Bazar',
    date: 'January 12, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80',
    imageCaption: {
      bn: 'সীমান্তবর্তী শরণার্থী শিবিরে মানবিক ও আইনি সহায়তা নিশ্চিতকরণ কার্যক্রম।',
      en: 'Humanitarian and legal rights monitoring in border refugee camps.'
    },
    title: {
      bn: 'সীমান্তবর্তী মানবিক পরিস্থিতি ও রোহিঙ্গা শরণার্থীদের আইনি সুরক্ষা পর্যবেক্ষণ',
      en: 'Border Humanitarian Conditions & Legal Protection Monitoring for Displaced Populations'
    },
    summary: {
      bn: 'কক্সবাজার ও ভাসানচরে অবস্থানরত জোরপূর্বক বাস্তুচ্যুত রোহিঙ্গাদের মৌলিক মানবিক সহায়তা, মানবপাচার প্রতিরোধ এবং আইনি সুরক্ষা মনিটরিং প্রতিবেদন প্রকাশ।',
      en: 'Comprehensive monitoring report documenting human trafficking prevention measures, civil protection, and international humanitarian law compliance in refugee camps.'
    },
    content: {
      bn: [
        'শরণার্থীদের নিরাপদ ও মর্যাদাপূর্ণ প্রত্যাবাসন নিশ্চিত করতে আন্তর্জাতিক সম্প্রদায় ও জাতিসংঘ মানবাধিকার কাউন্সিলের জোরালো ভূমিকার আহ্বান জানিয়েছে বিএলএইচআরএসএফ।'
      ],
      en: [
        'BLHRSF urges global solidarity and proactive diplomatic action at the UN Human Rights Council for the safe and voluntary repatriation of displaced communities.'
      ]
    },
    author: {
      name: 'Mohammad Nazrul Islam',
      title: {
        bn: 'সিনিয়র সমন্বয়ক (আন্তর্জাতিক ও শরণার্থী উইং)',
        en: 'Senior Coordinator, International & Refugee Wing'
      }
    }
  }
];
