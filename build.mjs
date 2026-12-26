import {cpSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
cpSync('web','dist',{recursive:true})
import defaults from './supabase-public.json' with {type:'json'}
const {SUPABASE_URL:url=defaults.url,SUPABASE_PUBLISHABLE_KEY:key=defaults.key}=process.env
if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url))throw Error('Invalid project URL')
if(key && !key.startsWith('sb_publishable_')) throw Error('Only a Supabase publishable key is allowed')
writeFileSync('dist/config.js','window.config='+JSON.stringify({url,key}))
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
 const description='अपनी जन्म कुंडली देखें। पं. ए. के. मिश्रा से ज्योतिष, वास्तु, अंक ज्योतिष, रत्न विज्ञान और ध्यान पर हिंदी या अंग्रेज़ी में परामर्श लें।'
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
