import {t,q,L,signs,symbol,list,sync} from './ui'
const shapes=[
'M21 40L30 28L50 25L80 49L81 62',
'M15 73L42 57L55 50L78 21M15 29L44 41L55 50L65 68',
'M28 18L35 42L24 79M35 42L49 68M19 32L35 42L67 30L83 40M61 16L67 30L71 62L60 84M71 62L85 73',
'M54 12L47 42L51 54L20 80M51 54L77 81',
'M69 17L56 18L49 32L59 43L73 44L80 65L45 72L15 65L40 43L59 43M40 43L45 72',
'M15 24L37 38L57 36L84 18M37 38L36 52L59 64L57 36M59 64L75 80M36 52L14 75',
'M21 50L46 18L80 41L58 54L21 50L30 82M58 54L77 72',
'M87 28L75 13L63 21L68 57L57 78L35 84L16 69L21 53L31 61M63 21L46 15',
'M16 42L39 38L49 18L60 38L39 38L32 63L59 74L74 52L60 38L82 39L74 52',
'M15 25L40 32L63 31L87 21L70 57L51 75L33 63L15 25',
'M12 29L33 36L51 24L70 36L84 33M51 24L47 52L31 65L29 84M47 52L69 60L73 81',
'M24 13L34 22L25 35L15 26L24 13M25 35L43 79L62 54L75 47L86 56L79 66L62 54']
const elements=['Fire|अग्नि','Earth|पृथ्वी','Air|वायु','Water|जल']
let current=0
q('#zodiac').innerHTML='<div class="eyebrow">'+L('The twelve signs|बारह राशियाँ')+'</div><h2>'+L('Explore the zodiac|अपनी राशि जानें')+'</h2><div id="signs">'+list(12,i=>'<button aria-pressed="false"><span class="symbol">'+symbol(i)+'</span>'+L(signs[i])+'</button>')+'</div><div id="night"><div id="emblem"></div><div id="daily"></div><div id="moon"></div></div>'
function draw(i){
 current=i
 q('#signs').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const el=q('#emblem')
 el.className='e'+i%4
 el.innerHTML='<svg viewBox="-6 -6 112 112" aria-hidden="true"><circle cx="50" cy="50" r="52"/><circle cx="50" cy="50" r="48" stroke-dasharray=".6 2"/><g class="connect"><path d="'+shapes[i]+'"/>'+[...shapes[i].matchAll(/(\d+) (\d+)/g)].map(([,x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.6"/>').join('')+'</g><text class="symbol" x="50" y="50">'+symbol(i)+'</text><g class="flecks">'+list(12,j=>'<circle style="animation-delay:-'+j*.7+'s" cx="'+(50+43*Math.cos(j*Math.PI/6))+'" cy="'+(50+43*Math.sin(j*Math.PI/6))+'" r=".9"/>')+'</g></svg><h3>'+t(signs[i])+'</h3>'+t(elements[i%4])
 q('#daily').replaceChildren()
 el.dispatchEvent(new CustomEvent('sign',{detail:i}))
}
q('#signs').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>draw(i))
sync(()=>draw(current))
draw(0)
export const getSign=()=>current
