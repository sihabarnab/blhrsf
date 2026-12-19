import { BangladeshDivision, CommitteeMember, Language } from '../types';

export interface DivisionOption {
  value: Exclude<BangladeshDivision, 'National'>;
  bn: string;
  en: string;
}

export interface DistrictOption {
  division: Exclude<BangladeshDivision, 'National'>;
  bn: string;
  en: string;
  upazilas: string[];
}

export const BANGLADESH_DIVISIONS: DivisionOption[] = [
  { value: 'Dhaka', bn: 'ঢাকা', en: 'Dhaka' },
  { value: 'Chattogram', bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { value: 'Rajshahi', bn: 'রাজশাহী', en: 'Rajshahi' },
  { value: 'Khulna', bn: 'খুলনা', en: 'Khulna' },
  { value: 'Barishal', bn: 'বরিশাল', en: 'Barishal' },
  { value: 'Sylhet', bn: 'সিলেট', en: 'Sylhet' },
  { value: 'Rangpur', bn: 'রংপুর', en: 'Rangpur' },
  { value: 'Mymensingh', bn: 'ময়মনসিংহ', en: 'Mymensingh' },
];

export const BANGLADESH_DISTRICTS: DistrictOption[] = [
  // Dhaka Division (13)
  {
    division: 'Dhaka',
    bn: 'ঢাকা',
    en: 'Dhaka',
    upazilas: [
      'কোতোয়ালি (জজ কোর্ট)',
      'ধানমন্ডি',
      'মিরপুর',
      'উত্তরা',
      'গুলশান',
      'বনানী',
      'মোহাম্মদপুর',
      'মতিঝিল',
      'পল্টন',
      'রমনা',
      'শাহবাগ',
      'তেজগাঁও',
      'বাড্ডা',
      'রামপুরা',
      'খিলগাঁও',
      'যাত্রাবাড়ী',
      'লালবাগ',
      'বংশাল',
      'সূত্রাপুর',
      'চকবাজার',
      'শ্যামপুর',
      'ডেমরা',
      'কদমতলী',
      'ক্যান্টনমেন্ট',
      'কাফরুল',
      'পল্লবী',
      'তুরাগ',
      'উত্তরখান',
      'দক্ষিণখান',
      'খিলক্ষেত',
      'ভাটারা',
      'আদাবর',
      'হাজারীবাগ',
      'কামরাঙ্গীরচর',
      'সবুজবাগ',
      'মুগদা',
      'শাহআলী',
      'রূপনগর',
      'ভাষানটেক',
      'সাভার',
      'কেরানীগঞ্জ',
      'ধামরাই',
      'নবাবগঞ্জ',
      'দোহার',
    ],
  },
  {
    division: 'Dhaka',
    bn: 'গাজীপুর',
    en: 'Gazipur',
    upazilas: ['গাজীপুর সদর', 'টঙ্গী', 'কালিয়াকৈর', 'কালীগঞ্জ', 'কাপাসিয়া', 'শ্রীপুর'],
  },
  {
    division: 'Dhaka',
    bn: 'নারায়ণগঞ্জ',
    en: 'Narayanganj',
    upazilas: ['নারায়ণগঞ্জ সদর', 'ফতুল্লা', 'সিদ্ধিরগঞ্জ', 'বন্দর', 'রূপগঞ্জ', 'আড়াইহাজার', 'সোনারগাঁও'],
  },
  {
    division: 'Dhaka',
    bn: 'নরসিংদী',
    en: 'Narsingdi',
    upazilas: ['নরসিংদী সদর', 'পলাশ', 'শিবপুর', 'বেলাবো', 'মনোহরদী', 'রায়পুরা'],
  },
  {
    division: 'Dhaka',
    bn: 'মুন্সিগঞ্জ',
    en: 'Munshiganj',
    upazilas: ['মুন্সিগঞ্জ সদর', 'টঙ্গীবাড়ী', 'শ্রীনগর', 'সিরাজদিখান', 'লৌহজং', 'গজারিয়া'],
  },
  {
    division: 'Dhaka',
    bn: 'মানিকগঞ্জ',
    en: 'Manikganj',
    upazilas: ['মানিকগঞ্জ সদর', 'সিংগাইর', 'সাটুরিয়া', 'ঘিওর', 'দৌলতপুর', 'শিবালয়', 'হরিরামপুর'],
  },
  {
    division: 'Dhaka',
    bn: 'টাঙ্গাইল',
    en: 'Tangail',
    upazilas: ['টাঙ্গাইল সদর', 'মির্জাপুর', 'সখীপুর', 'কালিহাতী', 'ঘাটাইল', 'মধুপুর', 'ধনবাড়ী', 'গোপালপুর', 'ভূঞাপুর', 'বাসাইল', 'নাগরপুর', 'দেলদুয়ার'],
  },
  {
    division: 'Dhaka',
    bn: 'কিশোরগঞ্জ',
    en: 'Kishoreganj',
    upazilas: ['কিশোরগঞ্জ সদর', 'ভৈরব', 'বাজিতপুর', 'কুলিয়ারচর', 'করিমগঞ্জ', 'তাড়াইল', 'হোসেনপুর', 'পাকুন্দিয়া', 'কটিয়াদী', 'নিকলী', 'ইটনা', 'মিঠামইন', 'অষ্টগ্রাম'],
  },
  {
    division: 'Dhaka',
    bn: 'ফরিদপুর',
    en: 'Faridpur',
    upazilas: ['ফরিদপুর সদর', 'ভাঙ্গা', 'বোয়ালমারী', 'নগরকান্দা', 'সালথা', 'সদরপুর', 'চরভদ্রাসন', 'মধুখালী', 'আলফাডাঙ্গা'],
  },
  {
    division: 'Dhaka',
    bn: 'মাদারীপুর',
    en: 'Madaripur',
    upazilas: ['মাদারীপুর সদর', 'শিবচর', 'কালকিনি', 'রাজৈর', 'ডাসার'],
  },
  {
    division: 'Dhaka',
    bn: 'শরীয়তপুর',
    en: 'Shariatpur',
    upazilas: ['শরীয়তপুর সদর', 'জাজিরা', 'নড়িয়া', 'ভেদরগঞ্জ', 'ডামুড্যা', 'গোসাইরহাট'],
  },
  {
    division: 'Dhaka',
    bn: 'রাজবাড়ী',
    en: 'Rajbari',
    upazilas: ['রাজবাড়ী সদর', 'গোয়ালন্দ', 'পাংশা', 'বালিয়াকান্দি', 'কালুখালী'],
  },
  {
    division: 'Dhaka',
    bn: 'গোপালগঞ্জ',
    en: 'Gopalganj',
    upazilas: ['গোপালগঞ্জ সদর', 'টুঙ্গিপাড়া', 'কোটালীপাড়া', 'মুকসুদপুর', 'কাশিয়ানী'],
  },

  // Chattogram Division (11)
  {
    division: 'Chattogram',
    bn: 'চট্টগ্রাম',
    en: 'Chattogram',
    upazilas: ['কোতোয়ালি', 'পাঁচলাইশ', 'খুলশী', 'ডবলমুরিং', 'পাহাড়তলী', 'হালিশহর', 'চান্দগাঁও', 'বাকলিয়া', 'বন্দর', 'পতেঙ্গা', 'সীতাকুণ্ড', 'মীরসরাই', 'ফটিকছড়ি', 'হাটহাজারী', 'রাউজান', 'রাঙ্গুনিয়া', 'পটিয়া', 'বোয়ালখালী', 'আনোয়ারা', 'চন্দনাইশ', 'সাতকানিয়া', 'লোহাগাড়া', 'বাঁশখালী', 'সন্দ্বীপ', 'কর্ণফুলী'],
  },
  {
    division: 'Chattogram',
    bn: 'কক্সবাজার',
    en: "Cox's Bazar",
    upazilas: ['কক্সবাজার সদর', 'চকরিয়া', 'পেকুয়া', 'রামু', 'উখিয়া', 'টেকনাফ', 'মহেশখালী', 'কুতুবদিয়া', 'ঈদগাঁও'],
  },
  {
    division: 'Chattogram',
    bn: 'কুমিল্লা',
    en: 'Cumilla',
    upazilas: ['কুমিল্লা আদর্শ সদর', 'কুমিল্লা সদর দক্ষিণ', 'দাউদকান্দি', 'চান্দিনা', 'দেবিদ্বার', 'মুরাদনগর', 'বুড়িচং', 'ব্রাহ্মণপাড়া', 'লাকসাম', 'চৌদ্দগ্রাম', 'নাঙ্গলকোট', 'মনোহরগঞ্জ', 'বরুড়া', 'হোমনা', 'তিতাস', 'মেঘনা', 'লালমাই'],
  },
  {
    division: 'Chattogram',
    bn: 'ব্রাহ্মণবাড়িয়া',
    en: 'Brahmanbaria',
    upazilas: ['ব্রাহ্মণবাড়িয়া সদর', 'আশুগঞ্জ', 'সরাইল', 'নবীনগর', 'বাঞ্ছারামপুর', 'কসবা', 'আখাউড়া', 'নাসিরনগর', 'বিজয়নগর'],
  },
  {
    division: 'Chattogram',
    bn: 'চাঁদপুর',
    en: 'Chandpur',
    upazilas: ['চাঁদপুর সদর', 'হাজীগঞ্জ', 'কচুয়া', 'মতলব উত্তর', 'মতলব দক্ষিণ', 'শাহরাস্তি', 'ফরিদগঞ্জ', 'হাইমচর'],
  },
  {
    division: 'Chattogram',
    bn: 'ফেনী',
    en: 'Feni',
    upazilas: ['ফেনী সদর', 'দাগনভূঞা', 'সোনাগাজী', 'ছাগলনাইয়া', 'ফুলগাজী', 'পরশুরাম'],
  },
  {
    division: 'Chattogram',
    bn: 'নোয়াখালী',
    en: 'Noakhali',
    upazilas: ['নোয়াখালী সদর', 'বেগমগঞ্জ', 'চাটখিল', 'সোনাইমুড়ী', 'সেনবাগ', 'কোম্পানীগঞ্জ', 'কবিরহাট', 'সুবর্ণচর', 'হাতিয়া'],
  },
  {
    division: 'Chattogram',
    bn: 'লক্ষ্মীপুর',
    en: 'Lakshmipur',
    upazilas: ['লক্ষ্মীপুর সদর', 'রায়পুর', 'রামগঞ্জ', 'রামগতি', 'কমলনগর'],
  },
  {
    division: 'Chattogram',
    bn: 'রাঙামাটি',
    en: 'Rangamati',
    upazilas: ['রাঙামাটি সদর', 'কাপ্তাই', 'কাউখালী', 'রাজস্থলী', 'বিলাইছড়ি', 'বাঘাইছড়ি', 'লংগদু', 'নানিয়ারচর', 'বরকল', 'জুরাছড়ি'],
  },
  {
    division: 'Chattogram',
    bn: 'খাগড়াছড়ি',
    en: 'Khagrachhari',
    upazilas: ['খাগড়াছড়ি সদর', 'দীঘিনালা', 'পানছড়ি', 'মাটিরাঙ্গা', 'রামগড়', 'মানিকছড়ি', 'লক্ষ্মীছড়ি', 'মহালছড়ি', 'গুইমারা'],
  },
  {
    division: 'Chattogram',
    bn: 'বান্দরবান',
    en: 'Bandarban',
    upazilas: ['বান্দরবান সদর', 'লামা', 'আলীকদম', 'নাইক্ষ্যংছড়ি', 'রুমা', 'রোয়াংছড়ি', 'থানচি'],
  },

  // Rajshahi Division (8)
  {
    division: 'Rajshahi',
    bn: 'রাজশাহী',
    en: 'Rajshahi',
    upazilas: ['বোয়ালিয়া', 'রাজপাড়া', 'মতিহার', 'শাহমখদুম', 'পবা', 'গোদাগাড়ী', 'তানোর', 'বাগমারা', 'মোহনপুর', 'দুর্গাপুর', 'পুঠিয়া', 'চারঘাট', 'বাঘা'],
  },
  {
    division: 'Rajshahi',
    bn: 'বগুড়া',
    en: 'Bogura',
    upazilas: ['বগুড়া সদর', 'সোনাতলা', 'গাবতলী', 'শিবগঞ্জ', 'সারিয়াকান্দি', 'ধুনট', 'শেরপুর', 'নন্দীগ্রাম', 'কাহালু', 'দুপচাঁচিয়া', 'আদমদীঘি', 'শাজাহানপুর'],
  },
  {
    division: 'Rajshahi',
    bn: 'সিরাজগঞ্জ',
    en: 'Sirajganj',
    upazilas: ['সিরাজগঞ্জ সদর', 'কাজীপুর', 'রায়গঞ্জ', 'তাড়াশ', 'উল্লাপাড়া', 'শাহজাদপুর', 'বেলকুচি', 'কামারখন্দ', 'চৌহালী'],
  },
  {
    division: 'Rajshahi',
    bn: 'পাবনা',
    en: 'Pabna',
    upazilas: ['পাবনা সদর', 'ঈশ্বরদী', 'আটঘরিয়া', 'চাটমোহর', 'ভাঙ্গুড়া', 'ফরিদপুর', 'সাঁথিয়া', 'বেড়া', 'সুজানগর'],
  },
  {
    division: 'Rajshahi',
    bn: 'নাটোর',
    en: 'Natore',
    upazilas: ['নাটোর সদর', 'সিংড়া', 'বড়াইগ্রাম', 'গুরুদাসপুর', 'লালপুর', 'বাগাতিপাড়া', 'নলডাঙ্গা'],
  },
  {
    division: 'Rajshahi',
    bn: 'নওগাঁ',
    en: 'Naogaon',
    upazilas: ['নওগাঁ সদর', 'বদলগাছী', 'মহাদেবপুর', 'পত্নীতলা', 'ধামইরহাট', 'সাপাহার', 'পোরশা', 'মান্দা', 'নিয়ামতপুর', 'রানীনগর', 'আত্রাই'],
  },
  {
    division: 'Rajshahi',
    bn: 'চাঁপাইনবাবগঞ্জ',
    en: 'Chapainawabganj',
    upazilas: ['চাঁপাইনবাবগঞ্জ সদর', 'শিবগঞ্জ', 'গোমস্তাপুর', 'নাচোল', 'ভোলাহাট'],
  },
  {
    division: 'Rajshahi',
    bn: 'জয়পুরহাট',
    en: 'Joypurhat',
    upazilas: ['জয়পুরহাট সদর', 'পাঁচবিবি', 'আক্কেলপুর', 'কালাই', 'ক্ষেতলাল'],
  },

  // Khulna Division (10)
  {
    division: 'Khulna',
    bn: 'খুলনা',
    en: 'Khulna',
    upazilas: ['খুলনা সদর', 'সোনাডাঙ্গা', 'খালিশপুর', 'দৌলতপুর', 'রূপসা', 'তেরখাদা', 'দিঘলিয়া', 'ফুলতলা', 'ডুমুরিয়া', 'বটিয়াঘাটা', 'দাকোপ', 'পাইকগাছা', 'কয়রা'],
  },
  {
    division: 'Khulna',
    bn: 'যশোর',
    en: 'Jashore',
    upazilas: ['যশোর সদর', 'অভয়নগর', 'বাঘারপাড়া', 'চৌগাছা', 'ঝিকরগাছা', 'শার্শা', 'মনিরামপুর', 'কেশবপুর'],
  },
  {
    division: 'Khulna',
    bn: 'সাতক্ষীরা',
    en: 'Satkhira',
    upazilas: ['সাতক্ষীরা সদর', 'কলারোয়া', 'তালা', 'আশাশুনি', 'দেবহাটা', 'কালীগঞ্জ', 'শ্যামনগর'],
  },
  {
    division: 'Khulna',
    bn: 'বাগেরহাট',
    en: 'Bagerhat',
    upazilas: ['বাগেরহাট সদর', 'ফকিরহাট', 'মোল্লাহাট', 'চিতলমারী', 'কচুয়া', 'রামপাল', 'মোংলা', 'মোড়েলগঞ্জ', 'শরণখোলা'],
  },
  {
    division: 'Khulna',
    bn: 'কুষ্টিয়া',
    en: 'Kushtia',
    upazilas: ['কুষ্টিয়া সদর', 'কুমারখালী', 'খোকসা', 'মিরপুর', 'ভেড়ামারা', 'দৌলতপুর'],
  },
  {
    division: 'Khulna',
    bn: 'ঝিনাইদহ',
    en: 'Jhenaidah',
    upazilas: ['ঝিনাইদহ সদর', 'শৈলকুপা', 'হরিণাকুণ্ডু', 'কালীগঞ্জ', 'কোটচাঁদপুর', 'মহেশপুর'],
  },
  {
    division: 'Khulna',
    bn: 'চুয়াডাঙ্গা',
    en: 'Chuadanga',
    upazilas: ['চুয়াডাঙ্গা সদর', 'আলমডাঙ্গা', 'দামুড়হুদা', 'জীবননগর'],
  },
  {
    division: 'Khulna',
    bn: 'মেহেরপুর',
    en: 'Meherpur',
    upazilas: ['মেহেরপুর সদর', 'গাংনী', 'মুজিবনগর'],
  },
  {
    division: 'Khulna',
    bn: 'মাগুরা',
    en: 'Magura',
    upazilas: ['মাগুরা সদর', 'শ্রীপুর', 'মহম্মদপুর', 'শালিখা'],
  },
  {
    division: 'Khulna',
    bn: 'নড়াইল',
    en: 'Narail',
    upazilas: ['নড়াইল সদর', 'লোহাগড়া', 'কালিয়া'],
  },

  // Barishal Division (6)
  {
    division: 'Barishal',
    bn: 'বরিশাল',
    en: 'Barishal',
    upazilas: ['বরিশাল সদর', 'বাকেরগঞ্জ', 'বাবুগঞ্জ', 'বানারীপাড়া', 'উজিরপুর', 'গৌরনদী', 'আগৈলঝাড়া', 'মুলাদী', 'হিজলা', 'মেহেন্দিগঞ্জ'],
  },
  {
    division: 'Barishal',
    bn: 'পটুয়াখালী',
    en: 'Patuakhali',
    upazilas: ['পটুয়াখালী সদর', 'দুমকি', 'বাউফল', 'দশমিনা', 'গলাচিপা', 'রাঙ্গাবালী', 'কলাপাড়া', 'মির্জাগঞ্জ'],
  },
  {
    division: 'Barishal',
    bn: 'ভোলা',
    en: 'Bhola',
    upazilas: ['ভোলা সদর', 'দৌলতখান', 'বোরহানউদ্দিন', 'তজুমদ্দিন', 'লালমোহন', 'চরফ্যাশন', 'মনপুরা'],
  },
  {
    division: 'Barishal',
    bn: 'পিরোজপুর',
    en: 'Pirojpur',
    upazilas: ['পিরোজপুর সদর', 'নাজিরপুর', 'নেছারাবাদ', 'কাউখালী', 'ভাণ্ডারিয়া', 'মঠবাড়িয়া', 'ইন্দুরকানী'],
  },
  {
    division: 'Barishal',
    bn: 'ঝালকাঠি',
    en: 'Jhalokathi',
    upazilas: ['ঝালকাঠি সদর', 'নলছিটি', 'রাজাপুর', 'কাঁঠালিয়া'],
  },
  {
    division: 'Barishal',
    bn: 'বরগুনা',
    en: 'Barguna',
    upazilas: ['বরগুনা সদর', 'আমতলী', 'তালতলী', 'বামনা', 'বেতাগী', 'পাথরঘাটা'],
  },

  // Sylhet Division (4)
  {
    division: 'Sylhet',
    bn: 'সিলেট',
    en: 'Sylhet',
    upazilas: ['সিলেট সদর', 'কোতোয়ালি', 'দক্ষিণ সুরমা', 'বিশ্বনাথ', 'ওসমানীনগর', 'বালাগঞ্জ', 'ফেঞ্চুগঞ্জ', 'গোলাপগঞ্জ', 'বিয়ানীবাজার', 'জকিগঞ্জ', 'কানাইঘাট', 'জৈন্তাপুর', 'গোয়াইনঘাট', 'কোম্পানীগঞ্জ'],
  },
  {
    division: 'Sylhet',
    bn: 'মৌলভীবাজার',
    en: 'Moulvibazar',
    upazilas: ['মৌলভীবাজার সদর', 'শ্রীমঙ্গল', 'কমলগঞ্জ', 'কুলাউড়া', 'বড়লেখা', 'জুড়ী', 'রাজনগর'],
  },
  {
    division: 'Sylhet',
    bn: 'হবিগঞ্জ',
    en: 'Habiganj',
    upazilas: ['হবিগঞ্জ সদর', 'নবীগঞ্জ', 'বাহুবল', 'চুনারুঘাট', 'মাধবপুর', 'শায়েস্তাগঞ্জ', 'লাখাই', 'বানিয়াচং', 'আজমিরীগঞ্জ'],
  },
  {
    division: 'Sylhet',
    bn: 'সুনামগঞ্জ',
    en: 'Sunamganj',
    upazilas: ['সুনামগঞ্জ সদর', 'ছাতক', 'দোয়ারাবাজার', 'জগন্নাথপুর', 'শান্তিগঞ্জ', 'দিরাই', 'শাল্লা', 'জামালগঞ্জ', 'ধর্মপাশা', 'মধ্যনগর', 'তাহিরপুর', 'বিশ্বম্ভরপুর'],
  },

  // Rangpur Division (8)
  {
    division: 'Rangpur',
    bn: 'রংপুর',
    en: 'Rangpur',
    upazilas: ['রংপুর সদর', 'কোতোয়ালি', 'গঙ্গাচড়া', 'তারাগঞ্জ', 'বদরগঞ্জ', 'মিঠাপুকুর', 'পীরগঞ্জ', 'পীরগাছা', 'কাউনিয়া'],
  },
  {
    division: 'Rangpur',
    bn: 'দিনাজপুর',
    en: 'Dinajpur',
    upazilas: ['দিনাজপুর সদর', 'বিরল', 'বোচাগঞ্জ', 'কাহারোল', 'বীরগঞ্জ', 'খানসামা', 'চিরিরবন্দর', 'পার্বতীপুর', 'ফুলবাড়ী', 'বিরামপুর', 'নবাবগঞ্জ', 'হাকিমপুর', 'ঘোড়াঘাট'],
  },
  {
    division: 'Rangpur',
    bn: 'গাইবান্ধা',
    en: 'Gaibandha',
    upazilas: ['গাইবান্ধা সদর', 'গোবিন্দগঞ্জ', 'পলাশবাড়ী', 'সাদুল্লাপুর', 'সুন্দরগঞ্জ', 'সাঘাটা', 'ফুলছড়ি'],
  },
  {
    division: 'Rangpur',
    bn: 'কুড়িগ্রাম',
    en: 'Kurigram',
    upazilas: ['কুড়িগ্রাম সদর', 'রাজারহাট', 'উলিপুর', 'চিলমারী', 'নাগেশ্বরী', 'ভূরুঙ্গামারী', 'ফুলবাড়ী', 'রৌমারী', 'রাজীবপুর'],
  },
  {
    division: 'Rangpur',
    bn: 'লালমনিরহাট',
    en: 'Lalmonirhat',
    upazilas: ['লালমনিরহাট সদর', 'আদিতমারী', 'কালীগঞ্জ', 'হাতীবান্ধা', 'পাটগ্রাম'],
  },
  {
    division: 'Rangpur',
    bn: 'নীলফামারী',
    en: 'Nilphamari',
    upazilas: ['নীলফামারী সদর', 'সৈয়দপুর', 'কিশোরগঞ্জ', 'জলঢাকা', 'ডোমার', 'ডিমলা'],
  },
  {
    division: 'Rangpur',
    bn: 'ঠাকুরগাঁও',
    en: 'Thakurgaon',
    upazilas: ['ঠাকুরগাঁও সদর', 'পীরগঞ্জ', 'রাণীশংকৈল', 'হরিপুর', 'বালিয়াডাঙ্গী'],
  },
  {
    division: 'Rangpur',
    bn: 'পঞ্চগড়',
    en: 'Panchagarh',
    upazilas: ['পঞ্চগড় সদর', 'বোদা', 'দেবীগঞ্জ', 'আটোয়ারী', 'তেঁতুলিয়া'],
  },

  // Mymensingh Division (4)
  {
    division: 'Mymensingh',
    bn: 'ময়মনসিংহ',
    en: 'Mymensingh',
    upazilas: ['ময়মনসিংহ সদর', 'ত্রিশাল', 'ভালুকা', 'গফরগাঁও', 'মুক্তাগাছা', 'ফুলবাড়ীয়া', 'ঈশ্বরগঞ্জ', 'নান্দাইল', 'গৌরীপুর', 'তারাকান্দা', 'ফুলপুর', 'হালুয়াঘাট', 'ধোবাউড়া'],
  },
  {
    division: 'Mymensingh',
    bn: 'জামালপুর',
    en: 'Jamalpur',
    upazilas: ['জামালপুর সদর', 'মেলান্দহ', 'মাদারগঞ্জ', 'ইসলামপুর', 'দেওয়ানগঞ্জ', 'বকশীগঞ্জ', 'সরিষাবাড়ী'],
  },
  {
    division: 'Mymensingh',
    bn: 'নেত্রকোনা',
    en: 'Netrokona',
    upazilas: ['নেত্রকোনা সদর', 'কেন্দুয়া', 'মদন', 'মোহনগঞ্জ', 'খালিয়াজুড়ি', 'আটপাড়া', 'বারহাট্টা', 'পূর্বধলা', 'দুর্গাপুর', 'কলমাকান্দা'],
  },
  {
    division: 'Mymensingh',
    bn: 'শেরপুর',
    en: 'Sherpur',
    upazilas: ['শেরপুর সদর', 'নকলা', 'নালিতাবাড়ী', 'ঝিনাইগাতী', 'শ্রীবরদী'],
  },
];

export const UNASSIGNED_KEY = '__unassigned__';

const normalizeText = (s?: string) => (s || '').trim().toLowerCase();

export function getDivisionOption(raw?: string): DivisionOption | null {
  if (!raw) return null;
  const target = normalizeText(raw);
  return (
    BANGLADESH_DIVISIONS.find(
      (d) =>
        normalizeText(d.value) === target ||
        normalizeText(d.en) === target ||
        normalizeText(d.bn) === target ||
        target.includes(normalizeText(d.en)) ||
        target.includes(normalizeText(d.bn))
    ) || null
  );
}

export function getDistrictOption(raw?: string): DistrictOption | null {
  if (!raw) return null;
  const target = normalizeText(raw);
  const exact = BANGLADESH_DISTRICTS.find(
    (d) => normalizeText(d.bn) === target || normalizeText(d.en) === target
  );
  if (exact) return exact;
  return (
    BANGLADESH_DISTRICTS.find(
      (d) =>
        target.includes(normalizeText(d.bn)) ||
        target.includes(normalizeText(d.en))
    ) || null
  );
}

export function getDistrictsByDivision(division?: string): DistrictOption[] {
  const divOpt = getDivisionOption(division);
  if (!divOpt) return BANGLADESH_DISTRICTS;
  return BANGLADESH_DISTRICTS.filter((d) => d.division === divOpt.value);
}

export function getUpazilasByDistrict(district?: string): string[] {
  const distOpt = getDistrictOption(district);
  return distOpt ? distOpt.upazilas : [];
}

export function getDivisionLabel(division: string | undefined, language: Language): string {
  const opt = getDivisionOption(division);
  if (opt) return language === 'bn' ? `${opt.bn} বিভাগ` : `${opt.en} Division`;
  if (!division || division === UNASSIGNED_KEY) {
    return language === 'bn' ? 'অনির্ধারিত বিভাগ' : 'Unassigned Division';
  }
  return division;
}

export interface ResolvedMemberLocation {
  divisionKey: string;
  divisionBn: string;
  divisionEn: string;
  districtKey: string;
  districtBn: string;
  districtEn: string;
  upazilaKey: string;
  upazilaLabelBn: string;
  upazilaLabelEn: string;
}

export function resolveMemberLocation(member: CommitteeMember): ResolvedMemberLocation {
  const rawDistrict = (member.district || '').trim();
  const rawUpazila = (member.upazila || '').trim();
  const rawDivision = (member.division || '').trim();
  const rawLocation = (member.location || '').trim();

  // Attempt direct lookup first, then infer from legacy location string
  const distOpt = getDistrictOption(rawDistrict) || getDistrictOption(rawLocation);
  const divOpt =
    getDivisionOption(rawDivision) ||
    (distOpt ? getDivisionOption(distOpt.division) : null) ||
    getDivisionOption(rawLocation);

  const divisionKey = divOpt ? divOpt.value : UNASSIGNED_KEY;
  const divisionBn = divOpt ? divOpt.bn : 'অনির্ধারিত';
  const divisionEn = divOpt ? divOpt.en : 'Unassigned';

  const districtBn = rawDistrict || distOpt?.bn || 'অনির্ধারিত';
  const districtEn = distOpt?.en || rawDistrict || 'Unassigned';
  const districtKey = distOpt ? distOpt.en : rawDistrict || UNASSIGNED_KEY;

  const upazilaLabelBn = rawUpazila || (districtKey !== UNASSIGNED_KEY ? 'জেলা সদর / অনির্ধারিত' : 'এলাকা নির্ধারিত হয়নি');
  const upazilaLabelEn = rawUpazila || (districtKey !== UNASSIGNED_KEY ? 'District / Unspecified' : 'Not assigned yet');
  const upazilaKey = rawUpazila || UNASSIGNED_KEY;

  return {
    divisionKey,
    divisionBn,
    divisionEn,
    districtKey,
    districtBn,
    districtEn,
    upazilaKey,
    upazilaLabelBn,
    upazilaLabelEn,
  };
}

export function formatMemberLocationText(member: CommitteeMember, language: Language): string {
  const loc = resolveMemberLocation(member);
  if (loc.divisionKey === UNASSIGNED_KEY && loc.districtKey === UNASSIGNED_KEY) {
    return member.location || (language === 'bn' ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh');
  }

  const parts: string[] = [];
  if (loc.upazilaKey !== UNASSIGNED_KEY) {
    parts.push(language === 'bn' ? loc.upazilaLabelBn : loc.upazilaLabelEn);
  }
  if (loc.districtKey !== UNASSIGNED_KEY) {
    parts.push(language === 'bn' ? loc.districtBn : loc.districtEn);
  }
  if (loc.divisionKey !== UNASSIGNED_KEY) {
    parts.push(language === 'bn' ? `${loc.divisionBn} বিভাগ` : `${loc.divisionEn} Div.`);
  }
  return parts.join(', ');
}

export function buildLocationString(division?: string, district?: string, upazila?: string): string {
  const distOpt = getDistrictOption(district);
  const divOpt = getDivisionOption(division);
  const distName = distOpt?.en || (district || '').trim();
  const upzName = (upazila || '').trim();
  if (upzName && distName) return `${upzName}, ${distName}, Bangladesh`;
  if (distName) return `${distName}, Bangladesh`;
  if (divOpt) return `${divOpt.en}, Bangladesh`;
  return 'Dhaka, Bangladesh';
}

export interface UpazilaGroup {
  key: string;
  label: string;
  members: CommitteeMember[];
}

export interface DistrictGroup {
  key: string;
  label: string;
  totalMembers: number;
  upazilas: UpazilaGroup[];
}

export interface DivisionGroup {
  key: string;
  label: string;
  totalMembers: number;
  totalDistricts: number;
  districts: DistrictGroup[];
}

const DIVISION_ORDER = new Map<string, number>(
  BANGLADESH_DIVISIONS.map((d, idx) => [d.value, idx])
);

export function groupMembersByLocation(
  members: CommitteeMember[],
  language: Language
): DivisionGroup[] {
  const divMap = new Map<
    string,
    {
      label: string;
      districts: Map<
        string,
        {
          label: string;
          upazilas: Map<string, { label: string; members: CommitteeMember[] }>;
        }
      >;
    }
  >();

  for (const member of members) {
    const loc = resolveMemberLocation(member);
    const divLabel =
      loc.divisionKey === UNASSIGNED_KEY
        ? language === 'bn'
          ? 'অনির্ধারিত বিভাগ'
          : 'Unassigned Division'
        : language === 'bn'
        ? `${loc.divisionBn} বিভাগ`
        : `${loc.divisionEn} Division`;

    const distLabel =
      loc.districtKey === UNASSIGNED_KEY
        ? language === 'bn'
          ? 'অনির্ধারিত জেলা'
          : 'Unassigned District'
        : language === 'bn'
        ? `${loc.districtBn} জেলা`
        : `${loc.districtEn} District`;

    const upzLabel =
      loc.upazilaKey === UNASSIGNED_KEY
        ? language === 'bn'
          ? loc.upazilaLabelBn
          : loc.upazilaLabelEn
        : language === 'bn'
        ? `${loc.upazilaLabelBn}`
        : `${loc.upazilaLabelEn}`;

    if (!divMap.has(loc.divisionKey)) {
      divMap.set(loc.divisionKey, { label: divLabel, districts: new Map() });
    }
    const divEntry = divMap.get(loc.divisionKey)!;

    if (!divEntry.districts.has(loc.districtKey)) {
      divEntry.districts.set(loc.districtKey, { label: distLabel, upazilas: new Map() });
    }
    const distEntry = divEntry.districts.get(loc.districtKey)!;

    if (!distEntry.upazilas.has(loc.upazilaKey)) {
      distEntry.upazilas.set(loc.upazilaKey, { label: upzLabel, members: [] });
    }
    distEntry.upazilas.get(loc.upazilaKey)!.members.push(member);
  }

  const result: DivisionGroup[] = Array.from(divMap.entries())
    .sort(([a], [b]) => {
      const oa = DIVISION_ORDER.has(a) ? DIVISION_ORDER.get(a)! : 999;
      const ob = DIVISION_ORDER.has(b) ? DIVISION_ORDER.get(b)! : 999;
      if (oa !== ob) return oa - ob;
      return a.localeCompare(b);
    })
    .map(([divKey, divEntry]) => {
      const districts: DistrictGroup[] = Array.from(divEntry.districts.entries())
        .sort(([aKey, a], [bKey, b]) => {
          if (aKey === UNASSIGNED_KEY) return 1;
          if (bKey === UNASSIGNED_KEY) return -1;
          return a.label.localeCompare(b.label, language === 'bn' ? 'bn' : 'en');
        })
        .map(([distKey, distEntry]) => {
          const upazilas: UpazilaGroup[] = Array.from(distEntry.upazilas.entries())
            .sort(([aKey, a], [bKey, b]) => {
              if (aKey === UNASSIGNED_KEY) return 1;
              if (bKey === UNASSIGNED_KEY) return -1;
              return a.label.localeCompare(b.label, language === 'bn' ? 'bn' : 'en');
            })
            .map(([upzKey, upzEntry]) => ({
              key: upzKey,
              label: upzEntry.label,
              members: [...upzEntry.members].sort((a, b) => a.rank - b.rank),
            }));

          return {
            key: distKey,
            label: distEntry.label,
            totalMembers: upazilas.reduce((sum, u) => sum + u.members.length, 0),
            upazilas,
          };
        });

      return {
        key: divKey,
        label: divEntry.label,
        totalMembers: districts.reduce((sum, d) => sum + d.totalMembers, 0),
        totalDistricts: districts.length,
        districts,
      };
    });

  return result;
}
