export type SupportedLanguageStyle = 'en' | 'ne' | 'romanized-ne' | 'mixed';

const ROMANIZED_NEPALI_KEYWORDS = [
  'malai',
  'timi',
  'timilai',
  'tmro',
  'mero',
  'banaideu',
  'banauna',
  'banaidenu',
  'chaiyo',
  'chahiyo',
  'chha',
  'xa',
  'xaina',
  'chaina',
  'paryo',
  'sakina',
  'parcha',
  'ramro',
  'pakkai',
  'tapai',
  'pathaunuhos',
  'banaunuparyo',
  'garam',
  'gara',
  'rakha',
  'halxu',
  'paxi',
  'kasto',
  'lagyo',
  'yo',
  'ho',
  'sahi',
  'theek',
  'subha',
  'dhanyabad',
  'bata',
  'ko',
  'lagi',
  'euta',
];

/**
 * Detects the language style of the user's input text
 */
export function detectLanguageStyle(text: string): SupportedLanguageStyle {
  if (!text || !text.trim()) return 'en';

  const clean = text.trim();

  // Devanagari Unicode check (\u0900 - \u097F)
  const devanagariPattern = /[\u0900-\u097F]/;
  if (devanagariPattern.test(clean)) {
    // If it has devanagari and Latin letters, it's mixed
    if (/[a-zA-Z]/.test(clean)) {
      return 'mixed';
    }
    return 'ne';
  }

  const words = clean.toLowerCase().split(/\s+/);
  let romanizedMatchCount = 0;

  for (const word of words) {
    const cleanWord = word.replace(/[^a-z]/g, '');
    if (ROMANIZED_NEPALI_KEYWORDS.includes(cleanWord)) {
      romanizedMatchCount++;
    }
  }

  if (romanizedMatchCount > 0) {
    if (words.length > 4 && romanizedMatchCount === 1) {
      return 'mixed';
    }
    return 'romanized-ne';
  }

  return 'en';
}

/**
 * Helper to get natural greeting / response phrasing according to language style
 */
export function getLanguagePhrase(
  key:
    | 'greeting'
    | 'appreciation'
    | 'ask_name'
    | 'ask_phone'
    | 'ask_email'
    | 'ask_website'
    | 'ask_address'
    | 'ask_business_name'
    | 'ask_owner_name'
    | 'ask_category'
    | 'confirm_prompt'
    | 'success_msg'
    | 'invalid_phone'
    | 'invalid_email'
    | 'invalid_website'
    | 'business_website_required',
  style: SupportedLanguageStyle
): string {
  const dictionary: Record<string, Record<SupportedLanguageStyle, string>> = {
    greeting: {
      en: 'Hello! I am your GB AI Assistant. How can I help you create or manage your QR code today?',
      ne: 'नमस्ते! म तपाईंको GB AI Assistant हुँ। आज म तपाईंलाई कस्तो QR code बनाउन सहयोग गरौँ?',
      'romanized-ne': 'Namaste! Ma tapai ko GB AI Assistant hu. Aaja tapai lai kasto QR code banauna sahayog garau?',
      mixed: 'Namaste! How can I help you with your QR code creation today?',
    },
    appreciation: {
      en: 'Thank you! I am glad you like me and my service 😊 How can I assist you with your QR code today?',
      ne: 'धेरै धेरै धन्यवाद! मलाई खुसी लाग्यो 😊 आज तपाईंको QR code बनाउन म कसरी सहयोग गरौँ?',
      'romanized-ne': 'Dherai dhanyabad! Malai khusi lagyo 😊 Aaja tapai ko QR code banauna kasari sahayog garau?',
      mixed: 'Thank you so much! 😊 How can I help you generate a QR code today?',
    },
    ask_name: {
      en: 'What is your Full Name?',
      ne: 'तपाईंको पूरा नाम के हो?',
      'romanized-ne': 'Tapai ko pura naam ke ho?',
      mixed: 'Tapai ko Full Name ke ho?',
    },
    ask_phone: {
      en: 'Please provide your Phone Number.',
      ne: 'तपाईंको फोन नम्बर पठाउनुहोस्।',
      'romanized-ne': 'Tapai ko Phone Number pathaunuhos.',
      mixed: 'Please send your Phone Number.',
    },
    ask_email: {
      en: 'Please share your Email Address.',
      ne: 'तपाईंको Email address पठाउनुहोस्।',
      'romanized-ne': 'Tapai ko Email address pathaunuhos.',
      mixed: 'Tapai ko Email Address pathaunuhos.',
    },
    ask_website: {
      en: 'What is your Website URL? (Optional for Personal QR, enter "none" to skip)',
      ne: 'तपाईंको Website URL पठाउनुहोस्। (Personal QR को लागि optional हो, नराख्ने भए "xaina" लेख्नुहोस्)',
      'romanized-ne': 'Tapai ko Website URL pathaunuhos. (Personal QR ko lagi optional ho, nahalne bhae "xaina" lekhnuhos)',
      mixed: 'Website URL pathaunuhos (or type "skip" if not needed).',
    },
    ask_address: {
      en: 'Please enter your Address. (Optional, reply "skip" if not needed)',
      ne: 'तपाईंको ठेगाना (Address) पठाउनुहोस्। (नराख्ने भए "xaina" लेख्नुहोस्)',
      'romanized-ne': 'Tapai ko Address pathaunuhos. (Nahalne bhae "xaina" lekhnuhos)',
      mixed: 'Address pathaunuhos (or reply "skip").',
    },
    ask_business_name: {
      en: 'What is your Business / Company Name?',
      ne: 'तपाईंको Business वा Company को नाम के हो?',
      'romanized-ne': 'Tapai ko Business ba Company ko naam ke ho?',
      mixed: 'Business / Company Name ke ho?',
    },
    ask_owner_name: {
      en: 'Who is the Owner or Primary Contact Person?',
      ne: 'Business Owner वा मुख्य सम्पर्क व्यक्तिको नाम के हो?',
      'romanized-ne': 'Owner ba Contact Person ko naam ke ho?',
      mixed: 'Owner / Contact Person name pathaunuhos.',
    },
    ask_category: {
      en: 'What is your Business Category? (e.g. Technology, Retail, Healthcare, Consulting)',
      ne: 'तपाईंको Business Category के हो? (उदाहरण: Technology, Retail, Healthcare, Services)',
      'romanized-ne': 'Business Category ke ho? (e.g. Technology, Retail, Services)',
      mixed: 'Business Category ke ho?',
    },
    confirm_prompt: {
      en: 'Please review these details before QR generation. Are these details correct?',
      ne: 'QR Code बनाउनु अघि यी विवरणहरू जाँच गर्नुहोस्। के यी विवरण सही छन्?',
      'romanized-ne': 'QR Code banaunu agi yi biwaran haru check garnuhos. Ke yi details sahi chhan?',
      mixed: 'Please check these QR details. Sahi chhan?',
    },
    success_msg: {
      en: 'Your QR Code has been created successfully! ✅',
      ne: 'तपाईंको QR Code सफलतापूर्वक तयार भयो! ✅',
      'romanized-ne': 'Tapai ko QR Code saphalatapurwak tayar bhayo! ✅',
      mixed: 'Your QR Code is ready! ✅',
    },
    invalid_phone: {
      en: 'The phone number provided seems invalid. Please enter a valid number with at least 7 digits.',
      ne: 'तपाईंले राख्नुभएको फोन नम्बर मिलेन। कृपया कम्तिमा ७ अंक भएको सही फोन नम्बर पठाउनुहोस्।',
      'romanized-ne': 'Tapai le rakhnubhayeko phone number milena. Kripaya kamti ma 7 digits bhaeko sahi number pathaunuhos.',
      mixed: 'Invalid phone number. Please enter a valid phone number with 7+ digits.',
    },
    invalid_email: {
      en: 'The email address format seems incorrect. Please enter a valid email address.',
      ne: 'तपाईंले राख्नुभएको Email मिलिरहेको छैन। कृपया सही format मा email पठाउनुहोस्।',
      'romanized-ne': 'Tapai le rakhnubhayeko Email milerahena. Kripaya sahi email address pathaunuhos.',
      mixed: 'Invalid email address format. Please provide a valid email.',
    },
    invalid_website: {
      en: 'Please enter a valid website URL.',
      ne: 'कृपया सही Website address पठाउनुहोस्।',
      'romanized-ne': 'Kripaya sahi Website address pathaunuhos.',
      mixed: 'Please enter a valid Website URL.',
    },
    business_website_required: {
      en: 'Business QR requires a valid website URL. If you do not have a website, we can generate a Personal QR code instead.',
      ne: 'Business QR को लागि Website अनिवार्य छ। यदि तपाईंको website छैन भने, म तपाईंको लागि Personal QR बनाइदिन सक्छु।',
      'romanized-ne': 'Business QR ko lagi Website anibarya chha. Yadi website xaina bhane, ma tapai ko lagi Personal QR banaidina sakchhu.',
      mixed: 'Business QR requires a website URL. Website xaina bhane Personal QR banaudim?',
    },
  };

  return dictionary[key]?.[style] || dictionary[key]?.en;
}
