# KushKerkonGjen – Demo (Vite + React)

Portal pune **demo** me:
- Jobs + Candidates (të dyja anët: punëdhënës & punëmarrës)
- Postim njoftimi & Postim CV
- Panel Admin i fshehur (miratim/fshehje/fshirje + redaktim + Ads/Settings)
- Ruajtje lokale në `localStorage` (për test pa Firebase)
- Tailwind për stilim (përfshirë me CDN në `index.html`)

## Si ta nisesh
1. Shkarko këtë projekt (zip) dhe hap një terminal brenda dosjes.
2. Instalimet:
   ```bash
   npm install
   ```
3. Nis dev serverin:
   ```bash
   npm run dev
   ```
4. Hape linkun lokal që të jep Vite (p.sh. http://localhost:5173).

## Si të testosh adminin
- Kliko butonin **Admin** në header dhe fut kodin: `ADMIN2024`.
- Do hapet Paneli i Adminit ku mund të moderosh Jobs dhe Candidates.

## Kalimi në Firebase (prod)
- Zëvendëso layer-in `localStorage` me Firestore sipas strukturës/rregullave që të dërgova më parë.
- Shto `firebaseConfig` dhe përdor `addDoc`, `onSnapshot`, `serverTimestamp`, etj.
- Vendos rregullat Firestore që vetëm `approved` të jenë publike, dhe adminët (UID në koleksion) të kenë të drejtë write.

Gëzuar testimin! 😊


## Deploy në Railway

1. Krijo një repo në GitHub dhe ngarko këto skedarë (ose `git init` → `git add .` → `git commit -m "init"` → `git branch -M main` → `git remote add origin ...` → `git push -u origin main`).  
2. Hape [Railway](https://railway.app) → **New Project** → **Deploy from GitHub** → zgjidh rep-on.
3. Railway (Nixpacks) do ekzekutojë automatikisht:
   - `npm ci`
   - `npm run build`
   - dhe pastaj **Start**: `vite preview --host 0.0.0.0 --port $PORT`
4. Pasi deploy përfundojë, kliko **Open URL**. App-i shërbehet nga `dist/` si SPA.
5. (Opsionale) Te **Variables** mund të shtosh ENV p.sh. `NODE_ENV=production`.

> Shënim: Nëse preferon server Express, mund të përdorësh një `server.js` që shërben `dist/` dhe `Procfile: web: node server.js`. Ky projekt përdor `vite preview` për thjeshtësi.
