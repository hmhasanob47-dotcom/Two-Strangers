import type { InfoModalKey, Language, PracticePartner } from '../types/app';

export interface LandmarkSlide {
  id: string;
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  imageUrl: string;
}

export const LANDMARK_SLIDES: LandmarkSlide[] = [
  {
    id: 'paharpur',
    titleEn: 'Paharpur, Naogaon',
    titleBn: 'পাহাড়পুর, নওগাঁ',
    subtitleEn: 'Somapura Mahavihara heritage ruins',
    subtitleBn: 'সোমপুর মহাবিহারের ঐতিহ্যবাহী স্থাপনা',
    imageUrl: '/src/assets/images/landmark_paharpur_panorama_1798276370943.jpg',
  },
  {
    id: 'bandarban',
    titleEn: 'Golden Temple, Bandarban',
    titleBn: 'স্বর্ণমন্দির, বান্দরবান',
    subtitleEn: 'Misty hilltops of southern Bangladesh',
    subtitleBn: 'বান্দরবানের সবুজ পাহাড়চূড়া',
    imageUrl: '/src/assets/images/landmark_bandarban_temple_1798276371274.jpg',
  },
  {
    id: 'savar',
    titleEn: "National Martyrs' Memorial, Savar",
    titleBn: 'জাতীয় স্মৃতিসৌধ, সাভার',
    subtitleEn: 'Iconic spires reflected at dawn',
    subtitleBn: 'সাভারের ভোরের প্রতিচ্ছবি',
    imageUrl: '/src/assets/images/landmark_savar_memorial_1798276383548.jpg',
  },
];

export const COUNTRIES = [
  'Bangladesh',
  'United Kingdom',
  'United States',
  'Canada',
  'Singapore',
  'Malaysia',
  'Australia',
  'Germany',
  'France',
  'India',
  'United Arab Emirates',
  'Japan',
];

export const PREVIEW_PAIRS = [
  { pair: 'Bangladesh ↔ United Kingdom', message: 'Hi from Dhaka! Rainy evening here.' },
  { pair: 'Singapore ↔ Bangladesh', message: 'Just finished work, up for a quick chat?' },
  { pair: 'Sylhet ↔ Toronto', message: 'Always nice meeting someone new here.' },
];

export const PRACTICE_PARTNERS: PracticePartner[] = [
  {
    uid: 'practice_dhaka_01',
    name: 'Stranger from Dhaka',
    country: 'Bangladesh',
    greeting: 'Hey! Hello from Dhaka. How is your day going?',
    replies: [
      'Hey there! Nice to meet you.',
      'I am chatting from Dhaka, near Dhanmondi.',
      'Have you listened to any good Bangla indie songs lately?',
      'Evening tea makes every conversation better.',
      'What is one thing you are looking forward to this week?',
    ],
  },
  {
    uid: 'practice_london_02',
    name: 'Stranger from London',
    country: 'United Kingdom',
    greeting: 'Hi! Always cool matching with someone across time zones.',
    replies: [
      'Hello! Great to connect with you.',
      'I am in East London right now, chilly afternoon here.',
      'Do you prefer quiet mountain trips or beach towns?',
      'Cox’s Bazar and Bandarban are both on my travel list.',
      'That is a really thoughtful take.',
    ],
  },
  {
    uid: 'practice_ctg_03',
    name: 'Stranger from Chattogram',
    country: 'Bangladesh',
    greeting: 'Salam! Greeting from Chattogram. Want to talk movies or music?',
    replies: [
      'Walaikum assalam! Glad we matched.',
      'Checking in from Chattogram — nice breeze tonight.',
      'Any good series or book you would recommend?',
      'Sometimes talking to someone completely new is refreshing.',
      'Fair point! I think I would agree with that.',
    ],
  },
];

export const COPY: Record<
  Language,
  {
    brand: string;
    logIn: string;
    account: string;
    friends: string;
    darkMode: string;
    lightMode: string;
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    onlineLabel: string;
    regionAny: string;
    regionBd: string;
    regionGlobal: string;
    startChatting: string;
    wantFriends: string;
    signUpFree: string;
    bullet1: string;
    bullet2: string;
    bullet3: string;
    privacyNote: string;
    previewConnected: string;
    previewTag: string;
    faqHeading: string;
    faqItems: { q: string; a: string }[];
    footerLinks: { key: InfoModalKey; label: string }[];
    backHome: string;
    searchingTitle: string;
    searchingSubtitle: string;
    startPractice: string;
    cancel: string;
    connectedTo: string;
    liveMode: string;
    practiceMode: string;
    saveFriend: string;
    saved: string;
    report: string;
    next: string;
    leave: string;
    endedTitle: string;
    endedSubtitle: string;
    findAnother: string;
    typePlaceholder: string;
    send: string;
    signInPromptTitle: string;
    signInPromptBody: string;
    signInGoogle: string;
    friendsTitle: string;
    friendsSubtitle: string;
    friendsEmpty: string;
    addFriend: string;
    signOut: string;
  }
> = {
  en: {
    brand: 'Two Strangers',
    logIn: 'Log in',
    account: 'Account',
    friends: 'Your friends',
    darkMode: 'Switch to dark mode',
    lightMode: 'Switch to light mode',
    kicker: 'Two Strangers BD',
    heroTitle: 'Talk to a random stranger, instantly.',
    heroSubtitle: 'Text only. No signup required to explore.',
    onlineLabel: 'strangers online now',
    regionAny: 'Anywhere',
    regionBd: 'Bangladesh',
    regionGlobal: 'Worldwide',
    startChatting: 'Start chatting',
    wantFriends: 'Want to keep your friends?',
    signUpFree: 'Sign in with Google',
    bullet1: 'Text-only anonymous pairing',
    bullet2: 'Chats are temporary',
    bullet3: 'Deleted when you leave',
    privacyNote:
      'We keep no chat history for normal chats: conversations close once you leave. Only a reported chat is flagged for safety review. You must be 18 or older to use this site.',
    previewConnected: 'Connected',
    previewTag: 'Private · Text only',
    faqHeading: 'Frequently Asked Questions',
    faqItems: [
      {
        q: 'Is Two Strangers free with no signup?',
        a: 'Yes. You can jump straight into a text-only conversation for free. Signing in with Google lets you sync live matches and keep your saved friends list across devices in Firestore.',
      },
      {
        q: 'Are my chat messages saved anywhere?',
        a: 'Temporary stranger rooms are closed as soon as you leave. Saved friends, your nickname preferences, and safety reports are securely stored in Firebase Firestore with owner-scoped security rules.',
      },
      {
        q: 'Can I match with Bangladesh or worldwide users?',
        a: 'Yes. Pick Anywhere, Bangladesh, or Worldwide before pressing Start chatting. The live matchmaking queue pairs you with compatible waiting strangers in real time.',
      },
    ],
    footerLinks: [
      { key: 'about', label: 'About' },
      { key: 'help', label: 'Help' },
      { key: 'feedback', label: 'Feedback' },
      { key: 'updates', label: 'Updates' },
      { key: 'terms', label: 'Terms' },
      { key: 'privacy', label: 'Privacy' },
    ],
    backHome: 'Back home',
    searchingTitle: 'Looking for a live stranger…',
    searchingSubtitle: 'As soon as another real user clicks Start chatting, you will be connected 1-on-1 instantly.',
    startPractice: 'Keep waiting',
    cancel: 'Cancel',
    connectedTo: 'Connected',
    liveMode: 'Live 1-on-1 chat',
    practiceMode: 'Live 1-on-1 chat',
    saveFriend: 'Save friend',
    saved: 'Saved',
    report: 'Report',
    next: 'Next',
    leave: 'Leave',
    endedTitle: 'This conversation has ended',
    endedSubtitle: 'Start a fresh pairing whenever you are ready.',
    findAnother: 'Find another stranger',
    typePlaceholder: 'Write a message...',
    send: 'Send',
    signInPromptTitle: 'Sign in with Google',
    signInPromptBody:
      'Keep your saved friends, personal notes, and real-time Firestore chat sync across devices. Your email stays private.',
    signInGoogle: 'Continue with Google',
    friendsTitle: 'Your friends',
    friendsSubtitle: 'Synced privately to your Firestore account.',
    friendsEmpty: 'No friends saved yet. Save someone from a chat or add one below.',
    addFriend: 'Add friend',
    signOut: 'Sign out',
  },
  bn: {
    brand: 'Two Strangers',
    logIn: 'লগ ইন',
    account: 'অ্যাকাউন্ট',
    friends: 'আপনার বন্ধুরা',
    darkMode: 'ডার্ক মোড চালু করুন',
    lightMode: 'লাইট মোড চালু করুন',
    kicker: 'টু স্ট্রেঞ্জার্স বিডি',
    heroTitle: 'একজন অপরিচিত মানুষের সাথে মুহূর্তেই কথা বলুন।',
    heroSubtitle: 'শুধু টেক্সট চ্যাট। শুরু করতে সাইন আপের প্রয়োজন নেই।',
    onlineLabel: 'জন এখন অনলাইনে আছেন',
    regionAny: 'যেকোনো দেশ',
    regionBd: 'বাংলাদেশ',
    regionGlobal: 'বিশ্বব্যাপী',
    startChatting: 'চ্যাট শুরু করুন',
    wantFriends: 'বন্ধুদের সেভ করে রাখতে চান?',
    signUpFree: 'Google দিয়ে সাইন ইন',
    bullet1: 'শুধু টেক্সট, গোপনীয় জোড়া',
    bullet2: 'চ্যাট সম্পূর্ণ অস্থায়ী',
    bullet3: 'বের হলেই শেষ',
    privacyNote:
      'সাধারণ চ্যাটের কোনো ইতিহাস রাখা হয় না: আপনি বেরিয়ে গেলে রুম বন্ধ হয়ে যায়। শুধু রিপোর্ট করা চ্যাট নিরাপত্তার জন্য পর্যালোচনা করা হয়। ব্যবহার করতে আপনার বয়স ১৮+ হতে হবে।',
    previewConnected: 'সংযুক্ত',
    previewTag: 'গোপনীয় · শুধু টেক্সট',
    faqHeading: 'সচরাচর জিজ্ঞাসিত প্রশ্ন',
    faqItems: [
      {
        q: 'Two Strangers কি বিনামূল্যে ব্যবহার করা যায়?',
        a: 'হ্যাঁ, সম্পূর্ণ বিনামূল্যে টেক্সট চ্যাট করতে পারবেন। Google দিয়ে সাইন ইন করলে Firestore-এ আপনার বন্ধুদের তালিকা ও লাইভ ম্যাচ সংরক্ষিত থাকবে।',
      },
      {
        q: 'আমার চ্যাট মেসেজ কি কোথাও সেভ হয়?',
        a: 'চ্যাট থেকে বের হলেই রুমটি বন্ধ হয়ে যায়। শুধুমাত্র সেভ করা বন্ধু, প্রোফাইল পছন্দ ও রিপোর্ট নিরাপদে Firebase Firestore-এ সংরক্ষিত হয়।',
      },
      {
        q: 'বাংলাদেশ নাকি বিশ্বব্যাপী মানুষের সাথে চ্যাট করতে পারবো?',
        a: 'হ্যাঁ। চ্যাট শুরুর আগে যেকোনো দেশ, বাংলাদেশ বা বিশ্বব্যাপী অপশন বেছে নিতে পারবেন।',
      },
    ],
    footerLinks: [
      { key: 'about', label: 'আমাদের সম্পর্কে' },
      { key: 'help', label: 'সহায়তা' },
      { key: 'feedback', label: 'মতামত' },
      { key: 'updates', label: 'আপডেট' },
      { key: 'terms', label: 'শর্তাবলী' },
      { key: 'privacy', label: 'গোপনীয়তা' },
    ],
    backHome: 'হোমে ফিরুন',
    searchingTitle: 'একজন লাইভ অপরিচিত মানুষ খোঁজা হচ্ছে…',
    searchingSubtitle: 'অন্য একজন আসল ইউজার Start chatting চাপলেই সাথে সাথে আপনাদের ১-অন-১ চ্যাট শুরু হবে।',
    startPractice: 'অপেক্ষা করুন',
    cancel: 'বাতিল',
    connectedTo: 'সংযুক্ত',
    liveMode: 'লাইভ ১-অন-১ চ্যাট',
    practiceMode: 'লাইভ ১-অন-১ চ্যাট',
    saveFriend: 'বন্ধু সেভ',
    saved: 'সেভ হয়েছে',
    report: 'রিপোর্ট',
    next: 'পরবর্তী',
    leave: 'বের হন',
    endedTitle: 'এই কথোপকথনটি শেষ হয়েছে',
    endedSubtitle: 'প্রস্তুত হলে নতুন একজন অপরিচিতের সাথে কথা বলুন।',
    findAnother: 'নতুন কাউকে খুঁজুন',
    typePlaceholder: 'মেসেজ লিখুন...',
    send: 'পাঠান',
    signInPromptTitle: 'Google দিয়ে সাইন ইন করুন',
    signInPromptBody:
      'আপনার সেভ করা বন্ধু, নোট এবং লাইভ Firestore চ্যাট সব ডিভাইসে সিঙ্ক করে রাখুন। আপনার ইমেইল সম্পূর্ণ গোপন থাকবে।',
    signInGoogle: 'Google দিয়ে চালিয়ে যান',
    friendsTitle: 'আপনার বন্ধুরা',
    friendsSubtitle: 'আপনার Firestore অ্যাকাউন্টে ব্যক্তিগতভাবে সংরক্ষিত।',
    friendsEmpty: 'এখনও কোনো বন্ধু সেভ করা হয়নি। চ্যাট থেকে বা নিচের ফর্ম দিয়ে যোগ করুন।',
    addFriend: 'বন্ধু যোগ করুন',
    signOut: 'সাইন আউট',
  },
};

export const INFO_CONTENT: Record<Exclude<InfoModalKey, 'feedback'>, { title: string; paragraphs: string[] }> = {
  about: {
    title: 'About Two Strangers BD',
    paragraphs: [
      'Two Strangers BD is a calm, text-only random conversation space inspired by everyday warmth and hospitality across Bangladesh.',
      'No feeds, no follower counts, no noise—just two people meeting briefly over words. Optional Google Sign-In backed by Firebase Firestore lets you remember friends you meet along the way.',
    ],
  },
  help: {
    title: 'Help & Safety Guide',
    paragraphs: [
      'Choose your preferred region (Anywhere, Bangladesh, or Worldwide) and press Start chatting. You can leave or switch to a new stranger at any moment with one click.',
      'Never share passwords, bank details, home addresses, or phone numbers with strangers. Use the Report button inside any conversation to flag abusive behavior.',
    ],
  },
  updates: {
    title: 'Recent Updates',
    paragraphs: [
      'Added Firebase Google Authentication and real-time Cloud Firestore matchmaking rooms with hardened security rules.',
      'Introduced private cloud-synced Friends list with personal notes, bilingual English and বাংলা interface switching, and full Light / Dark mode.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    paragraphs: [
      'You must be 18 years or older to use this service. Harassment, hate speech, spam, impersonation, and illegal content are strictly prohibited.',
      'Accounts or sessions that repeatedly violate safety standards may be suspended.',
    ],
  },
  privacy: {
    title: 'Privacy Overview',
    paragraphs: [
      'Your email address is isolated inside a private owner-only Firestore subcollection and is never shown to other users.',
      'Regular stranger chat rooms are closed immediately once participants leave. Saved friends, notes, and feedback are protected by strict owner-scoped Firestore rules.',
    ],
  },
};
