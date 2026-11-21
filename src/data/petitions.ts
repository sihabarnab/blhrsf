import { Petition } from '../types';

export const samplePetitions: Petition[] = [
  {
    id: 'pet-01',
    title: {
      bn: 'জরুরি আবেদন: দীর্ঘমেয়াদি বিচারাধীন দরিদ্র বন্দিদের দ্রুত জামিন ও আইনি সহায়তা নিশ্চিত করুন',
      en: 'Urgent Action: End Indefinite Pre-Trial Detention for Impoverished Undertrials'
    },
    summary: {
      bn: 'আইনজীবীর ফি দিতে না পেরে বছরের পর বছর বিনা বিচারে জেলে থাকা অসহায় বন্দিদের মুক্তির জন্য স্বরাষ্ট্র ও আইন মন্ত্রণালয়ের কাছে জরুরি আবেদন।',
      en: 'Petitioning the Ministry of Law and Home Affairs to mandate immediate bail reviews and pro-bono defense for indigent prisoners held over 2 years without trial.'
    },
    targetAuthority: {
      bn: 'আইন, বিচার ও সংসদ বিষয়ক মন্ত্রণালয় এবং স্বরাষ্ট্র মন্ত্রণালয়',
      en: 'Ministry of Law, Justice & Parliamentary Affairs, Bangladesh'
    },
    goalSignatures: 25000,
    currentSignatures: 18450,
    deadline: 'April 30, 2026',
    demands: {
      bn: [
        'প্রতিটি কারাগারে বিশেষ আইনি স্ক্রিনিং সেল গঠন করা।',
        'দরিদ্র বিচারাধীন বন্দিদের তালিকা সরকারি লিগ্যাল এইড ও বিএলএইচআরএসএফ প্যানেলে দ্রুত হস্তান্তর করা।',
        'বিনা কারণে ৩ বছরের বেশি বিচারাধীন থাকলে স্বয়ংক্রিয় অন্তর্বর্তী জামিন বিবেচনা করা।'
      ],
      en: [
        'Establish dedicated judicial review cells across all 68 central and district correctional facilities.',
        'Facilitate expedited roster sharing with recognized legal aid trusts and panel advocates.',
        'Implement automatic interim bail hearings for detainees detained beyond statutory limits without charge.'
      ]
    }
  },
  {
    id: 'pet-02',
    title: {
      bn: 'নাগরিক দাবি: সাংবাদিকদের বিরুদ্ধে হয়রানিমূলক মিথ্যা মামলার অবিলম্বে প্রত্যাহার ও সাইবার সুরক্ষা',
      en: 'Citizen Appeal: Quash Malicious Complaints Against Journalists & Protect Cyber Rights'
    },
    summary: {
      bn: 'তথ্য প্রকাশ এবং দুর্নীতির খবর প্রকাশের কারণে সাংবাদিকদের গ্রেপ্তার ও হয়রানি বন্ধে সুনির্দিষ্ট বিচার বিভাগীয় নির্দেশনার দাবি।',
      en: 'Urging High Court directives and executive orders to mandate judicial inquiry before accepting criminal charges against investigative journalists.'
    },
    targetAuthority: {
      bn: 'বাংলাদেশ সুপ্রিম কোর্ট ও আইন কমিশন',
      en: 'Supreme Court of Bangladesh & Law Commission'
    },
    goalSignatures: 30000,
    currentSignatures: 22800,
    deadline: 'May 15, 2026',
    demands: {
      bn: [
        'সাংবাদিকদের বিরুদ্ধে দায়েরকৃত মানহানি ও সাইবার মামলার প্রাথমিক বিচার বিভাগীয় যাচাই বাধ্যতামূলক করা।',
        'গ্রেপ্তারের পূর্বে নিরপেক্ষ তদন্ত সম্পন্ন করা।',
        'সাংবাদিক সুরক্ষা আইন প্রণয়ন করা।'
      ],
      en: [
        'Mandate preliminary judicial screening before warrants are issued against working media personnel.',
        'Enact comprehensive Journalists Safety and Protection legislation.',
        'Protect citizen whistleblowers and investigative reporting under constitutional guarantees.'
      ]
    }
  }
];
