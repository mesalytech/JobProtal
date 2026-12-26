# Setup
`demo.html` kholein to design nazar aayega (sample entries). `index.html` asli site hai.

1. https://jooble.org/api/about se free API key lein.
2. GitHub par new repo banayein aur ye sari files upload karein (`.github` folder zaroor).
3. Repo > Settings > Secrets and variables > Actions > New secret: JOOBLE_KEY
4. Cloudflare > Workers & Pages > Pages > Connect to Git. Project name: jobportal
   Framework: None. Build command: khali chhorein. Output folder: `/`
5. GitHub > Actions > Daily jobs > Run workflow (pehli dafa jobs laane ke liye).
6. Google Search Console mein site add karein aur sitemap.xml submit karein.
   Verification ke liye HTML tag method: tag build.mjs ke <head> mein lagayein.

Agar naam `jobportal` na mile to config.json mein "url" badal dein.
WhatsApp number config.json mein hai (92 ke saath).

# Apni job add karna (data/manual.json)
[{"id":"m1","title":"Office Assistant","company":"ABC Traders","location":"Karachi","salary":"PKR 40,000",
"description":"Puri job detail","posted":"2026-12-26","lastDate":"2027-01-15","link":""}]

Manual job add karne ke baad Actions > Daily jobs > Run workflow chalayein.
