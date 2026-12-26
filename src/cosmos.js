import "./signs.js"
import "./birth.js"
const q=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion: reduce)').matches
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const circle=r=>'<circle cx="0" cy="0" r="'+r+'"/>'
const star='<path fill="#ffedc2" d="M0 -15Q1 -1 10 0Q1 1 0 15Q-1 1 -10 0Q-1 -1 0 -15"/>'
if(!still&&!sessionStorage.arrived&&!location.hash&&!location.search){
 const overlay=document.createElement('div')
 overlay.id='arrival'
 overlay.innerHTML='<svg viewBox="-150 -150 300 300"><g class="burst">'+many(8,i=>'<g transform="rotate('+45*i+')"><path d="M0 0L14 -50L0 -84L42 -101"/><g transform="translate(0 -84)">'+star+'</g></g>')+'</g><g class="halo">'+circle(80)+circle(91)+circle(106)+'</g><g transform="translate(-32 -29)" class="seal">'+q('.brand svg').innerHTML+'</g><g class="spark">'+star+'</g></svg><button>'+ (document.documentElement.lang==='hi'?'आगे बढ़ें':'Skip intro')+' →</button>'
 document.body.append(overlay)
 const skip=()=>{overlay.remove();sessionStorage.arrived='1';['pointerdown','keydown','wheel'].forEach(e=>window.removeEventListener(e,skip,true))}
 ;['pointerdown','keydown','wheel'].forEach(e=>window.addEventListener(e,skip,true))
 setTimeout(skip,3000)
}
const art=q('.art')
art.insertAdjacentHTML('beforeend','<svg class="dial" viewBox="-300 -300 600 600"><g class="engravings">'+circle(255)+circle(269)+circle(283)+many(180,i=>'<path transform="rotate('+i*2+')" d="M0 -270v'+(i%5?4:10)+'"/>')+many(12,i=>'<g transform="rotate('+i*30+') translate(0 -283)">'+star+'</g>')+'</g></svg>')
const weak=navigator.deviceMemory<4||navigator.hardwareConcurrency<4||navigator.connection?.saveData
const aim=[0,0]
if(!still){
 window.addEventListener('pointermove',e=>{aim[0]=e.clientX/innerWidth-.5;aim[1]=e.clientY/innerHeight-.5},{passive:true})
 if(!weak&&document.createElement('canvas').getContext('webgl2'))import('./orbit.jsx').then(m=>m.mount(q('#orrery'),aim)).catch(()=>{})
 else art.classList.add('fallback')
}
new ResizeObserver(()=>q('main').style.setProperty('--hero',q('.hero').offsetHeight+'px')).observe(q('.hero'))
const nav=q('#nav'),links=[...nav.querySelectorAll('a')]
nav.insertAdjacentHTML('beforeend','<i id="marker" aria-hidden="true">✦</i>')
const targets=links.map(a=>q(a.hash)),marker=q('#marker')
function syncNav(){
 let i=targets.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.35)
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)i=links.length-1
 const a=links[Math.max(0,i)]
 links.forEach(link=>{link.classList.toggle('active',link===a);link===a?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current')})
 marker.style.transform='translateX('+(a.offsetLeft+a.offsetWidth/2-6)+'px)'
}
addEventListener('scroll',syncNav,{passive:true})
new ResizeObserver(syncNav).observe(nav)
syncNav()
q('#sky').insertAdjacentHTML('beforeend','<div class="mist"></div><div class="mist east"></div><div class="aurora"></div>')
const spire=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-58 0V-72L-67 -82H67L58 -72V0M-51 -83Q-41 -158 0 -213Q41 -158 51 -83M0 -213V-260L30 -250L0 -244M-18 -205H18L24 -190H-24Z M-22 0V-40Q0 -78 22 -40V0"/>'+many(10,i=>'<path d="M-'+(54-i*3.3)+' '+(-91-i*10)+'h'+(108-i*6.6)+'"/>')+'</g>'
q('#about').insertAdjacentHTML('afterend','<svg class="temple" viewBox="0 -300 1260 300" aria-hidden="true"><g transform="translate(630 -140)">'+circle(152)+circle(142)+many(24,i=>'<path transform="rotate('+15*i+')" d="M-18 -140L0 -162L18 -140"/>')+'</g>'+many(11,i=>spire(630+(i-5)*100,0,1-Math.abs(i-5)*.15))+'</svg>')
if(!still&&!weak){
 const {gsap}=await import('gsap'),{ScrollTrigger}=await import('gsap/ScrollTrigger')
 gsap.registerPlugin(ScrollTrigger)
 const scroll=(trigger,start='top bottom',end='bottom top')=>({trigger,start,end,scrub:.8})
 gsap.timeline({scrollTrigger:scroll('main','top top')})
 .to('.mist',{xPercent:i=>i?75:-75,ease:'none',duration:1},0)
 .to('.aurora',{opacity:.75,yPercent:-18,duration:.5},0)
 .to('.aurora',{opacity:0,duration:.5},.5)
 .to('.art',{yPercent:-6,scale:.94,duration:.8},0)
 gsap.from('.temple',{yPercent:36,scale:.86,opacity:.1,scrollTrigger:scroll('#about','top bottom','bottom 75%')})
 new ResizeObserver(()=>ScrollTrigger.refresh()).observe(q('#chart'))
}
const observe=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting){import('./daily').then(()=>observe.disconnect()).catch(()=>{q('#daily').textContent='Unable to load · पुनः प्रयास करें'})}
},{rootMargin:'500px'})
observe.observe(q('#zodiac'))
const pause=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)))
;['.art','#night','#sky'].forEach(s=>pause.observe(q(s)))
