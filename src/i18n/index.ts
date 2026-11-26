import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', dir: 'ltr' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', dir: 'ltr' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कॉशुर', dir: 'ltr' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', dir: 'ltr' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', dir: 'ltr' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', dir: 'ltr' },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
];

const enTranslation = {
  nav: {
    home: 'Home',
    marketplace: 'Explore',
    categories: 'Categories',
    repairs: 'Repair',
    howItWorks: 'How It Works',
    sell: 'Sell Product',
    login: 'Sign In',
    dashboard: 'Dashboard',
    orders: 'My Orders',
    wishlist: 'Wishlist',
    messages: 'Messages',
    notifications: 'Notifications',
    subscriptions: 'Plans',
    admin: 'Admin',
  },
  hero: {
    tagline: 'Buy Smart. Repair Smart. Sell Smart.',
    heading: 'Give Your Unused Things a New Life.',
    subheading: 'Buy, Sell, Repair and Resell Products Easily with ReUseX.',
    exploreCta: 'Explore Marketplace',
    sellCta: 'Sell Your Product',
    usp: 'One Product. Multiple Owners. Unlimited Resale. One Connected Journey.',
  },
  common: {
    searchPlaceholder: 'Search by product name, brand, model, or city...',
    viewDetails: 'View Details',
    viewJourney: 'Product Journey',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    owners: 'Owners',
    resales: 'Resales',
    permanentId: 'Permanent Product ID',
    loading: 'Loading...',
    save: 'Save Changes',
    cancel: 'Cancel',
    submit: 'Submit',
    signInRequired: 'Please sign in with Google to continue.',
    sellerDisclosedNote: 'Seller-provided condition disclosure (not independently verified unless inspected).',
  },
  subscriptions: {
    title: 'Membership Plans',
    subtitle: 'Free circular resale for everyone, plus Premium direct-to-customer tools for any eligible owner.',
    freePlan: 'Free Plan',
    monthlyPlan: 'Premium Monthly',
    yearlyPlan: 'Premium Yearly',
    disclaimer: 'Any eligible owner (1st, 2nd, 3rd or future owner) can subscribe. Premium unlocks tools and does not guarantee a sale.',
  },
};

const resources: Record<string, { translation: typeof enTranslation }> = {
  en: { translation: enTranslation },
  hi: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'होम', marketplace: 'मार्केटप्लेस', categories: 'श्रेणियाँ', repairs: 'रिपेयर सेवाएँ', howItWorks: 'यह कैसे काम करता है', sell: 'उत्पाद बेचें', login: 'लॉगिन', dashboard: 'डैशबोर्ड', orders: 'मेरे ऑर्डर', wishlist: 'पसंदीदा', messages: 'संदेश', notifications: 'सूचनाएँ', subscriptions: 'प्लान्स', admin: 'एडमिन' },
      hero: { ...enTranslation.hero, tagline: 'स्मार्ट खरीदें। स्मार्ट रिपेयर करें। स्मार्ट बेचें।', heading: 'अपनी अनुपयोगी वस्तुओं को नया जीवन दें।', subheading: 'ReUseX के साथ आसानी से उत्पाद खरीदें, बेचें, रिपेयर करें और दोबारा बेचें।', exploreCta: 'मार्केटप्लेस देखें', sellCta: 'अपना उत्पाद बेचें' },
      common: { ...enTranslation.common, viewDetails: 'विवरण देखें', viewJourney: 'उत्पाद यात्रा', addToCart: 'कार्ट में जोड़ें', buyNow: 'अभी खरीदें', owners: 'मालिक', save: 'सहेजें', cancel: 'रद्द करें' },
    },
  },
  bn: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'হোম', marketplace: 'মার্কেটপ্লেস', categories: 'বিভাগ', repairs: 'মেরামত', sell: 'পণ্য বিক্রি করুন', login: 'লগইন', dashboard: 'ড্যাশবোর্ড' },
      hero: { ...enTranslation.hero, heading: 'আপনার অব্যবহৃত জিনিসকে নতুন জীবন দিন।', subheading: 'ReUseX-এর সাথে সহজে কিনুন, বিক্রি করুন, মেরামত করুন এবং পুনরায় বিক্রি করুন।', exploreCta: 'মার্কেটপ্লেস দেখুন', sellCta: 'পণ্য বিক্রি করুন' },
    },
  },
  ta: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'முகப்பு', marketplace: 'சந்தை', categories: 'வகைகள்', repairs: 'பழுதுபார்ப்பு', sell: 'பொருளை விற்க', login: 'உள்நுழைக', dashboard: 'டாஷ்போர்டு' },
      hero: { ...enTranslation.hero, heading: 'உங்கள் பயன்படுத்தாத பொருட்களுக்கு புதிய வாழ்க்கை கொடுங்கள்.', exploreCta: 'சந்தையைப் பார்க்க', sellCta: 'பொருளை விற்கவும்' },
    },
  },
  te: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'హోమ్', marketplace: 'మార్కెట్‌ప్లేస్', categories: 'వర్గాలు', repairs: 'మరమ్మతు', sell: 'వస్తువు అమ్మండి', login: 'లాగిన్' },
      hero: { ...enTranslation.hero, heading: 'మీరు ఉపయోగించని వస్తువులకు కొత్త జీవితాన్ని ఇవ్వండి.', exploreCta: 'మార్కెట్‌ప్లేస్ చూడండి', sellCta: 'వస్తువును అమ్మండి' },
    },
  },
  kn: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'ಮುಖಪುಟ', marketplace: 'ಮಾರುಕಟ್ಟೆ', categories: 'ವರ್ಗಗಳು', repairs: 'ದುರಸ್ತಿ', sell: 'ಉತ್ಪನ್ನ ಮಾರಾಟ' },
      hero: { ...enTranslation.hero, heading: 'ಬಳಸದ ವಸ್ತುಗಳಿಗೆ ಹೊಸ ಜೀವನ ನೀಡಿ.', exploreCta: 'ಮಾರುಕಟ್ಟೆ ನೋಡಿ', sellCta: 'ಉತ್ಪನ್ನ ಮಾರಿ' },
    },
  },
  ml: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'ഹോം', marketplace: 'മാർക്കറ്റ്പ്ലേസ്', categories: 'വിഭാഗങ്ങൾ', repairs: 'റിപ്പയർ', sell: 'വിൽക്കുക' },
      hero: { ...enTranslation.hero, heading: 'ഉപയോഗിക്കാത്ത സാധനങ്ങൾക്ക് പുതിയ ജീവിതം നൽകൂ.', exploreCta: 'മാർക്കറ്റ്പ്ലേസ് കാണുക', sellCta: 'ഉൽപ്പന്നം വിൽക്കുക' },
    },
  },
  mr: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'मुख्यपृष्ठ', marketplace: 'मार्केटप्लेस', categories: 'श्रेण्या', repairs: 'दुरुस्ती', sell: 'वस्तू विका' },
      hero: { ...enTranslation.hero, heading: 'तुमच्या न वापरलेल्या वस्तूंना नवे जीवन द्या.', exploreCta: 'मार्केटप्लेस पहा', sellCta: 'तुमची वस्तू विका' },
    },
  },
  gu: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'હોમ', marketplace: 'માર્કેટપ્લેસ', categories: 'શ્રેણીઓ', repairs: 'રિપેર', sell: 'વસ્તુ વેચો' },
      hero: { ...enTranslation.hero, heading: 'તમારી ન વપરાયેલી વસ્તુઓને નવું જીવન આપો.', exploreCta: 'માર્કેટપ્લેસ જુઓ', sellCta: 'વસ્તુ વેચો' },
    },
  },
  pa: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'ਹੋਮ', marketplace: 'ਮਾਰਕੀਟਪਲੇਸ', categories: 'ਸ਼੍ਰੇਣੀਆਂ', repairs: 'ਮੁਰੰਮਤ', sell: 'ਉਤਪਾਦ ਵੇਚੋ' },
      hero: { ...enTranslation.hero, heading: 'ਆਪਣੀਆਂ ਅਣਵਰਤੀਆਂ ਚੀਜ਼ਾਂ ਨੂੰ ਨਵੀਂ ਜ਼ਿੰਦਗੀ ਦਿਓ।', exploreCta: 'ਮਾਰਕੀਟਪਲੇਸ ਵੇਖੋ', sellCta: 'ਆਪਣਾ ਉਤਪਾਦ ਵੇਚੋ' },
    },
  },
  ur: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'ہوم', marketplace: 'مارکیٹ پلیس', categories: 'اقسام', repairs: 'مرمت', howItWorks: 'یہ کیسے کام کرتا ہے', sell: 'مصنوعات فروخت کریں', login: 'لاگ ان', dashboard: 'ڈیش بورڈ', orders: 'میرے آرڈرز', wishlist: 'پسندیدہ', messages: 'پیغامات' },
      hero: { ...enTranslation.hero, tagline: 'سمارٹ خریدیں۔ سمارٹ مرمت کریں۔ سمارٹ بیچیں۔', heading: 'اپنی غیر استعمال شدہ چیزوں کو نئی زندگی دیں۔', subheading: 'ReUseX کے ساتھ آسانی سے خریدیں، بیچیں، مرمت کریں اور دوبارہ فروخت کریں۔', exploreCta: 'مارکیٹ پلیس دیکھیں', sellCta: 'اپنی مصنوعات فروخت کریں' },
    },
  },
  or: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'ମୂଳ ପୃଷ୍ଠା', marketplace: 'ମାର୍କେଟପ୍ଲେସ୍', sell: 'ବିକ୍ରୟ କରନ୍ତୁ' }, hero: { ...enTranslation.hero, heading: 'ଆପଣଙ୍କ ଅବ୍ୟବହୃତ ଜିନିଷକୁ ନୂଆ ଜୀବନ ଦିଅନ୍ତୁ।' } } },
  as: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'গৃহ', marketplace: 'বজাৰ', sell: 'বিক্ৰী কৰক' }, hero: { ...enTranslation.hero, heading: 'আপোনাৰ অব্যৱহৃত বস্তুবোৰক নতুন জীৱন দিয়ক।' } } },
  ne: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'गृहपृष्ठ', marketplace: 'बजार', sell: 'सामान बेच्नुहोस्' }, hero: { ...enTranslation.hero, heading: 'आफ्ना प्रयोग नभएका सामानलाई नयाँ जीवन दिनुहोस्।' } } },
  sa: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'गृहम्', marketplace: 'आपणः', sell: 'विक्रीणीत' }, hero: { ...enTranslation.hero, heading: 'अप्रयुक्तेभ्यः वस्तुभ्यः नवं जीवनं ददतु।' } } },
  ks: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'گھر', marketplace: 'بازار' }, hero: { ...enTranslation.hero, heading: 'پننین غیر استعمال شدہ چیزن دیو نو زندگی۔' } } },
  sd: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'گهر', marketplace: 'مارڪيٽ' }, hero: { ...enTranslation.hero, heading: 'پنهنجي غير استعمال ٿيل شين کي نئين زندگي ڏيو.' } } },
  kok: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'मुखेल पान', marketplace: 'बाजार', sell: 'वस्त विका' }, hero: { ...enTranslation.hero, heading: 'तुमच्या न वापरिल्ल्या वस्तूंक नवें जीवन दियात.' } } },
  mai: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'गृह', marketplace: 'बजार', sell: 'उत्पाद बेचू' }, hero: { ...enTranslation.hero, heading: 'अपन अनुपयोगी वस्तुकेँ नव जीवन दिअ।' } } },
  mni: { translation: { ...enTranslation, nav: { ...enTranslation.nav, home: 'মরুওইবা', marketplace: 'কৈথেল' }, hero: { ...enTranslation.hero, heading: 'নহাক্কী শিজিন্নদ্রবা পোৎলমশিংদা অনৌবা পুন্সি পীবিয়ু।' } } },
  ar: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'الرئيسية', marketplace: 'السوق', categories: 'الفئات', repairs: 'خدمات الإصلاح', howItWorks: 'كيف يعمل', sell: 'بيع منتج', login: 'تسجيل الدخول', dashboard: 'لوحة التحكم', orders: 'طلباتي', wishlist: 'المفضلة', messages: 'الرسائل' },
      hero: { ...enTranslation.hero, tagline: 'اشترِ بذكاء. أصلح بذكاء. بع بذكاء.', heading: 'امنح أشياءك غير المستخدمة حياة جديدة.', subheading: 'اشترِ وبع وأصلح وأعد بيع المنتجات بسهولة مع ReUseX.', exploreCta: 'استكشف السوق', sellCta: 'بع منتجك' },
    },
  },
  fr: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'Accueil', marketplace: 'Explorer', categories: 'Catégories', repairs: 'Réparation', howItWorks: 'Comment ça marche', sell: 'Vendre', login: 'Connexion', dashboard: 'Tableau de bord', orders: 'Mes commandes', wishlist: 'Favoris', messages: 'Messages' },
      hero: { ...enTranslation.hero, tagline: 'Achetez malin. Réparez malin. Vendez malin.', heading: 'Donnez une nouvelle vie à vos objets inutilisés.', subheading: 'Achetez, vendez, réparez et revendez vos produits facilement avec ReUseX.', exploreCta: 'Explorer le marché', sellCta: 'Vendre votre produit' },
    },
  },
  es: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'Inicio', marketplace: 'Explorar', categories: 'Categorías', repairs: 'Reparación', howItWorks: 'Cómo funciona', sell: 'Vender', login: 'Iniciar sesión', dashboard: 'Panel', orders: 'Mis pedidos', wishlist: 'Favoritos', messages: 'Mensajes' },
      hero: { ...enTranslation.hero, tagline: 'Compra inteligente. Repara inteligente. Vende inteligente.', heading: 'Dale una nueva vida a tus cosas sin usar.', subheading: 'Compra, vende, repara y revende productos fácilmente con ReUseX.', exploreCta: 'Explorar mercado', sellCta: 'Vender tu producto' },
    },
  },
  de: {
    translation: {
      ...enTranslation,
      nav: { ...enTranslation.nav, home: 'Startseite', marketplace: 'Entdecken', categories: 'Kategorien', repairs: 'Reparatur', howItWorks: 'So funktioniert es', sell: 'Verkaufen', login: 'Anmelden', dashboard: 'Dashboard', orders: 'Bestellungen', wishlist: 'Wunschliste', messages: 'Nachrichten' },
      hero: { ...enTranslation.hero, tagline: 'Klug kaufen. Klug reparieren. Klug verkaufen.', heading: 'Geben Sie ungenutzten Dingen ein neues Leben.', subheading: 'Produkte einfach kaufen, verkaufen, reparieren und weiterverkaufen mit ReUseX.', exploreCta: 'Marktplatz entdecken', sellCta: 'Produkt verkaufen' },
    },
  },
};

const savedLang = typeof window !== 'undefined' ? localStorage.getItem('reusex_lang') || 'en' : 'en';

export function applyLanguageDirection(langCode: string) {
  const found = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = langCode;
    document.documentElement.dir = found?.dir || 'ltr';
  }
}

applyLanguageDirection(savedLang);

i18n.use(initReactI18next).init({
  resources,
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('reusex_lang', lng);
  }
  applyLanguageDirection(lng);
});

export default i18n;
