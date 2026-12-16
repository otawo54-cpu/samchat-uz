# Saytni internetga bepul qo‘yish (Cloudflare Pages + Render)

- **Frontend** (React/Vite) → Cloudflare Pages (bepul, karta kerak emas).
- **Backend** (Node/Express) → Render Web Service (bepul, karta kerak emas).
- **Baza** → MongoDB Atlas (allaqachon bor, bepul).

Loyiha GitHub’dagi `https://github.com/otawo54-cpu/samchat-uz` repoda turishi kerak. `gurung-uz` papkasidagi `samworg` remote shu repo’ga qaraydi.

## 1-qadam. Kodni GitHub’ga yuborish
`gurung-uz` papkasida:

```bash
git push samworg main
```

## 2-qadam. MongoDB Atlas ruxsati
MongoDB Atlas → **Network Access** → **Add IP Address** → `0.0.0.0/0` (Allow Access from Anywhere).
Aks holda Render’dagi backend bazaga ulanmaydi.

## 3-qadam. Backendni Render’da ishga tushirish
1. Render dashboard → **New** → **Web Service**.
2. Repo: `otawo54-cpu/samchat-uz`.
3. Sozlamalar:
   - **Runtime:** Node
   - **Instance Type:** Free
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
4. **Environment Variables**:
   - `MONGODB_URI` — Atlas ulanish havolasi (`gurung-uz/.env` dagi `MONGODB_URI` qiymati).
   - `JWT_SECRET` — uzun tasodifiy maxfiy kalit (`.env` dagi qiymat yoki yangi).
   - `NODE_ENV` — `production`.
   - `FRONTEND_ORIGIN` — Cloudflare Pages manzili (4-qadamdan keyin ma’lum bo‘ladi, masalan `https://samworg.pages.dev`). Bir nechta manzilni vergul bilan yozish mumkin.
5. **Create Web Service**. Tugagach havola olasiz: `https://<nom>.onrender.com`.
6. `FRONTEND_ORIGIN` ni 4-qadamdan keyin to‘ldirib, servisni qayta deploy qiling (**Manual Deploy → Deploy latest commit** yoki Save changes).

## 4-qadam. Frontendni Cloudflare Pages’da ishga tushirish
1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → ** Connect to Git**.
2. Repo: `otawo54-cpu/samchat-uz`.
3. Build sozlamalari:
   - **Framework preset:** Vite (yoki None)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Environment Variables**: `VITE_API_URL` = `https://<nom>.onrender.com` (3-qadamdagi Render havolasi).
5. **Save and Deploy**. Cloudflare sizga `https://<nom>.pages.dev` havolasini beradi.
6. Shu havolani Render’dagi `FRONTEND_ORIGIN` ga yozing (3-qadam, 6-band).

## Tekshirish
- `https://<nom>.onrender.com/health` → `{"status":"ok"}` bo‘lishi kerak.
- `https://<nom>.pages.dev` ni ochib, ro‘yxatdan o‘ting va kiring.

## Bepul reja cheklovlari
- Render 15 daqiqa harakatsizlikdan keyin uxlaydi. Birinchi kirish ~1 daqiqa sekin bo‘lishi mumkin.
- Cloudflare Pages’da har oy 500 marta build bepul.
- Free reja faqat test/uy ishi uchun.

## Muammo bo‘lsa
- Build xatosi: tegishli xizmatning **Logs** bo‘limini ko‘ring.
- Sayt ochildi, API ishlamadi: Render’dagi `MONGODB_URI`, `JWT_SECRET` va Atlas **Network Access** ni tekshiring.
- Login keyin qayta chiqib ketmoqda: Cloudflare’dagi `VITE_API_URL` to‘g‘riligini va Render’dagi `FRONTEND_ORIGIN` aynan Pages manzili ekanini tekshiring.
