import {t,q,L,list,symbol,signs,sync} from './ui'
const names=['Sun|सूर्य','Moon|चंद्र','Mercury|बुध','Venus|शुक्र','Mars|मंगल','Jupiter|गुरु','Saturn|शनि']
const colors=['#ffc977','#d9f3ff','#9ee8ba','#f8bfd2','#f79676','#dac2ff','#97befc']
const coord=(a,r)=>[Math.cos(a*Math.PI/180)*r,Math.sin(a*Math.PI/180)*r]
const rings=r=>'<circle r="'+r+'"/>'
const ray=(a,r,R)=>'<path d="M'+coord(a,r)+'L'+coord(a,R)+'"/>'
const txt=(a,r,s,c='')=>'<text class="'+c+'" x="'+coord(a,r)[0]+'" y="'+coord(a,r)[1]+'">'+s+'</text>'
function wheel(start=0){
 return '<g class="rim">'+[232,224,210,169,135].map(rings).join('')+list(144,i=>ray(i*2.5,211,i%3?216:223))+'</g><g class="signs">'+list(12,i=>txt(180-i*30,190,symbol((i+start)%12),'symbol'))+'</g><g class="houses">'+list(12,i=>ray(195-30*i,135,210)+txt(180-i*30,152,i+1))+'</g>'
}
q('#chart').innerHTML='<div><div class="eyebrow">'+L('Janam Kundli|जन्म कुंडली')+'</div><h2>'+L('Your sky at birth|जन्म के समय का आकाश')+'</h2><form id="birth"><div class="pair"><label>'+L('Date of birth|जन्म तिथि')+'<input required type="date" min="1900-01-01" max="'+new Date(Date.now()+86400000).toISOString().slice(0,10)+'" id="date"></label><label>'+L('Local birth time|स्थानीय जन्म समय')+'<input required type="time" id="time"></label></div><label>'+L('Birth city (type in English)|जन्म शहर (अंग्रेज़ी में लिखें)')+'<input required id="city" maxlength="120" autocomplete="off" placeholder="Lucknow" aria-controls="matches"></label><div id="matches"></div><p id="zone"></p><button class="gold">'+L('Reveal birth chart|जन्म कुंडली देखें')+' ✧</button><p role="status" id="warning"></p></form><small>'+L('Calculated on this device. Approximate Lahiri sidereal positions, whole-sign houses and major angles within 6°. Use the nearest listed city if needed.|गणना इसी डिवाइस पर होती है। अनुमानित लाहिड़ी अयनांश, पूर्ण राशि भाव और ६° के भीतर प्रमुख कोण। ज़रूरत हो तो निकटतम शहर चुनें।')+'</small></div><div id="map"><svg id="wheel" viewBox="-245 -245 490 490">'+wheel()+'<g id="cluster">'+list(3,i=>'<g transform="rotate('+120*i+')"><path d="M0 0L-51 -31L-27 -62L0 -112L44 -71L0 0"/>'+[[0,0],[-51,-31],[-27,-62],[0,-112],[44,-71]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>').join('')+'</g>')+'</g></svg><div id="reading"></div></div>'
const city=q('#city'),matches=q('#matches'),warn=q('#warning'),svg=q('#wheel')
let places,selected,result,focus=-1
function glow(){
 if(result){result=null;svg.innerHTML=wheel()+'<g id="cluster">'+initial+'</g>';q('#reading').replaceChildren()}
 ;[q('#date').value,q('#time').value,selected].forEach((v,i)=>q('#cluster').children[i].classList.toggle('lit',!!v))
 warn.textContent=''
}
const initial=q('#cluster').innerHTML
q('#date').oninput=q('#time').oninput=glow
function choose(c){selected=c;city.value=c[0];q('#zone').textContent=c[3];matches.replaceChildren();glow()}
async function lookup(){
 try{
 places??=await fetch('./cities.json').then(r=>r.json())
 if(selected)return
 const s=city.value.trim().toLowerCase().replace(/^allahabad/,'prayagraj').replace(/^bangalore/,'bengaluru').replace(/^calcutta/,'kolkata')
 matches.replaceChildren()
 if(s.length<2)return
 const rows=places.filter(c=>c[0].toLowerCase().startsWith(s)).slice(0,6)
 for(const c of rows){const b=document.createElement('button');b.type='button';b.textContent=c[0];b.onclick=()=>choose(c);matches.append(b)}
 if(!rows.length)matches.textContent=t('Try a nearby city.|पास का शहर खोजें।')
 }catch{warn.textContent=t('City list unavailable. Try again.|शहरों की सूची नहीं मिली। फिर प्रयास करें।')}
}
city.oninput=()=>{selected=null;q('#zone').textContent='';glow();lookup()}
city.onkeydown=e=>{if(matches.firstElementChild&&['Enter','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='Enter')matches.firstElementChild.click();else matches.firstElementChild.focus()}}
function showPlanet(i){
 focus=i
 const {pos,links,start,rising,points}=result
 const describe=a=>t(signs[Math.floor(a/30)])+' '+(a%30).toFixed(2)+'°'
 q('#reading').innerHTML='<strong>'+t('Ascendant|लग्न')+' · '+describe(rising)+'</strong><div class="chips">'+list(7,j=>'<button aria-pressed="'+(j===i)+'" style="--color:'+colors[j]+'">'+t(names[j])+'</button>')+'</div><p aria-live="polite"></p>'
 q('#reading p').textContent=i<0?t('Select a planet to inspect its position.|ग्रह की स्थिति देखने के लिए उसे चुनें।'):t(names[i])+' · '+describe(pos[i])+' · '+t('House |भाव ')+((Math.floor(pos[i]/30)-start+12)%12+1)+' · '+(links.filter(([a,b])=>a===i||b===i).map(([a,b,d])=>t(names[i===a?b:a])+' '+d+'°').join(', ')||t('No major angles|कोई प्रमुख कोण नहीं'))
 q('#reading').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{showPlanet(i===j?-1:j);q('#reading').querySelectorAll('button')[j].focus({preventScroll:true})})
 svg.querySelectorAll('.body').forEach((g,j)=>{g.style.opacity=i<0||i===j?1:.3;g.onclick=()=>showPlanet(i===j?-1:j)})
 svg.querySelectorAll('.aspect').forEach((g,j)=>{g.classList.toggle('pulse',i>=0&&links[j].slice(0,2).includes(i));g.style.opacity=i<0?.65:g.classList.contains('pulse')?1:.08})
 q('.camera').style.transform=i<0?'':'translate('+(-points[i][0]*.29)+'px,'+(-points[i][1]*.29)+'px) scale(1.31)'
}
function draw(){
 const {start,pos,links}=result
 const points=[]
 for(const v of pos){
 const angle=195-(v-start*30)
 let pt
 for(let radius=111;radius>0;radius-=30){
 pt=coord(angle,radius)
 if(points.every(([x,y])=>Math.hypot(x-pt[0],y-pt[1])>29))break
 }
 points.push(pt)
 }
 result.points=points
 svg.innerHTML='<g class="camera">'+wheel(start)+'<g class="aspects">'+links.map(([a,b,d])=>'<path class="aspect" stroke="'+(d===90||d===180?'#f68a79':'#98daf4')+'" pathLength="1" d="M'+points[a]+'L'+points[b]+'"/>').join('')+'</g><g class="bodies">'+points.map(([x,y],i)=>'<g class="body" transform="translate('+x+' '+y+')"><circle r="14" fill="'+colors[i]+'"/><text>'+['☉','☽','☿','♀','♂','♃','♄'][i]+'</text></g>').join('')+'</g></g>'
 showPlanet(-1)
 if(innerWidth<741)requestAnimationFrame(()=>requestAnimationFrame(()=>q('#map').scrollIntoView({block:'start',behavior:'instant'})))
}
sync(()=>{if(result)showPlanet(focus)})
q('#birth').onsubmit=async e=>{
 e.preventDefault()
 if(!selected&&matches.children.length===1)matches.firstElementChild.click()
 if(!selected){warn.textContent=t('Choose a city from the list.|सूची से शहर चुनें।');return}
 const button=e.target.querySelector('button.gold')
 button.disabled=true;button.classList.add('busy')
 try{
 const {chart}=await import('./astro')
 if(!selected)return
 const data=chart(q('#date').value,q('#time').value,selected)
 if(!data){warn.textContent=t('Check the local date and time for a future or ambiguous time.|तिथि और समय भविष्य का या अस्पष्ट है। कृपया जाँचें।');return}
 if(q('#cluster')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await q('#cluster').animate([{transform:'rotate(0)'},{transform:'rotate(260deg) scale(.03)'}],{duration:620,easing:'ease-in'}).finished
 if(!selected)return
 warn.textContent='';result=data;draw()
 }catch{warn.textContent=t('Unable to calculate. Please try again.|गणना नहीं हो सकी। फिर प्रयास करें।')}
 finally{button.disabled=false;button.classList.remove('busy')}
}
