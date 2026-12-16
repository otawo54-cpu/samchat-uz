# Samchat

React + Vite frontend va Express + MongoDB backend bilan ishlaydigan foto-ijtimoiy tarmoq. Samchat a’zolari surat, post va 24 soatlik story ulashishi, bir-birini kuzatishi hamda follow so‘rovlarini qabul yoki rad etishi mumkin.

## Ishga tushirish

1. `gurung-uz` papkasida `npm install` bajaring.
2. `.env.example` faylidan nusxa olib, nusxasini `.env` deb nomlang. Atlas ulanish manzilini `.env` dagi `MONGODB_URI` qiymatiga qo‘ying. Sayt nomi o‘zgarsa ham ma’lumotlar bazasi nomi `gurung` bo‘lib qoladi.
3. `JWT_SECRET` qiymatini o‘zingiz uchun uzun tasodifiy matnga almashtiring. `.env` Git’ga qo‘shilmaydi.
4. Backend’ni bir terminalda `npm run dev:server` buyrug‘i bilan ishga tushiring. API `http://localhost:7777` da ishlaydi.
5. Frontend’ni boshqa terminalda `npm run dev` buyrug‘i bilan ishga tushiring. Vite odatda `http://localhost:5173` manzilini beradi.

## Asosiy API’lar

Login qilingan foydalanuvchining cookie tokeni bilan ishlaydi.

| Method | Endpoint | Vazifasi |
| --- | --- | --- |
| `POST` | `/auth/signup` | Hisob yaratish |
| `POST` | `/auth/login` | Tizimga kirish |
| `POST` | `/auth/logout` | Tizimdan chiqish |
| `GET` | `/profile` | Joriy foydalanuvchi profilini olish |
| `PATCH` | `/profile/update` | Profilni yangilash |
| `GET` | `/users` | Boshqa barcha a’zolar |
| `GET` | `/connection/requests/received` | Kelgan follow so‘rovlari |
| `GET` | `/connection/requests/sent` | Yuborilgan, javob kutilayotgan so‘rovlar |
| `GET` | `/connection/accepted` | Joriy foydalanuvchi qabul qilgan so‘rovlar |
| `GET` | `/connection/rejected` | Joriy foydalanuvchi rad etgan so‘rovlar |
| `GET` | `/connection/connections` | Qabul qilingan aloqalar |
| `GET` | `/connection/summary` | Aloqalar statistikasi |
| `POST` | `/connection/request/followRequest/:toUserId` | Follow so‘rovi yuborish |
| `POST` | `/connection/requests/:connectionId/accepted` | So‘rovni qabul qilish |
| `POST` | `/connection/requests/:connectionId/rejected` | So‘rovni rad etish |
| `DELETE` | `/connection/requests/:connectionId` | Yuborilgan so‘rovni bekor qilish |
| `GET` | `/posts/feed` | O‘zaro qabul qilingan aloqalarning postlari |
| `GET` | `/posts/explore` | Boshqa a’zolarning postlari |
| `GET` | `/posts/user/:userId` | A’zoning postlari |
| `POST` | `/posts` | Suratli post ulashish |
| `POST` | `/posts/:postId/like` | Postga like qo‘yish yoki olib tashlash |
| `POST` | `/posts/:postId/comments` | Izoh yozish |
| `DELETE` | `/posts/:postId` | O‘z postingizni o‘chirish |
| `GET` | `/stories` | O‘zingiz va aloqalaringiz storylari |
| `POST` | `/stories` | 24 soatlik story ulashish |
| `DELETE` | `/stories/:storyId` | O‘z storyingizni o‘chirish |

Post va story rasmlari frontend’da 4 MB gacha siqilmagan fayl sifatida tanlanadi va MongoDB’da data URI ko‘rinishida saqlanadi. Katta trafik uchun alohida fayl saqlash xizmati qo‘shish ma’qul.

## GitHub’ga avtomatik yuborish

Har commitdan keyin o‘zgarishlar GitHub’dagi `samworg` remote’iga o‘zi push bo‘ladi. Buni `.githooks/post-commit` skripti bajaradi. Yangi klonda hook ishlashi uchun bir marta quyidagini bajaring:

```
git config core.hooksPath .githooks
```
