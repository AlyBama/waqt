export type City = {
  id: string;
  name: { en: string; ar: string };
  country: { en: string; ar: string };
  lat: number;
  lon: number;
  tz: string;
};

// id | English name | Arabic name | country (en) | country (ar) | lat | lon | IANA time zone
const RAW = `
cairo|Cairo|القاهرة|Egypt|مصر|30.0444|31.2357|Africa/Cairo
giza|Giza|الجيزة|Egypt|مصر|30.0131|31.2089|Africa/Cairo
alexandria|Alexandria|الإسكندرية|Egypt|مصر|31.2001|29.9187|Africa/Cairo
mansoura|Mansoura|المنصورة|Egypt|مصر|31.0409|31.3785|Africa/Cairo
aswan|Aswan|أسوان|Egypt|مصر|24.0889|32.8998|Africa/Cairo
riyadh|Riyadh|الرياض|Saudi Arabia|السعودية|24.7136|46.6753|Asia/Riyadh
jeddah|Jeddah|جدة|Saudi Arabia|السعودية|21.4858|39.1925|Asia/Riyadh
makkah|Makkah|مكة المكرمة|Saudi Arabia|السعودية|21.3891|39.8579|Asia/Riyadh
madinah|Madinah|المدينة المنورة|Saudi Arabia|السعودية|24.4672|39.6111|Asia/Riyadh
dammam|Dammam|الدمام|Saudi Arabia|السعودية|26.4207|50.0888|Asia/Riyadh
dubai|Dubai|دبي|UAE|الإمارات|25.2048|55.2708|Asia/Dubai
abudhabi|Abu Dhabi|أبوظبي|UAE|الإمارات|24.4539|54.3773|Asia/Dubai
sharjah|Sharjah|الشارقة|UAE|الإمارات|25.3463|55.4209|Asia/Dubai
doha|Doha|الدوحة|Qatar|قطر|25.2854|51.5310|Asia/Qatar
kuwait|Kuwait City|مدينة الكويت|Kuwait|الكويت|29.3759|47.9774|Asia/Kuwait
manama|Manama|المنامة|Bahrain|البحرين|26.2285|50.5860|Asia/Bahrain
muscat|Muscat|مسقط|Oman|عُمان|23.5880|58.3829|Asia/Muscat
amman|Amman|عمّان|Jordan|الأردن|31.9454|35.9284|Asia/Amman
beirut|Beirut|بيروت|Lebanon|لبنان|33.8938|35.5018|Asia/Beirut
damascus|Damascus|دمشق|Syria|سوريا|33.5138|36.2765|Asia/Damascus
baghdad|Baghdad|بغداد|Iraq|العراق|33.3152|44.3661|Asia/Baghdad
jerusalem|Jerusalem|القدس|Palestine|فلسطين|31.7683|35.2137|Asia/Jerusalem
gaza|Gaza|غزة|Palestine|فلسطين|31.5017|34.4668|Asia/Gaza
istanbul|Istanbul|إسطنبول|Türkiye|تركيا|41.0082|28.9784|Europe/Istanbul
ankara|Ankara|أنقرة|Türkiye|تركيا|39.9334|32.8597|Europe/Istanbul
tehran|Tehran|طهران|Iran|إيران|35.6892|51.3890|Asia/Tehran
karachi|Karachi|كراتشي|Pakistan|باكستان|24.8607|67.0011|Asia/Karachi
lahore|Lahore|لاهور|Pakistan|باكستان|31.5204|74.3587|Asia/Karachi
islamabad|Islamabad|إسلام آباد|Pakistan|باكستان|33.6844|73.0479|Asia/Karachi
dhaka|Dhaka|دكا|Bangladesh|بنغلاديش|23.8103|90.4125|Asia/Dhaka
delhi|Delhi|دلهي|India|الهند|28.7041|77.1025|Asia/Kolkata
mumbai|Mumbai|مومباي|India|الهند|19.0760|72.8777|Asia/Kolkata
hyderabad|Hyderabad|حيدر آباد|India|الهند|17.3850|78.4867|Asia/Kolkata
bengaluru|Bengaluru|بنغالورو|India|الهند|12.9716|77.5946|Asia/Kolkata
chennai|Chennai|تشيناي|India|الهند|13.0827|80.2707|Asia/Kolkata
colombo|Colombo|كولومبو|Sri Lanka|سريلانكا|6.9271|79.8612|Asia/Colombo
kualalumpur|Kuala Lumpur|كوالالمبور|Malaysia|ماليزيا|3.1390|101.6869|Asia/Kuala_Lumpur
jakarta|Jakarta|جاكرتا|Indonesia|إندونيسيا|-6.2088|106.8456|Asia/Jakarta
surabaya|Surabaya|سورابايا|Indonesia|إندونيسيا|-7.2575|112.7521|Asia/Jakarta
singapore|Singapore|سنغافورة|Singapore|سنغافورة|1.3521|103.8198|Asia/Singapore
manila|Manila|مانيلا|Philippines|الفلبين|14.5995|120.9842|Asia/Manila
bangkok|Bangkok|بانكوك|Thailand|تايلاند|13.7563|100.5018|Asia/Bangkok
lagos|Lagos|لاغوس|Nigeria|نيجيريا|6.5244|3.3792|Africa/Lagos
abuja|Abuja|أبوجا|Nigeria|نيجيريا|9.0765|7.3986|Africa/Lagos
nairobi|Nairobi|نيروبي|Kenya|كينيا|-1.2921|36.8219|Africa/Nairobi
accra|Accra|أكرا|Ghana|غانا|5.6037|-0.1870|Africa/Accra
dakar|Dakar|داكار|Senegal|السنغال|14.7167|-17.4677|Africa/Dakar
casablanca|Casablanca|الدار البيضاء|Morocco|المغرب|33.5731|-7.5898|Africa/Casablanca
tunis|Tunis|تونس|Tunisia|تونس|36.8065|10.1815|Africa/Tunis
algiers|Algiers|الجزائر|Algeria|الجزائر|36.7538|3.0588|Africa/Algiers
tripoli|Tripoli|طرابلس|Libya|ليبيا|32.8872|13.1913|Africa/Tripoli
khartoum|Khartoum|الخرطوم|Sudan|السودان|15.5007|32.5599|Africa/Khartoum
addis|Addis Ababa|أديس أبابا|Ethiopia|إثيوبيا|9.0320|38.7469|Africa/Addis_Ababa
capetown|Cape Town|كيب تاون|South Africa|جنوب أفريقيا|-33.9249|18.4241|Africa/Johannesburg
johannesburg|Johannesburg|جوهانسبرغ|South Africa|جنوب أفريقيا|-26.2041|28.0473|Africa/Johannesburg
`;

const RAW2 = `
london|London|لندن|United Kingdom|المملكة المتحدة|51.5074|-0.1278|Europe/London
birmingham|Birmingham|برمنغهام|United Kingdom|المملكة المتحدة|52.4862|-1.8904|Europe/London
manchester|Manchester|مانشستر|United Kingdom|المملكة المتحدة|53.4808|-2.2426|Europe/London
paris|Paris|باريس|France|فرنسا|48.8566|2.3522|Europe/Paris
berlin|Berlin|برلين|Germany|ألمانيا|52.5200|13.4050|Europe/Berlin
amsterdam|Amsterdam|أمستردام|Netherlands|هولندا|52.3676|4.9041|Europe/Amsterdam
brussels|Brussels|بروكسل|Belgium|بلجيكا|50.8503|4.3517|Europe/Brussels
stockholm|Stockholm|ستوكهولم|Sweden|السويد|59.3293|18.0686|Europe/Stockholm
oslo|Oslo|أوسلو|Norway|النرويج|59.9139|10.7522|Europe/Oslo
copenhagen|Copenhagen|كوبنهاغن|Denmark|الدنمارك|55.6761|12.5683|Europe/Copenhagen
madrid|Madrid|مدريد|Spain|إسبانيا|40.4168|-3.7038|Europe/Madrid
barcelona|Barcelona|برشلونة|Spain|إسبانيا|41.3874|2.1686|Europe/Madrid
rome|Rome|روما|Italy|إيطاليا|41.9028|12.4964|Europe/Rome
milan|Milan|ميلانو|Italy|إيطاليا|45.4642|9.1900|Europe/Rome
vienna|Vienna|فيينا|Austria|النمسا|48.2082|16.3738|Europe/Vienna
zurich|Zurich|زيورخ|Switzerland|سويسرا|47.3769|8.5417|Europe/Zurich
athens|Athens|أثينا|Greece|اليونان|37.9838|23.7275|Europe/Athens
sarajevo|Sarajevo|سراييفو|Bosnia|البوسنة|43.8563|18.4131|Europe/Sarajevo
tirana|Tirana|تيرانا|Albania|ألبانيا|41.3275|19.8187|Europe/Tirane
sofia|Sofia|صوفيا|Bulgaria|بلغاريا|42.6977|23.3219|Europe/Sofia
moscow|Moscow|موسكو|Russia|روسيا|55.7558|37.6173|Europe/Moscow
newyork|New York|نيويورك|United States|الولايات المتحدة|40.7128|-74.0060|America/New_York
washington|Washington DC|واشنطن|United States|الولايات المتحدة|38.9072|-77.0369|America/New_York
atlanta|Atlanta|أتلانتا|United States|الولايات المتحدة|33.7490|-84.3880|America/New_York
boston|Boston|بوسطن|United States|الولايات المتحدة|42.3601|-71.0589|America/New_York
chicago|Chicago|شيكاغو|United States|الولايات المتحدة|41.8781|-87.6298|America/Chicago
houston|Houston|هيوستن|United States|الولايات المتحدة|29.7604|-95.3698|America/Chicago
dallas|Dallas|دالاس|United States|الولايات المتحدة|32.7767|-96.7970|America/Chicago
detroit|Detroit|ديترويت|United States|الولايات المتحدة|42.3314|-83.0458|America/Detroit
minneapolis|Minneapolis|مينيابوليس|United States|الولايات المتحدة|44.9778|-93.2650|America/Chicago
denver|Denver|دنفر|United States|الولايات المتحدة|39.7392|-104.9903|America/Denver
phoenix|Phoenix|فينيكس|United States|الولايات المتحدة|33.4484|-112.0740|America/Phoenix
losangeles|Los Angeles|لوس أنجلوس|United States|الولايات المتحدة|34.0522|-118.2437|America/Los_Angeles
sanfrancisco|San Francisco|سان فرانسيسكو|United States|الولايات المتحدة|37.7749|-122.4194|America/Los_Angeles
seattle|Seattle|سياتل|United States|الولايات المتحدة|47.6062|-122.3321|America/Los_Angeles
toronto|Toronto|تورونتو|Canada|كندا|43.6532|-79.3832|America/Toronto
montreal|Montreal|مونتريال|Canada|كندا|45.5017|-73.5673|America/Toronto
ottawa|Ottawa|أوتاوا|Canada|كندا|45.4215|-75.6972|America/Toronto
vancouver|Vancouver|فانكوفر|Canada|كندا|49.2827|-123.1207|America/Vancouver
sydney|Sydney|سيدني|Australia|أستراليا|-33.8688|151.2093|Australia/Sydney
melbourne|Melbourne|ملبورن|Australia|أستراليا|-37.8136|144.9631|Australia/Melbourne
saopaulo|São Paulo|ساو باولو|Brazil|البرازيل|-23.5505|-46.6333|America/Sao_Paulo
mexicocity|Mexico City|مكسيكو سيتي|Mexico|المكسيك|19.4326|-99.1332|America/Mexico_City
`;

function parse(raw: string): City[] {
  return raw
    .trim()
    .split('\n')
    .map((line) => {
      const [id, en, ar, cEn, cAr, lat, lon, tz] = line.split('|');
      return {
        id,
        name: { en, ar },
        country: { en: cEn, ar: cAr },
        lat: Number(lat),
        lon: Number(lon),
        tz,
      };
    });
}

export const CITIES: City[] = [...parse(RAW), ...parse(RAW2)].sort((a, b) =>
  a.name.en.localeCompare(b.name.en),
);

export const CITY_BY_ID = new Map(CITIES.map((c) => [c.id, c]));

export function cityLabel(city: City, lang: 'en' | 'ar'): string {
  return `${city.name[lang]} · ${city.country[lang]}`;
}
