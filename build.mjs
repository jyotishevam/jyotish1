import {cpSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
cpSync('web','dist',{recursive:true})
import defaults from './supabase-public.json' with {type:'json'}
const {SUPABASE_URL:url=defaults.url,SUPABASE_PUBLISHABLE_KEY:key=defaults.key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url))throw Error('Invalid project URL')
if(key && !key.startsWith('sb_publishable_')) throw Error('Only a Supabase publishable key is allowed')
writeFileSync('dist/config.js',`if(['kundlivichar.com','jyotish1-3b3t.vercel.app','jyotishparamvidya.vercel.app'].includes(location.hostname)){const target=new URL(location.href);target.hostname='www.kundlivichar.com';target.protocol='https:';location.replace(target.href)}
window.config=`+JSON.stringify({url,key}))
await build({entryPoints:['@supabase/supabase-js'],bundle:true,platform:'browser',format:'esm',outfile:'dist/supabase.js',minify:true})
await build({entryPoints:['src/cosmos.js'],bundle:true,format:'esm',splitting:true,outdir:'dist',minify:true,define:{'process.env.NODE_ENV':'"production"'},target:'es2022'})
import cities from 'city-timezones'
writeFileSync('dist/cities.json',JSON.stringify(cities.cityMapping.filter(c=>c.timezone&&c.city).map(c=>[[c.city,c.province,c.country].filter(Boolean).join(', '),c.lat,c.lng,c.timezone])))
cpSync('node_modules/@fontsource/noto-sans-symbols/files/noto-sans-symbols-symbols-400-normal.woff2','dist/signs.woff2')
cpSync('node_modules/@fontsource/noto-sans-symbols/LICENSE','dist/signs-license.txt')
await build({entryPoints:['qrcode'],bundle:true,platform:'browser',format:'esm',outfile:'dist/qr.js',minify:true})

// Refresh the entry files together when switching deployments on returning devices.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const html=readFileSync('dist/index.html','utf8')
writeFileSync('dist/index.html',html.replace(/(src|href)="([a-z]+\.(?:css|js))"/g,(_,attr,file)=>{
 const version=createHash('sha256').update(readFileSync('dist/'+file)).digest('hex').slice(0,12)
 return attr+'="'+file+'?v='+version+'"'
}))

// Render each language before JavaScript loads, including matching canonical URLs.
const token=process.env.GOOGLE_SITE_VERIFICATION?.trim()
if(token&&!/^[a-zA-Z0-9_-]+$/.test(token)) throw Error('Expected only the Google verification token')
const template=readFileSync('dist/index.html','utf8')
for(const language of ['en','hi']){
 const hindi=language==='hi'
 let page=template.replace(/(data-t="([^"|]+)\|([^"]+)">)(?=<\/)/g,(_,attr,en,hi)=>attr+(hindi?hi:en))
 if(token)page=page.replace('</head>','<meta name="google-site-verification" content="'+token+'"></head>')
 if(hindi){
 const title='पं. ए. के. मिश्रा – वैदिक ज्योतिष और वास्तु | पराविद्या सोच संस्थान'
 const description='अपनी जन्म कुंडली निःशुल्क देखें। पं. ए. के. मिश्रा से कुंडली विचार, वास्तु, अंक ज्योतिष, रत्न विज्ञान और ध्यान पर हिंदी या अंग्रेज़ी में परामर्श लें।'
 page=page.replace('<html lang="en">','<html lang="hi">')
 .replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
 .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+"/g,'$1'+description+'"')
 .replace(/(<meta property="og:title" content=")[^"]+"/,'$1'+title+'"')
 .replace(/((?:rel="canonical" href|property="og:url" content)="[^"]+\/")/g,match=>match.slice(0,-1)+'hi.html"')
 .replace('<a id="lang" lang="hi" href="/hi.html">हिन्दी</a>','<a id="lang" lang="en" href="/">English</a>')
 .replace('alt="Pa. A.K. Mishra"','alt="पं. ए. के. मिश्रा"')
 }
 writeFileSync(hindi?'dist/hi.html':'dist/index.html',page)
}

// Reuse the calculator without the rest of the home page.
await build({entryPoints:['src/birth.js'],bundle:true,format:'esm',splitting:true,outdir:'dist',minify:true,target:'es2022'})
const origin='https://www.kundlivichar.com'
const english='/kundli-vichar.html', hindiPath='/kundli-vichar-hi.html'
for(const hi of [false,true]){
 const t=(en,hindi)=>hi?hindi:en
 const lang=t('en','hi'), home=t('/','/hi.html'), path=t(english,hindiPath)
 const title=t('Kundli Vichar – Free Janam Kundli & Reading Guide | A.K. Mishra','कुंडली विचार – निःशुल्क जन्म कुंडली और लग्न | पं. ए. के. मिश्रा')
 const description=t('Calculate your Janam Kundli using birth date, time and city. Find your lagna and Moon sign, then learn how to request a personal reading from Pandit A.K. Mishra.','जन्म तिथि, समय और शहर से अपनी जन्म कुंडली बनाएं। लग्न और चंद्र राशि पहचानें। व्यक्तिगत कुंडली विचार के लिए पं. ए. के. मिश्रा से परामर्श लें।')
 const name=t('Pandit A.K. Mishra','पं. ए. के. मिश्रा')
 const page=`<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replaceAll('&','&amp;')}</title><meta name="description" content="${description}">
<link rel="canonical" href="${origin+path}">
<link rel="alternate" hreflang="en" href="${origin+english}">
<link rel="alternate" hreflang="hi" href="${origin+hindiPath}">
<link rel="alternate" hreflang="x-default" href="${origin+english}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:url" content="${origin+path}"><meta property="og:image" content="${origin}/surya.webp">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/cosmos.css">
<style>
body{background:linear-gradient(#080b1eaa,#080b1e 660px),url(/sky.webp) center top/auto 660px no-repeat,#080b1e}
.guideTop{display:flex;justify-content:space-between;gap:14px;padding:24px 0}
a{color:var(--g);text-underline-offset:5px}
.intro,.notes{max-width:760px;margin:auto;padding:36px 0;text-align:center}
.intro h1{font-size:clamp(40px,8vw,92px);white-space:normal;line-height:1.35;margin:8px 0;color:var(--g)}
.notes{text-align:left;padding-bottom:84px}.notes h2{font-size:clamp(26px,4vw,38px);line-height:1.4;margin:30px 0 8px;color:var(--g)}
.notes p,.intro p{font-size:clamp(16px,2vw,19px);line-height:1.8;color:#ebe6f3}
.notes .gold{display:inline-block;text-decoration:none;text-align:center;margin-top:10px}
</style><script type="module" src="/birth.js"></script></head><body>
<div class="wrap guideTop"><a href="${home}">← ${name}</a><a lang="${t('hi','en')}" href="${t(hindiPath,english)}">${t('हिन्दी','English')}</a></div>
<main><div class="wrap intro"><div class="eyebrow">${t('Vedic Astrology','वैदिक ज्योतिष')}</div>
<h1>${t('Kundli Vichar','कुंडली विचार')}</h1>
<p>${t('Kundli Vichar is the interpretation of a birth chart in Vedic astrology. To make your free Janam Kundli, enter the local time and date of birth and select your birth city from the list.','वैदिक ज्योतिष में जन्म के समय लग्न, ग्रहों और भावों की स्थिति को समझने की प्रक्रिया कुंडली विचार कहलाती है। निःशुल्क जन्म कुंडली बनाने के लिए जन्म तिथि और वहाँ का स्थानीय समय भरें। फिर सूची से अपना जन्म स्थान चुनें।')}</p></div>
<section class="wrap block" id="chart"></section>
<article class="wrap notes">
<h2>${t('How do I find my lagna and rashi?','लग्न और चंद्र राशि कैसे पहचानें?')}</h2>
<p>${t('Look for “Ascendant” below the wheel. This is your lagna, the sign rising on the eastern horizon at birth. Select the Moon to see your Chandra Rashi. The two signs can differ because one describes the horizon and the other describes the Moon’s position.','चक्र के नीचे लिखा लग्न जन्म के समय पूर्वी क्षितिज पर उदित राशि है। चंद्र राशि देखने के लिए चंद्र चुनें। दोनों अलग हो सकते हैं क्योंकि लग्न क्षितिज से तय होता है और चंद्र राशि चंद्रमा की स्थिति से।')}</p>
<h2>${t('How do I count the houses?','भावों की गिनती कहाँ से करें?')}</h2>
<p>${t('Start at the number 1 on the wheel. This chart uses one whole sign per house. For example, with Aries rising, Taurus is the second house and Capricorn is the tenth. In a traditional career reading, the astrologer considers the tenth house alongside its ruling planet and the current dasha.','चक्र में अंक 1 से शुरुआत करें। यहाँ हर भाव में एक पूरी राशि है। उदाहरण के लिए, मेष लग्न हो तो दूसरा भाव वृषभ और दसवाँ मकर होगा। करियर से जुड़े प्रश्न में ज्योतिषी दशम भाव के साथ उसके स्वामी और वर्तमान दशा पर भी विचार करते हैं।')}</p>
<h2>${t('What if my birth time is uncertain?','जन्म का सही समय पता न हो तो क्या करें?')}</h2>
<p>${t('Try the earliest and latest times you know. If the ascendant changes, the house placements may change too. Share the time range when requesting a reading. The calculator uses an approximate Lahiri ayanamsa and shows seven planets. It does not calculate dashas.','यदि समय का अनुमान है तो उस अवधि के आरंभ और अंत की दो कुंडलियाँ बनाकर देखें। लग्न बदलने पर ग्रहों के भाव भी बदल सकते हैं। परामर्श लेते समय संभावित समय सीमा बताएं। इस गणना में लाहिड़ी अयनांश का अनुमान और सात ग्रह शामिल हैं। दशा की गणना इसमें नहीं होती।')}</p>
<h2>${t('Personal Kundli Vichar with Pandit A.K. Mishra','पं. ए. के. मिश्रा से व्यक्तिगत कुंडली विचार')}</h2>
<p>${t('The chart is free. For a personal interpretation in English or Hindi, choose a paid consultation and include one specific question. For example, “I am considering a change of profession. Which parts of my chart would you examine?”','कुंडली बनाना निःशुल्क है। व्यक्तिगत फलादेश के लिए सशुल्क परामर्श चुनें और हिंदी या अंग्रेज़ी में अपना प्रश्न लिखें। उदाहरण के लिए, “मैं अपना कार्यक्षेत्र बदलना चाहता हूँ। मेरी कुंडली में किन बातों पर ध्यान देना चाहिए?”')}</p>
<a class="gold" href="${home}#sessions">${t('View consultation fees','परामर्श शुल्क देखें')} →</a>
</article></main></body></html>`
 writeFileSync('dist'+path,page)
}
