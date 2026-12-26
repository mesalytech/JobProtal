import fs from 'node:fs';
const C=JSON.parse(fs.readFileSync('config.json'));
const CSS=fs.readFileSync('style.css','utf8');
const read=f=>JSON.parse(fs.readFileSync(f));
const day=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi'}).format(d);
const plus=(d,n)=>day(new Date(Date.parse(d)+n*864e5));
const today=day();
const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>clean(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let jobs=read('data/jobs.json');

if(process.argv.includes('--fetch')){
  const key=process.env.JOOBLE_KEY; if(!key) throw new Error('JOOBLE_KEY missing');
  const map=new Map(jobs.map(j=>[j.id,j])); let ok=0;
  for(const keywords of C.keywords){
    try{
      const r=await fetch('https://jooble.org/api/'+key,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({keywords,location:C.location})});
      if(!r.ok) throw new Error(r.status);
      for(const x of (await r.json()).jobs??[]){
        const id=String(x.id).replace(/[^\w-]/g,''), old=map.get(id);
        const first=old?.posted??day(x.updated?new Date(x.updated):new Date());
        map.set(id,{id,title:clean(x.title),company:clean(x.company),location:clean(x.location),salary:clean(x.salary),description:clean(x.snippet),source:clean(x.source),link:x.link,posted:first,lastDate:plus(first,C.expiryDays),seen:today});
      }
      ok++;
    }catch(e){console.log('Fetch failed:',keywords,e.message)}
  }
  if(!ok) throw new Error('All fetches failed');
  jobs=[...map.values()].filter(j=>j.seen>=plus(today,-120));
  fs.writeFileSync('data/jobs.json',JSON.stringify(jobs));
}

const live=[...read('data/manual.json').map(j=>({...j,manual:true})),...jobs]
  .filter(j=>j.title&&j.lastDate>=today).sort((a,b)=>b.posted.localeCompare(a.posted));
const wa=j=>`https://wa.me/${C.whatsapp}?text=`+encodeURIComponent(`Assalam o Alaikum, I want to apply for this job.
Job: ${clean(j.title)}
Company: ${clean(j.company)||'-'}
Location: ${clean(j.location)||'-'}
Details: ${C.url}/job/${j.id}
Please tell me how to send my CV.`);
const page=(title,desc,path,body,ld='',home='index.html')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc).slice(0,160)}"><link rel="canonical" href="${C.url}${path}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc).slice(0,160)}"><meta property="og:url" content="${C.url}${path}"><meta property="og:type" content="website">
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet"><style>${CSS}</style>${ld}</head><body>
<nav><a href="${home}">${esc(C.name)}</a></nav>${body}
<footer>${esc(C.name)} is an independent job listing and application help service, not the employer. Check the original advert before applying, and never pay money for a promise of a job.</footer></body></html>`;
const card=(j,base='job/')=>`<article data-end="${esc(j.lastDate)}"><div><h2><a href="${base}${j.id}.html">${esc(j.title)}</a></h2><p>${[j.company,j.location,j.salary].filter(Boolean).map(esc).join(', ')}</p><small>${j.manual?'Last date':'Listed until'} ${esc(j.lastDate)}</small></div><a class="btn" href="${wa(j)}" target="_blank" rel="noopener">Apply Now</a></article>`;
const hide=`<script>const t=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi'}).format(new Date());document.querySelectorAll('[data-end]').forEach(e=>{if(e.dataset.end<t)e.remove()});const q=document.getElementById('q');if(q)q.oninput=()=>document.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(q.value.toLowerCase()))</script>`;

fs.rmSync('job',{recursive:true,force:true}); fs.mkdirSync('job');
fs.writeFileSync('index.html',page(`Latest Jobs in ${C.location} Today | ${C.name}`,`New jobs in ${C.location}, updated every morning. Government, private, teaching, IT, driver and sales jobs. Apply on WhatsApp.`,'/',
`<header><h1>Latest jobs in ${esc(C.location)}</h1><p>${live.length} open positions, updated ${today}</p><input id="q" type="search" aria-label="Search jobs" placeholder="Search job, company or city"></header><main>${live.map(j=>card(j)).join('')||`<p>New jobs will appear after the next morning update.</p><p><a class="btn" href="https://wa.me/${C.whatsapp}?text=${encodeURIComponent('Assalam o Alaikum, please send me new job alerts.')}">Get job alerts on WhatsApp</a></p>`}</main>${hide}`));
for(const j of live){
  const link=/^https?:\/\//.test(j.link)?`<p><a rel="nofollow noopener" target="_blank" href="${esc(j.link)}">View original advert${j.source?' on '+esc(j.source):''}</a></p>`:'';
  const ld=j.manual&&j.description&&j.company?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'JobPosting',title:j.title,description:j.description,datePosted:j.posted,validThrough:j.lastDate+'T23:59:59+05:00',hiringOrganization:{'@type':'Organization',name:j.company},jobLocation:{'@type':'Place',address:{'@type':'PostalAddress',addressLocality:j.location,addressCountry:'PK'}}}).replace(/</g,'\\u003c')}</script>`:'';
  fs.writeFileSync(`job/${j.id}.html`,page(`${j.title}, ${j.location} | ${C.name}`,j.description||j.title,`/job/${j.id}`,
  `<main class="one"><div data-end="${esc(j.lastDate)}">${card(j,'')}<p>${esc(j.description)}</p>${link}</div></main>${hide}`,ld,'../index.html'));
}
const sample=[['Sample: Office Assistant','Example Company','Karachi'],['Sample: School Teacher','Example School','Lahore'],['Sample: Driver','Example Traders','Islamabad']].map(([title,company,location],i)=>({id:'sample'+i,title,company,location,lastDate:plus(today,30),manual:true}));
fs.writeFileSync('demo.html',page('Design preview','Sample design preview','/demo',`<header><h1>Latest jobs in ${esc(C.location)}</h1><p>Design preview only. These are sample entries, not real jobs.</p><input id="q" type="search" aria-label="Search jobs" placeholder="Search job, company or city"></header><main>${sample.map(j=>card(j).replace(/href="job\/[^"]*"/,'href="#"')).join('')}</main>${hide}`).replace('<head>','<head><meta name="robots" content="noindex">'));
fs.writeFileSync('404.html',page('Job closed','This job is closed.','/404','<main><h1>This job is closed</h1><p><a href="/">See open jobs</a></p></main>','','/'));
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/',...live.map(j=>'/job/'+j.id)].map(p=>`<url><loc>${C.url}${p}</loc><lastmod>${today}</lastmod></url>`).join('')}</urlset>`);
fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${C.url}/sitemap.xml\n`);
console.log('Built',live.length,'jobs');
