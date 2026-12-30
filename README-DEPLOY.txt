BookStore MERN — Live করার নির্দেশনা
====================================

কী ঠিক করা হয়েছে:
- vercel.json ভুল folder (Backend/index.js) দেখাচ্ছিল, backend আসলে root-এ — ঠিক করা হয়েছে। এখন একটাই Vercel project-এ frontend + backend দুটোই চলবে।
- frontend/package.json-এ তিনটা duplicate build script ছিল (শেষেরটা next build) — এখন শুধু vite build।
- vite.config.js যোগ করা হয়েছে, পুরনো মৃত API URL সরিয়ে same-origin করা হয়েছে।
- config.js থেকে hardcoded MongoDB URL সরিয়ে process.env.MONGODB_URL করা হয়েছে।

⚠️ জরুরি নিরাপত্তা: পুরনো MongoDB password-টা public GitHub repo-তে ছিল।
MongoDB Atlas-এ গিয়ে Database Access থেকে ওই user-এর password এখনই বদলে ফেলো (rotate)।
নতুন connection string শুধু Vercel dashboard-এ বসাবে, code-এ বা chat-এ কখনো নয়।

ধাপ ১ — নিজের Mac-এ code বসাও (Terminal-এ পুরো block একসাথে paste করো):
cd /Users/shaharabi/Documents/MyCode && ls BookStore-MERN-Stack/index.js && unzip -o ~/Downloads/bookstore-live-fix.zip -d BookStore-MERN-Stack && cd BookStore-MERN-Stack && ls vercel.json frontend/vite.config.js

(ZIP-টা Downloads-এ না থাকলে path বদলে নাও। repo folder-এর নাম আলাদা হলে সেটা বসাও।)

ধাপ ২ — GitHub-এ push করো:
cd /Users/shaharabi/Documents/MyCode/BookStore-MERN-Stack && git add -A && git commit -m "Fix Vercel deploy: single project, env-based MongoDB URL" && git push

ধাপ ৩ — Vercel-এ deploy:
1. vercel.com → Add New → Project → BookStore-MERN-Stack repo import করো।
2. Root Directory: ./ (root-ই রাখো, frontend নয়)। Framework Preset: Other।
3. Environment Variables-এ যোগ করো: MONGODB_URL = তোমার নতুন Atlas connection string (rotate করার পরেরটা)।
4. Atlas-এ Network Access-এ 0.0.0.0/0 allow করা আছে কিনা দেখে নাও, না হলে Vercel থেকে connect হবে না।
5. Deploy চাপো।

ধাপ ৪ — যাচাই:
- https://তোমার-project.vercel.app খুললে BookStore UI আসবে।
- https://তোমার-project.vercel.app/api/health খুললে {"status":"ok"} আসবে।
- বই যোগ/দেখা কাজ করলে বুঝবে DB connect হয়েছে। /books-এ 500 এলে MONGODB_URL আর Atlas Network Access আবার দেখো।

Local-এ চালাতে চাইলে: root-এ MONGODB_URL=... npm start (port 5555), আরেক Terminal-এ cd frontend && npm install && npm run dev — Vite proxy /books backend-এ পাঠিয়ে দেবে।
