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

// Include the default copy in the HTML response for non-JavaScript clients.
const rendered=readFileSync('dist/index.html','utf8').replace(/(data-t="([^"|]+)\|[^"]*">)(?=<\/)/g,'$1$2')
const token=process.env.GOOGLE_SITE_VERIFICATION?.trim()
if(token&&!/^[a-zA-Z0-9_-]+$/.test(token)) throw Error('Expected only the Google verification token')
writeFileSync('dist/index.html',token?rendered.replace('</head>','<meta name="google-site-verification" content="'+token+'"></head>'):rendered)
