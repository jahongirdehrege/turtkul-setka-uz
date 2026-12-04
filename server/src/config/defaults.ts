/** Site-wide editable content, stored in the site_settings table as JSON. */
export type Localized = { uz: string; ru: string; en: string };

export interface SiteSettingsData {
  siteName: string;
  phone: string;
  phone2: string;
  telegram: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  email: string;
  address: Localized;
  workHours: Localized;
  mapEmbedUrl: string;
  hero: {
    badge: Localized;
    title: Localized;
    accent: Localized;
    subtitle: Localized;
    ctaPrimary: Localized;
    ctaSecondary: Localized;
  };
  about: {
    title: Localized;
    text: Localized;
    points: Localized[];
  };
  stats: Array<{ value: string; label: Localized }>;
  seo: {
    title: Localized;
    description: Localized;
    keywords: Localized;
  };
}

export const defaultSettings: SiteSettingsData = {
  siteName: 'TURTKUL SETKA UZ',
  phone: '+998 90 000 00 00',
  phone2: '',
  telegram: 'https://t.me/turtkul_setka',
  instagram: '',
  facebook: '',
  youtube: '',
  tiktok: '',
  email: 'info@turtkulsetka.uz',
  address: {
    uz: "Qoraqalpog‘iston Respublikasi, To‘rtko‘l shahri, Markaziy ko‘cha",
    ru: 'Республика Каракалпакстан, город Турткуль, Центральная улица',
    en: 'Karakalpakstan, Turtkul city, Central street',
  },
  workHours: {
    uz: 'Dushanba – Shanba: 08:00 – 19:00',
    ru: 'Понедельник – Суббота: 08:00 – 19:00',
    en: 'Monday – Saturday: 08:00 – 19:00',
  },
  mapEmbedUrl: 'https://www.google.com/maps?q=Turtkul,Karakalpakstan,Uzbekistan&output=embed',
  hero: {
    badge: {
      uz: 'Premium setka ishlab chiqaruvchisi',
      ru: 'Производитель премиальных сеток',
      en: 'Premium mesh manufacturer',
    },
    title: {
      uz: 'Har bir to‘rda —',
      ru: 'В каждой сетке —',
      en: 'In every mesh —',
    },
    accent: {
      uz: 'mustahkamlik',
      ru: 'надёжность',
      en: 'strength',
    },
    subtitle: {
      uz: "Qurilish, sanoat va uy uchun yuqori sifatli setkalar. To‘rtko‘lda ishlab chiqariladi, O‘zbekiston bo‘ylab yetkaziladi.",
      ru: 'Сетки высокого качества для строительства, промышленности и дома. Производим в Турткуле, доставляем по Узбекистану.',
      en: 'High-quality mesh for construction, industry and home. Made in Turtkul, delivered across Uzbekistan.',
    },
    ctaPrimary: { uz: 'Katalogni ko‘rish', ru: 'Смотреть каталог', en: 'Browse catalog' },
    ctaSecondary: { uz: 'Bog‘lanish', ru: 'Связаться', en: 'Get in touch' },
  },
  about: {
    title: {
      uz: 'Metall to‘rlar bo‘yicha ishonchli hamkor',
      ru: 'Надёжный партнёр по металлическим сеткам',
      en: 'A reliable partner in metal mesh',
    },
    text: {
      uz: "TURTKUL SETKA UZ — To‘rtko‘lda joylashgan, turli sohalar uchun setkalar ishlab chiqarish va savdosi bilan shug‘ullanuvchi kompaniya. Biz mahsulot sifatiga, aniq o‘lchamlarga va mijoz bilan halol munosabatga alohida e’tibor beramiz.",
      ru: 'TURTKUL SETKA UZ — компания в Турткуле, специализирующаяся на производстве и продаже сеток для разных отраслей. Мы уделяем особое внимание качеству, точным размерам и честным отношениям с клиентами.',
      en: 'TURTKUL SETKA UZ is a Turtkul-based company producing and selling mesh for a wide range of industries. We focus on quality, precise dimensions and honest relationships with our customers.',
    },
    points: [
      {
        uz: 'Barcha mahsulotlar uchun aniq o‘lcham va kafolat',
        ru: 'Точные размеры и гарантия на все изделия',
        en: 'Precise dimensions and warranty on every product',
      },
      {
        uz: 'Kompaniya bilan to‘g‘ridan-to‘g‘ri, vositachilarsiz aloqa',
        ru: 'Прямая связь с производителем, без посредников',
        en: 'Direct contact with the manufacturer, no middlemen',
      },
      {
        uz: 'O‘zbekistonning istalgan hududiga yetkazib berish',
        ru: 'Доставка в любой регион Узбекистана',
        en: 'Delivery to any region of Uzbekistan',
      },
    ],
  },
  stats: [
    { value: '9+', label: { uz: 'Mahsulot kategoriyasi', ru: 'Категорий продукции', en: 'Product categories' } },
    { value: '500+', label: { uz: 'Doimiy mijoz', ru: 'Постоянных клиентов', en: 'Loyal customers' } },
    { value: '10 000+', label: { uz: 'Yetkazilgan buyurtma', ru: 'Выполненных заказов', en: 'Orders delivered' } },
    { value: '100%', label: { uz: 'Sifat nazorati', ru: 'Контроль качества', en: 'Quality control' } },
  ],
  seo: {
    title: {
      uz: 'TURTKUL SETKA UZ — setkalar ishlab chiqarish va savdosi',
      ru: 'TURTKUL SETKA UZ — производство и продажа сеток',
      en: 'TURTKUL SETKA UZ — mesh manufacturing and sales',
    },
    description: {
      uz: "Qurilish, armatura, payvandlangan, panjara va qishloq xo‘jaligi setkalari. To‘rtko‘lda ishlab chiqariladi. Narxlar, turlar va bog‘lanish uchun ma’lumotlar.",
      ru: 'Строительные, арматурные, сварные, декоративные и сельскохозяйственные сетки. Производство в Турткуле. Цены, виды и контакты.',
      en: 'Construction, reinforcement, welded, fence and agricultural mesh. Made in Turtkul. Prices, types and contact details.',
    },
    keywords: {
      uz: 'setka, metall setka, payvandlangan setka, qurilish setkasi, To‘rtko‘l, Qoraqalpog‘iston',
      ru: 'сетка, металлическая сетка, сварная сетка, строительная сетка, Турткуль, Каракалпакстан',
      en: 'mesh, metal mesh, welded mesh, construction mesh, Turtkul, Karakalpakstan',
    },
  },
};
