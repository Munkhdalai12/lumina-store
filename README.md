# Lumina Fashion Jewelry Store — Онлайн дэлгүүр

Lumina Fashion Jewelry Store-д зориулсан Монгол хэл дээрх онлайн дэлгүүр. Хэрэглэгч бараа үзэж, сагсанд нэмээд захиалга өгнө. Төлбөрийг дансаар хийх бөгөөд захиалгын төлвөө кодоор шалгана. Админ самбараас бараа болон захиалгыг удирдана.

- **Стек:** HTML + Tailwind CSS v4 + Vanilla JavaScript. Build хийх шаардлагагүй.
- **Өгөгдөл:** эхлээд `localStorage` (demo/MVP), дараа нь **Supabase** руу нэг тохиргоогоор шилжинэ.
- **Байршуулах:** GitHub Pages (үнэгүй).

---

## 1. Фолдерын бүтэц

```
lumina-store/
├── index.html              # Дэлгүүр (нүүр, каталог, бараа, сагс, захиалга, шалгах)
├── admin.html              # Админ самбар
├── manifest.webmanifest    # Утсанд апп болгон суулгах тохиргоо (PWA)
├── assets/
│   ├── css/
│   │   ├── tailwind.css    # src/tailwind.css-ээс бүтээсэн Tailwind (гараар бүү засварла)
│   │   └── styles.css      # Брэндийн өнгө, товч, форм, карт
│   ├── img/
│   │   ├── logo.svg        # Лого — жинхэнэ логогоор солино
│   │   └── icon-*.png      # Утасны апп-ын дүрс
│   └── js/
│       ├── config.js       # ⭐ Дэлгүүрийн мэдээлэл, данс, хүргэлт, нууц үг
│       ├── utils.js        # Туслах функцууд (₮ формат, утас шалгах, toast г.м.)
│       ├── seed.js         # Жишээ бараа (анх ачаалахад)
│       ├── store.js        # Өгөгдлийн давхарга: Local ↔ Supabase
│       ├── app.js          # Дэлгүүрийн хуудсууд
│       └── admin.js        # Админ самбар
├── src/
│   └── tailwind.css        # Tailwind эх файл (өнгө, фонтын тохиргоо)
├── privacy.html            # Нууцлалын бодлого (Meta app-д шаардлагатай)
├── supabase/
│   ├── schema.sql          # Supabase хүснэгт, RLS, функцууд
│   ├── seed.sql            # Жишээ бараа
│   ├── instagram_bot.sql   # Instagram ботын хүснэгтүүд
│   └── functions/instagram-webhook/index.ts   # Instagram AI бот
├── docs/
│   └── PROMPT.md           # AI-д өгөх prompt
├── package.json            # Tailwind бүтээх скрипт
└── README.md
```

## 2. Системийн бүтэц

```
 Хэрэглэгч ─► index.html ─┐
                          ├─► app.js / admin.js ─► window.Store (store.js)
 Эзэн      ─► admin.html ─┘                             │
                                          ┌─────────────┴─────────────┐
                                    LocalAdapter                SupabaseAdapter
                                  (localStorage, demo)     (Postgres + RLS + RPC функц)
```

UI код зөвхөн `Store.listProducts()`, `Store.placeOrder()`, `Store.trackOrder()` гэх мэт функцуудыг дууддаг. Тиймээс өгөгдлийн эх үүсвэр солигдоход UI-г өөрчлөх шаардлагагүй.

---

## 3. Эхлэхээс өмнө: `assets/js/config.js`-ийг засах

| Талбар | Юу оруулах вэ |
|---|---|
| `store.phone`, `store.instagramUrl` | Утас, Instagram (одоо дэлгүүрийн bio-оос авсан мэдээлэл байгаа) |
| `store.hours`, `store.pickupAddress` | Ажлын цаг, очиж авах хаяг (**одоогийнх нь жишээ**) |
| `bank.*` | **Жинхэнэ дансны мэдээлэл** (одоогийнх нь жишээ) |
| `delivery.*` | Хүргэлтийн үнэ, үнэгүй хүргэлтийн босго |
| `admin.passwordSha256` | Шинэ нууц үгийн hash (доор заавар бий) |
| `demoMode` | Бүх зүйл бэлэн болмогц `false` |

**Админы нууц үг солих:** `admin.html` руу `lumina2026` нууц үгээр нэвтэрнэ. **Нөөц, тохиргоо** → **Нууц үг солих** хэсэгт шинэ нууц үгээ бичээд **Код гаргах** дарна. Гарсан кодыг `config.js`-ийн `passwordSha256` мөрөнд хуулж тавина.

> ⚠️ (Supabase холбохоос өмнөх) localStorage горимд нууц үг зөвхөн хөтөч дээр шалгагддаг. Мөн захиалга **тухайн хөтөч дээр л** хадгалагдана. Өөрөөр хэлбэл хэрэглэгчийн өгсөн захиалга эзний компьютер дээр харагдахгүй. Иймээс энэ горим нь **үзүүлэн, туршилтад** зориулагдсан. Жинхэнэ худалдаа эхлэхээс өмнө **Supabase руу шилжинэ** (5-р хэсэг).

**Бараа оруулах:** Админ → **Бараа** → **+ Бараа нэмэх**. Зургийг шууд оруулбал автоматаар жижигрүүлнэ. Жишээ барааг устгах эсвэл засаж ашиглана.

---

## 4. GitHub Pages дээр байршуулах

1. [github.com](https://github.com) дээр бүртгүүлж нэвтэрнэ.
2. **New repository** дарж `lumina-store` нэр өгөөд **Public** сонгож **Create** дарна.
3. **uploading an existing file** холбоосоор `lumina-store` фолдер доторх **бүх файл, фолдерыг** чирж оруулаад **Commit changes** дарна.
   Git ашигладаг бол:
   ```bash
   cd lumina-store
   git init && git add . && git commit -m "Lumina store v1"
   git branch -M main
   git remote add origin https://github.com/<таны-нэр>/lumina-store.git
   git push -u origin main
   ```
4. Repo → **Settings** → **Pages** → **Source: Deploy from a branch** → **Branch: main / (root)** → **Save**.
5. 1–2 минутын дараа сайт `https://<таны-нэр>.github.io/lumina-store/` хаягаар нээгдэнэ. Админ: `.../lumina-store/admin.html`.
6. Өөрийн домэйн (жишээ нь `lumina.mn`) холбох бол: Settings → Pages → **Custom domain**. Домэйн нийлүүлэгч дээрээ GitHub-ийн заасан DNS бичлэгийг нэмнэ.

**Компьютер дээрээ турших:** файлыг давхар товшиж нээхэд ажиллана. Эсвэл `npx serve .` (Node.js шаардлагатай) ажиллуулаад `http://localhost:3000` руу орно.

---

## 5. Supabase руу шилжих (жинхэнэ захиалга авахын тулд)

> ✅ **Холбогдсон:** Supabase project `lumina-store` (Токио), `config.js` дээр `dataSource: "supabase"`. Олон нийтийн бүртгэл хаалттай, админ эрхийг `public.admins` хүснэгтээр олгоно. `supabase/seed.sql` нь жишээ бараа.

Шинээр тохируулах бол:

1. [supabase.com](https://supabase.com) → **New project** (үнэгүй багц хангалттай).
2. **SQL Editor** → `supabase/schema.sql`-ийн агуулгыг бүтнээр нь хуулж **Run** дарна.
3. **Authentication → Users → Add user**: админы и-мэйл, нууц үгийг үүсгэнэ.
4. **Project Settings → API** хэсгээс `Project URL` болон `anon public` key-г хуулна.
5. `config.js` дээр:
   ```js
   dataSource: "supabase",
   supabase: { url: "https://xxxx.supabase.co", anonKey: "eyJ..." },
   ```
6. `index.html` болон `admin.html`-ийн доод хэсэгт байгаа энэ мөрийн тайлбарыг авна (`<!--` `-->` устгана):
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"></script>
   ```
7. Жишээ барааг оруулах: localStorage горимд **Нөөц → JSON нөөц татах** хийнэ. Дараа нь Supabase горимд нэвтэрч **Нөөцөөс сэргээх**-ээр оруулна.

**Аюулгүй байдал:** `anon` key-г нийтэд харуулж болно, учир нь RLS дүрэм хамгаалдаг. Харин `service_role` key-г **хэзээ ч** сайтын кодонд бүү тавь. Захиалгын үнэ болон үлдэгдлийг `place_order` функц сервер дээр дахин тооцдог тул хэрэглэгч үнийг хуурамчаар өөрчилж чадахгүй. Хүргэлтийн үнийг өөрчилбөл `config.js` болон `schema.sql`-ийн `place_order` хоёуланг нь шинэчилнэ.

---

## 6. QPay төлбөр (дараагийн шат)

QPay-ээр төлбөр авахын тулд эхлээд банк/QPay-тэй **merchant гэрээ** байгуулж client ID, secret авна. Тэдгээрийг **зөвхөн серверт** (Supabase Edge Function эсвэл Vercel serverless) хадгалж invoice үүсгэнэ. Callback ирэхэд захиалгын төлвийг `paid` болгоно. Бэлэн болмогц `config.js` → `payments.qpay: true`. Дэлгэрэнгүй prompt-ыг `docs/PROMPT.md`-ээс үзнэ үү.

---

## 6б. Instagram AI бот

Reel/пост дээр түлхүүр үгтэй (жишээ нь "үнэ") коммент бичсэн хүнд бот автоматаар DM илгээж, DM-д Claude AI дэлгүүрийн **бодит бараа, үнэ, үлдэгдлээр** Монгол хэлээр хариулна. Мэдэхгүй асуулт, гомдол, буцаалт гэх мэт тохиолдолд тухайн хүнийг **танд шилжүүлж** бот зогсоно. Мөн та Instagram апп-аас өөрөө хариулбал бот тэр хүнд автоматаар зогсоно. Удирдлага: **Админ → Instagram бот**.

| Файл | Үүрэг |
|---|---|
| `supabase/instagram_bot.sql` | Ботын хүснэгтүүд (тохиргоо, яриа, мессеж) |
| `supabase/functions/instagram-webhook/index.ts` | Meta webhook хүлээн авч AI-аар хариулдаг функц |
| `privacy.html` | Meta app-д шаардлагатай нууцлалын бодлого + мэдээлэл устгах заавар |

**Тохируулах дараалал:**
1. Supabase SQL Editor дээр `supabase/instagram_bot.sql`-ийг ажиллуулна.
2. Supabase → Edge Functions → **Deploy a new function** → нэр `instagram-webhook` → `index.ts`-ийн кодыг хуулна → **Verify JWT унтраана** → Deploy.
3. [developers.facebook.com](https://developers.facebook.com) → **Create App** → Instagram product → *API setup with Instagram login*:
   - Instagram professional (business) аккаунтаа нэмж **access token** үүсгэнэ;
   - Webhook: Callback URL = `https://<project>.supabase.co/functions/v1/instagram-webhook`, Verify token = өөрийн сонгосон нууц үг; **messages**, **comments** талбарыг subscribe хийнэ;
   - App settings → Privacy policy URL = `.../privacy.html`, Data deletion URL = `.../privacy.html#data-deletion`; app-ийг **Live** болгоно.
4. Supabase → Edge Functions → **Secrets**: `IG_ACCESS_TOKEN`, `IG_APP_SECRET` (Instagram app secret), `IG_VERIFY_TOKEN`, `ANTHROPIC_API_KEY` ([console.anthropic.com](https://console.anthropic.com)).
5. Админ → Instagram бот → тохиргоо (данс, цаг, түлхүүр үг) → **Ботыг асаах**.

> Instagram access token ~60 хоногт дуусдаг. Дуусахаас өмнө Meta app дээр шинэчлээд `IG_ACCESS_TOKEN`-оо солино.

## 7. Утсан дээр апп шиг ашиглах

Сайт утсанд зориулагдсан. Утсан дээр доод цэс (Нүүр · Дэлгүүр · Сагс · Захиалга), барааны хуудсанд "Сагсанд нэмэх" товч, сагс болон захиалгын хуудсанд нийт дүнтэй товч дэлгэцийн доод хэсэгт байнга харагдана. Мөн толгой хэсэгт "Залгах" товч бий.

**Утасны нүүр дэлгэцэнд апп болгон нэмэх:**
- **Android (Chrome):** сайтыг нээгээд ⋮ цэс → **Add to Home screen / Install app**. Эсвэл footer дээрх "Утсандаа апп болгон суулгах" товчийг дарна.
- **iPhone (Safari):** Share товч ⬆️ → **Add to Home Screen**.

Апп-ын нэр, өнгө `manifest.webmanifest`-д, дүрс нь `assets/img/icon-*.png`-д байна. Жинхэнэ логогоор солих бол ижил хэмжээтэй PNG зураг бэлдэнэ (180, 192, 512px).

## 8. Загвар өөрчлөх

- Өнгө, товч, картын загвар: `assets/css/styles.css`-ийн эхэнд байгаа `--gold`, `--bg` зэрэг хувьсагчууд.
- HTML/JS дээр **шинэ Tailwind класс** нэмбэл CSS-ээ дахин бүтээнэ (Node.js хэрэгтэй):
  ```bash
  npm run build:css
  ```
- Лого: `assets/img/logo.svg`-ийг дэлгүүрийн жинхэнэ логогоор солино (PNG бол `index.html`, `admin.html` доторх `logo.svg` гэсэн бичлэгийг солино).

## 9. Захиалгын урсгал

```
Шинэ ─► Төлбөр баталгаажсан ─► Бэлтгэж байна ─► Хүргэлтэнд гарсан ─► Хүргэгдсэн
  └──────────────────────────► Цуцлагдсан (бэлэн барааны үлдэгдэл буцаж нэмэгдэнэ)
```
Эзэн өдөр бүр банкны хуулгаа шалгана. Гүйлгээний утга дээрх **LM-XXXXXX** кодоор захиалгыг олж төлвийг нь **Төлбөр баталгаажсан** болгоно.
