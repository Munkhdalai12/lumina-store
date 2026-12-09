/* ==========================================================
   ЖИШЭЭ БАРАА — жинхэнэ бараагаар Админ самбараас солино.
   Админ → "Бараа" хэсгээс засах, устгах, шинээр нэмэх боломжтой.
   ========================================================== */
window.LUMINA_SEED = [
  { id: "p01", name: "Cuban link бугуйвч, чулуун шигтгээтэй", category: "bracelet", price: 285000, stock: 4, availability: "ready", featured: true,
    material: "925 мөнгө, цагаан алтан бүрхүүл, циркон чулуу", sizes: ["18см", "20см", "22см"],
    description: "Өргөн, хүнд жинтэй Cuban хэлхээ. Түгжээ нь давхар хамгаалалттай тул өдөр тутам зүүхэд найдвартай." },
  { id: "p02", name: "Tennis гинж, 4мм", category: "necklace", price: 320000, stock: 3, availability: "ready", featured: true,
    material: "925 мөнгө, циркон чулуу", sizes: ["45см", "50см", "55см"],
    description: "Нэг эгнээ гялалзсан чулуутай сонгодог tennis гинж. Ганцаараа ч, давхарлаж ч зүүнэ." },
  { id: "p03", name: "Rope гинж, алтлаг", category: "necklace", price: 145000, stock: 8, availability: "ready", featured: false,
    material: "Зэвэрдэггүй ган, 18К алтан бүрхүүл", sizes: ["50см", "60см"],
    description: "Мушгиа хэлбэрийн хэлхээтэй, гэрэлд гялалзах rope гинж. Устай хүрэлцэхэд өнгө алдахгүй." },
  { id: "p04", name: "Signet бөгж, хар чулуутай", category: "ring", price: 98000, stock: 6, availability: "ready", featured: true,
    material: "925 мөнгө, оникс чулуу", sizes: ["17", "18", "19", "20", "21"],
    description: "Хавтгай нүүртэй, хар оникс шигтгээтэй signet бөгж. Хэмжээгээ сайн мэдэхгүй бол бидэнтэй холбогдоорой." },
  { id: "p05", name: "Хөндий bubble бөгж", category: "ring", price: 76000, stock: 0, availability: "preorder", preorderDays: 14, featured: false,
    material: "925 мөнгө", sizes: ["16", "17", "18", "19"],
    description: "Бөөрөнхий хэлбэртэй, хөнгөн жинтэй бөгж. Захиалгаар 14 хоногт ирнэ." },
  { id: "p06", name: "Дусал ээмэг, циркон", category: "earring", price: 68000, stock: 10, availability: "ready", featured: false,
    material: "925 мөнгө, циркон чулуу", sizes: [],
    description: "Нарийн, дэгжин дусал хэлбэрийн ээмэг. Харшил үүсгэдэггүй." },
  { id: "p07", name: "Stud ээмэг, дөрвөлжин", category: "earring", price: 54000, stock: 12, availability: "ready", featured: true,
    material: "925 мөнгө, циркон чулуу", sizes: [],
    description: "Өдөр бүр зүүхэд тохиромжтой жижиг дөрвөлжин stud ээмэг. Эрэгтэй, эмэгтэй аль алинд." },
  { id: "p08", name: "Box гинжтэй бугуйвч", category: "bracelet", price: 89000, stock: 2, availability: "ready", featured: false,
    material: "925 мөнгө", sizes: ["18см", "20см"],
    description: "Нарийн box хэлхээтэй минимал бугуйвч. Цагтай хамт зүүхэд гоё." },
  { id: "p09", name: "Хатгамал хээтэй zip hoodie", category: "apparel", price: 330000, stock: 5, availability: "ready", featured: true,
    material: "100% хөвөн, зузаан даавуу", sizes: ["S", "M", "L", "XL"],
    description: "Маш зузаан, хүнд даавуутай zip hoodie. Нуруундаа том хатгамал хээтэй." },
  { id: "p10", name: "Хэвлэмэл ханцуйтай цамц", category: "apparel", price: 260000, stock: 0, availability: "preorder", preorderDays: 21, featured: false,
    material: "100% хөвөн", sizes: ["M", "L", "XL"],
    description: "Ханцуйндаа өнгөлөг хэвлэмэлтэй, оймсон захтай цамц. Захиалгаар 21 хоногт ирнэ." },
  { id: "p11", name: "Хос бөгж, сийлбэртэй", category: "ring", price: 158000, stock: 4, availability: "ready", featured: false,
    material: "925 мөнгө", sizes: ["15", "16", "17", "18", "19", "20"],
    description: "Хосын бөгж, дотор талд нь нэр эсвэл огноо сийлүүлж болно. Сийлбэрийн текстээ захиалгын тэмдэглэлд бичээрэй." },
  { id: "p12", name: "Iced Cuban бугуйвч, 12мм", category: "bracelet", price: 450000, stock: 1, availability: "ready", featured: false,
    material: "925 мөнгө, цагаан алтан бүрхүүл, бүтэн чулуун шигтгээ", sizes: ["20см", "22см"],
    description: "Бүтэн гадаргуу нь чулуун шигтгээтэй, онцлох загвар. Үлдэгдэл цөөн." }
].map((p, i) => ({
  images: [],
  active: true,
  preorderDays: 0,
  ...p,
  createdAt: new Date(Date.now() - i * 86400000).toISOString()
}));
