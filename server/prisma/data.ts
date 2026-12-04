export type L10n = { uz: string; ru: string; en: string };
export type VisualTheme = 'grid' | 'rebar' | 'welded' | 'fence' | 'fine' | 'hex' | 'plastic' | 'decor' | 'chain' | 'filter' | 'carbon';

export type SeedCategory = {
  slug: string;
  visual: VisualTheme;
  translations: { uz: { name: string; description: string }; ru: { name: string; description: string }; en: { name: string; description: string } };
};

export type SeedProduct = {
  slug: string;
  category: string;
  price: number;
  unit: string;
  isFeatured?: boolean;
  isNew?: boolean;
  inStock?: boolean;
  isActive?: boolean;
  visual: VisualTheme;
  specs: Array<{ key: L10n; value: L10n }>;
  translations: { uz: { name: string; description: string }; ru: { name: string; description: string }; en: { name: string; description: string } };
};

const t = (uz: string, ru: string, en: string): L10n => ({ uz, ru, en });
const s = (key: [string, string, string], value: [string, string, string]) => ({
  key: t(...key),
  value: t(...value),
});

export const seedCategories: SeedCategory[] = [
  {
    slug: 'qurilish-setkalari',
    visual: 'grid',
    translations: {
      uz: {
        name: 'Qurilish setkalari',
        description: "Devor suvoqlari, beton konstruksiyalar va qurilish maydonchalari uchun mustahkam payvandlangan setkalar.",
      },
      ru: {
        name: 'Строительные сетки',
        description: 'Прочные сварные сетки для штукатурки стен, бетонных конструкций и строительных площадок.',
      },
      en: {
        name: 'Construction mesh',
        description: 'Durable welded mesh for wall plastering, concrete structures and construction sites.',
      },
    },
  },
  {
    slug: 'armatura-setkalari',
    visual: 'rebar',
    translations: {
      uz: {
        name: 'Armatura setkalari',
        description: "Fundament, plita va temir-beton konstruksiyalarni armaturalash uchun payvandlangan to‘rlar.",
      },
      ru: {
        name: 'Арматурные сетки',
        description: 'Сварные сетки для армирования фундаментов, плит и железобетонных конструкций.',
      },
      en: {
        name: 'Reinforcement mesh',
        description: 'Welded mesh for reinforcing foundations, slabs and reinforced concrete structures.',
      },
    },
  },
  {
    slug: 'payvandlangan-metall-setkalar',
    visual: 'welded',
    translations: {
      uz: {
        name: 'Payvandlangan metall setkalar',
        description: "Turli katak o‘lchamlaridagi payvandlangan metall setkalar — sanoat va uy ehtiyojlari uchun.",
      },
      ru: {
        name: 'Сварные металлические сетки',
        description: 'Сварные металлические сетки с разным размером ячейки для промышленности и дома.',
      },
      en: {
        name: 'Welded metal mesh',
        description: 'Welded metal mesh in various cell sizes for industrial and household needs.',
      },
    },
  },
  {
    slug: 'devor-va-panjara-setkalari',
    visual: 'fence',
    translations: {
      uz: {
        name: 'Devor va panjara setkalari',
        description: "Hududni o‘rash, devor va panjara uchun mustahkam setkalar hamda 3D panellar.",
      },
      ru: {
        name: 'Сетки для стен и заборов',
        description: 'Прочные сетки и 3D-панели для ограждения территории, стен и заборов.',
      },
      en: {
        name: 'Wall & fence mesh',
        description: 'Strong mesh and 3D panels for fencing territory, walls and enclosures.',
      },
    },
  },
  {
    slug: 'chivinlardan-himoya-setkalari',
    visual: 'fine',
    translations: {
      uz: {
        name: 'Chivinlardan himoya setkalari',
        description: "Uy va ofis derazalariga chivin hamda mayda hasharotlardan himoya qiluvchi setkalar.",
      },
      ru: {
        name: 'Москитные сетки',
        description: 'Сетки для окон дома и офиса, защищающие от комаров и мелких насекомых.',
      },
      en: {
        name: 'Insect protection mesh',
        description: 'Window mesh for home and office that protects against mosquitoes and small insects.',
      },
    },
  },
  {
    slug: 'qishloq-xojaligi-setkalari',
    visual: 'hex',
    translations: {
      uz: {
        name: 'Qishloq xo‘jaligi setkalari',
        description: "Bog‘, parrandachilik va qishloq xo‘jaligi uchun amaliy va chidamli setkalar.",
      },
      ru: {
        name: 'Сельскохозяйственные сетки',
        description: 'Практичные и прочные сетки для садоводства, птицеводства и сельского хозяйства.',
      },
      en: {
        name: 'Agricultural mesh',
        description: 'Practical and durable mesh for gardening, poultry farming and agriculture.',
      },
    },
  },
  {
    slug: 'plastik-setkalar',
    visual: 'plastic',
    translations: {
      uz: {
        name: 'Plastik setkalar',
        description: "Yengil, korroziyaga chidamli plastik setkalar — bog‘, issiqxona va uy uchun.",
      },
      ru: {
        name: 'Пластиковые сетки',
        description: 'Лёгкие, устойчивые к коррозии пластиковые сетки для сада, теплицы и дома.',
      },
      en: {
        name: 'Plastic mesh',
        description: 'Lightweight, corrosion-resistant plastic mesh for garden, greenhouse and home.',
      },
    },
  },
  {
    slug: 'dekorativ-setkalar',
    visual: 'decor',
    translations: {
      uz: {
        name: 'Dekorativ setkalar',
        description: "Interyer va fasad uchun lazer kesimli dekorativ setka panellari.",
      },
      ru: {
        name: 'Декоративные сетки',
        description: 'Декоративные лазерно-вырезанные сетчатые панели для интерьера и фасада.',
      },
      en: {
        name: 'Decorative mesh',
        description: 'Laser-cut decorative mesh panels for interiors and facades.',
      },
    },
  },
  {
    slug: 'boshqa-setkalar',
    visual: 'filter',
    translations: {
      uz: {
        name: 'Boshqa setkalar',
        description: "Filtr, silikon va maxsus texnik ehtiyojlar uchun setkalar.",
      },
      ru: {
        name: 'Прочие сетки',
        description: 'Сетки для фильтрации, силиконовые и специальные технические сетки.',
      },
      en: {
        name: 'Other mesh',
        description: 'Mesh for filtration, silicone and special technical applications.',
      },
    },
  },
];

const commonConstructionSpecs = (cell: string, wire: string, size: string) => [
  s(['Material', 'Материал', 'Material'], ['Po‘lat St3', 'Сталь Ст3', 'Steel St3']),
  s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], [cell, cell, cell]),
  s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], [wire, wire, wire]),
  s(['O‘lcham', 'Размер', 'Sheet size'], [size, size, size]),
  s(['Qoplama', 'Покрытие', 'Coating'], ['Issiq galvaniz', 'Горячее цинкование', 'Hot-dip galvanized']),
];

export const seedProducts: SeedProduct[] = [
  // ── Construction ─────────────────────────────────────────────
  {
    slug: 'qurilish-setkasi-3mm',
    category: 'qurilish-setkalari',
    price: 185000,
    unit: 'dona',
    isFeatured: true,
    visual: 'grid',
    specs: [
      ...commonConstructionSpecs('50×50 mm', '3 mm', '1×2 m'),
      s(['Standart', 'Стандарт', 'Standard'], ['GOST 8478-81', 'ГОСТ 8478-81', 'GOST 8478-81']),
    ],
    translations: {
      uz: {
        name: 'Qurilish setkasi 3 mm (50×50)',
        description:
          "Devorlarni suvoqlash va beton yuzalarni mustahkamlash uchun payvandlangan po‘lat setka. 3 mm sim va 50×50 mm katak yukni teng taqsimlaydi, issiq galvaniz qoplamasi esa zanglashdan himoya qiladi. 1×2 metrli listlar qurilishda kesishni kamaytiradi.",
      },
      ru: {
        name: 'Строительная сетка 3 мм (50×50)',
        description:
          'Сварная стальная сетка для штукатурки стен и армирования бетонных поверхностей. Проволока 3 мм и ячейка 50×50 мм равномерно распределяют нагрузку, а горячее цинкование защищает от коррозии. Листы 1×2 м уменьшают количество обрезков на объекте.',
      },
      en: {
        name: 'Construction mesh 3 mm (50×50)',
        description:
          'Welded steel mesh for plastering walls and reinforcing concrete surfaces. 3 mm wire and a 50×50 mm cell distribute loads evenly, while the hot-dip galvanized coating protects against rust. 1×2 m sheets reduce cutting waste on site.',
      },
    },
  },
  {
    slug: 'qurilish-setkasi-4mm',
    category: 'qurilish-setkalari',
    price: 265000,
    unit: 'dona',
    visual: 'grid',
    specs: [...commonConstructionSpecs('100×100 mm', '4 mm', '1×2 m')],
    translations: {
      uz: {
        name: 'Qurilish setkasi 4 mm (100×100)',
        description:
          "Katta yuklamali qurilish ishlari uchun mo‘ljallangan mustahkam setka. 4 mm sim va 100×100 mm katak beton quyishda karkas vazifasini bajaradi. Listlar payvandlash yoki bog‘lash orqali tez ulanadi.",
      },
      ru: {
        name: 'Строительная сетка 4 мм (100×100)',
        description:
          'Прочная сетка для строительных работ с повышенными нагрузками. Проволока 4 мм и ячейка 100×100 мм работают как каркас при заливке бетона. Листы быстро соединяются сваркой или вязкой.',
      },
      en: {
        name: 'Construction mesh 4 mm (100×100)',
        description:
          'A robust mesh for construction work with higher loads. 4 mm wire and a 100×100 mm cell act as a framework during concrete pouring. Sheets connect quickly by welding or tying.',
      },
    },
  },
  {
    slug: 'gipsokarton-uchun-setka',
    category: 'qurilish-setkalari',
    price: 45000,
    unit: 'dona',
    isNew: true,
    visual: 'grid',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Po‘lat, galvaniz', 'Сталь, цинк', 'Galvanized steel']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['10×10 mm', '10×10 мм', '10×10 mm']),
      s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], ['0,6 mm', '0,6 мм', '0.6 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Gipsokarton uchun setka',
        description:
          "Gipsokarton bo‘g‘inlari va yoriqlarini mustahkamlash uchun nozik galvaniz setka. 10×10 mm katak suvoq qatlamini tekis ushlab turadi va yoriq paydo bo‘lishining oldini oladi. Rulon shaklida kesish oson.",
      },
      ru: {
        name: 'Сетка для гипсокартона',
        description:
          'Тонкая оцинкованная сетка для усиления стыков и трещин гипсокартона. Ячейка 10×10 мм удерживает штукатурный слой и предотвращает появление трещин. Легко режется по размеру.',
      },
      en: {
        name: 'Drywall reinforcement mesh',
        description:
          'Fine galvanized mesh for reinforcing drywall joints and cracks. The 10×10 mm cell holds the plaster layer and prevents cracking. Easy to cut to size.',
      },
    },
  },

  // ── Reinforcement ────────────────────────────────────────────
  {
    slug: 'armatura-setkasi-100x100-8mm',
    category: 'armatura-setkalari',
    price: 320000,
    unit: 'dona',
    isFeatured: true,
    visual: 'rebar',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Armatura A500C', 'Арматура A500C', 'Rebar A500C']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['100×100 mm', '100×100 мм', '100×100 mm']),
      s(['Sterjen diametri', 'Диаметр стержня', 'Bar diameter'], ['8 mm', '8 мм', '8 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Armatura setkasi 100×100, 8 mm',
        description:
          "Fundament va plitalarni armaturalash uchun A500C sinfidagi payvandlangan to‘r. 8 mm sterjen va 100×100 mm katak yukni ishonchli qabul qiladi. Har bir list payvand choklari mustahkamligi bo‘yicha tekshiriladi.",
      },
      ru: {
        name: 'Арматурная сетка 100×100, 8 мм',
        description:
          'Сварная сетка класса A500C для армирования фундаментов и плит. Стержень 8 мм и ячейка 100×100 мм надёжно воспринимают нагрузку. Каждый лист проверяется на прочность сварных швов.',
      },
      en: {
        name: 'Reinforcement mesh 100×100, 8 mm',
        description:
          'A500C welded mesh for reinforcing foundations and slabs. 8 mm bars and a 100×100 mm cell carry loads reliably. Every sheet is checked for weld strength.',
      },
    },
  },
  {
    slug: 'armatura-setkasi-150x150-10mm',
    category: 'armatura-setkalari',
    price: 485000,
    unit: 'dona',
    visual: 'rebar',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Armatura A500C', 'Арматура A500C', 'Rebar A500C']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['150×150 mm', '150×150 мм', '150×150 mm']),
      s(['Sterjen diametri', 'Диаметр стержня', 'Bar diameter'], ['10 mm', '10 мм', '10 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Armatura setkasi 150×150, 10 mm',
        description:
          "Og‘ir konstruksiyalar — pollar, yo‘l plitalari va sanoat fundamentlari uchun armatura to‘ri. 10 mm sterjenlar sezilarli yuklamaga chidaydi, 150×150 mm katak esa beton bilan yaxshi bog‘lanadi. Payvandlashdan keyin to‘r geometriyasi saqlanadi.",
      },
      ru: {
        name: 'Арматурная сетка 150×150, 10 мм',
        description:
          'Арматурная сетка для тяжёлых конструкций — полов, дорожных плит и промышленных фундаментов. Стержни 10 мм выдерживают значительные нагрузки, а ячейка 150×150 мм хорошо сцепляется с бетоном. Геометрия сетки сохраняется после сварки.',
      },
      en: {
        name: 'Reinforcement mesh 150×150, 10 mm',
        description:
          'Reinforcement mesh for heavy structures — floors, road slabs and industrial foundations. 10 mm bars withstand significant loads, and the 150×150 mm cell bonds well with concrete. Mesh geometry stays true after welding.',
      },
    },
  },
  {
    slug: 'armatura-setkasi-200x200-12mm',
    category: 'armatura-setkalari',
    price: 720000,
    unit: 'dona',
    isNew: true,
    visual: 'rebar',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Armatura A500C', 'Арматура A500C', 'Rebar A500C']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['200×200 mm', '200×200 мм', '200×200 mm']),
      s(['Sterjen diametri', 'Диаметр стержня', 'Bar diameter'], ['12 mm', '12 мм', '12 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Armatura setkasi 200×200, 12 mm',
        description:
          "Yirik qurilish obyektlari uchun yuqori mustahkamlikdagi armatura setkasi. 12 mm sterjenlar og‘ir texnikalar harakatlanadigan zonalarda ham barqaror ishlaydi. Mahsulot og‘irligi katta, yetkazib berishda ehtiyot choralari ko‘riladi.",
      },
      ru: {
        name: 'Арматурная сетка 200×200, 12 мм',
        description:
          'Высокопрочная арматурная сетка для крупных строительных объектов. Стержни 12 мм устойчивы даже в зонах движения тяжёлой техники. Изделие имеет большой вес, при доставке соблюдаются меры предосторожности.',
      },
      en: {
        name: 'Reinforcement mesh 200×200, 12 mm',
        description:
          'High-strength reinforcement mesh for large construction projects. 12 mm bars stay stable even in areas with heavy machinery traffic. The product is heavy, so careful handling is required during delivery.',
      },
    },
  },

  // ── Welded metal ─────────────────────────────────────────────
  {
    slug: 'payvandlangan-setka-25x25',
    category: 'payvandlangan-metall-setkalar',
    price: 98000,
    unit: 'dona',
    isFeatured: true,
    visual: 'welded',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Metall sim', 'Металлическая проволока', 'Metal wire']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['25×25 mm', '25×25 мм', '25×25 mm']),
      s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], ['2 mm', '2 мм', '2 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Payvandlangan setka 25×25',
        description:
          "Mayda katakli universal payvandlangan setka. 25×25 mm katak mayda materiallarni ushlab turadi, 2 mm sim esa yetarli qattiqlik beradi. Ombor, ustaxona va uy ishlarida keng qo‘llaniladi.",
      },
      ru: {
        name: 'Сварная сетка 25×25',
        description:
          'Универсальная сварная сетка с мелкой ячейкой. Ячейка 25×25 мм удерживает мелкие материалы, а проволока 2 мм обеспечивает достаточную жёсткость. Широко применяется на складах, в мастерских и дома.',
      },
      en: {
        name: 'Welded mesh 25×25',
        description:
          'A universal welded mesh with a fine cell. The 25×25 mm cell holds small materials, while 2 mm wire provides sufficient rigidity. Widely used in warehouses, workshops and homes.',
      },
    },
  },
  {
    slug: 'payvandlangan-setka-50x50-3mm',
    category: 'payvandlangan-metall-setkalar',
    price: 175000,
    unit: 'dona',
    visual: 'welded',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Metall sim', 'Металлическая проволока', 'Metal wire']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['50×50 mm', '50×50 мм', '50×50 mm']),
      s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], ['3 mm', '3 мм', '3 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Payvandlangan setka 50×50, 3 mm',
        description:
          "O‘rtacha yuklamali to‘siq va panjara ishlari uchun setka. 3 mm sim va 50×50 mm katak yaxshi ko‘rinish va mustahkamlikni birlashtiradi. Zanglashdan himoya qilish uchun bo‘yash tavsiya etiladi.",
      },
      ru: {
        name: 'Сварная сетка 50×50, 3 мм',
        description:
          'Сетка для ограждений и заборов со средней нагрузкой. Проволока 3 мм и ячейка 50×50 мм сочетают хороший внешний вид и прочность. Для защиты от коррозии рекомендуется покраска.',
      },
      en: {
        name: 'Welded mesh 50×50, 3 mm',
        description:
          'Mesh for medium-load fencing and barriers. 3 mm wire and a 50×50 mm cell combine good appearance with strength. Painting is recommended for corrosion protection.',
      },
    },
  },
  {
    slug: 'payvandlangan-setka-20x20-1-5mm',
    category: 'payvandlangan-metall-setkalar',
    price: 76000,
    unit: 'dona',
    isNew: true,
    visual: 'welded',
    specs: [
      s(['Material', 'Материал', 'Material'], ['Metall sim', 'Металлическая проволока', 'Metal wire']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['20×20 mm', '20×20 мм', '20×20 mm']),
      s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], ['1,5 mm', '1,5 мм', '1.5 mm']),
      s(['O‘lcham', 'Размер', 'Sheet size'], ['1×2 m', '1×2 м', '1×2 m']),
    ],
    translations: {
      uz: {
        name: 'Payvandlangan setka 20×20, 1,5 mm',
        description:
          "Nozik ishlar va dekorativ to‘siqlar uchun yengil setka. 20×20 mm katak va 1,5 mm sim kichik hayvonlardan himoya qilishda qulay. Kesish va shakl berish oson.",
      },
      ru: {
        name: 'Сварная сетка 20×20, 1,5 мм',
        description:
          'Лёгкая сетка для тонких работ и декоративных ограждений. Ячейка 20×20 мм и проволока 1,5 мм удобны для защиты от мелких животных. Легко режется и принимает нужную форму.',
      },
      en: {
        name: 'Welded mesh 20×20, 1.5 mm',
        description:
          'Light mesh for delicate work and decorative barriers. The 20×20 mm cell and 1.5 mm wire are convenient for keeping out small animals. Easy to cut and shape.',
      },
    },
  },

  // ── Fence ────────────────────────────────────────────────────
  {
    slug: 'panjara-3d-panel',
    category: 'devor-va-panjara-setkalari',
    price: 420000,
    unit: 'dona',
    isFeatured: true,
    visual: 'fence',
    specs: [
      s(['Panel o‘lchami', 'Размер панели', 'Panel size'], ['2,5×1,53 m', '2,5×1,53 м', '2.5×1.53 m']),
      s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], ['4 mm', '4 мм', '4 mm']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['50×200 mm', '50×200 мм', '50×200 mm']),
      s(['Qoplama', 'Покрытие', 'Coating'], ['Polimer qoplama', 'Полимерное покрытие', 'Polymer coating']),
    ],
    translations: {
      uz: {
        name: '3D panjara paneli',
        description:
          "Zamonaviy hudud to‘siqlari uchun uch o‘lchamli qovurg‘ali panel. 4 mm sim va polimer qoplamasi uzoq muddatli xizmat qiladi. Panel ustunlar bilan birga o‘rnatiladi, ko‘rinishi toza va premium.",
      },
      ru: {
        name: '3D панель забора',
        description:
          'Объёмная рёбристая панель для современных ограждений. Проволока 4 мм и полимерное покрытие обеспечивают долгий срок службы. Панель монтируется со столбами, выглядит аккуратно и премиально.',
      },
      en: {
        name: '3D fence panel',
        description:
          'A three-dimensional ribbed panel for modern perimeter fencing. 4 mm wire and polymer coating ensure a long service life. The panel is installed with posts and looks clean and premium.',
      },
    },
  },
  {
    slug: 'rabitsa-setkasi-50x50',
    category: 'devor-va-panjara-setkalari',
    price: 65000,
    unit: 'm2',
    isNew: true,
    visual: 'chain',
    specs: [
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['50×50 mm', '50×50 мм', '50×50 mm']),
      s(['Sim diametri', 'Диаметр проволоки', 'Wire diameter'], ['2 mm', '2 мм', '2 mm']),
      s(['Balandlik', 'Высота', 'Height'], ['1,5 m', '1,5 м', '1.5 m']),
      s(['Qoplama', 'Покрытие', 'Coating'], ['Galvaniz', 'Цинк', 'Galvanized']),
    ],
    translations: {
      uz: {
        name: 'Rabitsa setkasi 50×50',
        description:
          "Hududni tez va tejamkor o‘rash uchun klassik rabitsa setkasi. 50×50 mm katak va 2 mm galvaniz sim yengil konstruksiyada ham mustahkam turadi. Balandligi bo‘yicha metr hisobida sotiladi.",
      },
      ru: {
        name: 'Сетка Рабица 50×50',
        description:
          'Классическая сетка Рабица для быстрого и экономичного ограждения. Ячейка 50×50 мм и оцинкованная проволока 2 мм прочны даже в лёгких конструкциях. Продаётся метражом по высоте.',
      },
      en: {
        name: 'Chain-link mesh 50×50',
        description:
          'Classic chain-link mesh for fast, economical fencing. The 50×50 mm cell and 2 mm galvanized wire stay strong even in light structures. Sold by the metre along the height.',
      },
    },
  },
  {
    slug: 'rabitsa-rulon-1x10',
    category: 'devor-va-panjara-setkalari',
    price: 145000,
    unit: 'rulon',
    visual: 'chain',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×10 m', '1×10 м', '1×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['50×50 mm', '50×50 мм', '50×50 mm']),
      s(['Qoplama', 'Покрытие', 'Coating'], ['Galvaniz', 'Цинк', 'Galvanized']),
    ],
    translations: {
      uz: {
        name: 'Rabitsa setkasi, rulon 1×10 m',
        description:
          "Bog‘ va hovli chegaralarini o‘rash uchun tayyor rulon. 1×10 metr o‘lcham bir kunda bir necha o‘n metr to‘siq o‘rnatish imkonini beradi. Yengil, tashish va saqlash qulay.",
      },
      ru: {
        name: 'Сетка Рабица, рулон 1×10 м',
        description:
          'Готовый рулон для ограждения сада и двора. Размер 1×10 м позволяет за день установить несколько десятков метров забора. Лёгкая, удобна для транспортировки и хранения.',
      },
      en: {
        name: 'Chain-link mesh, 1×10 m roll',
        description:
          'A ready roll for fencing gardens and yards. The 1×10 m size lets you install dozens of metres of fence in a day. Lightweight and easy to transport and store.',
      },
    },
  },

  // ── Insect protection ────────────────────────────────────────
  {
    slug: 'chivin-setkasi-standart',
    category: 'chivinlardan-himoya-setkalari',
    price: 210000,
    unit: 'rulon',
    isFeatured: true,
    visual: 'fine',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×30 m', '1×30 м', '1×30 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['1,2×1,2 mm', '1,2×1,2 мм', '1.2×1.2 mm']),
      s(['Material', 'Материал', 'Material'], ['Fiberglas', 'Стекловолокно', 'Fiberglass']),
      s(['Rang', 'Цвет', 'Color'], ['Kulrang', 'Серый', 'Grey']),
    ],
    translations: {
      uz: {
        name: 'Chivin setkasi — standart',
        description:
          "Deraza va eshiklarni chivinlardan himoya qilish uchun fiberglas setka. 1,2 mm katak mayda hasharotlarni ham o‘tkazmaydi, yorug‘likni esa kamaytirmaydi. 30 metrli rulon bir nechta deraza uchun yetadi.",
      },
      ru: {
        name: 'Москитная сетка — стандарт',
        description:
          'Стекловолоконная сетка для защиты окон и дверей от комаров. Ячейка 1,2 мм не пропускает мелких насекомых и почти не снижает освещённость. Рулона на 30 метров хватит на несколько окон.',
      },
      en: {
        name: 'Mosquito net — standard',
        description:
          'Fiberglass mesh for protecting windows and doors from mosquitoes. The 1.2 mm cell blocks small insects while barely reducing light. A 30-metre roll covers several windows.',
      },
    },
  },
  {
    slug: 'chivin-setkasi-premium',
    category: 'chivinlardan-himoya-setkalari',
    price: 380000,
    unit: 'rulon',
    inStock: false,
    visual: 'fine',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1,2×30 m', '1,2×30 м', '1.2×30 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['1×1 mm', '1×1 мм', '1×1 mm']),
      s(['Material', 'Материал', 'Material'], ['Kuchaytirilgan fiberglas', 'Усиленное стекловолокно', 'Reinforced fiberglass']),
      s(['Himoya', 'Защита', 'Protection'], ['UV filtr', 'UV-фильтр', 'UV filter']),
    ],
    translations: {
      uz: {
        name: 'Chivin setkasi — premium',
        description:
          "Kuchaytirilgan tolali premium chivin setkasi. 1 mm katak eng mayda hasharotlarga ham yo‘l bermaydi, UV filtr quyosh nurini yumshatadi. Qalinroq to‘qima uzoq muddat va yuqori estetikani ta’minlaydi.",
      },
      ru: {
        name: 'Москитная сетка — премиум',
        description:
          'Премиальная москитная сетка из усиленного волокна. Ячейка 1 мм не пропускает даже самых мелких насекомых, UV-фильтр смягчает солнечный свет. Более плотное плетение обеспечивает долговечность и эстетику.',
      },
      en: {
        name: 'Mosquito net — premium',
        description:
          'Premium mosquito mesh made of reinforced fibre. The 1 mm cell keeps out even the smallest insects, while the UV filter softens sunlight. The denser weave delivers durability and a refined look.',
      },
    },
  },
  {
    slug: 'magnitli-eshik-setkasi',
    category: 'chivinlardan-himoya-setkalari',
    price: 220000,
    unit: 'dona',
    isNew: true,
    visual: 'fine',
    specs: [
      s(['O‘lcham', 'Размер', 'Size'], ['90×210 cm', '90×210 см', '90×210 cm']),
      s(['Material', 'Материал', 'Material'], ['Polyester + magnit', 'Полиэстер + магнит', 'Polyester + magnets']),
      s(['O‘rnatish', 'Установка', 'Installation'], ['Ramkasiz, yopishqoq lenta', 'Без рамы, клейкая лента', 'Frameless, adhesive tape']),
    ],
    translations: {
      uz: {
        name: 'Magnitli eshik setkasi',
        description:
          "Eshiklarga o‘rnatiladigan, magnit bilan avtomatik yopiluvchi chivin setkasi. Ramka talab qilmaydi — yopishqoq lenta bilan 10 daqiqada o‘rnatiladi. Bolalar va uy hayvonlari uchun qulay.",
      },
      ru: {
        name: 'Магнитная дверная сетка',
        description:
          'Москитная сетка на дверь, автоматически закрывающаяся на магнитах. Не требует рамы — устанавливается на клейкую ленту за 10 минут. Удобна для детей и домашних животных.',
      },
      en: {
        name: 'Magnetic door mesh',
        description:
          'A door mosquito net that closes automatically with magnets. No frame required — install it with adhesive tape in 10 minutes. Convenient for children and pets.',
      },
    },
  },

  // ── Agriculture ──────────────────────────────────────────────
  {
    slug: 'qishloq-xojaligi-setkasi-20x20',
    category: 'qishloq-xojaligi-setkalari',
    price: 240000,
    unit: 'rulon',
    isFeatured: true,
    visual: 'hex',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×10 m', '1×10 м', '1×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['20×20 mm', '20×20 мм', '20×20 mm']),
      s(['Material', 'Материал', 'Material'], ['Galvaniz sim', 'Оцинкованная проволока', 'Galvanized wire']),
    ],
    translations: {
      uz: {
        name: 'Qishloq xo‘jaligi setkasi 20×20',
        description:
          "Bog‘ va tomorqa uchun universal galvaniz setka. 20×20 mm katak ko‘chatlarni parrandalardan himoya qiladi, yorug‘lik va havoni yaxshi o‘tkazadi. 10 metrli rulon bilan kichik to‘siqlar tez o‘rnatiladi.",
      },
      ru: {
        name: 'Сельскохозяйственная сетка 20×20',
        description:
          'Универсальная оцинкованная сетка для сада и участка. Ячейка 20×20 мм защищает саженцы от птиц и хорошо пропускает свет и воздух. Рулон на 10 метров позволяет быстро поставить небольшие ограждения.',
      },
      en: {
        name: 'Agricultural mesh 20×20',
        description:
          'A universal galvanized mesh for gardens and plots. The 20×20 mm cell protects seedlings from birds while letting light and air through. A 10-metre roll makes short work of small fences.',
      },
    },
  },
  {
    slug: 'parranda-setkasi',
    category: 'qishloq-xojaligi-setkalari',
    price: 310000,
    unit: 'rulon',
    visual: 'hex',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×25 m', '1×25 м', '1×25 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['25×25 mm', '25×25 мм', '25×25 mm']),
      s(['Material', 'Материал', 'Material'], ['Galvaniz sim', 'Оцинкованная проволока', 'Galvanized wire']),
    ],
    translations: {
      uz: {
        name: 'Parranda setkasi 25×25',
        description:
          "Parrandachilik xo‘jaliklari va tovuqxonalar uchun mustahkam setka. 25×25 mm katak parrandalarni ichkarida, yirtqichlarni tashqarida ushlab turadi. 25 metrli rulon katta to‘siqni qoplaydi.",
      },
      ru: {
        name: 'Сетка для птицы 25×25',
        description:
          'Прочная сетка для птицеводческих хозяйств и курятников. Ячейка 25×25 мм удерживает птицу внутри, а хищников — снаружи. Рулона на 25 метров хватает на большое ограждение.',
      },
      en: {
        name: 'Poultry mesh 25×25',
        description:
          'Strong mesh for poultry farms and chicken coops. The 25×25 mm cell keeps birds in and predators out. A 25-metre roll covers a large enclosure.',
      },
    },
  },
  {
    slug: 'bog-setkasi-15x15',
    category: 'qishloq-xojaligi-setkalari',
    price: 285000,
    unit: 'rulon',
    isNew: true,
    visual: 'hex',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1,5×10 m', '1,5×10 м', '1.5×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['15×15 mm', '15×15 мм', '15×15 mm']),
      s(['Material', 'Материал', 'Material'], ['Polimer qoplama', 'Полимерное покрытие', 'Polymer coated']),
    ],
    translations: {
      uz: {
        name: 'Bog‘ setkasi 15×15',
        description:
          "Meva daraxtlari va uzumzorlarni himoya qilish uchun nozik katakli setka. 15×15 mm katak qushlardan ishonchli himoya qiladi. Polimer qoplamasi nam muhitda ham uzoq xizmat qiladi.",
      },
      ru: {
        name: 'Садовая сетка 15×15',
        description:
          'Сетка с мелкой ячейкой для защиты плодовых деревьев и виноградников. Ячейка 15×15 мм надёжно защищает от птиц. Полимерное покрытие служит долго даже во влажной среде.',
      },
      en: {
        name: 'Garden mesh 15×15',
        description:
          'Fine-cell mesh for protecting fruit trees and vineyards. The 15×15 mm cell provides reliable protection from birds. The polymer coating lasts even in damp conditions.',
      },
    },
  },

  // ── Plastic ──────────────────────────────────────────────────
  {
    slug: 'plastik-setka-10x10',
    category: 'plastik-setkalar',
    price: 95000,
    unit: 'rulon',
    visual: 'plastic',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×10 m', '1×10 м', '1×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['10×10 mm', '10×10 мм', '10×10 mm']),
      s(['Material', 'Материал', 'Material'], ['PP plastik', 'ПП пластик', 'PP plastic']),
      s(['Rang', 'Цвет', 'Color'], ['Yashil', 'Зелёный', 'Green']),
    ],
    translations: {
      uz: {
        name: 'Plastik setka 10×10',
        description:
          "Bog‘ va issiqxona uchun yengil plastik setka. 10×10 mm katak ko‘chatlarni himoya qiladi, zanglamaydi va yorug‘likni yaxshi o‘tkazadi. O‘rnatish uchun og‘ir asboblar kerak emas.",
      },
      ru: {
        name: 'Пластиковая сетка 10×10',
        description:
          'Лёгкая пластиковая сетка для сада и теплицы. Ячейка 10×10 мм защищает саженцы, не ржавеет и хорошо пропускает свет. Для установки не нужен тяжёлый инструмент.',
      },
      en: {
        name: 'Plastic mesh 10×10',
        description:
          'Lightweight plastic mesh for gardens and greenhouses. The 10×10 mm cell protects seedlings, will not rust and lets light through. No heavy tools are needed for installation.',
      },
    },
  },
  {
    slug: 'plastik-setka-25x25',
    category: 'plastik-setkalar',
    price: 130000,
    unit: 'rulon',
    visual: 'plastic',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×10 m', '1×10 м', '1×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['25×25 mm', '25×25 мм', '25×25 mm']),
      s(['Material', 'Материал', 'Material'], ['PP plastik', 'ПП пластик', 'PP plastic']),
      s(['Rang', 'Цвет', 'Color'], ['Qora', 'Чёрный', 'Black']),
    ],
    translations: {
      uz: {
        name: 'Plastik setka 25×25',
        description:
          "Ko‘p qatlamli plastik setka — yengil to‘siq va dekorativ ajratish uchun. 25×25 mm katak shamolni o‘tkazadi, lekin ko‘rinishni qisman to‘sadi. UV stabilizator quyosh ostida rangni saqlaydi.",
      },
      ru: {
        name: 'Пластиковая сетка 25×25',
        description:
          'Многослойная пластиковая сетка для лёгких ограждений и декоративного зонирования. Ячейка 25×25 мм пропускает ветер, но частично скрывает обзор. UV-стабилизатор сохраняет цвет на солнце.',
      },
      en: {
        name: 'Plastic mesh 25×25',
        description:
          'Multi-purpose plastic mesh for light fencing and decorative zoning. The 25×25 mm cell lets wind through while partially screening the view. A UV stabilizer keeps the colour in sunlight.',
      },
    },
  },
  {
    slug: 'plastik-bog-setkasi',
    category: 'plastik-setkalar',
    price: 160000,
    unit: 'rulon',
    isNew: true,
    visual: 'plastic',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1,2×10 m', '1,2×10 м', '1.2×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['15×15 mm', '15×15 мм', '15×15 mm']),
      s(['Material', 'Материал', 'Material'], ['HDPE', 'HDPE', 'HDPE']),
    ],
    translations: {
      uz: {
        name: 'Plastik bog‘ setkasi',
        description:
          "Uzum va meva daraxtlarini qushlardan himoya qilish uchun plastik setka. 1,2 metr balandlik ko‘pchilik bog‘ to‘siqlari uchun mos. Material engil, lekin yirtilishga chidamli.",
      },
      ru: {
        name: 'Пластиковая садовая сетка',
        description:
          'Пластиковая сетка для защиты винограда и фруктовых деревьев от птиц. Высота 1,2 метра подходит для большинства садовых ограждений. Материал лёгкий, но устойчивый к разрыву.',
      },
      en: {
        name: 'Plastic garden mesh',
        description:
          'Plastic mesh for protecting grapes and fruit trees from birds. The 1.2-metre height suits most garden fences. The material is light yet tear-resistant.',
      },
    },
  },

  // ── Decorative ───────────────────────────────────────────────
  {
    slug: 'dekorativ-setka-rombsimon',
    category: 'dekorativ-setkalar',
    price: 340000,
    unit: 'dona',
    isFeatured: true,
    visual: 'decor',
    specs: [
      s(['O‘lcham', 'Размер', 'Size'], ['1×2 m', '1×2 м', '1×2 m']),
      s(['Qalinlik', 'Толщина', 'Thickness'], ['2 mm', '2 мм', '2 mm']),
      s(['Material', 'Материал', 'Material'], ['Po‘lat', 'Сталь', 'Steel']),
      s(['Qoplama', 'Покрытие', 'Coating'], ['Kukun bo‘yoq', 'Порошковая краска', 'Powder coated']),
    ],
    translations: {
      uz: {
        name: 'Dekorativ setka — rombsimon',
        description:
          "Interyer va fasad uchun lazer kesimli rombsimon panel. 2 mm po‘latdan tayyorlanadi, kukun bo‘yoq bilan qoplanadi. Bo‘shliq va soya o‘yini xonaga chuqurlik bag‘ishlaydi.",
      },
      ru: {
        name: 'Декоративная сетка — ромб',
        description:
          'Лазерно-вырезанная ромбовидная панель для интерьера и фасада. Изготавливается из стали 2 мм с порошковой окраской. Игра просветов и теней придаёт помещению глубину.',
      },
      en: {
        name: 'Decorative mesh — diamond',
        description:
          'A laser-cut diamond panel for interiors and facades. Made from 2 mm steel with a powder-coated finish. The interplay of openings and shadows adds depth to a room.',
      },
    },
  },
  {
    slug: 'dekorativ-setka-doiraviy',
    category: 'dekorativ-setkalar',
    price: 390000,
    unit: 'dona',
    inStock: false,
    visual: 'decor',
    specs: [
      s(['O‘lcham', 'Размер', 'Size'], ['1×2 m', '1×2 м', '1×2 m']),
      s(['Qalinlik', 'Толщина', 'Thickness'], ['2 mm', '2 мм', '2 mm']),
      s(['Naqsh', 'Узор', 'Pattern'], ['Doiraviy', 'Круглый', 'Circular']),
    ],
    translations: {
      uz: {
        name: 'Dekorativ setka — doiraviy naqsh',
        description:
          "Zamonaviy interyerlar uchun doiraviy naqshli dekorativ panel. Naqsh lazer bilan aniq kesiladi, qirralari silliqlanadi. Restoran, ofis va kvartiralarda ajratuvchi element sifatida ishlatiladi.",
      },
      ru: {
        name: 'Декоративная сетка — круги',
        description:
          'Декоративная панель с круговым узором для современных интерьеров. Узор точно вырезается лазером, кромки шлифуются. Используется как зонирующий элемент в ресторанах, офисах и квартирах.',
      },
      en: {
        name: 'Decorative mesh — circular pattern',
        description:
          'A decorative panel with a circular pattern for modern interiors. The pattern is precisely laser-cut and the edges are polished. Used as a dividing element in restaurants, offices and apartments.',
      },
    },
  },
  {
    slug: 'dekorativ-panel-lazer',
    category: 'dekorativ-setkalar',
    price: 520000,
    unit: 'dona',
    isNew: true,
    visual: 'decor',
    specs: [
      s(['O‘lcham', 'Размер', 'Size'], ['1,2×2,4 m', '1,2×2,4 м', '1.2×2.4 m']),
      s(['Qalinlik', 'Толщина', 'Thickness'], ['3 mm', '3 мм', '3 mm']),
      s(['Material', 'Материал', 'Material'], ['Po‘lat', 'Сталь', 'Steel']),
      s(['Buyurtma', 'Заказ', 'Custom'], ['Naqsh bo‘yicha', 'По эскизу', 'Custom pattern']),
    ],
    translations: {
      uz: {
        name: 'Dekorativ lazer panel 1,2×2,4',
        description:
          "Katta o‘lchamli lazer kesimli dekorativ panel. 3 mm po‘latdan tayyorlanadi va mijoz naqshi bo‘yicha buyurtma qilinishi mumkin. Fasad, zina va kirish zonalarini bezash uchun ideal.",
      },
      ru: {
        name: 'Декоративная лазерная панель 1,2×2,4',
        description:
          'Крупноформатная лазерно-вырезанная декоративная панель. Изготавливается из стали 3 мм, возможен заказ по эскизу клиента. Идеальна для оформления фасадов, лестниц и входных зон.',
      },
      en: {
        name: 'Decorative laser panel 1.2×2.4',
        description:
          'A large-format laser-cut decorative panel. Made from 3 mm steel and available with a custom customer pattern. Ideal for facades, staircases and entrance areas.',
      },
    },
  },

  // ── Other ────────────────────────────────────────────────────
  {
    slug: 'filtr-setkasi',
    category: 'boshqa-setkalar',
    price: 175000,
    unit: 'rulon',
    isFeatured: true,
    visual: 'filter',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×10 m', '1×10 м', '1×10 m']),
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['0,5×0,5 mm', '0,5×0,5 мм', '0.5×0.5 mm']),
      s(['Material', 'Материал', 'Material'], ['Zanglamas po‘lat', 'Нержавеющая сталь', 'Stainless steel']),
    ],
    translations: {
      uz: {
        name: 'Filtr setkasi 0,5 mm',
        description:
          "Suyuqlik va havoni mayda zarrachalardan tozalash uchun zanglamas filtr setka. 0,5 mm katak chang va qumni ushlab qoladi. Oziq-ovqat va texnik filtratsiyada qo‘llaniladi.",
      },
      ru: {
        name: 'Фильтровая сетка 0,5 мм',
        description:
          'Нержавеющая фильтровая сетка для очистки жидкостей и воздуха от мелких частиц. Ячейка 0,5 мм задерживает пыль и песок. Применяется в пищевой и технической фильтрации.',
      },
      en: {
        name: 'Filter mesh 0.5 mm',
        description:
          'Stainless filter mesh for removing fine particles from liquids and air. The 0.5 mm cell traps dust and sand. Used in food and technical filtration.',
      },
    },
  },
  {
    slug: 'silikon-setka',
    category: 'boshqa-setkalar',
    price: 210000,
    unit: 'rulon',
    isActive: false,
    visual: 'carbon',
    specs: [
      s(['Rulon o‘lchami', 'Размер рулона', 'Roll size'], ['1×5 m', '1×5 м', '1×5 m']),
      s(['Qalinlik', 'Толщина', 'Thickness'], ['2 mm', '2 мм', '2 mm']),
      s(['Material', 'Материал', 'Material'], ['Silikon', 'Силикон', 'Silicone']),
    ],
    translations: {
      uz: {
        name: 'Silikon setka',
        description:
          "Yuqori haroratga chidamli silikon setka. 2 mm qalinlik va elastik tuzilma issiqlik izolyatsiyasida ishlatiladi. Mahsulot hozircha omborda mavjud emas.",
      },
      ru: {
        name: 'Силиконовая сетка',
        description:
          'Термостойкая силиконовая сетка. Толщина 2 мм и эластичная структура применяются в теплоизоляции. Товар временно отсутствует на складе.',
      },
      en: {
        name: 'Silicone mesh',
        description:
          'Heat-resistant silicone mesh. The 2 mm thickness and elastic structure are used in thermal insulation. Currently out of stock.',
      },
    },
  },
  {
    slug: 'uglerod-setkasi',
    category: 'boshqa-setkalar',
    price: 460000,
    unit: 'm2',
    isNew: true,
    visual: 'carbon',
    specs: [
      s(['Katak o‘lchami', 'Размер ячейки', 'Cell size'], ['5×5 mm', '5×5 мм', '5×5 mm']),
      s(['Material', 'Материал', 'Material'], ['Uglerod tolasi', 'Углеродное волокно', 'Carbon fibre']),
      s(['Og‘irlik', 'Вес', 'Weight'], ['220 g/m²', '220 г/м²', '220 g/m²']),
    ],
    translations: {
      uz: {
        name: 'Uglerod setkasi',
        description:
          "Kompozit konstruksiyalar uchun yengil va mustahkam uglerod tolali setka. 220 g/m² og‘irlikda yuqori qattiqlik beradi. Avtomobilsozlik va sport jihozlarida qo‘llaniladi.",
      },
      ru: {
        name: 'Углеродная сетка',
        description:
          'Лёгкая и прочная сетка из углеродного волокна для композитных конструкций. При весе 220 г/м² обеспечивает высокую жёсткость. Применяется в автомобилестроении и спортивном инвентаре.',
      },
      en: {
        name: 'Carbon fibre mesh',
        description:
          'Lightweight, strong carbon fibre mesh for composite structures. At 220 g/m² it delivers high stiffness. Used in automotive and sports equipment.',
      },
    },
  },
];
