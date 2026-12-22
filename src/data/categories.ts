// Medical equipment categories shown to the customer.
// Edit this file to add/remove categories or example devices.

export type Lang = 'fa' | 'en';

export interface Category {
  id: string;
  icon: string; // emoji keeps things dependency-free; swap for SVGs later if desired
  name: Record<Lang, string>;
  examples: Record<Lang, string[]>;
}

export const categories: Category[] = [
  {
    id: 'home',
    icon: '🏠',
    name: { fa: 'تجهیزات پزشکی خانگی', en: 'Home medical equipment' },
    examples: {
      fa: ['اکسیژن‌ساز خانگی', 'اکسیژن‌ساز پرتابل', 'دستگاه CPAP / APAP', 'دستگاه BiPAP', 'نبولایزر', 'ساکشن خانگی', 'تخت برقی بیمار', 'ویلچر برقی / اسکوتر', 'بالابر بیمار', 'پمپ تشک مواج', 'فشارسنج / پالس اکسیمتر'],
      en: ['Home oxygen concentrator', 'Portable oxygen concentrator', 'CPAP / APAP machine', 'BiPAP machine', 'Nebulizer', 'Home suction unit', 'Home care bed', 'Power wheelchair / scooter', 'Patient lift', 'Pressure mattress pump', 'BP monitor / pulse oximeter'],
    },
  },
  {
    id: 'monitoring',
    icon: '📈',
    name: { fa: 'مانیتورینگ بیمار', en: 'Patient monitoring' },
    examples: {
      fa: ['مانیتور علائم حیاتی', 'پالس اکسیمتر', 'فشارسنج دیجیتال', 'کاپنوگراف', 'مانیتور جنین (NST)'],
      en: ['Vital signs monitor', 'Pulse oximeter', 'Digital BP monitor', 'Capnograph', 'Fetal monitor (CTG)'],
    },
  },
  {
    id: 'respiratory',
    icon: '🫁',
    name: { fa: 'تنفسی', en: 'Respiratory' },
    examples: {
      fa: ['ونتیلاتور', 'دستگاه بیهوشی', 'اکسیژن‌تراپی با جریان بالا (HFNC)', 'ساکشن بیمارستانی', 'اکسیژن‌ساز بیمارستانی', 'اسپیرومتر'],
      en: ['Ventilator', 'Anesthesia machine', 'High-flow oxygen (HFNC)', 'Hospital suction unit', 'Clinical oxygen concentrator', 'Spirometer'],
    },
  },
  {
    id: 'cardiology',
    icon: '❤️',
    name: { fa: 'قلب و الکتروفیزیولوژی', en: 'Cardiology' },
    examples: {
      fa: ['الکتروکاردیوگراف (ECG)', 'دفیبریلاتور / AED', 'هولتر', 'تست ورزش', 'پمپ سرنگ / انفوزیون'],
      en: ['ECG machine', 'Defibrillator / AED', 'Holter monitor', 'Stress test system', 'Syringe / infusion pump'],
    },
  },
  {
    id: 'imaging',
    icon: '🩻',
    name: { fa: 'تصویربرداری و تشخیصی', en: 'Imaging & diagnostics' },
    examples: {
      fa: ['سونوگرافی', 'رادیولوژی / X-ray', 'C-arm', 'نگاتوسکوپ', 'آندوسکوپ'],
      en: ['Ultrasound', 'X-ray unit', 'C-arm', 'X-ray viewer', 'Endoscope'],
    },
  },
  {
    id: 'lab',
    icon: '🧪',
    name: { fa: 'آزمایشگاهی', en: 'Laboratory' },
    examples: {
      fa: ['سانتریفیوژ', 'آنالایزر بیوشیمی', 'سل کانتر (CBC)', 'انکوباتور', 'میکروسکوپ', 'بن‌ماری'],
      en: ['Centrifuge', 'Biochemistry analyzer', 'Hematology analyzer', 'Incubator', 'Microscope', 'Water bath'],
    },
  },
  {
    id: 'sterilization',
    icon: '♨️',
    name: { fa: 'استریلیزاسیون', en: 'Sterilization' },
    examples: {
      fa: ['اتوکلاو', 'فور (هوای گرم)', 'دستگاه شستشوی اولتراسونیک', 'پلاسما استریلایزر'],
      en: ['Autoclave', 'Dry heat sterilizer', 'Ultrasonic cleaner', 'Plasma sterilizer'],
    },
  },
  {
    id: 'surgical',
    icon: '🔪',
    name: { fa: 'اتاق عمل', en: 'Operating room' },
    examples: {
      fa: ['دستگاه الکتروکوتر', 'چراغ سیالیتیک', 'تخت جراحی', 'پمپ ساکشن جراحی', 'گرم‌کن بیمار'],
      en: ['Electrosurgical unit', 'Surgical light', 'Operating table', 'Surgical suction', 'Patient warmer'],
    },
  },
  {
    id: 'rehab',
    icon: '🛏️',
    name: { fa: 'فیزیوتراپی و تخت بیمارستانی', en: 'Physiotherapy & hospital beds' },
    examples: {
      fa: ['دستگاه TENS / الکتروتراپی', 'اولتراسوند درمانی', 'دستگاه کشش (تراکشن)', 'لیزر درمانی', 'تخت برقی بیمارستانی'],
      en: ['TENS / electrotherapy', 'Therapeutic ultrasound', 'Traction unit', 'Therapy laser', 'Electric hospital bed'],
    },
  },
  {
    id: 'dental',
    icon: '🦷',
    name: { fa: 'دندانپزشکی', en: 'Dental' },
    examples: {
      fa: ['یونیت دندانپزشکی', 'کمپرسور دندانپزشکی', 'لایت کیور', 'رادیوگرافی دندان'],
      en: ['Dental chair unit', 'Dental compressor', 'Curing light', 'Dental X-ray'],
    },
  },
  {
    id: 'other',
    icon: '❓',
    name: { fa: 'سایر', en: 'Other' },
    examples: { fa: [], en: [] },
  },
];

export const categoryName = (id: string, lang: Lang) =>
  categories.find((c) => c.id === id)?.name[lang] ?? id;

// Who is sending the request. Helps the technician prioritize.
export const requesterTypes = {
  fa: { home: 'بیمار / منزل', clinic: 'مطب / کلینیک', hospital: 'بیمارستان', lab: 'آزمایشگاه', other: 'سایر' },
  en: { home: 'Patient / home', clinic: 'Clinic / practice', hospital: 'Hospital', lab: 'Laboratory', other: 'Other' },
} as const;
