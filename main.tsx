import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Compass, MapPin, Calendar, Users, Sparkles, Heart, Globe, Search,
  Sun, Moon, Leaf, ChevronDown, Star, Shield, Award, Phone, Mail,
  Plane, Train, Car, Hotel, Utensils, Camera, ShoppingBag, Landmark,
  Mountain, Waves, Check, X, Plus, Trash2, Edit3, Download, Share2,
  Send, Mic, MicOff, MessageSquare, CloudSun, Droplets, Wind,
  ArrowRight, Navigation, Wallet, PieChart as PieChartIcon, User,
  LogOut, LogIn, ExternalLink, Clock, Info, Filter, SlidersHorizontal
} from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import PhotoGallery, {
  INITIAL_GALLERY_MEMORIES,
  GalleryMemory
} from './src/components/PhotoGallery.tsx';
import TravelMateExplorer from './src/features/explorer3d/components/TravelMateExplorer.tsx';
import LocalExperiencesPage from './src/features/experiences/LocalExperiencesPage.tsx';
import { findDestinationByNameOrId } from './src/features/explorer3d/data/destinations.ts';
import type { ExplorerContextPayload } from './src/features/explorer3d/types/index.ts';

// ============================================================================
// 1. ALL 22 SCHEDULED INDIAN LANGUAGES + ENGLISH CONFIGURATION & TRANSLATIONS
// ============================================================================
const INDIAN_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', locale: 'en-IN', region: 'Pan-India' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', locale: 'hi-IN', region: 'North & Central' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', locale: 'bn-IN', region: 'East' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', locale: 'mr-IN', region: 'West' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', locale: 'te-IN', region: 'South' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', locale: 'ta-IN', region: 'South' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', locale: 'gu-IN', region: 'West' },
  { code: 'ur', name: 'Urdu', native: 'اردو', locale: 'ur-IN', region: 'North & Deccan', rtl: true },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', locale: 'kn-IN', region: 'South' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', locale: 'or-IN', region: 'East' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', locale: 'ml-IN', region: 'South' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', locale: 'pa-IN', region: 'North' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', locale: 'as-IN', region: 'Northeast' },
  { code: 'mai', name: 'Maithili', native: 'मैथिली', locale: 'hi-IN', region: 'East' },
  { code: 'sat', name: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', locale: 'hi-IN', region: 'East' },
  { code: 'ks', name: 'Kashmiri', native: 'कॉशुर / كٲشُر', locale: 'ks-IN', region: 'North' },
  { code: 'ne', name: 'Nepali', native: 'नेपाली', locale: 'ne-IN', region: 'Himalayan' },
  { code: 'kok', name: 'Konkani', native: 'कोंकणी', locale: 'kok-IN', region: 'West Coast' },
  { code: 'sd', name: 'Sindhi', native: 'सिन्धी / سنڌي', locale: 'sd-IN', region: 'West' },
  { code: 'doi', name: 'Dogri', native: 'डोगरी', locale: 'hi-IN', region: 'North' },
  { code: 'mni', name: 'Manipuri (Meitei)', native: 'ꯃꯩꯇꯩꯂꯣꯟ', locale: 'bn-IN', region: 'Northeast' },
  { code: 'brx', name: 'Bodo', native: 'बड़ो', locale: 'hi-IN', region: 'Northeast' },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', locale: 'sa-IN', region: 'Classical' },
];

const TRANSLATIONS = {
  en: {
    brand: 'TRAVELMATE AI',
    boutique: 'BOUTIQUE',
    home: 'Home',
    destinations: 'Destination',
    hotels: 'Hotels & Stay',
    planner: 'AI Trip Planner',
    more: 'More',
    budget: 'Budget Planner',
    saved: 'Saved Trips',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    badge: 'OFFICIAL AI-POWERED TOURISM & HOSPITALITY PORTAL',
    heroTitle: 'Explore the World with AI.',
    heroSub: 'INCREDIBLE INDIA • HANDCRAFTED JOURNEYS',
    destLabel: 'DESTINATION',
    destPlaceholder: 'Where in India or World?',
    checkIn: 'CHECK-IN',
    checkOut: 'CHECK-OUT',
    guests: 'GUESTS',
    guestsCount: 'Guests',
    exploreBtn: 'Explore Stays & Plan',
    generateBtn: 'Generate My Trip with AI',
    generating: 'Crafting Your Journey with Gemini AI...',
    wishlist: 'Saved Wishlist',
    chatTitle: 'TravelMate AI Concierge',
    chatPlaceholder: 'Ask about destinations, food, routes, budgets...',
    whyTitle: 'Why Choose TravelMate AI',
    featuredTitle: 'Curated Heritage Stays & Destinations',
  },
  hi: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटीक',
    home: 'होम',
    destinations: 'गंतव्य',
    hotels: 'होटल और प्रवास',
    planner: 'AI यात्रा योजनाकार',
    more: 'अधिक',
    budget: 'बजट योजनाकार',
    saved: 'सहेजी गई यात्राएं',
    signIn: 'साइन इन',
    signUp: 'साइन अप',
    badge: 'आधिकारिक एआई-संचालित पर्यटन और आतिथ्य पोर्टल',
    heroTitle: 'AI के साथ दुनिया की सैर करें।',
    heroSub: 'अतुल्य भारत • हस्तनिर्मित यात्राएं',
    destLabel: 'गंतव्य',
    destPlaceholder: 'भारत या दुनिया में कहाँ?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'मेहमान',
    guestsCount: 'मेहमान',
    exploreBtn: 'प्रवास और योजना खोजें',
    generateBtn: 'AI के साथ मेरी यात्रा बनाएं',
    generating: 'Gemini AI आपकी यात्रा तैयार कर रहा है...',
    wishlist: 'पसंदीदा सूची',
    chatTitle: 'TravelMate AI सहायक',
    chatPlaceholder: 'पर्यटन स्थलों, भोजन, बजट के बारे में पूछें...',
    whyTitle: 'TravelMate AI क्यों चुनें',
    featuredTitle: 'चुनिंदा विरासत होटल और गंतव्य',
  },
  bn: {
    brand: 'TRAVELMATE AI',
    boutique: 'বুটিক',
    home: 'হোম',
    destinations: 'গন্তব্য',
    hotels: 'হোটেল ও থাকা',
    planner: 'AI ভ্রমণ পরিকল্পনাকারী',
    more: 'আরও',
    budget: 'বাজেট পরিকল্পনাকারী',
    saved: 'সংরক্ষিত ভ্রমণ',
    signIn: 'সাইন ইন',
    signUp: 'সাইন আপ',
    badge: 'অফিসিয়াল এআই-চালিত পর্যটন ও আতিথেয়তা পোর্টাল',
    heroTitle: 'AI-এর সাথে বিশ্ব ভ্রমণ করুন।',
    heroSub: 'অতুলনীয় ভারত • নিপুণ ভ্রমণ অভিজ্ঞতা',
    destLabel: 'গন্তব্য',
    destPlaceholder: 'ভারত বা বিশ্বের কোথায়?',
    checkIn: 'চেক-ইন',
    checkOut: 'চেক-আউট',
    guests: 'অতিথি',
    guestsCount: 'অতিথি',
    exploreBtn: 'হোটেল ও পরিকল্পনা দেখুন',
    generateBtn: 'AI দিয়ে আমার ভ্রমণ তৈরি করুন',
    generating: 'Gemini AI আপনার ভ্রমণ তৈরি করছে...',
    wishlist: 'পছন্দের তালিকা',
    chatTitle: 'TravelMate AI কনসিয়ার্জ',
    chatPlaceholder: 'গন্তব্য, খাবার, বাজেট সম্পর্কে জিজ্ঞাসা করুন...',
    whyTitle: 'কেন TravelMate AI বেছে নেবেন',
    featuredTitle: 'নির্বাচিত হেরিটেজ হোটেল ও গন্তব্য',
  },
  mr: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटिक',
    home: 'मुख्यपृष्ठ',
    destinations: 'पर्यटन स्थळे',
    hotels: 'हॉटेल्स आणि निवास',
    planner: 'AI सहल नियोजक',
    more: 'अधिक',
    budget: 'बजेट नियोजक',
    saved: 'जतन केलेल्या सहली',
    signIn: 'साइन इन',
    signUp: 'साइन अप',
    badge: 'अधिकृत एआय-आधारित पर्यटन आणि आदरातिथ्य पोर्टल',
    heroTitle: 'AI सोबत जगाची सफर करा.',
    heroSub: 'अतुल्य भारत • खास निवडलेले प्रवास',
    destLabel: 'गंतव्यस्थान',
    destPlaceholder: 'भारतात किंवा जगात कोठे?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'पाहुणे',
    guestsCount: 'पाहुणे',
    exploreBtn: 'निवास आणि योजना पहा',
    generateBtn: 'AI सह माझी सहल तयार करा',
    generating: 'Gemini AI तुमची सहल तयार करत आहे...',
    wishlist: 'आवडती यादी',
    chatTitle: 'TravelMate AI मदतनीस',
    chatPlaceholder: 'पर्यटन स्थळे, खाद्यपदार्थ, बजेटबद्दल विचारा...',
    whyTitle: 'TravelMate AI का निवडावे',
    featuredTitle: 'निवडक हेरिटेज हॉटेल्स आणि स्थळे',
  },
  te: {
    brand: 'TRAVELMATE AI',
    boutique: 'బోటిక్',
    home: 'హోమ్',
    destinations: 'గమ్యస్థానాలు',
    hotels: 'హోటళ్లు & బస',
    planner: 'AI ట్రిప్ ప్లానర్',
    more: 'మరిన్ని',
    budget: 'బడ్జెట్ ప్లానర్',
    saved: 'సేవ్ చేసిన ట్రిప్పులు',
    signIn: 'సైన్ ఇన్',
    signUp: 'సైన్ అప్',
    badge: 'అధికారిక AI-ఆధారిత పర్యాటక & ఆతిథ్య పోర్టల్',
    heroTitle: 'AI తో ప్రపంచాన్ని అన్వేషించండి.',
    heroSub: 'అద్భుతమైన భారతదేశం • ప్రత్యేక ప్రయాణాలు',
    destLabel: 'గమ్యస్థానం',
    destPlaceholder: 'భారతదేశం లేదా ప్రపంచంలో ఎక్కడ?',
    checkIn: 'చెక్-ఇన్',
    checkOut: 'చెక్-అవుట్',
    guests: 'అతిథులు',
    guestsCount: 'అతిథులు',
    exploreBtn: 'బస & ప్లాన్ అన్వేషించండి',
    generateBtn: 'AI తో నా ట్రిప్ రూపొందించండి',
    generating: 'Gemini AI మీ ప్రయాణాన్ని రూపొందిస్తోంది...',
    wishlist: 'ఇష్టమైనవి',
    chatTitle: 'TravelMate AI సహాయకుడు',
    chatPlaceholder: 'పర్యాటక ప్రదేశాలు, ఆహారం, బడ్జెట్ గురించి అడగండి...',
    whyTitle: 'TravelMate AI ఎందుకు ఎంచుకోవాలి',
    featuredTitle: 'ప్రత్యేక వారసత్వ హోటళ్లు & ప్రదేశాలు',
  },
  ta: {
    brand: 'TRAVELMATE AI',
    boutique: 'பூட்டிக்',
    home: 'முகப்பு',
    destinations: 'இடங்கள்',
    hotels: 'ஹோட்டல்கள் & தங்குமிடம்',
    planner: 'AI பயணத் திட்டமிடுபவர்',
    more: 'மேலும்',
    budget: 'பட்ஜெட் திட்டமிடுபவர்',
    saved: 'சேமித்த பயணங்கள்',
    signIn: 'உள்நுழைக',
    signUp: 'பதிவு செய்க',
    badge: 'அதிகாரப்பூர்வ AI சுற்றுலா மற்றும் விருந்தோம்பல் தளம்',
    heroTitle: 'AI உடன் உலகை சுற்றிப் பாருங்கள்.',
    heroSub: 'வியத்தகு இந்தியா • கைவண்ணப் பயணங்கள்',
    destLabel: 'சேருமிடம்',
    destPlaceholder: 'இந்தியா அல்லது உலகில் எங்கே?',
    checkIn: 'செக்-இன்',
    checkOut: 'செக்-அவுட்',
    guests: 'விருந்தினர்கள்',
    guestsCount: 'விருந்தினர்கள்',
    exploreBtn: 'தங்குமிடம் & திட்டம் காண்க',
    generateBtn: 'AI மூலம் எனது பயணத்தை உருவாக்கு',
    generating: 'Gemini AI உங்கள் பயணத்தை உருவாக்குகிறது...',
    wishlist: 'விருப்பப்பட்டியல்',
    chatTitle: 'TravelMate AI உதவியாளர்',
    chatPlaceholder: 'சுற்றுலா தலங்கள், உணவு, பட்ஜெட் பற்றி கேளுங்கள்...',
    whyTitle: 'ஏன் TravelMate AI தேர்வு செய்ய வேண்டும்',
    featuredTitle: 'தேர்ந்தெடுக்கப்பட்ட பாரம்பரிய தங்குமிடங்கள்',
  },
  gu: {
    brand: 'TRAVELMATE AI',
    boutique: 'બુટિક',
    home: 'હોમ',
    destinations: 'ગંતવ્ય',
    hotels: 'હોટેલ્સ અને રોકાણ',
    planner: 'AI ટ્રિપ પ્લાનર',
    more: 'વધુ',
    budget: 'બજેટ પ્લાનર',
    saved: 'સાચવેલી ટ્રિપ્સ',
    signIn: 'સાઇન ઇન',
    signUp: 'સાઇન અપ',
    badge: 'સત્તાવાર AI-સંચાલિત પ્રવાસન અને આતિથ્ય પોર્ટલ',
    heroTitle: 'AI સાથે વિશ્વની સફર કરો.',
    heroSub: 'અતુલ્ય ભારત • ખાસ તૈયાર કરેલી મુસાફરી',
    destLabel: 'ગંતવ્ય',
    destPlaceholder: 'ભારત કે વિશ્વમાં ક્યાં?',
    checkIn: 'ચેક-ઇન',
    checkOut: 'ચેક-આઉટ',
    guests: 'મહેમાનો',
    guestsCount: 'મહેમાનો',
    exploreBtn: 'રોકાણ અને પ્લાન જુઓ',
    generateBtn: 'AI સાથે મારી ટ્રિપ બનાવો',
    generating: 'Gemini AI તમારી મુસાફરી તૈયાર કરી રહ્યું છે...',
    wishlist: 'પસંદગીની યાદી',
    chatTitle: 'TravelMate AI સહાયક',
    chatPlaceholder: 'પર્યટન સ્થળો, ભોજન, બજેટ વિશે પૂછો...',
    whyTitle: 'TravelMate AI શા માટે પસંદ કરવું',
    featuredTitle: 'પસંદગીની હેરિટેજ હોટેલ્સ અને સ્થળો',
  },
  ur: {
    brand: 'TRAVELMATE AI',
    boutique: 'بوتیک',
    home: 'ہوم',
    destinations: 'مقامات',
    hotels: 'ہوٹلز اور قیام',
    planner: 'AI ٹرپ پلانر',
    more: 'مزید',
    budget: 'بجٹ پلانر',
    saved: 'محفوظ شدہ سفر',
    signIn: 'سائن ان',
    signUp: 'سائن اپ',
    badge: 'سرکاری اے آئی سیاحت اور مہمان نوازی پورٹل',
    heroTitle: 'AI کے ساتھ دنیا کی سیر کریں۔',
    heroSub: 'ناقابل یقین بھارت • خصوصی سفرنامے',
    destLabel: 'منزل',
    destPlaceholder: 'بھارت یا دنیا میں کہاں؟',
    checkIn: 'چیک ان',
    checkOut: 'چیک آؤٹ',
    guests: 'مہمان',
    guestsCount: 'مہمان',
    exploreBtn: 'قیام اور منصوبہ دیکھیں',
    generateBtn: 'AI کے ساتھ میرا سفر بنائیں',
    generating: 'Gemini AI آپ کا سفر تیار کر رہا ہے...',
    wishlist: 'پسندیدہ فہرست',
    chatTitle: 'TravelMate AI مشیر',
    chatPlaceholder: 'سیاحتی مقامات، کھانے، بجٹ کے بارے میں پوچھیں...',
    whyTitle: 'TravelMate AI کیوں منتخب کریں',
    featuredTitle: 'منتخب تاریخی ہوٹلز اور مقامات',
  },
  kn: {
    brand: 'TRAVELMATE AI',
    boutique: 'ಬೊಟಿಕ್',
    home: 'ಮುಖಪುಟ',
    destinations: 'ಗಮ್ಯಸ್ಥಾನಗಳು',
    hotels: 'ಹೋಟೆಲ್‌ಗಳು & ವಾಸ್ತವ್ಯ',
    planner: 'AI ಪ್ರವಾಸ ಯೋಜಕ',
    more: 'ಇನ್ನಷ್ಟು',
    budget: 'ಬಜೆಟ್ ಯೋಜಕ',
    saved: 'ಉಳಿಸಿದ ಪ್ರವಾಸಗಳು',
    signIn: 'ಸೈನ್ ಇನ್',
    signUp: 'ಸೈನ್ ಅಪ್',
    badge: 'ಅಧಿಕೃತ AI-ಆಧಾರಿತ ಪ್ರವಾಸೋದ್ಯಮ ಮತ್ತು ಆತಿಥ್ಯ ಪೋರ್ಟಲ್',
    heroTitle: 'AI ಜೊತೆ ಜಗತ್ತನ್ನು ಅನ್ವೇಷಿಸಿ.',
    heroSub: 'ಅದ್ಭುತ ಭಾರತ • ವಿಶೇಷವಾಗಿ ರೂಪಿಸಿದ ಪ್ರವಾಸಗಳು',
    destLabel: 'ಗಮ್ಯಸ್ಥಾನ',
    destPlaceholder: 'ಭಾರತ ಅಥವಾ ಜಗತ್ತಿನಲ್ಲಿ ಎಲ್ಲಿಗೆ?',
    checkIn: 'ಚೆಕ್-ಇನ್',
    checkOut: 'ಚೆಕ್-ಔಟ್',
    guests: 'ಅತಿಥಿಗಳು',
    guestsCount: 'ಅತಿಥಿಗಳು',
    exploreBtn: 'ವಾಸ್ತವ್ಯ & ಯೋಜನೆ ಅನ್ವೇಷಿಸಿ',
    generateBtn: 'AI ಜೊತೆ ನನ್ನ ಪ್ರವಾಸ ರಚಿಸಿ',
    generating: 'Gemini AI ನಿಮ್ಮ ಪ್ರವಾಸವನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ...',
    wishlist: 'ಇಷ್ಟಪಟ್ಟ ಪಟ್ಟಿ',
    chatTitle: 'TravelMate AI ಸಹಾಯಕ',
    chatPlaceholder: 'ಪ್ರವಾಸಿ ತಾಣಗಳು, ಆಹಾರ, ಬಜೆಟ್ ಬಗ್ಗೆ ಕೇಳಿ...',
    whyTitle: 'TravelMate AI ಏಕೆ ಆರಿಸಬೇಕು',
    featuredTitle: 'ಆಯ್ದ ಪಾರಂಪರಿಕ ಹೋಟೆಲ್‌ಗಳು ಮತ್ತು ತಾಣಗಳು',
  },
  or: {
    brand: 'TRAVELMATE AI',
    boutique: 'ବୁଟିକ୍',
    home: 'ହୋମ୍',
    destinations: 'ଗନ୍ତବ୍ୟସ୍ଥଳ',
    hotels: 'ହୋଟେଲ ଏବଂ ରହଣି',
    planner: 'AI ଭ୍ରମଣ ଯୋଜନାକାରୀ',
    more: 'ଅଧିକ',
    budget: 'ବଜେଟ୍ ଯୋଜନାକାରୀ',
    saved: 'ସଂରକ୍ଷିତ ଭ୍ରମଣ',
    signIn: 'ସାଇନ୍ ଇନ୍',
    signUp: 'ସାଇନ୍ ଅପ୍',
    badge: 'ଅଫିସିଆଲ୍ AI-ଚାଳିତ ପର୍ଯ୍ୟଟନ ଏବଂ ଆତିଥ୍ୟ ପୋର୍ଟାଲ୍',
    heroTitle: 'AI ସହିତ ବିଶ୍ୱ ଭ୍ରମଣ କରନ୍ତୁ।',
    heroSub: 'ଅତୁଳନୀୟ ଭାରତ • ସ୍ୱତନ୍ତ୍ର ଭ୍ରମଣ ଅନୁଭୂତି',
    destLabel: 'ଗନ୍ତବ୍ୟସ୍ଥଳ',
    destPlaceholder: 'ଭାରତ କିମ୍ବା ବିଶ୍ୱରେ କେଉଁଠି?',
    checkIn: 'ଚେକ୍-ଇନ୍',
    checkOut: 'ଚେକ୍-ଆଉଟ୍',
    guests: 'ଅତିଥି',
    guestsCount: 'ଅତିଥି',
    exploreBtn: 'ରହଣି ଏବଂ ଯୋଜନା ଦେଖନ୍ତୁ',
    generateBtn: 'AI ସହିତ ମୋର ଭ୍ରମଣ ପ୍ରସ୍ତୁତ କରନ୍ତୁ',
    generating: 'Gemini AI ଆପଣଙ୍କ ଭ୍ରମଣ ପ୍ରସ୍ତୁତ କରୁଛି...',
    wishlist: 'ପସନ୍ଦ ତାଲିକା',
    chatTitle: 'TravelMate AI ସହାୟକ',
    chatPlaceholder: 'ପର୍ଯ୍ୟଟନ ସ୍ଥଳୀ, ଖାଦ୍ୟ, ବଜେଟ୍ ବିଷୟରେ ପଚାରନ୍ତୁ...',
    whyTitle: 'କାହିଁକି TravelMate AI ବାଛିବେ',
    featuredTitle: 'ମନୋନୀତ ଐତିହ୍ୟ ହୋଟେଲ ଏବଂ ସ୍ଥାନ',
  },
  ml: {
    brand: 'TRAVELMATE AI',
    boutique: 'ബോട്ടിക്',
    home: 'ഹോം',
    destinations: 'ലക്ഷ്യസ്ഥാനങ്ങൾ',
    hotels: 'ഹോട്ടലുകളും താമസവും',
    planner: 'AI യാത്രാ പ്ലാനർ',
    more: 'കൂടുതൽ',
    budget: 'ബജറ്റ് പ്ലാനർ',
    saved: 'സേവ് ചെയ്ത യാത്രകൾ',
    signIn: 'സൈൻ ഇൻ',
    signUp: 'സൈൻ അപ്പ്',
    badge: 'ഔദ്യോഗിക AI-അധിഷ്ഠിത ടൂറിസം & ഹോസ്പിറ്റാലിറ്റി പോർട്ടൽ',
    heroTitle: 'AI-യ്‌ക്കൊപ്പം ലോകം ചുറ്റിക്കാണൂ.',
    heroSub: 'അതുല്യ ഭാരതം • മനോഹരമായ യാത്രകൾ',
    destLabel: 'ലക്ഷ്യസ്ഥാനം',
    destPlaceholder: 'ഇന്ത്യയിലോ ലോകത്തോ എവിടെ?',
    checkIn: 'ചെക്ക്-ഇൻ',
    checkOut: 'ചെക്ക്-ഔട്ട്',
    guests: 'അതിഥികൾ',
    guestsCount: 'അതിഥികൾ',
    exploreBtn: 'താമസവും പ്ലാനും കാണുക',
    generateBtn: 'AI ഉപയോഗിച്ച് എന്റെ യാത്ര തയ്യാറാക്കുക',
    generating: 'Gemini AI നിങ്ങളുടെ യാത്ര തയ്യാറാക്കുന്നു...',
    wishlist: 'ഇഷ്ടപ്പെട്ടവ',
    chatTitle: 'TravelMate AI സഹായി',
    chatPlaceholder: 'വിനോദസഞ്ചാര കേന്ദ്രങ്ങൾ, ഭക്ഷണം, ബജറ്റ് എന്നിവ ചോദിക്കൂ...',
    whyTitle: 'എന്തുകൊണ്ട് TravelMate AI തിരഞ്ഞെടുക്കണം',
    featuredTitle: 'തിരഞ്ഞെടുത്ത പൈതൃക ഹോട്ടലുകളും സ്ഥലങ്ങളും',
  },
  pa: {
    brand: 'TRAVELMATE AI',
    boutique: 'ਬੁਟੀਕ',
    home: 'ਹੋਮ',
    destinations: 'ਮੰਜ਼ਿਲਾਂ',
    hotels: 'ਹੋਟਲ ਅਤੇ ਠਹਿਰ',
    planner: 'AI ਯਾਤਰਾ ਯੋਜਨਾਕਾਰ',
    more: 'ਹੋਰ',
    budget: 'ਬਜਟ ਯੋਜਨਾਕਾਰ',
    saved: 'ਸੁਰੱਖਿਅਤ ਯਾਤਰਾਵਾਂ',
    signIn: 'ਸਾਈਨ ਇਨ',
    signUp: 'ਸਾਈਨ ਅੱਪ',
    badge: 'ਅਧਿਕਾਰਤ AI-ਅਧਾਰਤ ਸੈਰ-ਸਪਾਟਾ ਅਤੇ ਪਰਾਹੁਣਚਾਰੀ ਪੋਰਟਲ',
    heroTitle: 'AI ਨਾਲ ਦੁਨੀਆ ਦੀ ਸੈਰ ਕਰੋ।',
    heroSub: 'ਅਤੁੱਟ ਭਾਰਤ • ਖਾਸ ਤਿਆਰ ਕੀਤੀਆਂ ਯਾਤਰਾਵਾਂ',
    destLabel: 'ਮੰਜ਼ਿਲ',
    destPlaceholder: 'ਭਾਰਤ ਜਾਂ ਦੁਨੀਆ ਵਿੱਚ ਕਿੱਥੇ?',
    checkIn: 'ਚੈੱਕ-ਇਨ',
    checkOut: 'ਚੈੱਕ-ਆਊਟ',
    guests: 'ਮਹਿਮਾਨ',
    guestsCount: 'ਮਹਿਮਾਨ',
    exploreBtn: 'ਠਹਿਰ ਅਤੇ ਯੋਜਨਾ ਦੇਖੋ',
    generateBtn: 'AI ਨਾਲ ਮੇਰੀ ਯਾਤਰਾ ਬਣਾਓ',
    generating: 'Gemini AI ਤੁਹਾਡੀ ਯਾਤਰਾ ਤਿਆਰ ਕਰ ਰਿਹਾ ਹੈ...',
    wishlist: 'ਪਸੰਦੀਦਾ ਸੂਚੀ',
    chatTitle: 'TravelMate AI ਸਹਾਇਕ',
    chatPlaceholder: 'ਸੈਰ-ਸਪਾਟਾ ਸਥਾਨਾਂ, ਭੋਜਨ, ਬਜਟ ਬਾਰੇ ਪੁੱਛੋ...',
    whyTitle: 'TravelMate AI ਕਿਉਂ ਚੁਣੀਏ',
    featuredTitle: 'ਚੋਣਵੇਂ ਵਿਰਾਸਤੀ ਹੋਟਲ ਅਤੇ ਸਥਾਨ',
  },
  as: {
    brand: 'TRAVELMATE AI',
    boutique: 'বুটিক',
    home: 'গৃহ',
    destinations: 'গন্তব্যস্থান',
    hotels: 'হোটেল আৰু থকা',
    planner: 'AI ভ্ৰমণ পৰিকল্পক',
    more: 'অধিক',
    budget: 'বাজেট পৰিকল্পক',
    saved: 'সংৰক্ষিত ভ্ৰমণ',
    signIn: 'ছাইন ইন',
    signUp: 'ছাইন আপ',
    badge: 'আনুষ্ঠানিক AI-চালিত পৰ্যটন আৰু আতিথ্য পৰ্টেল',
    heroTitle: 'AI-ৰ সৈতে বিশ্ব ভ্ৰমণ কৰক।',
    heroSub: 'অতুলনীয় ভাৰত • নিখুঁত ভ্ৰমণ অভিজ্ঞতা',
    destLabel: 'গন্তব্যস্থান',
    destPlaceholder: 'ভাৰত বা বিশ্বৰ ক’ত?',
    checkIn: 'চেক-ইন',
    checkOut: 'চেক-আউট',
    guests: 'অতিথি',
    guestsCount: 'অতিথি',
    exploreBtn: 'থকা আৰু পৰিকল্পনা চাওক',
    generateBtn: 'AI-ৰ সৈতে মোৰ ভ্ৰমণ বনাওক',
    generating: 'Gemini AI আপোনাৰ ভ্ৰমণ সাজু কৰি আছে...',
    wishlist: 'পছন্দৰ তালিকা',
    chatTitle: 'TravelMate AI সহায়ক',
    chatPlaceholder: 'পৰ্যটনস্থলী, খাদ্য, বাজেটৰ বিষয়ে সোধক...',
    whyTitle: 'কিয় TravelMate AI বাছনি কৰিব',
    featuredTitle: 'নিৰ্বাচিত ঐতিহ্যবাহী হোটেল আৰু স্থান',
  },
  mai: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटिक',
    home: 'गृह',
    destinations: 'गंतव्य',
    hotels: 'होटल आ ठहरनाइ',
    planner: 'AI यात्रा योजनाकार',
    more: 'अधिक',
    budget: 'बजट योजनाकार',
    saved: 'सहेजल यात्रा',
    signIn: 'साइन इन',
    signUp: 'साइन अप',
    badge: 'आधिकारिक AI-संचालित पर्यटन आ आतिथ्य पोर्टल',
    heroTitle: 'AI संग दुनियाक सैर करू।',
    heroSub: 'अतुल्य भारत • विशेष यात्रा अनुभव',
    destLabel: 'गंतव्य',
    destPlaceholder: 'भारत वा दुनिया मे कतय?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'अतिथि',
    guestsCount: 'अतिथि',
    exploreBtn: 'प्रवास आ योजना देखू',
    generateBtn: 'AI संग हमर यात्रा बनाउ',
    generating: 'Gemini AI अहाँक यात्रा तैयार कए रहल अछि...',
    wishlist: 'पसंदीदा सूची',
    chatTitle: 'TravelMate AI सहायक',
    chatPlaceholder: 'पर्यटन स्थल, भोजन, बजट के बारे मे पुछू...',
    whyTitle: 'TravelMate AI किएक चुनी',
    featuredTitle: 'चुनिंदा विरासत होटल आ गंतव्य',
  },
  sat: {
    brand: 'TRAVELMATE AI',
    boutique: 'ᱵᱩᱴᱤᱠ',
    home: 'ᱚᱲᱟᱜ',
    destinations: 'ᱥᱮᱱᱚᱜ ᱴᱷᱟᱶ',
    hotels: 'ᱦᱚᱴᱮᱞ ᱟᱨ ᱛᱟᱦᱮᱸᱱ',
    planner: 'AI ᱥᱟᱸᱜᱷᱟᱨ ᱯᱞᱟᱱᱟᱨ',
    more: 'ᱟᱨᱦᱚᱸ',
    budget: 'ᱵᱟᱡᱮᱴ ᱯᱞᱟᱱᱟᱨ',
    saved: 'ᱥᱟᱧᱪᱟᱣ ᱥᱟᱸᱜᱷᱟᱨ',
    signIn: 'ᱥᱟᱭᱤᱱ ᱤᱱ',
    signUp: 'ᱥᱟᱭᱤᱱ ᱟᱯ',
    badge: 'ᱥᱚᱨᱠᱟᱨᱤ AI ᱥᱟᱸᱜᱷᱟᱨ ᱯᱚᱨᱴᱟᱞ',
    heroTitle: 'AI ᱥᱟᱶ ᱫᱷᱟᱹᱨᱛᱤ ᱫᱟᱬᱟᱱ ᱢᱮ᱾',
    heroSub: 'ᱟᱹᱰᱤ ᱱᱟᱯᱟᱭ ᱥᱤᱧᱚᱛ • ᱥᱟᱸᱜᱷᱟᱨ ᱩᱭᱦᱟᱹᱨ',
    destLabel: 'ᱥᱮᱱᱚᱜ ᱴᱷᱟᱶ',
    destPlaceholder: 'ᱥᱤᱧᱚᱛ ᱥᱮ ᱫᱷᱟᱹᱨᱛᱤ ᱨᱮ ᱚᱠᱟᱨᱮ?',
    checkIn: 'ᱪᱮᱠ-ᱤᱱ',
    checkOut: 'ᱪᱮᱠ-ᱟᱣᱩᱴ',
    guests: 'ᱯᱮᱲᱟ',
    guestsCount: 'ᱯᱮᱲᱟ',
    exploreBtn: 'ᱛᱟᱦᱮᱸᱱ ᱟᱨ ᱯᱞᱟᱱ ᱧᱮᱞ ᱢᱮ',
    generateBtn: 'AI ᱥᱟᱶ ᱤᱧᱟᱜ ᱥᱟᱸᱜᱷᱟᱨ ᱵᱮᱱᱟᱣ ᱢᱮ',
    generating: 'Gemini AI ᱟᱢᱟᱜ ᱥᱟᱸᱜᱷᱟᱨ ᱮ ᱵᱮᱱᱟᱣ ᱮᱫᱟ...',
    wishlist: 'ᱠᱩᱥᱤ ᱞᱤᱥᱴ',
    chatTitle: 'TravelMate AI ᱜᱚᱲᱚᱭᱤᱡ',
    chatPlaceholder: 'ᱥᱟᱸᱜᱷᱟᱨ ᱴᱷᱟᱶ, ᱡᱚᱢᱟᱜ, ᱵᱟᱡᱮᱴ ᱵᱟᱵᱚᱛ ᱠᱩᱞᱤ ᱢᱮ...',
    whyTitle: 'ᱪᱮᱫᱟᱜ TravelMate AI ᱵᱟᱪᱷᱟᱣᱟ',
    featuredTitle: 'ᱵᱟᱪᱷᱟᱣ ᱟᱠᱟᱱ ᱦᱚᱴᱮᱞ ᱟᱨ ᱴᱷᱟᱶ',
  },
  ks: {
    brand: 'TRAVELMATE AI',
    boutique: 'بُٹیک',
    home: 'گھر',
    destinations: 'مقامات',
    hotels: 'ہوٹل تہٕ قیام',
    planner: 'AI سفر پلانر',
    more: 'مزید',
    budget: 'بجٹ پلانر',
    saved: 'محفوظ سفر',
    signIn: 'سائن اِن',
    signUp: 'سائن اَپ',
    badge: 'سرکاری AI سیاحت تہٕ مہمان نوازی پورٹل',
    heroTitle: 'AI سۭتۍ دنیاہُک سفر کٔرِو۔',
    heroSub: 'بے مثال ہندوستان • خاص سفرنامہٕ',
    destLabel: 'منزل',
    destPlaceholder: 'ہندوستان یا دنیاہس منز کتہِ؟',
    checkIn: 'چیک اِن',
    checkOut: 'چیک آؤٹ',
    guests: 'مہمان',
    guestsCount: 'مہمان',
    exploreBtn: 'قیام تہٕ منصوبہٕ وُچھِو',
    generateBtn: 'AI سۭتۍ میون سفر بناوِو',
    generating: 'Gemini AI چھُ تُہند سفر تیار کران...',
    wishlist: 'پسندیدہ فہرست',
    chatTitle: 'TravelMate AI مددگار',
    chatPlaceholder: 'سیاحتی مقامات، کھؠن، بجٹ بابت پُژھِو...',
    whyTitle: 'TravelMate AI کیازِ ژارِو',
    featuredTitle: 'منتخب تاریخی ہوٹل تہٕ مقامات',
  },
  ne: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटिक',
    home: 'गृहपृष्ठ',
    destinations: 'गन्तव्यहरू',
    hotels: 'होटल र बसाइ',
    planner: 'AI यात्रा योजनाकार',
    more: 'थप',
    budget: 'बजेट योजनाकार',
    saved: 'सुरक्षित यात्राहरू',
    signIn: 'साइन इन',
    signUp: 'साइन अप',
    badge: 'आधिकारिक AI-संचालित पर्यटन तथा आतिथ्य पोर्टल',
    heroTitle: 'AI सँग संसार घुम्नुहोस्।',
    heroSub: 'अतुलनीय भारत • विशेष यात्रा अनुभवहरू',
    destLabel: 'गन्तव्य',
    destPlaceholder: 'भारत वा संसारको कहाँ?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'पाहुनाहरू',
    guestsCount: 'पाहुनाहरू',
    exploreBtn: 'बसाइ र योजना हेर्नुहोस्',
    generateBtn: 'AI सँग मेरो यात्रा बनाउनुहोस्',
    generating: 'Gemini AI ले तपाईंको यात्रा तयार गर्दैछ...',
    wishlist: 'मनपर्ने सूची',
    chatTitle: 'TravelMate AI सहायक',
    chatPlaceholder: 'पर्यटकीय स्थल, खाना, बजेट बारे सोध्नुहोस्...',
    whyTitle: 'TravelMate AI किन रोज्ने',
    featuredTitle: 'छानिएका सम्पदा होटल र गन्तव्यहरू',
  },
  kok: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटिक',
    home: 'मुखेल पान',
    destinations: 'भोंवडेचीं ठिकाणां',
    hotels: 'हॉटेलां आनी रावप',
    planner: 'AI भोंवडी येवजणकार',
    more: 'आनीक',
    budget: 'बजेट येवजणकार',
    saved: 'सांबाळिल्ल्यो भोंवड्यो',
    signIn: 'सायन इन',
    signUp: 'सायन अप',
    badge: 'अधिकृत AI-आदारित पर्यटन आनी आदरातिथ्य पोर्टल',
    heroTitle: 'AI वांगडा संवसार भोंवून पळयात.',
    heroSub: 'अतुल्य भारत • खास तयार केल्ल्यो भोंवड्यो',
    destLabel: 'ठिकाण',
    destPlaceholder: 'भारतांत वा संवसारांत खंय?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'सोयरे',
    guestsCount: 'सोयरे',
    exploreBtn: 'रावप आनी येवजण पळयात',
    generateBtn: 'AI वांगडा म्हजी भोंवडी तयार करात',
    generating: 'Gemini AI तुमची भोंवडी तयार करता...',
    wishlist: 'आवडीची वळेरी',
    chatTitle: 'TravelMate AI मजतगार',
    chatPlaceholder: 'पर्यटन स्थळां, जेवण, बजेट विशीं विचारात...',
    whyTitle: 'TravelMate AI कित्याक निवडचें',
    featuredTitle: 'निवडक हेरिटेज हॉटेलां आनी ठिकाणां',
  },
  sd: {
    brand: 'TRAVELMATE AI',
    boutique: 'ٻوٽيڪ',
    home: 'گھر',
    destinations: 'منزلون',
    hotels: 'هوٽلون ۽ رهائش',
    planner: 'AI سفر پلانر',
    more: 'وڌيڪ',
    budget: 'بجيٽ پلانر',
    saved: 'محفوظ سفر',
    signIn: 'سائن ان',
    signUp: 'سائن اپ',
    badge: 'سرڪاري AI سياحت ۽ مهمان نوازي پورٽل',
    heroTitle: 'AI سان دنيا جو سير ڪريو.',
    heroSub: 'لاجواب ڀارت • خاص تيار ڪيل سفر',
    destLabel: 'منزل',
    destPlaceholder: 'ڀارت يا دنيا ۾ ڪٿي؟',
    checkIn: 'چيڪ ان',
    checkOut: 'چيڪ آئوٽ',
    guests: 'مهمان',
    guestsCount: 'مهمان',
    exploreBtn: 'رهائش ۽ منصوبو ڏسو',
    generateBtn: 'AI سان منهنجو سفر ٺاهيو',
    generating: 'Gemini AI توهان جو سفر تيار ڪري رهيو آهي...',
    wishlist: 'پسنديده فهرست',
    chatTitle: 'TravelMate AI مددگار',
    chatPlaceholder: 'سياحتي ماڳن، کاڌي، بجيٽ بابت پڇو...',
    whyTitle: 'TravelMate AI ڇو چونڊيو',
    featuredTitle: 'چونڊيل تاريخي هوٽلون ۽ ماڳ',
  },
  doi: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटिक',
    home: 'घर',
    destinations: 'थाह्‌र',
    hotels: 'होटल ते रौह्‌न',
    planner: 'AI यात्रा योजनाकार',
    more: 'होर',
    budget: 'बजट योजनाकार',
    saved: 'सहेजी दियां यात्रा',
    signIn: 'साइन इन',
    signUp: 'साइन अप',
    badge: 'अधिकारिक AI-संचालित पर्यटन ते आतिथ्य पोर्टल',
    heroTitle: 'AI कन्नै दुनिया दी सैर करो।',
    heroSub: 'अतुल्य भारत • खास तैयार यात्रा',
    destLabel: 'थाह्‌र',
    destPlaceholder: 'भारत जां दुनिया च कुत्थै?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'परौह्‌ने',
    guestsCount: 'परौह्‌ने',
    exploreBtn: 'रौह्‌न ते योजना दिक्खो',
    generateBtn: 'AI कन्नै मेरी यात्रा बनाओ',
    generating: 'Gemini AI तुंदी यात्रा तैयार करा करदा ऐ...',
    wishlist: 'पसंदीदा सूची',
    chatTitle: 'TravelMate AI सहायक',
    chatPlaceholder: 'सैर-सपाटे, खाने, बजट बारे पुच्छो...',
    whyTitle: 'TravelMate AI की चुनो',
    featuredTitle: 'चुनिंदा विरासत होटल ते थाह्‌र',
  },
  mni: {
    brand: 'TRAVELMATE AI',
    boutique: 'ꯕꯨꯇꯤꯛ',
    home: 'ꯌꯨꯝ',
    destinations: 'ꯆꯠꯐꯝꯁꯤꯡ',
    hotels: 'ꯍꯣꯇꯦꯜ ꯑꯃꯁꯨꯡ ꯂꯩꯐꯝ',
    planner: 'AI ꯈꯣꯡꯆꯠ ꯊꯧꯔꯥꯡꯂꯣꯏ',
    more: 'ꯍꯦꯟꯅꯥ',
    budget: 'ꯕꯖꯦꯠ ꯊꯧꯔꯥꯡꯂꯣꯏ',
    saved: 'ꯁꯦꯚ ꯇꯧꯔꯕꯥ ꯈꯣꯡꯆꯠ',
    signIn: 'ꯁꯥꯏꯟ ꯏꯟ',
    signUp: 'ꯁꯥꯏꯟ ꯑꯞ',
    badge: 'ꯑꯣꯐꯤꯁꯤꯑꯦꯜ AI ꯇꯨꯔꯤꯖꯝ ꯄꯣꯔꯇꯦꯜ',
    heroTitle: 'AI ꯒꯥ ꯂꯣꯏꯅꯅꯥ ꯃꯥꯂꯦꯝ ꯀꯣꯏꯌꯨ꯫',
    heroSub: 'ꯑꯆꯧꯕꯥ ꯏꯟꯗꯤꯌꯥ • ꯑꯈꯟꯅꯕꯥ ꯈꯣꯡꯆꯠꯁꯤꯡ',
    destLabel: 'ꯆꯠꯐꯝ',
    destPlaceholder: 'ꯏꯟꯗꯤꯌꯥ ꯅꯠꯇ꯭ꯔꯒꯥ ꯃꯥꯂꯦꯝꯒꯤ ꯀꯗꯥꯏꯗꯥ?',
    checkIn: 'ꯆꯦꯛ-ꯏꯟ',
    checkOut: 'ꯆꯦꯛ-ꯑꯥꯎꯠ',
    guests: 'ꯃꯤꯊꯨꯡꯂꯦꯟ',
    guestsCount: 'ꯃꯤꯊꯨꯡꯂꯦꯟ',
    exploreBtn: 'ꯂꯩꯐꯝ ꯑꯃꯁꯨꯡ ꯊꯧꯔꯥꯡ ꯌꯦꯡꯎ',
    generateBtn: 'AI ꯒꯥ ꯂꯣꯏꯅꯅꯥ ꯑꯩꯒꯤ ꯈꯣꯡꯆꯠ ꯁꯦꯝꯃꯨ',
    generating: 'Gemini AI ꯅꯥ ꯅꯍꯥꯛꯀꯤ ꯈꯣꯡꯆꯠ ꯁꯦꯝꯂꯤ...',
    wishlist: 'ꯄꯥꯝꯖꯕꯥ ꯄꯔꯤꯡ',
    chatTitle: 'TravelMate AI ꯃꯇꯦꯡ ꯄꯥꯡꯕꯥ',
    chatPlaceholder: 'ꯆꯠꯐꯝ, ꯆꯥꯛ, ꯕꯖꯦꯠꯀꯤ ꯃꯇꯥꯡꯗꯥ ꯍꯪꯕꯤꯌꯨ...',
    whyTitle: 'ꯀꯔꯤꯒꯤ TravelMate AI ꯈꯟꯒꯅꯤ',
    featuredTitle: 'ꯈꯟꯒꯠꯂꯕꯥ ꯍꯣꯇꯦꯜ ꯑꯃꯁꯨꯡ ꯆꯠꯐꯝꯁꯤꯡ',
  },
  brx: {
    brand: 'TRAVELMATE AI',
    boutique: 'बुटिक',
    home: 'नखर',
    destinations: 'थांगोन जायगा',
    hotels: 'हटेल आरो थानाय',
    planner: 'AI दावबायनाय बिथांखि',
    more: 'बांद्राय',
    budget: 'बाजेट बिथांखि',
    saved: 'थिखानाय दावबायनाय',
    signIn: 'साइन इन',
    signUp: 'साइन आप',
    badge: 'अफिसियेल AI दावबायनाय पोर्टेल',
    heroTitle: 'AI जों मुलुग दावबाय।',
    heroSub: 'गोमोथाव भारत • बानायनाय दावबायनाय',
    destLabel: 'थांगोन जायगा',
    destPlaceholder: 'भारत एबा मुलुगनि बबेयाव?',
    checkIn: 'चेक-इन',
    checkOut: 'चेक-आउट',
    guests: 'आलासि',
    guestsCount: 'आलासि',
    exploreBtn: 'थानाय आरो बिथांखि नाय',
    generateBtn: 'AI जों आंनि दावबायनाय बानाय',
    generating: 'Gemini AI नोंथांनि दावबायनाय बानायगासिनो दं...',
    wishlist: 'मोजां मोननाय फारिलाइ',
    chatTitle: 'TravelMate AI मददगिरि',
    chatPlaceholder: 'दावबायनाय जायगा, आदार, बाजेटनि बागै सों...',
    whyTitle: 'मानो TravelMate AI सायखगोन',
    featuredTitle: 'सायखनाय हटेल आरो जायगाफोर',
  },
  sa: {
    brand: 'TRAVELMATE AI',
    boutique: 'विशिष्टम्',
    home: 'गृहम्',
    destinations: 'गन्तव्यानि',
    hotels: 'आवासाः च',
    planner: 'AI यात्रा-योजकः',
    more: 'अधिकम्',
    budget: 'व्यय-योजकः',
    saved: 'रक्षिताः यात्राः',
    signIn: 'प्रवेशः',
    signUp: 'पञ्जीकरणम्',
    badge: 'आधिकारिकं AI-संचालितं पर्यटन-आतिथ्य-पोर्टलम्',
    heroTitle: 'AI सह विश्वं भ्रमत।',
    heroSub: 'अतुल्यभारतम् • विशिष्टाः यात्राः',
    destLabel: 'गन्तव्यम्',
    destPlaceholder: 'भारते विश्वे वा कुत्र?',
    checkIn: 'आगमनम्',
    checkOut: 'प्रस्थानम्',
    guests: 'अतिथयः',
    guestsCount: 'अतिथयः',
    exploreBtn: 'आवासं योजनां च पश्यत',
    generateBtn: 'AI सह मम यात्रां रचयत',
    generating: 'Gemini AI भवतः यात्रां सज्जीकरोति...',
    wishlist: 'प्रियसूची',
    chatTitle: 'TravelMate AI सहायकः',
    chatPlaceholder: 'पर्यटनस्थलानि, भोजनं, व्ययं च पृच्छत...',
    whyTitle: 'किमर्थं TravelMate AI वरणीयम्',
    featuredTitle: 'चितानि ऐतिहासिक-आवासस्थलानि गन्तव्यानि च',
  }
};

// ============================================================================
// 2. CURRENCY RATES & THEME DEFINITIONS
// ============================================================================
const CURRENCIES = [
  { code: 'INR', symbol: '₹', rate: 1, name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', rate: 0.0118, name: 'US Dollar' },
  { code: 'EUR', symbol: '€', rate: 0.011, name: 'Euro' },
  { code: 'GBP', symbol: '£', rate: 0.0093, name: 'British Pound' },
  { code: 'JPY', symbol: '¥', rate: 1.82, name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', rate: 0.043, name: 'UAE Dirham' },
];

const THEMES = {
  sanctuary: {
    id: 'sanctuary',
    label: 'Sanctuary',
    icon: '🌿',
    navBg: 'bg-[#09231E]/95 border-[#183D35] text-[#F4F1EA]',
    pageBg: 'bg-[#F6F4EF] text-[#102A43]',
    cardBg: 'bg-white border-[#E4DFD3] text-[#102A43]',
    subText: 'text-[#486581]',
    accentBtn: 'bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#09231E] font-bold shadow-lg shadow-amber-500/25 hover:brightness-105',
    badgePill: 'bg-[#133830] text-[#34D399] border border-[#23584C]',
    activeTab: 'bg-[#1D352E] text-[#FBBF24] border border-[#FBBF24]/30',
    heroOverlay: 'from-[#071E1A]/85 via-[#0B2923]/65 to-[#071E1A]/90',
    searchBarBg: 'bg-[#0A2520]/90 border-[#285249] text-white',
    inputBg: 'bg-[#12362F] text-white border-[#275249]',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    icon: '🌙',
    navBg: 'bg-[#0B172A]/95 border-[#1E293B] text-slate-100',
    pageBg: 'bg-[#0F172A] text-slate-100',
    cardBg: 'bg-[#1E293B] border-[#334155] text-slate-100',
    subText: 'text-slate-300',
    accentBtn: 'bg-gradient-to-r from-[#38BDF8] to-[#0284C7] text-slate-950 font-bold shadow-lg shadow-sky-500/25 hover:brightness-110',
    badgePill: 'bg-sky-950 text-sky-300 border border-sky-800',
    activeTab: 'bg-slate-800 text-[#38BDF8] border border-sky-500/30',
    heroOverlay: 'from-[#08101E]/90 via-[#0F172A]/70 to-[#08101E]/95',
    searchBarBg: 'bg-[#0F172A]/90 border-slate-700 text-white',
    inputBg: 'bg-slate-800 text-white border-slate-700',
  },
  ivory: {
    id: 'ivory',
    label: 'Ivory',
    icon: '☀️',
    navBg: 'bg-[#FAF8F5]/95 border-[#E7E2D8] text-[#102A43]',
    pageBg: 'bg-[#FAF8F5] text-[#102A43]',
    cardBg: 'bg-white border-[#E7E2D8] text-[#102A43]',
    subText: 'text-[#486581]',
    accentBtn: 'bg-gradient-to-r from-[#FF9F43] to-[#F97316] text-white font-bold shadow-lg shadow-orange-500/25 hover:brightness-105',
    badgePill: 'bg-amber-50 text-amber-800 border border-amber-200',
    activeTab: 'bg-[#102A43] text-white',
    heroOverlay: 'from-[#102A43]/80 via-[#102A43]/55 to-[#102A43]/85',
    searchBarBg: 'bg-white/95 border-slate-200 text-[#102A43]',
    inputBg: 'bg-slate-50 text-[#102A43] border-slate-200',
  }
};

// ============================================================================
// 3. CURATED DATA (DESTINATIONS, BOUTIQUE HOTELS & EXPERIENCES)
// ============================================================================
const DESTINATIONS_DATA = [
  {
    id: 'agra',
    name: 'Agra & Taj Mahal',
    country: 'India',
    region: 'Uttar Pradesh',
    tag: 'UNESCO Heritage',
    bestTime: 'Oct – Mar',
    avgCostInr: 18500,
    rating: 4.9,
    lat: 27.1751,
    lng: 78.0421,
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=80',
    description: 'Home to the eternal marble symphony of the Taj Mahal, Agra Fort, and Fatehpur Sikri along the Yamuna River.',
    attractions: ['Taj Mahal Sunrise', 'Agra Fort', 'Mehtab Bagh', 'Fatehpur Sikri']
  },
  {
    id: 'udaipur',
    name: 'Udaipur City of Lakes',
    country: 'India',
    region: 'Rajasthan',
    tag: 'Royal Palaces',
    bestTime: 'Sep – Mar',
    avgCostInr: 28000,
    rating: 4.9,
    lat: 24.5854,
    lng: 73.7125,
    image: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1000&q=80',
    description: 'Floating marble palaces on Lake Pichola, royal Mewar courtyards, and sunset boat rides in the Aravalli hills.',
    attractions: ['Lake Pichola', 'City Palace', 'Jag Mandir', 'Sajjangarh Monsoon Palace']
  },
  {
    id: 'munnar',
    name: 'Munnar & Alleppey Backwaters',
    country: 'India',
    region: 'Kerala',
    tag: 'Sanctuary & Mist',
    bestTime: 'Sep – May',
    avgCostInr: 24000,
    rating: 4.8,
    lat: 10.0889,
    lng: 77.0595,
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80',
    description: 'Emerald tea plantations wrapped in mist paired with serene luxury kettuvallam houseboats in God’s Own Country.',
    attractions: ['Eravikulam National Park', 'Tea Museum', 'Alleppey Houseboats', 'Mattupetty Dam']
  },
  {
    id: 'varanasi',
    name: 'Varanasi Spiritual Ghats',
    country: 'India',
    region: 'Uttar Pradesh',
    tag: 'Cultural Soul',
    bestTime: 'Oct – Mar',
    avgCostInr: 15000,
    rating: 4.8,
    lat: 25.3176,
    lng: 82.9739,
    image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80',
    description: 'One of the world’s oldest living cities, famous for twilight Ganga Aarti, classical music, and Banarasi silk.',
    attractions: ['Dashashwamedh Ghat', 'Kashi Vishwanath', 'Sarnath', 'Subah-e-Banaras Boat Ride']
  },
  {
    id: 'hampi',
    name: 'Hampi Vijayanagara Ruins',
    country: 'India',
    region: 'Karnataka',
    tag: 'Architectural Wonder',
    bestTime: 'Oct – Feb',
    avgCostInr: 16500,
    rating: 4.9,
    lat: 15.3350,
    lng: 76.4600,
    image: 'https://images.unsplash.com/photo-1620766182966-c6eb5ed2b788?auto=format&fit=crop&w=1000&q=80',
    description: 'Surreal boulder-strewn landscapes cradling 14th-century monolithic temples and royal Vijayanagara pavilions.',
    attractions: ['Virupaksha Temple', 'Vittala Stone Chariot', 'Matanga Hill', 'Lotus Mahal']
  },
  {
    id: 'kyoto',
    name: 'Kyoto & Arashiyama',
    country: 'Japan',
    region: 'Kansai',
    tag: 'International',
    bestTime: 'Mar – May, Oct – Nov',
    avgCostInr: 125000,
    rating: 4.9,
    lat: 35.0116,
    lng: 135.7681,
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=80',
    description: 'Timeless Zen gardens, vermilion torii gates of Fushimi Inari, and traditional kaiseki hospitality.',
    attractions: ['Fushimi Inari Taisha', 'Arashiyama Bamboo Grove', 'Kinkaku-ji', 'Gion District']
  },
  {
    id: 'swiss',
    name: 'Interlaken & Jungfrau Alps',
    country: 'Switzerland',
    region: 'Bernese Oberland',
    tag: 'International',
    bestTime: 'Jun – Sep, Dec – Mar',
    avgCostInr: 165000,
    rating: 4.9,
    lat: 46.6863,
    lng: 7.8632,
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80',
    description: 'Turquoise alpine lakes, cogwheel trains to Jungfraujoch, and dramatic snow-dusted Swiss peaks.',
    attractions: ['Jungfraujoch Top of Europe', 'Lake Brienz', 'Lauterbrunnen Valley', 'Harder Kulm']
  },
  {
    id: 'ladakh',
    name: 'Leh Ladakh & Pangong Tso',
    country: 'India',
    region: 'Ladakh',
    tag: 'High Altitude Adventure',
    bestTime: 'May – Sep',
    avgCostInr: 32000,
    rating: 4.9,
    lat: 34.1526,
    lng: 77.5771,
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1000&q=80',
    description: 'High-altitude Himalayan passes, ancient cliffside monasteries, and color-shifting turquoise alpine lakes.',
    attractions: ['Pangong Lake', 'Nubra Valley', 'Thiksey Monastery', 'Khardung La']
  }
];

const HOTELS_DATA = [
  {
    id: 'oberoi-amarvilas',
    name: 'The Oberoi Amarvilas',
    city: 'Agra',
    category: 'Palace Luxury',
    pricePerNightInr: 42000,
    rating: 5.0,
    reviews: 1420,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
    perks: ['Direct Taj Mahal View', 'Mughal Gardens', 'Ayurvedic Spa', 'Private Butler'],
    description: 'Located just 600 meters from the Taj Mahal, offering uninterrupted views of the monument from every suite.'
  },
  {
    id: 'taj-lake-palace',
    name: 'Taj Lake Palace Sanctuary',
    city: 'Udaipur',
    category: 'Heritage Palace',
    pricePerNightInr: 48500,
    rating: 4.9,
    reviews: 1890,
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80',
    perks: ['Floating Marble Island', 'Royal Boat Transfer', 'Heritage Walk', 'Rooftop Dining'],
    description: 'An 18th-century white marble palace floating serenely in the middle of Lake Pichola.'
  },
  {
    id: 'kumarakom-resort',
    name: 'Kumarakom Lagoon Sanctuary',
    city: 'Kerala',
    category: 'Botanical Resort',
    pricePerNightInr: 22500,
    rating: 4.8,
    reviews: 965,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80',
    perks: ['Private Plunge Pool', 'Backwater Cruise', 'Organic Spice Spa', 'Sunset Yoga'],
    description: 'Restored heritage Kerala nalukettu villas nestled beside Vembanad Lake with meandering pools.'
  },
  {
    id: 'evolve-back-hampi',
    name: 'Evolve Back Kamalapura Palace',
    city: 'Hampi',
    category: 'Boutique Heritage',
    pricePerNightInr: 29000,
    rating: 4.9,
    reviews: 810,
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80',
    perks: ['Vijayanagara Architecture', 'Infinity Pool', 'Curated Historian Walks', 'Fine Dining'],
    description: 'Inspired by 14th-century royal Vijayanagara fortresses, surrounded by boulder hills and ruins.'
  },
  {
    id: 'wildflower-shimla',
    name: 'Wildflower Cedar Sanctuary',
    city: 'Shimla',
    category: 'Himalayan Retreat',
    pricePerNightInr: 31000,
    rating: 4.9,
    reviews: 1120,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80',
    perks: ['8,250 ft Elevation', 'Heated Infinity Jacuzzi', 'Cedar Forest Trails', 'Mountain Views'],
    description: 'Set amidst 22 acres of virgin cedar and pine forest in the Himalayas with panoramic snow peaks.'
  },
  {
    id: 'brijrama-varanasi',
    name: 'BrijRama Palace on the Ghats',
    city: 'Varanasi',
    category: 'Boutique Heritage',
    pricePerNightInr: 26500,
    rating: 4.8,
    reviews: 740,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1000&q=80',
    perks: ['Private Ganga Boat', 'Classical Sitar Evenings', 'Sattvic Royal Cuisine', 'Ghat Access'],
    description: 'An 18th-century sandstone palace perched directly on Darbhanga Ghat overlooking the sacred Ganges.'
  }
];

// ============================================================================
// 4. SERVER-SIDE GEMINI API CLIENT HELPERS (EXPONENTIAL BACKOFF)
// ============================================================================
async function postJsonWithRetry(endpoint: string, body: Record<string, unknown>, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const err = new Error(errData?.error || `HTTP ${response.status}`);
        // Don't retry client validation or missing-key configuration errors
        if (response.status >= 400 && response.status < 500 || response.status === 503) {
          throw err;
        }
        throw err;
      }
      return await response.json();
    } catch (err: any) {
      if (attempt === maxRetries - 1 || /not configured|required/i.test(err?.message || '')) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000));
    }
  }
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & Theme & Localization State
  const [activePage, setActivePage] = useState('home'); // home | destinations | explorer | experiences | hotels | gallery | planner | budget | saved
  const [themeKey, setThemeKey] = useState('sanctuary'); // ivory | midnight | sanctuary
  const [langCode, setLangCode] = useState('en');
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [explorerDestId, setExplorerDestId] = useState('lucknow');
  const [explorerContext, setExplorerContext] = useState<ExplorerContextPayload | null>(null);
  const [selectedItineraryItems, setSelectedItineraryItems] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('travelmate_trip_queue_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  // Dropdown / Drawer / Modal States
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [langSearch, setLangSearch] = useState('');
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signin'); // signin | signup
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // User Auth & Profile State
  const [user, setUser] = useState(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });

  // Wishlist State (stores IDs of destinations and hotels)
  const [wishlist, setWishlist] = useState([
    { id: 'agra', type: 'destination', title: 'Agra & Taj Mahal', subtitle: 'Uttar Pradesh, India', priceInr: 18500, image: DESTINATIONS_DATA[0].image },
  ]);

  // Hero Quick Search State
  const [heroSearch, setHeroSearch] = useState({
    destination: '',
    checkIn: '2026-10-15',
    checkOut: '2026-10-20',
    guests: 2,
  });

  // AI Travel Planner Form State
  const [plannerForm, setPlannerForm] = useState({
    destination: 'Udaipur, Rajasthan',
    origin: 'Bengaluru, India',
    departureDate: '2026-10-15',
    returnDate: '2026-10-19',
    travellers: 2,
    budgetInr: 45000,
    travelStyle: 'Relaxation',
    interests: ['History', 'Food', 'Nature'],
    transport: 'Flight + Private Cab',
    accommodation: 'Boutique Heritage Hotel',
  });

  // AI Itinerary & Weather & Map State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedItinerary, setGeneratedItinerary] = useState(null);
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [savedTrips, setSavedTrips] = useState([]);
  const [editingTripId, setEditingTripId] = useState(null);

  // Explorer & Hotel Filter State
  const [destFilter, setDestFilter] = useState('All');
  const [destQuery, setDestQuery] = useState('');
  const [hotelCityFilter, setHotelCityFilter] = useState('All');
  const [hotelMaxBudgetInr, setHotelMaxBudgetInr] = useState(60000);

  // Photo Gallery & User-Uploaded Memories State (persisted locally)
  const [userGalleryMemories, setUserGalleryMemories] = useState<GalleryMemory[]>(() => {
    try {
      const stored = localStorage.getItem('travelmate_user_memories_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  const [likedPhotoIds, setLikedPhotoIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('travelmate_liked_photos_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  // Voice Search State
  const [isListening, setIsListening] = useState(false);
  const [listeningTarget, setListeningTarget] = useState<'hero' | 'planner' | 'chat' | null>(null);
  const recognitionRef = useRef<any>(null);
  const isStoppingVoiceRef = useRef(false);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // AI Chatbot State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'model',
      text: 'Namaste! 🙏 I am your TravelMate AI Concierge. Ask me anything about Indian & global destinations, heritage stays, local cuisine, weather, or custom trip budgets in any of the 22 Indian languages!'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Derived Helpers
  const theme = THEMES[themeKey];
  const currentLang = INDIAN_LANGUAGES.find((l) => l.code === langCode) || INDIAN_LANGUAGES[0];
  const t = TRANSLATIONS[langCode] || TRANSLATIONS.en;
  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];

  const galleryMemories = useMemo<GalleryMemory[]>(() => {
    const likedSet = new Set(likedPhotoIds);
    return [...userGalleryMemories, ...INITIAL_GALLERY_MEMORIES].map((item) => {
      const isLiked = likedSet.has(item.id);
      const baseLikes = item.isUserUpload ? Math.max(0, item.likes - 1) : item.likes;
      return {
        ...item,
        liked: isLiked,
        likes: isLiked ? baseLikes + 1 : baseLikes,
      };
    });
  }, [userGalleryMemories, likedPhotoIds]);

  const handleAddGalleryMemory = (memory: GalleryMemory) => {
    const updated = [memory, ...userGalleryMemories];
    setUserGalleryMemories(updated);
    setLikedPhotoIds((prev) => {
      const next = prev.includes(memory.id) ? prev : [...prev, memory.id];
      try {
        localStorage.setItem('travelmate_liked_photos_v1', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    try {
      localStorage.setItem('travelmate_user_memories_v1', JSON.stringify(updated));
    } catch {
      showToast('Memory added for this session (browser storage is full).', 'info');
    }
  };

  const handleDeleteGalleryMemory = (id: string) => {
    const updated = userGalleryMemories.filter((m) => m.id !== id);
    setUserGalleryMemories(updated);
    setLikedPhotoIds((prev) => {
      const next = prev.filter((item) => item !== id);
      try {
        localStorage.setItem('travelmate_liked_photos_v1', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    try {
      localStorage.setItem('travelmate_user_memories_v1', JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleToggleGalleryLike = (id: string) => {
    setLikedPhotoIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('travelmate_liked_photos_v1', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handlePlanFromGallery = (destination: string) => {
    setPlannerForm((p) => ({ ...p, destination }));
    setActivePage('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatMoney = (amountInr) => {
    const converted = Math.round((Number(amountInr) || 0) * currency.rate);
    return `${currency.symbol}${converted.toLocaleString()}`;
  };

  const showToast = (message, type = 'success') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => setToast(null), type === 'error' ? 5000 : 3600);
  };

  // Toggle Wishlist Item
  const toggleWishlist = (item) => {
    setWishlist((prev) => {
      const exists = prev.some((w) => w.id === item.id);
      if (exists) {
        showToast(`Removed "${item.title}" from Wishlist`, 'info');
        return prev.filter((w) => w.id !== item.id);
      } else {
        showToast(`Added "${item.title}" to Wishlist ❤️`, 'success');
        return [...prev, item];
      }
    });
  };

  const isWishlisted = (id) => wishlist.some((w) => w.id === id);

  const wishlistIds = useMemo(() => new Set<string>(wishlist.map((w) => w.id)), [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('travelmate_trip_queue_v1', JSON.stringify(selectedItineraryItems));
    } catch {
      // Ignore storage errors
    }
  }, [selectedItineraryItems]);

  const openInExplorer = (destIdOrName: string) => {
    const matched = findDestinationByNameOrId(destIdOrName);
    setExplorerDestId(matched ? matched.id : 'lucknow');
    if (!matched) {
      showToast(`Showing Lucknow in 3D Explorer (no curated 3D dataset yet for "${destIdOrName}").`, 'info');
    }
    setActivePage('explorer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleItineraryItem = (name: string) => {
    setSelectedItineraryItems((prev) => {
      if (prev.includes(name)) {
        showToast(`Removed "${name}" from Trip Queue`, 'info');
        return prev.filter((item) => item !== name);
      }
      showToast(`Added "${name}" to AI Trip Planner queue`, 'success');
      return [...prev, name];
    });
  };

  const handleSendExplorerToPlanner = (destinationName: string, attractions: string[]) => {
    setPlannerForm((p) => ({ ...p, destination: destinationName }));
    if (attractions.length > 0) {
      setSelectedItineraryItems((prev) => Array.from(new Set([...prev, ...attractions])));
    }
    setActivePage('planner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Loaded ${destinationName} into AI Trip Planner`, 'success');
  };

  const handleAskConciergeFromExplorer = (prompt: string) => {
    setChatOpen(true);
    setChatInput(prompt);
  };

  // Fetch Real Live Weather via Open-Meteo (No API key needed, real live data)
  const fetchLiveWeather = async (cityName) => {
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName.split(',')[0])}&count=1&language=en&format=json`
      );
      const geoData = await geoRes.json();
      if (geoData.results && geoData.results.length > 0) {
        const { latitude, longitude, name, country } = geoData.results[0];
        const wRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        );
        const wData = await wRes.json();
        if (wData.current) {
          setWeatherInfo({
            city: `${name}, ${country}`,
            lat: latitude,
            lng: longitude,
            temp: Math.round(wData.current.temperature_2m),
            humidity: wData.current.relative_humidity_2m,
            wind: Math.round(wData.current.wind_speed_10m),
            max: Math.round(wData.daily?.temperature_2m_max?.[0] || wData.current.temperature_2m + 3),
            min: Math.round(wData.daily?.temperature_2m_min?.[0] || wData.current.temperature_2m - 4),
          });
        }
      }
    } catch {
      // Fail gracefully without fabricating weather
      setWeatherInfo(null);
    }
  };

  // Cleanup active speech recognition and toast timers on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          isStoppingVoiceRef.current = true;
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
        recognitionRef.current = null;
      }
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const stopVoiceSearch = (silent = false) => {
    isStoppingVoiceRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore abort errors
        }
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setListeningTarget(null);
    if (!silent) {
      showToast('Voice input stopped.', 'info');
    }
  };

  const applyVoiceTranscript = (target: 'hero' | 'planner' | 'chat', text: string) => {
    if (target === 'hero') {
      setHeroSearch((prev) => ({ ...prev, destination: text }));
    } else if (target === 'planner') {
      setPlannerForm((prev) => ({ ...prev, destination: text }));
    } else if (target === 'chat') {
      setChatInput(text);
    }
  };

  // Voice Recognition Handler (supports Indian locales + fallback + safe toggle)
  const handleVoiceSearch = async (target: 'hero' | 'planner' | 'chat' = 'hero') => {
    // Toggle off if the same mic button is clicked while already listening
    if (isListening && listeningTarget === target) {
      stopVoiceSearch(false);
      return;
    }

    // Stop any previous session targeting another input before starting a new one
    if (recognitionRef.current) {
      stopVoiceSearch(true);
    }

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      showToast('Voice input requires HTTPS or localhost.', 'error');
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast(
        'Voice input is not supported in this browser. Please try Chrome, Edge, or Safari.',
        'error'
      );
      return;
    }

    // Request microphone access explicitly first so permission errors are clear
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Release the mic stream immediately so SpeechRecognition can own it
        stream.getTracks().forEach((track) => track.stop());
      } catch (err: any) {
        const name = err?.name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
          showToast(
            'Microphone access is blocked. Please allow microphone permission in your browser settings and try again.',
            'error'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          showToast('No microphone was found on this device.', 'error');
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          showToast('Your microphone is currently in use by another app.', 'error');
        } else {
          showToast('Could not access the microphone. Please check your device settings.', 'error');
        }
        return;
      }
    }

    const startRecognition = (locale: string, didFallback: boolean) => {
      try {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        isStoppingVoiceRef.current = false;

        recognition.lang = locale;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.continuous = false;

        let capturedFinal = '';

        recognition.onstart = () => {
          setIsListening(true);
          setListeningTarget(target);
          if (didFallback) {
            showToast(
              `${currentLang.name} voice isn't supported here — listening in ${locale === 'hi-IN' ? 'Hindi' : 'English'} instead.`,
              'info'
            );
          } else {
            showToast(
              `Listening in ${currentLang.name} (${currentLang.native})... Speak now or tap mic to stop.`,
              'info'
            );
          }
        };

        recognition.onresult = (event: any) => {
          let interim = '';
          let finalText = '';
          for (let i = event.resultIndex || 0; i < event.results.length; i++) {
            const result = event.results[i];
            const text = result?.[0]?.transcript || '';
            if (result.isFinal) {
              finalText += text;
            } else {
              interim += text;
            }
          }

          if (finalText.trim()) {
            capturedFinal = finalText.trim();
            applyVoiceTranscript(target, capturedFinal);
            showToast(`Heard: "${capturedFinal}"`, 'success');
          } else if (interim.trim()) {
            applyVoiceTranscript(target, interim.trim());
          }
        };

        recognition.onnomatch = () => {
          showToast('Could not recognize speech. Please speak clearly and try again.', 'error');
        };

        recognition.onerror = (event: any) => {
          const code = event?.error || '';
          if (code === 'aborted' && isStoppingVoiceRef.current) {
            return;
          }

          // Automatically fall back when the browser lacks speech pack for a regional locale
          if (code === 'language-not-supported' && !didFallback && locale !== 'en-IN') {
            const devanagariCodes = ['hi', 'mr', 'mai', 'ne', 'kok', 'doi', 'brx', 'sa', 'sd'];
            const fallbackLocale = devanagariCodes.includes(currentLang.code) ? 'hi-IN' : 'en-IN';
            recognitionRef.current = null;
            startRecognition(fallbackLocale, true);
            return;
          }

          recognitionRef.current = null;
          setIsListening(false);
          setListeningTarget(null);

          if (code === 'no-speech') {
            showToast('No speech detected. Tap the mic and speak closer to your microphone.', 'info');
          } else if (code === 'not-allowed' || code === 'service-not-allowed') {
            showToast(
              'Microphone permission was denied. Allow microphone access in your browser bar and retry.',
              'error'
            );
          } else if (code === 'audio-capture') {
            showToast('No microphone detected or it is busy in another tab/app.', 'error');
          } else if (code === 'network') {
            showToast(
              'Speech recognition service is unavailable. Check your internet connection or try Chrome.',
              'error'
            );
          } else if (code !== 'aborted') {
            showToast('Could not capture audio. Please try again.', 'error');
          }
        };

        recognition.onend = () => {
          if (recognitionRef.current === recognition) {
            recognitionRef.current = null;
            setIsListening(false);
            setListeningTarget(null);
          }
        };

        recognition.start();
      } catch {
        recognitionRef.current = null;
        setIsListening(false);
        setListeningTarget(null);
        showToast('Could not start voice input. Please try again.', 'error');
      }
    };

    startRecognition(currentLang.locale || 'en-IN', false);
  };

  // Generate AI Itinerary using Gemini API
  const handleGenerateItinerary = async (e?) => {
    if (e) e.preventDefault();
    if (!plannerForm.destination.trim()) {
      showToast('Please enter a destination.', 'error');
      return;
    }
    if (new Date(plannerForm.returnDate) < new Date(plannerForm.departureDate)) {
      showToast('Return date must be after departure date.', 'error');
      return;
    }

    setIsGenerating(true);
    setActivePage('planner');
    fetchLiveWeather(plannerForm.destination);

    const start = new Date(plannerForm.departureDate);
    const end = new Date(plannerForm.returnDate);
    const numDays = Math.max(1, Math.min(10, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1));

    try {
      const weatherSummary = weatherInfo
        ? `${weatherInfo.temp}°C (range ${weatherInfo.min}–${weatherInfo.max}°C), humidity ${weatherInfo.humidity}%, wind ${weatherInfo.wind} km/h`
        : undefined;
      const result = await postJsonWithRetry('/api/gemini/itinerary', {
        destination: plannerForm.destination,
        origin: plannerForm.origin,
        departureDate: plannerForm.departureDate,
        returnDate: plannerForm.returnDate,
        travellers: plannerForm.travellers,
        budgetInr: plannerForm.budgetInr,
        travelStyle: plannerForm.travelStyle,
        interests: plannerForm.interests,
        transport: plannerForm.transport,
        accommodation: plannerForm.accommodation,
        languageName: currentLang.name,
        languageNative: currentLang.native,
        numDays,
        selectedAttractions: selectedItineraryItems,
        weatherSummary,
      });
      const parsed = result?.itinerary;
      if (!parsed) throw new Error('Empty AI response');
      setGeneratedItinerary({
        ...parsed,
        id: editingTripId || `trip-${Date.now()}`,
        meta: { ...plannerForm, language: currentLang.name }
      });
      showToast('Your personalized AI itinerary is ready!', 'success');
    } catch (err) {
      // Fallback structured itinerary if offline or rate-limited
      const fallback = {
        id: editingTripId || `trip-${Date.now()}`,
        tripTitle: `Handcrafted ${numDays}-Day ${plannerForm.destination} Journey`,
        destinationName: plannerForm.destination,
        overview: `A curated ${plannerForm.travelStyle.toLowerCase()} expedition exploring the finest heritage, culinary gems, and scenic landmarks of ${plannerForm.destination}.`,
        totalEstimatedInr: Number(plannerForm.budgetInr),
        budgetBreakdownInr: {
          transportation: Math.round(plannerForm.budgetInr * 0.25),
          accommodation: Math.round(plannerForm.budgetInr * 0.35),
          food: Math.round(plannerForm.budgetInr * 0.15),
          activities: Math.round(plannerForm.budgetInr * 0.12),
          shopping: Math.round(plannerForm.budgetInr * 0.08),
          other: Math.round(plannerForm.budgetInr * 0.05),
        },
        days: Array.from({ length: numDays }, (_, i) => ({
          dayNumber: i + 1,
          theme: i === 0 ? 'Royal Arrival & Heritage Walk' : i === numDays - 1 ? 'Artisan Markets & Departure' : `Cultural Immersion Day ${i + 1}`,
          morning: `Sunrise guided tour of iconic monuments and serene heritage courtyards in ${plannerForm.destination}.`,
          afternoon: `Authentic regional thali lunch followed by museum & architectural exploration tailored to ${plannerForm.interests.join(', ')}.`,
          evening: `Sunset viewpoint experience, cultural folk performance, and candlelit boutique dinner.`,
          localFood: `Signature regional delicacies, artisanal sweets, and spiced chai.`,
          estimatedDayCostInr: Math.round(plannerForm.budgetInr / numDays),
        })),
        topAttractions: ['Heritage Fort & Palace Complex', 'Old City Artisan Bazaar', 'Sunset Lakeside Promenade', 'Botanical Sanctuary Gardens'],
        recommendedStays: [`The Royal Sanctuary ${plannerForm.destination}`, `Heritage Courtyard Boutique Hotel`],
        transportAdvice: `Recommended ${plannerForm.transport} with pre-booked local chauffeur transfers for seamless comfort.`,
        travelTips: [
          'Book monument sunrise tickets online in advance to skip queues.',
          'Carry light breathable cotton layers and stay hydrated.',
          'Try certified heritage eateries recommended by your concierge.'
        ],
        meta: { ...plannerForm, language: currentLang.name }
      };
      setGeneratedItinerary(fallback);
      showToast('Generated itinerary using Smart Offline Planner.', 'info');
    } finally {
      setIsGenerating(false);
    }
  };

  // Save, Edit, Delete, Print PDF, Share Trip
  const handleSaveTrip = () => {
    if (!generatedItinerary) return;
    setSavedTrips((prev) => {
      const exists = prev.some((trip) => trip.id === generatedItinerary.id);
      if (exists) {
        return prev.map((trip) => (trip.id === generatedItinerary.id ? generatedItinerary : trip));
      }
      return [generatedItinerary, ...prev];
    });
    setEditingTripId(null);
    showToast('Trip saved to your Saved Trips vault!', 'success');
  };

  const handleDeleteTrip = (id) => {
    setSavedTrips((prev) => prev.filter((t) => t.id !== id));
    showToast('Trip removed from Saved Trips.', 'info');
  };

  const handleEditTrip = (trip) => {
    if (trip.meta) {
      setPlannerForm(trip.meta);
    }
    setEditingTripId(trip.id);
    setGeneratedItinerary(trip);
    setActivePage('planner');
    showToast('Loaded trip into planner for editing.', 'info');
  };

  const handleShareTrip = (trip) => {
    const shareText = `✈️ ${trip.tripTitle} (${trip.destinationName})\nBudget: ${formatMoney(trip.totalEstimatedInr)}\nPlanned with TRAVELMATE AI`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      showToast('Shareable itinerary summary copied to clipboard!', 'success');
    }
  };

  // AI Chatbot Send Handler
  const handleSendChat = async (e) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const result = await postJsonWithRetry('/api/gemini/chat', {
        message: userMsg,
        languageName: currentLang.name,
        languageNative: currentLang.native,
        context: {
          destinationName: explorerContext?.destinationName || plannerForm.destination,
          landmarkName: explorerContext?.landmarkName,
          currentItineraryTitle: generatedItinerary?.tripTitle,
          savedPlaces: wishlist.map((w) => w.title).slice(0, 10),
          travelPreferences: `${plannerForm.travelStyle} • ${plannerForm.interests.join(', ')} • Budget ${formatMoney(plannerForm.budgetInr)}`,
        },
      });
      const reply = result?.reply || 'I would be delighted to help plan your journey! Please tell me your destination and dates.';
      setChatMessages((prev) => [...prev, { role: 'model', text: reply }]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `I recommend exploring Udaipur, Agra, Munnar, or Hampi for an unforgettable heritage & nature journey. Try our AI Trip Planner tab for a full day-by-day schedule!`
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatOpen]);

  // Filtered Languages for Searchable Dropdown
  const filteredLanguages = useMemo(() => {
    const q = langSearch.toLowerCase();
    return INDIAN_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q)
    );
  }, [langSearch]);

  // Filtered Destinations
  const filteredDestinations = useMemo(() => {
    return DESTINATIONS_DATA.filter((d) => {
      const matchesCat =
        destFilter === 'All' ||
        (destFilter === 'India' && d.country === 'India') ||
        (destFilter === 'International' && d.country !== 'India');
      const matchesQuery =
        d.name.toLowerCase().includes(destQuery.toLowerCase()) ||
        d.region.toLowerCase().includes(destQuery.toLowerCase()) ||
        d.country.toLowerCase().includes(destQuery.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [destFilter, destQuery]);

  // Filtered Hotels
  const filteredHotels = useMemo(() => {
    return HOTELS_DATA.filter((h) => {
      const matchesCity = hotelCityFilter === 'All' || h.city === hotelCityFilter;
      const matchesPrice = h.pricePerNightInr <= hotelMaxBudgetInr;
      return matchesCity && matchesPrice;
    });
  }, [hotelCityFilter, hotelMaxBudgetInr]);

  // Active Budget Data for Charts
  const activeBudgetBreakdown = generatedItinerary?.budgetBreakdownInr || {
    transportation: Math.round(plannerForm.budgetInr * 0.25),
    accommodation: Math.round(plannerForm.budgetInr * 0.35),
    food: Math.round(plannerForm.budgetInr * 0.15),
    activities: Math.round(plannerForm.budgetInr * 0.12),
    shopping: Math.round(plannerForm.budgetInr * 0.08),
    other: Math.round(plannerForm.budgetInr * 0.05),
  };

  const budgetChartData = [
    { name: 'Transport', value: Math.round(activeBudgetBreakdown.transportation * currency.rate), color: '#102A43' },
    { name: 'Stay', value: Math.round(activeBudgetBreakdown.accommodation * currency.rate), color: '#0D9488' },
    { name: 'Food', value: Math.round(activeBudgetBreakdown.food * currency.rate), color: '#F59E0B' },
    { name: 'Activities', value: Math.round(activeBudgetBreakdown.activities * currency.rate), color: '#38BDF8' },
    { name: 'Shopping', value: Math.round(activeBudgetBreakdown.shopping * currency.rate), color: '#EC4899' },
    { name: 'Other', value: Math.round(activeBudgetBreakdown.other * currency.rate), color: '#8B5CF6' },
  ];

  // ==========================================================================
  // RENDER
  // ==========================================================================
  return (
    <div dir={currentLang.rtl ? 'rtl' : 'ltr'} className={`min-h-screen transition-colors duration-300 ${theme.pageBg} font-sans`}>
      {/* ====================================================================
          TOP BOUTIQUE LUXURY NAVIGATION HEADER
         ==================================================================== */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${theme.navBg}`}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2">
          {/* Brand Logo + BOUTIQUE Tag */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setActivePage('home')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-[#09231E] shadow-md">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-serif text-lg sm:text-xl font-bold tracking-tight">
                {t.brand}
              </span>
            </button>
            <span className="hidden xl:inline-block px-2.5 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded-full bg-amber-400/15 text-amber-400 border border-amber-400/30">
              {t.boutique}
            </span>
          </div>

          {/* Primary Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {[
              { id: 'home', label: t.home },
              { id: 'destinations', label: t.destinations },
              { id: 'explorer', label: '3D Explorer' },
              { id: 'hotels', label: t.hotels },
              { id: 'experiences', label: 'Experiences' },
              { id: 'planner', label: t.planner },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activePage === item.id
                    ? theme.activeTab
                    : 'opacity-85 hover:opacity-100'
                }`}
              >
                {item.label}
              </button>
            ))}

            {/* More Dropdown (Gallery, Budget Planner & Saved Trips) */}
            <div className="relative">
              <button
                onClick={() => setMoreMenuOpen((o) => !o)}
                className={`px-3 py-2 rounded-full text-sm font-medium flex items-center gap-1 whitespace-nowrap transition-all ${
                  activePage === 'gallery' || activePage === 'budget' || activePage === 'saved'
                    ? theme.activeTab
                    : 'opacity-85 hover:opacity-100'
                }`}
              >
                {t.more} <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {moreMenuOpen && (
                <div
                  onMouseLeave={() => setMoreMenuOpen(false)}
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-white text-[#102A43] shadow-xl border border-slate-200 py-2 z-50"
                >
                  <button
                    onClick={() => {
                      setActivePage('gallery');
                      setMoreMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-100 flex items-center gap-2 font-medium"
                  >
                    <Camera className="w-4 h-4 text-emerald-700" /> Gallery
                  </button>
                  <button
                    onClick={() => {
                      setActivePage('budget');
                      setMoreMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-100 flex items-center gap-2 font-medium"
                  >
                    <PieChartIcon className="w-4 h-4 text-amber-600" /> {t.budget}
                  </button>
                  <button
                    onClick={() => {
                      setActivePage('saved');
                      setMoreMenuOpen(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-100 flex items-center justify-between font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <BookmarkIcon /> {t.saved}
                    </span>
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                      {savedTrips.length}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Right Controls: 3-Mode Theme Switcher, All 22 Indian Languages, Currency, Wishlist, Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 3-Mode Theme Pill Switcher (Ivory | Midnight | Sanctuary) */}
            <div className="hidden md:flex items-center p-1 rounded-full bg-black/25 border border-white/15">
              {Object.values(THEMES).map((th) => (
                <button
                  key={th.id}
                  onClick={() => setThemeKey(th.id)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 transition-all ${
                    themeKey === th.id
                      ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 shadow-sm'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span>{th.icon}</span>
                  <span>{th.label}</span>
                </button>
              ))}
            </div>

            {/* All 22 Indian Scheduled Languages + English Selector */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen((o) => !o)}
                title="Select from English + All 22 Official Indian Languages"
                className="px-2.5 py-1.5 rounded-full text-xs font-semibold border border-current/20 hover:border-amber-400/60 flex items-center gap-1.5 transition"
              >
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span className="max-w-[76px] truncate">{currentLang.native}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white text-[#102A43] shadow-2xl border border-slate-200 p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      22 Indian Languages + English
                    </span>
                    <button onClick={() => setLangMenuOpen(false)} className="text-slate-400 hover:text-slate-700">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="relative mb-2">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={langSearch}
                      onChange={(e) => setLangSearch(e.target.value)}
                      placeholder="Search Hindi, Tamil, Bengali, Kannada..."
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-100 border border-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto grid grid-cols-1 gap-1 pr-1">
                    {filteredLanguages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLangCode(lang.code);
                          setLangMenuOpen(false);
                          setLangSearch('');
                          showToast(`Language switched to ${lang.name} (${lang.native})`, 'success');
                        }}
                        className={`px-3 py-2 rounded-xl text-left flex items-center justify-between text-xs transition ${
                          langCode === lang.code
                            ? 'bg-emerald-900 text-amber-300 font-bold'
                            : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <div>
                          <span className="text-sm font-semibold block">{lang.native}</span>
                          <span className="text-[11px] opacity-75">{lang.name} • {lang.region}</span>
                        </div>
                        {langCode === lang.code && <Check className="w-4 h-4 text-amber-400" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Currency Switcher */}
            <select
              aria-label="Currency Selector"
              value={currencyCode}
              onChange={(e) => {
                setCurrencyCode(e.target.value);
                showToast(`Currency updated to ${e.target.value}`, 'info');
              }}
              className="px-2.5 py-1.5 rounded-full text-xs font-semibold bg-transparent border border-current/20 hover:border-amber-400/60 focus:outline-none cursor-pointer"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="text-slate-900 bg-white">
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>

            {/* Wishlist Heart Button with Live Counter Badge */}
            <button
              onClick={() => setWishlistOpen(true)}
              aria-label="Wishlist"
              className="relative p-2 rounded-full border border-current/20 hover:border-amber-400/60 transition"
            >
              <Heart className={`w-4 h-4 ${wishlist.length > 0 ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-[#09231E] text-[10px] font-extrabold flex items-center justify-center">
                {wishlist.length}
              </span>
            </button>

            {/* User Auth / Profile */}
            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActivePage('saved')}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/40 flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline max-w-[80px] truncate">{user.name}</span>
                </button>
                <button
                  onClick={() => {
                    setUser(null);
                    showToast('Signed out successfully.', 'info');
                  }}
                  title="Logout"
                  className="p-2 rounded-full border border-current/20 hover:text-rose-400"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setAuthMode('signin');
                    setAuthModalOpen(true);
                  }}
                  className="hidden sm:inline-block px-3 py-1.5 rounded-full text-xs font-semibold border border-current/25 hover:border-amber-400/60 transition"
                >
                  {t.signIn}
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthModalOpen(true);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs transition ${theme.accentBtn}`}
                >
                  {t.signUp}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Bottom-of-Header Navigation Strip */}
        <div className="lg:hidden flex items-center justify-between px-3 py-2 border-t border-current/10 overflow-x-auto gap-2 text-xs">
          {[
            { id: 'home', label: t.home },
            { id: 'destinations', label: t.destinations },
            { id: 'explorer', label: '3D Explorer' },
            { id: 'hotels', label: t.hotels },
            { id: 'experiences', label: 'Experiences' },
            { id: 'gallery', label: 'Gallery' },
            { id: 'planner', label: t.planner },
            { id: 'budget', label: t.budget },
            { id: 'saved', label: `${t.saved} (${savedTrips.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActivePage(tab.id)}
              className={`px-3 py-1 rounded-full whitespace-nowrap font-medium ${
                activePage === tab.id ? theme.activeTab : 'opacity-80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ====================================================================
          PAGE 1: LUXURY BOUTIQUE HOMEPAGE
         ==================================================================== */}
      {activePage === 'home' && (
        <main>
          {/* FULL-BLEED TAJ MAHAL HERO SECTION */}
          <section className="relative min-h-[600px] sm:min-h-[660px] flex items-center justify-center overflow-hidden">
            {/* Architectural Taj Mahal Backdrop */}
            <img
              src="https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=2000&q=85"
              alt="Taj Mahal Agra Incredible India"
              className="absolute inset-0 w-full h-full object-cover object-center scale-105"
            />
            {/* Deep Emerald / Navy Vignette Overlay */}
            <div className={`absolute inset-0 bg-gradient-to-b ${theme.heroOverlay}`} />

            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center text-white">
              {/* Official Portal Pill Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase mb-6 shadow-lg">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.badge}</span>
              </div>

              {/* Grand Editorial Serif Heading */}
              <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-wide uppercase drop-shadow-md mb-3">
                {t.heroTitle}
              </h1>
              <p className="text-xs sm:text-sm md:text-base tracking-[0.28em] uppercase text-amber-200/95 font-medium mb-10">
                {t.heroSub}
              </p>

              {/* Integrated Glassmorphic Booking & AI Trip Search Pill Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const dest = heroSearch.destination.trim() || 'Agra & Taj Mahal';
                  setPlannerForm((prev) => ({
                    ...prev,
                    destination: dest,
                    departureDate: heroSearch.checkIn,
                    returnDate: heroSearch.checkOut,
                    travellers: heroSearch.guests,
                  }));
                  handleGenerateItinerary();
                }}
                className={`max-w-5xl mx-auto rounded-3xl lg:rounded-full p-3 sm:p-4 backdrop-blur-xl border shadow-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center text-left ${theme.searchBarBg}`}
              >
                {/* Destination Input + Voice Search */}
                <div className="lg:col-span-4 px-3 py-1.5 border-b sm:border-b-0 lg:border-r border-current/15">
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-amber-400 mb-1">
                    {t.destLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                    <input
                      type="text"
                      value={heroSearch.destination}
                      onChange={(e) => setHeroSearch({ ...heroSearch, destination: e.target.value })}
                      placeholder={t.destPlaceholder}
                      className="w-full bg-transparent text-sm font-medium focus:outline-none placeholder:opacity-65"
                    />
                    <button
                      type="button"
                      onClick={() => handleVoiceSearch('hero')}
                      aria-label={isListening && listeningTarget === 'hero' ? 'Stop voice search' : `Voice search in ${currentLang.name}`}
                      aria-pressed={isListening && listeningTarget === 'hero'}
                      title={isListening && listeningTarget === 'hero' ? 'Stop listening' : `Voice Search in ${currentLang.name}`}
                      className={`p-1.5 rounded-full transition ${
                        isListening && listeningTarget === 'hero'
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'hover:bg-white/10 text-amber-300'
                      }`}
                    >
                      {isListening && listeningTarget === 'hero' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Check-In Date */}
                <div className="lg:col-span-2 px-3 py-1.5 border-b sm:border-b-0 lg:border-r border-current/15">
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-amber-400 mb-1">
                    {t.checkIn}
                  </label>
                  <input
                    type="date"
                    value={heroSearch.checkIn}
                    onChange={(e) => setHeroSearch({ ...heroSearch, checkIn: e.target.value })}
                    className="w-full bg-transparent text-xs sm:text-sm font-medium focus:outline-none"
                  />
                </div>

                {/* Check-Out Date */}
                <div className="lg:col-span-2 px-3 py-1.5 border-b sm:border-b-0 lg:border-r border-current/15">
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-amber-400 mb-1">
                    {t.checkOut}
                  </label>
                  <input
                    type="date"
                    value={heroSearch.checkOut}
                    onChange={(e) => setHeroSearch({ ...heroSearch, checkOut: e.target.value })}
                    className="w-full bg-transparent text-xs sm:text-sm font-medium focus:outline-none"
                  />
                </div>

                {/* Guests Selector */}
                <div className="lg:col-span-2 px-3 py-1.5">
                  <label className="block text-[10px] font-bold tracking-widest uppercase text-amber-400 mb-1">
                    {t.guests}
                  </label>
                  <select
                    value={heroSearch.guests}
                    onChange={(e) => setHeroSearch({ ...heroSearch, guests: Number(e.target.value) })}
                    className="w-full bg-transparent text-sm font-medium focus:outline-none cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                      <option key={num} value={num} className="text-slate-900 bg-white">
                        {num} {t.guestsCount}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Explore Stays & Plan CTA */}
                <div className="lg:col-span-2">
                  <button
                    type="submit"
                    className={`w-full py-3.5 px-4 rounded-2xl lg:rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 transition ${theme.accentBtn}`}
                  >
                    <Search className="w-4 h-4 shrink-0" />
                    <span className="truncate">{t.exploreBtn}</span>
                  </button>
                </div>
              </form>

              {/* Quick Language & Theme Bar for Mobile/Instant Access */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="opacity-80">Popular Languages:</span>
                {['en', 'hi', 'kn', 'ta', 'te', 'bn', 'mr', 'ml', 'gu', 'pa'].map((code) => {
                  const l = INDIAN_LANGUAGES.find((x) => x.code === code);
                  return (
                    <button
                      key={code}
                      onClick={() => setLangCode(code)}
                      className={`px-2.5 py-1 rounded-full border transition ${
                        langCode === code
                          ? 'bg-amber-400 text-[#09231E] border-amber-400 font-bold'
                          : 'bg-white/10 border-white/20 hover:bg-white/20'
                      }`}
                    >
                      {l.native}
                    </button>
                  );
                })}
                <button
                  onClick={() => setLangMenuOpen(true)}
                  className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-semibold"
                >
                  +13 More Indian Languages
                </button>
              </div>
            </div>
          </section>

          {/* POPULAR & TRENDING DESTINATIONS SECTION */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${theme.badgePill}`}>
                  Handcrafted Journeys
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold">
                  {t.featuredTitle}
                </h2>
              </div>
              <button
                onClick={() => setActivePage('destinations')}
                className="text-sm font-semibold text-amber-600 hover:text-amber-500 flex items-center gap-1"
              >
                Explore All Destinations <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {DESTINATIONS_DATA.slice(0, 4).map((dest) => (
                <div
                  key={dest.id}
                  className={`group rounded-3xl overflow-hidden border shadow-md hover:shadow-xl transition-all duration-300 flex flex-col ${theme.cardBg}`}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#09231E]/85 text-amber-300 backdrop-blur-sm">
                      {dest.tag}
                    </span>
                    <button
                      onClick={() =>
                        toggleWishlist({
                          id: dest.id,
                          type: 'destination',
                          title: dest.name,
                          subtitle: `${dest.region}, ${dest.country}`,
                          priceInr: dest.avgCostInr,
                          image: dest.image
                        })
                      }
                      className="absolute top-3 right-3 p-2 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition"
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted(dest.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs opacity-75 mb-1">
                        <span>{dest.region}, {dest.country}</span>
                        <span className="flex items-center gap-1 font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400" /> {dest.rating}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-bold mb-2">{dest.name}</h3>
                      <p className={`text-xs line-clamp-2 mb-4 ${theme.subText}`}>{dest.description}</p>
                    </div>
                    <div className="pt-3 border-t border-current/10 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] uppercase opacity-70">Est. Trip</span>
                        <span className="font-bold text-sm">{formatMoney(dest.avgCostInr)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openInExplorer(dest.id || dest.name)}
                          className="px-2.5 py-2 rounded-xl text-xs font-semibold border border-current/20 hover:border-amber-400 flex items-center gap-1 transition"
                          title="Explore in 3D"
                        >
                          <Navigation className="w-3 h-3" /> 3D
                        </button>
                        <button
                          onClick={() => {
                            setPlannerForm((p) => ({ ...p, destination: dest.name }));
                            setActivePage('planner');
                          }}
                          className={`px-3 py-2 rounded-xl text-xs ${theme.accentBtn}`}
                        >
                          Plan with AI
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FEATURED BOUTIQUE HOTELS & SANCTUARY STAYS */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 ${theme.badgePill}`}>
                  Boutique Hospitality
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold">
                  Royal Palaces & Sanctuary Stays
                </h2>
              </div>
              <button
                onClick={() => setActivePage('hotels')}
                className="text-sm font-semibold text-amber-600 hover:text-amber-500 flex items-center gap-1"
              >
                View All Stays <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOTELS_DATA.slice(0, 3).map((hotel) => (
                <div
                  key={hotel.id}
                  className={`rounded-3xl overflow-hidden border shadow-md hover:shadow-xl transition-all ${theme.cardBg}`}
                >
                  <div className="relative h-60">
                    <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#09231E]/85 text-emerald-300">
                      {hotel.category}
                    </span>
                    <button
                      onClick={() =>
                        toggleWishlist({
                          id: hotel.id,
                          type: 'hotel',
                          title: hotel.name,
                          subtitle: hotel.city,
                          priceInr: hotel.pricePerNightInr,
                          image: hotel.image
                        })
                      }
                      className="absolute top-3 right-3 p-2 rounded-full bg-black/45 text-white"
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted(hotel.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-amber-600 uppercase tracking-wider">{hotel.city}</span>
                      <span className="flex items-center gap-1 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {hotel.rating} ({hotel.reviews})
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-bold mb-2">{hotel.name}</h3>
                    <p className={`text-xs mb-4 ${theme.subText}`}>{hotel.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {hotel.perks.slice(0, 3).map((perk) => (
                        <span key={perk} className="px-2.5 py-0.5 rounded-full text-[11px] bg-current/5 border border-current/10">
                          {perk}
                        </span>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-current/10 flex items-center justify-between">
                      <div>
                        <span className="text-lg font-extrabold">{formatMoney(hotel.pricePerNightInr)}</span>
                        <span className="text-xs opacity-70"> / night</span>
                      </div>
                      <button
                        onClick={() => {
                          setPlannerForm((p) => ({ ...p, destination: hotel.city, accommodation: hotel.name }));
                          setActivePage('planner');
                        }}
                        className={`px-4 py-2 rounded-xl text-xs ${theme.accentBtn}`}
                      >
                        Include in Trip
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* PHOTO GALLERY & DESTINATION MEMORIES */}
          <PhotoGallery
            theme={theme}
            memories={galleryMemories}
            onAddMemory={handleAddGalleryMemory}
            onDeleteMemory={handleDeleteGalleryMemory}
            onToggleLike={handleToggleGalleryLike}
            onPlanDestination={handlePlanFromGallery}
            showToast={showToast}
            user={user}
            mode="preview"
            onOpenFullGallery={() => {
              setActivePage('gallery');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* WHY CHOOSE TRAVELMATE AI */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
            <div className={`rounded-3xl p-8 sm:p-12 border ${theme.cardBg}`}>
              <div className="text-center max-w-2xl mx-auto mb-10">
                <h2 className="font-serif text-3xl font-bold mb-3">{t.whyTitle}</h2>
                <p className={`text-sm ${theme.subText}`}>
                  Combining Google Gemini intelligence, live meteorology, interactive budget analytics, and all 22 official Indian scheduled languages.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    icon: Sparkles,
                    title: 'Gemini AI Itineraries',
                    desc: 'Tailored morning-to-evening schedules balanced to your exact budget and pace.'
                  },
                  {
                    icon: Globe,
                    title: '22 Indian Languages',
                    desc: 'Full UI, voice search, and AI itineraries in Hindi, Kannada, Tamil, Bengali, Marathi & 17 more.'
                  },
                  {
                    icon: CloudSun,
                    title: 'Live Open-Meteo Weather',
                    desc: 'Real-time destination temperature, humidity, and forecast data before you pack.'
                  },
                  {
                    icon: Shield,
                    title: 'Curated Boutique Stays',
                    desc: 'Handpicked heritage palaces, eco-sanctuaries, and verified luxury retreats.'
                  }
                ].map((feat, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-current/5 border border-current/10">
                    <div className="w-11 h-11 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center mb-4">
                      <feat.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base mb-1.5">{feat.title}</h3>
                    <p className={`text-xs leading-relaxed ${theme.subText}`}>{feat.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ====================================================================
          PAGE 1B: TRAVELLER PHOTO GALLERY & MEMORIES
         ==================================================================== */}
      {activePage === 'gallery' && (
        <PhotoGallery
          theme={theme}
          memories={galleryMemories}
          onAddMemory={handleAddGalleryMemory}
          onDeleteMemory={handleDeleteGalleryMemory}
          onToggleLike={handleToggleGalleryLike}
          onPlanDestination={handlePlanFromGallery}
          showToast={showToast}
          user={user}
          mode="full"
        />
      )}

      {/* ====================================================================
          PAGE 1C: TRAVELMATE 3D EXPLORER
         ==================================================================== */}
      {activePage === 'explorer' && (
        <TravelMateExplorer
          theme={theme}
          initialDestinationId={explorerDestId}
          languageName={currentLang.name}
          languageNative={currentLang.native}
          wishlistIds={wishlistIds}
          selectedItineraryItems={selectedItineraryItems}
          onToggleWishlistItem={toggleWishlist}
          onToggleItineraryItem={handleToggleItineraryItem}
          onSendToPlanner={handleSendExplorerToPlanner}
          onContextChange={setExplorerContext}
          onAskConcierge={handleAskConciergeFromExplorer}
          showToast={showToast}
          formatMoney={formatMoney}
        />
      )}

      {/* ====================================================================
          PAGE 1D: LOCAL FOOD, MARKETS & CULTURAL EXPERIENCES
         ==================================================================== */}
      {activePage === 'experiences' && (
        <LocalExperiencesPage
          theme={theme}
          wishlistIds={wishlistIds}
          selectedItineraryItems={selectedItineraryItems}
          onToggleWishlistItem={toggleWishlist}
          onToggleItineraryItem={handleToggleItineraryItem}
          onOpenInExplorer={openInExplorer}
        />
      )}

      {/* ====================================================================
          PAGE 2: AI TRAVEL PLANNER & DAY-WISE ITINERARY GENERATOR
         ==================================================================== */}
      {activePage === 'planner' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN: DETAILED TRAVEL INPUT FORM */}
            <div className="lg:col-span-5">
              <div className={`rounded-3xl p-6 sm:p-8 border shadow-lg ${theme.cardBg}`}>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase mb-1 ${theme.badgePill}`}>
                      Gemini AI Architect
                    </span>
                    <h2 className="font-serif text-2xl font-bold">{t.planner}</h2>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-600">
                    Output: {currentLang.native}
                  </span>
                </div>

                <form onSubmit={handleGenerateItinerary} className="space-y-4">
                  {/* Destination + Voice */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1">Destination</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={plannerForm.destination}
                        onChange={(e) => setPlannerForm({ ...plannerForm, destination: e.target.value })}
                        placeholder="e.g., Udaipur, Munnar, Kyoto, Hampi"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => handleVoiceSearch('planner')}
                        aria-label={isListening && listeningTarget === 'planner' ? 'Stop voice input' : 'Speak destination'}
                        aria-pressed={isListening && listeningTarget === 'planner'}
                        className={`px-3 rounded-xl border flex items-center justify-center transition ${
                          isListening && listeningTarget === 'planner'
                            ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                            : 'border-current/20 hover:border-amber-400'
                        }`}
                        title={isListening && listeningTarget === 'planner' ? 'Stop listening' : `Speak Destination (${currentLang.name})`}
                      >
                        {isListening && listeningTarget === 'planner' ? (
                          <MicOff className="w-4 h-4" />
                        ) : (
                          <Mic className="w-4 h-4 text-amber-500" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Starting Location */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1">Starting Location</label>
                    <input
                      type="text"
                      required
                      value={plannerForm.origin}
                      onChange={(e) => setPlannerForm({ ...plannerForm, origin: e.target.value })}
                      placeholder="e.g., Bengaluru, Mumbai, Delhi"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                    />
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Departure Date</label>
                      <input
                        type="date"
                        required
                        value={plannerForm.departureDate}
                        onChange={(e) => setPlannerForm({ ...plannerForm, departureDate: e.target.value })}
                        className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm ${theme.inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Return Date</label>
                      <input
                        type="date"
                        required
                        value={plannerForm.returnDate}
                        onChange={(e) => setPlannerForm({ ...plannerForm, returnDate: e.target.value })}
                        className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm ${theme.inputBg}`}
                      />
                    </div>
                  </div>

                  {/* Travellers & Budget in INR */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Travellers</label>
                      <input
                        type="number"
                        min="1"
                        max="25"
                        value={plannerForm.travellers}
                        onChange={(e) => setPlannerForm({ ...plannerForm, travellers: Number(e.target.value) })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">
                        Total Budget (INR)
                      </label>
                      <input
                        type="number"
                        min="2000"
                        step="1000"
                        value={plannerForm.budgetInr}
                        onChange={(e) => setPlannerForm({ ...plannerForm, budgetInr: Number(e.target.value) })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                      />
                      <span className="text-[11px] opacity-75">≈ {formatMoney(plannerForm.budgetInr)}</span>
                    </div>
                  </div>

                  {/* Travel Style */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Travel Style</label>
                    <div className="flex flex-wrap gap-1.5">
                      {['Adventure', 'Relaxation', 'Family', 'Romantic', 'Cultural'].map((style) => (
                        <button
                          type="button"
                          key={style}
                          onClick={() => setPlannerForm({ ...plannerForm, travelStyle: style })}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                            plannerForm.travelStyle === style
                              ? 'bg-amber-400 text-[#09231E] border-amber-400'
                              : 'border-current/20 opacity-80 hover:opacity-100'
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interests Multi-Select */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">Interests</label>
                    <div className="flex flex-wrap gap-1.5">
                      {['Nature', 'Food', 'Shopping', 'History', 'Temples', 'Beaches', 'Mountains'].map((interest) => {
                        const active = plannerForm.interests.includes(interest);
                        return (
                          <button
                            type="button"
                            key={interest}
                            onClick={() =>
                              setPlannerForm((p) => ({
                                ...p,
                                interests: active
                                  ? p.interests.filter((i) => i !== interest)
                                  : [...p.interests, interest]
                              }))
                            }
                            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                              active
                                ? 'bg-emerald-700 text-white border-emerald-600'
                                : 'border-current/20 opacity-75 hover:opacity-100'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {interest}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Queued Landmarks & Experiences from 3D Explorer */}
                  {selectedItineraryItems.length > 0 && (
                    <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/5">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                          Must-Include Places ({selectedItineraryItems.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedItineraryItems([])}
                          className="text-[11px] underline opacity-75 hover:opacity-100"
                        >
                          Clear
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedItineraryItems.map((item) => (
                          <button
                            type="button"
                            key={item}
                            onClick={() => handleToggleItineraryItem(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-400/20 border border-amber-400/40"
                            title="Remove from itinerary queue"
                          >
                            {item} <X className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Transportation & Accommodation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Transport</label>
                      <select
                        value={plannerForm.transport}
                        onChange={(e) => setPlannerForm({ ...plannerForm, transport: e.target.value })}
                        className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm ${theme.inputBg}`}
                      >
                        <option>Flight + Private Cab</option>
                        <option>Vande Bharat / Express Train</option>
                        <option>Self-Drive Luxury SUV</option>
                        <option>Public Transit & Metro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Accommodation</label>
                      <select
                        value={plannerForm.accommodation}
                        onChange={(e) => setPlannerForm({ ...plannerForm, accommodation: e.target.value })}
                        className={`w-full px-3 py-2.5 rounded-xl border text-xs sm:text-sm ${theme.inputBg}`}
                      >
                        <option>Boutique Heritage Hotel</option>
                        <option>5-Star Luxury Palace Resort</option>
                        <option>Eco-Sanctuary Villa</option>
                        <option>Smart Budget Homestay</option>
                      </select>
                    </div>
                  </div>

                  {/* Generate Button */}
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className={`w-full py-3.5 rounded-2xl text-sm flex items-center justify-center gap-2 transition ${theme.accentBtn} disabled:opacity-60`}
                  >
                    <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                    <span>{isGenerating ? t.generating : t.generateBtn}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT COLUMN: GENERATED ITINERARY, LIVE WEATHER, INTERACTIVE ROUTE & ACTIONS */}
            <div className="lg:col-span-7 space-y-6">
              {isGenerating && (
                <div className={`rounded-3xl p-12 border text-center ${theme.cardBg}`}>
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
                  <h3 className="font-serif text-2xl font-bold mb-2">{t.generating}</h3>
                  <p className={`text-sm ${theme.subText}`}>
                    Curating routes, local delicacies, and day-by-day experiences in {currentLang.name} ({currentLang.native})...
                  </p>
                </div>
              )}

              {!isGenerating && !generatedItinerary && (
                <div className={`rounded-3xl p-10 border text-center ${theme.cardBg}`}>
                  <Compass className="w-14 h-14 mx-auto text-amber-500 mb-4" />
                  <h3 className="font-serif text-2xl font-bold mb-2">Ready to Craft Your Next Journey</h3>
                  <p className={`text-sm max-w-md mx-auto mb-6 ${theme.subText}`}>
                    Configure your destination, dates, INR budget, and interests on the left, then click "{t.generateBtn}" to receive a personalized schedule in {currentLang.native}.
                  </p>
                  <button
                    onClick={() => handleGenerateItinerary()}
                    className={`px-6 py-3 rounded-2xl text-sm ${theme.accentBtn}`}
                  >
                    Generate Sample {plannerForm.destination} Trip
                  </button>
                </div>
              )}

              {!isGenerating && generatedItinerary && (
                <>
                  {/* Itinerary Header & Action Toolbar */}
                  <div className={`rounded-3xl p-6 sm:p-8 border shadow-lg ${theme.cardBg}`}>
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                      <div>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${theme.badgePill}`}>
                          {generatedItinerary.days?.length || 1} Days • {plannerForm.travellers} Travellers • {currentLang.native}
                        </span>
                        <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                          {generatedItinerary.tripTitle}
                        </h2>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs uppercase opacity-70">Total Estimated Cost</span>
                        <span className="text-2xl font-extrabold text-amber-500">
                          {formatMoney(generatedItinerary.totalEstimatedInr)}
                        </span>
                      </div>
                    </div>

                    <p className={`text-sm leading-relaxed mb-6 ${theme.subText}`}>
                      {generatedItinerary.overview}
                    </p>

                    {/* Action Buttons: Save, Share, Print PDF, View Budget Chart */}
                    <div className="flex flex-wrap gap-2.5 pt-4 border-t border-current/10">
                      <button
                        onClick={handleSaveTrip}
                        className={`px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 ${theme.accentBtn}`}
                      >
                        <Check className="w-4 h-4" /> Save Trip
                      </button>
                      <button
                        onClick={() => handleShareTrip(generatedItinerary)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-current/20 hover:border-amber-400 flex items-center gap-1.5"
                      >
                        <Share2 className="w-4 h-4" /> Share Itinerary
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-current/20 hover:border-amber-400 flex items-center gap-1.5"
                      >
                        <Download className="w-4 h-4" /> Download / Print PDF
                      </button>
                      <button
                        onClick={() => setActivePage('budget')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-current/20 hover:border-amber-400 flex items-center gap-1.5"
                      >
                        <PieChartIcon className="w-4 h-4" /> Budget Breakdown
                      </button>
                    </div>
                  </div>

                  {/* Live Weather & Interactive Destination Map Card */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Live Open-Meteo Weather */}
                    <div className={`rounded-3xl p-5 border ${theme.cardBg}`}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                          <CloudSun className="w-4 h-4" /> Live Destination Weather
                        </span>
                        <span className="text-[10px] opacity-65">Open-Meteo Live</span>
                      </div>
                      {weatherInfo ? (
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-bold text-base">{weatherInfo.city}</h4>
                            <p className="text-3xl font-extrabold mt-1">{weatherInfo.temp}°C</p>
                            <p className="text-xs opacity-75">
                              H: {weatherInfo.max}°C • L: {weatherInfo.min}°C
                            </p>
                          </div>
                          <div className="space-y-1.5 text-xs">
                            <div className="flex items-center gap-1.5">
                              <Droplets className="w-3.5 h-3.5 text-sky-400" /> Humidity: {weatherInfo.humidity}%
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Wind className="w-3.5 h-3.5 text-emerald-400" /> Wind: {weatherInfo.wind} km/h
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className={`text-xs ${theme.subText}`}>
                          Live weather updates automatically when you generate a destination itinerary.
                        </p>
                      )}
                    </div>

                    {/* Interactive Route & Map Launch Card */}
                    <div className={`rounded-3xl p-5 border flex flex-col justify-between ${theme.cardBg}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5">
                          <Navigation className="w-4 h-4" /> Recommended Route
                        </span>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(plannerForm.origin)}&destination=${encodeURIComponent(plannerForm.destination)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-amber-500 hover:underline flex items-center gap-1"
                        >
                          Open Google Maps <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <p className="text-xs font-medium mb-2">
                        {plannerForm.origin} → {plannerForm.destination}
                      </p>
                      <p className={`text-xs ${theme.subText}`}>{generatedItinerary.transportAdvice}</p>
                    </div>
                  </div>

                  {/* Day-by-Day Timeline Schedule */}
                  <div className="space-y-4">
                    {generatedItinerary.days?.map((day) => (
                      <div key={day.dayNumber} className={`rounded-3xl p-6 border shadow-sm ${theme.cardBg}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-current/10">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-full bg-amber-400 text-[#09231E] font-extrabold text-sm flex items-center justify-center">
                              D{day.dayNumber}
                            </span>
                            <h3 className="font-serif text-lg sm:text-xl font-bold">{day.theme}</h3>
                          </div>
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-current/5">
                            Est: {formatMoney(day.estimatedDayCostInr)}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                            <span className="block text-[11px] font-bold uppercase text-amber-600 mb-1">
                              🌅 Morning
                            </span>
                            <p className="leading-relaxed">{day.morning}</p>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20">
                            <span className="block text-[11px] font-bold uppercase text-sky-600 mb-1">
                              ☀️ Afternoon
                            </span>
                            <p className="leading-relaxed">{day.afternoon}</p>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                            <span className="block text-[11px] font-bold uppercase text-emerald-600 mb-1">
                              🌙 Evening
                            </span>
                            <p className="leading-relaxed">{day.evening}</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-current/10 flex items-center gap-2 text-xs">
                          <Utensils className="w-4 h-4 text-amber-500 shrink-0" />
                          <span className="font-bold">Local Culinary Highlight:</span>
                          <span className={theme.subText}>{day.localFood}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Stays & Travel Tips */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`rounded-3xl p-6 border ${theme.cardBg}`}>
                      <h4 className="font-serif text-lg font-bold mb-3 flex items-center gap-2">
                        <Hotel className="w-4 h-4 text-amber-500" /> Recommended Stays
                      </h4>
                      <ul className="space-y-2 text-xs sm:text-sm">
                        {generatedItinerary.recommendedStays?.map((stay, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>{stay}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={`rounded-3xl p-6 border ${theme.cardBg}`}>
                      <h4 className="font-serif text-lg font-bold mb-3 flex items-center gap-2">
                        <Info className="w-4 h-4 text-amber-500" /> Smart Travel Tips
                      </h4>
                      <ul className="space-y-2 text-xs sm:text-sm">
                        {generatedItinerary.travelTips?.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ====================================================================
          PAGE 3: DESTINATION EXPLORER (INDIAN & INTERNATIONAL)
         ==================================================================== */}
      {activePage === 'destinations' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold mb-1">Destination Explorer</h1>
              <p className={`text-sm ${theme.subText}`}>
                Discover Incredible India and iconic international sanctuaries with live currency estimates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'India', 'International'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setDestFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    destFilter === cat ? theme.accentBtn : 'border border-current/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-60" />
                <input
                  type="text"
                  value={destQuery}
                  onChange={(e) => setDestQuery(e.target.value)}
                  placeholder="Filter city or country..."
                  className={`pl-9 pr-3 py-2 rounded-full text-xs border ${theme.inputBg}`}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.map((dest) => (
              <div key={dest.id} className={`rounded-3xl overflow-hidden border shadow-md flex flex-col ${theme.cardBg}`}>
                <div className="relative h-60">
                  <img src={dest.image} alt={dest.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-[#09231E]/85 text-amber-300">
                    {dest.country} • Best: {dest.bestTime}
                  </span>
                  <button
                    onClick={() =>
                      toggleWishlist({
                        id: dest.id,
                        type: 'destination',
                        title: dest.name,
                        subtitle: `${dest.region}, ${dest.country}`,
                        priceInr: dest.avgCostInr,
                        image: dest.image
                      })
                    }
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/45 text-white"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted(dest.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-amber-600">{dest.region}</span>
                      <span className="font-bold flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {dest.rating}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold mb-2">{dest.name}</h3>
                    <p className={`text-xs mb-4 ${theme.subText}`}>{dest.description}</p>
                    <div className="mb-4">
                      <span className="block text-[10px] font-bold uppercase tracking-wider opacity-70 mb-1.5">
                        Must-Visit Attractions
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {dest.attractions.map((a) => (
                          <span key={a} className="px-2.5 py-0.5 rounded-full text-[11px] bg-current/5 border border-current/10">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-current/10 flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[10px] uppercase opacity-70">Est. Package</span>
                      <span className="text-base font-extrabold">{formatMoney(dest.avgCostInr)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openInExplorer(dest.id || dest.name)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold border border-current/20 hover:border-amber-400 flex items-center gap-1 transition"
                      >
                        <Navigation className="w-3.5 h-3.5" /> Explore in 3D
                      </button>
                      <button
                        onClick={() => {
                          setPlannerForm((p) => ({ ...p, destination: dest.name, budgetInr: dest.avgCostInr }));
                          setActivePage('planner');
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs ${theme.accentBtn}`}
                      >
                        Generate AI Plan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ====================================================================
          PAGE 4: HOTELS & BOUTIQUE STAY PORTAL (INSPIRED BY REFERENCE IMAGE)
         ==================================================================== */}
      {activePage === 'hotels' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-2 ${theme.badgePill}`}>
                Boutique Hospitality Collection
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold">Curated Palaces, Resorts & Sanctuaries</h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={hotelCityFilter}
                onChange={(e) => setHotelCityFilter(e.target.value)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${theme.inputBg}`}
              >
                <option value="All">All Cities</option>
                {[...new Set(HOTELS_DATA.map((h) => h.city))].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">Max Rate: {formatMoney(hotelMaxBudgetInr)}/night</span>
                <input
                  type="range"
                  min="15000"
                  max="60000"
                  step="2500"
                  value={hotelMaxBudgetInr}
                  onChange={(e) => setHotelMaxBudgetInr(Number(e.target.value))}
                  className="accent-amber-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => (
              <div key={hotel.id} className={`rounded-3xl overflow-hidden border shadow-md flex flex-col ${theme.cardBg}`}>
                <div className="relative h-60">
                  <img src={hotel.image} alt={hotel.name} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-[#09231E]/85 text-emerald-300">
                    {hotel.category}
                  </span>
                  <button
                    onClick={() =>
                      toggleWishlist({
                        id: hotel.id,
                        type: 'hotel',
                        title: hotel.name,
                        subtitle: hotel.city,
                        priceInr: hotel.pricePerNightInr,
                        image: hotel.image
                      })
                    }
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/45 text-white"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted(hotel.id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold uppercase tracking-wider text-amber-600">{hotel.city}</span>
                      <span className="font-bold flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {hotel.rating} ({hotel.reviews})
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-bold mb-2">{hotel.name}</h3>
                    <p className={`text-xs mb-4 ${theme.subText}`}>{hotel.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {hotel.perks.map((p) => (
                        <span key={p} className="px-2.5 py-0.5 rounded-full text-[11px] bg-current/5 border border-current/10">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-current/10 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold">{formatMoney(hotel.pricePerNightInr)}</span>
                      <span className="text-xs opacity-70"> / night</span>
                    </div>
                    <button
                      onClick={() => {
                        setPlannerForm((p) => ({ ...p, destination: hotel.city, accommodation: hotel.name }));
                        setActivePage('planner');
                        showToast(`Selected ${hotel.name} for your trip plan!`, 'success');
                      }}
                      className={`px-4 py-2 rounded-xl text-xs ${theme.accentBtn}`}
                    >
                      Plan Stay with AI
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ====================================================================
          PAGE 5: INTERACTIVE BUDGET PLANNER & EXPENSE CHARTS
         ==================================================================== */}
      {activePage === 'budget' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="mb-8">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold mb-1">Interactive Travel Budget Planner</h1>
            <p className={`text-sm ${theme.subText}`}>
              Real-time expense distribution in {currency.name} ({currency.symbol} {currency.code}).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Expense Sliders / Cards */}
            <div className={`lg:col-span-5 rounded-3xl p-6 border ${theme.cardBg}`}>
              <h3 className="font-serif text-xl font-bold mb-4">Trip Budget Allocation</h3>
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase mb-1">
                  Total Base Budget (INR): ₹{plannerForm.budgetInr.toLocaleString()} ({formatMoney(plannerForm.budgetInr)})
                </label>
                <input
                  type="range"
                  min="5000"
                  max="300000"
                  step="2500"
                  value={plannerForm.budgetInr}
                  onChange={(e) => setPlannerForm({ ...plannerForm, budgetInr: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>

              <div className="space-y-3">
                {budgetChartData.map((item) => (
                  <div key={item.name} className="p-3.5 rounded-2xl bg-current/5 border border-current/10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm font-semibold">{item.name}</span>
                    </div>
                    <span className="font-extrabold text-sm">
                      {currency.symbol}{item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Charts */}
            <div className={`lg:col-span-7 rounded-3xl p-6 border ${theme.cardBg}`}>
              <h3 className="font-serif text-xl font-bold mb-6">Visual Expense Breakdown ({currency.code})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={budgetChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={4}
                    >
                      {budgetChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => `${currency.symbol}${Number(val).toLocaleString()}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>

                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => `${currency.symbol}${Number(val).toLocaleString()}`} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {budgetChartData.map((entry, index) => (
                        <Cell key={`bar-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ====================================================================
          PAGE 6: SAVED TRIPS VAULT & USER PROFILE DASHBOARD
         ==================================================================== */}
      {activePage === 'saved' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold">Saved Trips & Profile Vault</h1>
              <p className={`text-sm ${theme.subText}`}>
                {user ? `Signed in as ${user.name} (${user.email})` : 'Manage your saved AI itineraries, edit schedules, or export PDFs.'}
              </p>
            </div>
            <button
              onClick={() => setActivePage('planner')}
              className={`px-5 py-2.5 rounded-2xl text-xs flex items-center gap-2 ${theme.accentBtn}`}
            >
              <Plus className="w-4 h-4" /> Create New AI Trip
            </button>
          </div>

          {savedTrips.length === 0 ? (
            <div className={`rounded-3xl p-12 border text-center ${theme.cardBg}`}>
              <Compass className="w-12 h-12 mx-auto text-amber-500 mb-3" />
              <h3 className="font-serif text-2xl font-bold mb-2">No Saved Trips Yet</h3>
              <p className={`text-sm mb-6 ${theme.subText}`}>
                Generate an itinerary in the AI Trip Planner and click "Save Trip" to store it here.
              </p>
              <button
                onClick={() => setActivePage('planner')}
                className={`px-6 py-3 rounded-2xl text-sm ${theme.accentBtn}`}
              >
                Go to AI Trip Planner
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {savedTrips.map((trip) => (
                <div key={trip.id} className={`rounded-3xl p-6 border shadow-md flex flex-col justify-between ${theme.cardBg}`}>
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className={`px-3 py-1 rounded-full font-bold ${theme.badgePill}`}>
                        {trip.days?.length || 1} Days • {trip.destinationName}
                      </span>
                      <span className="font-extrabold text-amber-500 text-base">
                        {formatMoney(trip.totalEstimatedInr)}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold mb-2">{trip.tripTitle}</h3>
                    <p className={`text-xs mb-4 ${theme.subText}`}>{trip.overview}</p>
                  </div>
                  <div className="pt-4 border-t border-current/10 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setGeneratedItinerary(trip);
                        setActivePage('planner');
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs ${theme.accentBtn}`}
                    >
                      View Full Plan
                    </button>
                    <button
                      onClick={() => handleEditTrip(trip)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-current/20 flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleShareTrip(trip)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-current/20 flex items-center gap-1"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Share
                    </button>
                    <button
                      onClick={() => handleDeleteTrip(trip.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-500 border border-rose-500/30 flex items-center gap-1 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ====================================================================
          FOOTER
         ==================================================================== */}
      <footer className={`border-t mt-16 py-12 ${theme.navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Compass className="w-5 h-5 text-amber-400" />
              <span className="font-serif text-lg font-bold">{t.brand}</span>
            </div>
            <p className="opacity-80 max-w-md leading-relaxed">
              Official AI-Powered Tourism & Boutique Hospitality Portal. Supporting English and all 22 Eighth Schedule Indian languages with Google Gemini AI and live meteorological intelligence.
            </p>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider text-amber-400 mb-3">Navigation</h4>
            <ul className="space-y-2 opacity-85">
              <li><button onClick={() => setActivePage('home')}>{t.home}</button></li>
              <li><button onClick={() => setActivePage('destinations')}>{t.destinations}</button></li>
              <li><button onClick={() => setActivePage('explorer')}>3D Explorer</button></li>
              <li><button onClick={() => setActivePage('hotels')}>{t.hotels}</button></li>
              <li><button onClick={() => setActivePage('experiences')}>Local Experiences</button></li>
              <li><button onClick={() => setActivePage('gallery')}>Gallery</button></li>
              <li><button onClick={() => setActivePage('planner')}>{t.planner}</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold uppercase tracking-wider text-amber-400 mb-3">22 Indian Languages</h4>
            <p className="opacity-80 leading-relaxed">
              हिन्दी • বাংলা • मराठी • తెలుగు • தமிழ் • ગુજરાતી • اردو • ಕನ್ನಡ • ଓଡ଼ିଆ • മലയാളം • ਪੰਜਾਬੀ • অসমীয়া • मैथिली • ᱥᱟᱱᱛᱟᱲᱤ • कॉशुर • नेपाली • कोंकणी • सिन्धी • डोगरी • ꯃꯩꯇꯩꯂꯣꯟ • बड़ो • संस्कृतम्
            </p>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          WISHLIST DRAWER MODAL
         ==================================================================== */}
      {wishlistOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div className={`w-full max-w-md h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between ${theme.cardBg}`}>
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-current/15">
                <h3 className="font-serif text-2xl font-bold flex items-center gap-2">
                  <Heart className="w-5 h-5 fill-amber-400 text-amber-400" /> {t.wishlist} ({wishlist.length})
                </h3>
                <button onClick={() => setWishlistOpen(false)} className="p-2 rounded-full hover:bg-current/10">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {wishlist.length === 0 ? (
                <p className={`text-sm py-12 text-center ${theme.subText}`}>
                  Your wishlist is empty. Tap the heart icon on any destination or palace stay to save it here!
                </p>
              ) : (
                <div className="space-y-3">
                  {wishlist.map((item) => (
                    <div key={item.id} className="p-3 rounded-2xl border border-current/15 flex items-center gap-3">
                      <img src={item.image} alt={item.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm truncate">{item.title}</h4>
                        <p className="text-xs opacity-70 truncate">{item.subtitle}</p>
                        <p className="text-xs font-extrabold text-amber-500 mt-0.5">{formatMoney(item.priceInr)}</p>
                      </div>
                      <button
                        onClick={() => toggleWishlist(item)}
                        className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setWishlistOpen(false);
                setActivePage('planner');
              }}
              className={`w-full py-3 rounded-2xl text-sm mt-6 ${theme.accentBtn}`}
            >
              Plan Wishlist Trip with AI
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          AUTHENTICATION MODAL (SIGN IN / SIGN UP)
         ==================================================================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-3xl p-6 sm:p-8 border shadow-2xl ${theme.cardBg}`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-2xl font-bold">
                {authMode === 'signin' ? 'Welcome Back to TravelMate' : 'Join TravelMate Boutique'}
              </h3>
              <button onClick={() => setAuthModalOpen(false)} className="p-1.5 rounded-full hover:bg-current/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setUser({
                  name: authForm.name || authForm.email.split('@')[0] || 'Royal Traveller',
                  email: authForm.email
                });
                setAuthModalOpen(false);
                showToast('Signed in to TravelMate AI!', 'success');
              }}
              className="space-y-4"
            >
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    placeholder="Aarav Sharma"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="traveller@travelmate.ai"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${theme.inputBg}`}
                />
              </div>
              <button type="submit" className={`w-full py-3 rounded-2xl text-sm ${theme.accentBtn}`}>
                {authMode === 'signin' ? t.signIn : t.signUp}
              </button>
            </form>

            <div className="mt-4 text-center text-xs">
              <button
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="text-amber-500 font-semibold hover:underline"
              >
                {authMode === 'signin' ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          FLOATING AI TRAVEL CONCIERGE CHATBOT (BOTTOM RIGHT GOLD BUTTON)
         ==================================================================== */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatOpen ? (
          <div className={`w-80 sm:w-96 rounded-3xl border shadow-2xl overflow-hidden flex flex-col ${theme.cardBg}`}>
            <div className="px-4 py-3.5 bg-[#09231E] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <div>
                  <h4 className="font-bold text-sm">{t.chatTitle}</h4>
                  <span className="text-[10px] text-emerald-300">
                    {explorerContext?.landmarkName
                      ? `${explorerContext.landmarkName} • ${currentLang.native}`
                      : explorerContext?.destinationName
                      ? `${explorerContext.destinationName} • ${currentLang.native}`
                      : `Speaking ${currentLang.native}`}
                  </span>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="p-1 hover:bg-white/10 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-72 overflow-y-auto p-4 space-y-3 text-xs">
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-auto bg-amber-400 text-[#09231E] font-medium'
                      : 'bg-current/10'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {isChatLoading && (
                <div className="p-3 rounded-2xl bg-current/10 w-24 animate-pulse">Thinking...</div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendChat} className="p-2.5 border-t border-current/15 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleVoiceSearch('chat')}
                aria-label={isListening && listeningTarget === 'chat' ? 'Stop voice chat' : 'Voice chat input'}
                aria-pressed={isListening && listeningTarget === 'chat'}
                className={`p-2 rounded-full transition ${
                  isListening && listeningTarget === 'chat'
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'hover:bg-current/10 text-amber-500'
                }`}
                title={isListening && listeningTarget === 'chat' ? 'Stop listening' : `Voice Chat (${currentLang.name})`}
              >
                {isListening && listeningTarget === 'chat' ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t.chatPlaceholder}
                className={`flex-1 px-3 py-2 rounded-xl text-xs border focus:outline-none ${theme.inputBg}`}
              />
              <button type="submit" className={`p-2.5 rounded-xl ${theme.accentBtn}`}>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setChatOpen(true)}
            aria-label="Open TravelMate AI Chatbot"
            className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-[#09231E] shadow-2xl flex items-center justify-center hover:scale-105 transition"
          >
            <MessageSquare className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
          </button>
        )}
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-[#09231E] text-white border border-amber-400/40 shadow-2xl text-xs font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

function BookmarkIcon() {
  return <Calendar className="w-4 h-4 text-emerald-600" />;
}