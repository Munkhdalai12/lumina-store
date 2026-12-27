/* ==========================================================
   Lumina Fashion Jewelry Store — Тохиргоо
   Энэ файлд дэлгүүрийн мэдээллийг өөрчилнө.
   ========================================================== */
window.LUMINA_CONFIG = {
  // Туршилтын горим: true үед сайтын дээд хэсэгт "жишээ мэдээлэл" гэсэн тэмдэглэгээ гарна.
  // Жинхэнэ бараа, дансны мэдээллээ оруулсны дараа false болгоно.
  demoMode: false,

  store: {
    name: "Lumina",
    fullName: "Lumina Fashion Jewelry Store",
    tagline: "Хэзээ ч хямдрал зарлахгүй",
    intro: "100% оригинал, өндөр чанартай гоёл чимэглэл болон хувцас. Бэлэн болон захиалгаар.",
    phone: "+976 8606 8324",
    phoneRaw: "+97686068324",
    instagramUrl: "https://www.instagram.com/lumina_fashion_jewelry_store/",
    instagramHandle: "@lumina_fashion_jewelry_store",
    facebookUrl: "",                       // Facebook хуудас байвал холбоосыг оруулна
    city: "Улаанбаатар",
    hours: "Өдөр бүр 10:00–19:30",
    pickupAddress: "Баянгол дүүрэг, 3,4-р хороолол, Ачлал их дэлгүүр 3 давхар, Lumina Fashion Store"
  },

  // Дансаар шилжүүлэх төлбөрийн мэдээлэл
  bank: {
    bankName: "Хаан банк",
    accountNumber: "5429604488",
    iban: "MN650005005429604488",
    accountHolder: "Бямба-Очир Батзолбоо",
    note: "Гүйлгээний утга дээр захиалгын код болон утасны дугаараа бичнэ үү."
  },

  delivery: {
    ubFee: 5000,          // Улаанбаатар доторх хүргэлт (₮)
    ruralFee: 10000,      // Орон нутаг руу илгээх (₮)
    freeOver: 300000,     // Энэ дүнгээс дээш бол хүргэлт үнэгүй (₮), 0 бол үнэгүй хүргэлтгүй
    districts: [
      "Баянгол", "Баянзүрх", "Сонгинохайрхан", "Сүхбаатар", "Хан-Уул",
      "Чингэлтэй", "Налайх", "Багануур", "Багахангай", "Орон нутаг"
    ]
  },

  payments: {
    bankTransfer: true,
    qpay: false           // QPay merchant гэрээ + backend холбогдсоны дараа true болгоно
  },

  // Өгөгдлийн эх үүсвэр: "local" (localStorage, demo) эсвэл "supabase"
  dataSource: "supabase",
  supabase: {
    url: "https://gjrvpolcjgpwexulvvtp.supabase.co",
    // Publishable key — нийтэд харагдаж болно (RLS хамгаална). Secret key-г ХЭЗЭЭ Ч энд бүү тавь.
    anonKey: "sb_publishable_NFRNALMEg9_MqcD-im4ngQ_dKvoOPhr"
  },

  admin: {
    // Анхны нууц үг: lumina2026 — заавал солино (README-д заавар бий).
    // Санамж: энэ шалгалт зөвхөн хөтөч дээр ажилладаг тул жинхэнэ хамгаалалт биш.
    // Supabase руу шилжихэд Supabase Auth ашиглана.
    passwordSha256: "287e8448d5255fc52e4f5de79a569b17ec3c4407158cc789f601a6227e1c5b52"
  }
};
