export type Lang = 'en' | 'ar';

type Dict = Record<string, { en: string; ar: string }>;

export const T: Dict = {
  appName: { en: 'Waqt', ar: 'وقت' },
  tagline: {
    en: 'Meeting times that respect prayer — across cities and time zones.',
    ar: 'مواعيد اجتماعات تحترم الصلاة — بين المدن والمناطق الزمنية.',
  },
  date: { en: 'Date', ar: 'التاريخ' },
  length: { en: 'Meeting length', ar: 'مدة الاجتماع' },
  buffer: { en: 'Prayer window', ar: 'وقت الصلاة المحجوز' },
  minutes: { en: 'min', ar: 'دقيقة' },
  people: { en: 'People', ar: 'الأشخاص' },
  addPerson: { en: 'Add person', ar: 'إضافة شخص' },
  remove: { en: 'Remove', ar: 'حذف' },
  name: { en: 'Name', ar: 'الاسم' },
  city: { en: 'City', ar: 'المدينة' },
  workHours: { en: 'Working hours', ar: 'ساعات العمل' },
  method: { en: 'Calculation method', ar: 'طريقة الحساب' },
  asrShadowLabel: { en: 'Asr shadow', ar: 'ظل العصر' },
  standard: { en: 'Standard (1×)', ar: 'الجمهور (١×)' },
  hanafi: { en: 'Hanafi (2×)', ar: 'الحنفي (٢×)' },
  windows: { en: 'Shared free windows', ar: 'الأوقات المشتركة المتاحة' },
  noWindows: {
    en: 'No shared free window fits this length. Try a shorter meeting or wider working hours.',
    ar: 'لا يوجد وقت مشترك يكفي هذه المدة. جرّب اجتماعاً أقصر أو وسّع ساعات العمل.',
  },
  suggested: { en: 'Suggested times', ar: 'مواعيد مقترحة' },
  copy: { en: 'Copy', ar: 'نسخ' },
  copied: { en: 'Copied', ar: 'تم النسخ' },
  addToCalendar: { en: 'Add to calendar', ar: 'أضف إلى التقويم' },
  shareLink: { en: 'Share this plan', ar: 'شارك هذه الخطة' },
  dayTimeline: { en: 'Day at a glance', ar: 'اليوم في لمحة' },
  prayer: { en: 'Prayer', ar: 'الصلاة' },
  free: { en: 'Free', ar: 'متاح' },
  busy: { en: 'Prayer time', ar: 'وقت صلاة' },
  next: { en: 'Next prayer', ar: 'الصلاة القادمة' },
  in: { en: 'in', ar: 'بعد' },
  hoursShort: { en: 'h', ar: 'س' },
  minutesShort: { en: 'm', ar: 'د' },
  localTime: { en: 'local time', ar: 'بالتوقيت المحلي' },
  checkTime: { en: 'Check a time', ar: 'تحقق من وقت' },
  checkPlaceholder: { en: 'e.g. 14:30', ar: 'مثال ١٤:٣٠' },
  conflict: { en: 'That time collides with a prayer window.', ar: 'هذا الوقت يتعارض مع وقت صلاة.' },
  noConflict: { en: 'Clear — no prayer window in the way.', ar: 'سليم — لا تعارض مع وقت صلاة.' },
  privacy: {
    en: 'Everything runs in your browser. No accounts, no tracking, no server calls.',
    ar: 'كل شيء يعمل داخل متصفحك. بلا حسابات ولا تتبّع ولا اتصال بخادم.',
  },
  cost: { en: 'Runs on the AWS Amplify free tier: $0 per month.', ar: 'يعمل على الطبقة المجانية من AWS Amplify: صفر دولار شهرياً.' },
  fajr: { en: 'Fajr', ar: 'الفجر' },
  sunrise: { en: 'Sunrise', ar: 'الشروق' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
  asr: { en: 'Asr', ar: 'العصر' },
  maghrib: { en: 'Maghrib', ar: 'المغرب' },
  isha: { en: 'Isha', ar: 'العشاء' },
  friday: { en: 'Friday prayer window is blocked too (30 min before Dhuhr, 60 after).', ar: 'وقت صلاة الجمعة محجوز أيضاً (٣٠ دقيقة قبل الظهر و٦٠ بعده).' },
  yourTime: { en: 'shown in', ar: 'بالتوقيت' },
};

export function t(key: keyof typeof T | string, lang: Lang): string {
  const entry = T[key as string];
  return entry ? entry[lang] : String(key);
}
