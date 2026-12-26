import {Ecliptic,GeoVector,SiderealTime,MoonPhase} from 'astronomy-engine'
import {DateTime} from 'luxon'
export {MoonPhase}
const wrap=x=>(x%360+360)%360,rad=Math.PI/180
export function chart(date,time,[name,lat,lng,zone]){
 const dt=DateTime.fromISO(date+'T'+time,{zone})
 if(!dt.isValid||dt.toFormat('HH:mm')!==time||dt.getPossibleOffsets().length!==1||dt.toMillis()>Date.now())return null
 const d=dt.toJSDate(),years=(+d-Date.UTC(2000,0,1,12))/31557600000
 // Linear approximation to Lahiri precession and mean obliquity, in degrees
 const offset=23.8571+years*50.29/3600,eps=(23.43929-.00013004*years)*rad
 const theta=(SiderealTime(d)*15+lng)*rad
 const rising=wrap(Math.atan2(Math.cos(theta),-Math.sin(theta)*Math.cos(eps)-Math.tan(lat*rad)*Math.sin(eps))/rad-offset)
 const start=Math.floor(rising/30)
 const pos=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'].map(b=>wrap(Ecliptic(GeoVector(b,d,true)).elon-offset))
 const links=[]
 pos.forEach((a,i)=>pos.slice(i+1).forEach((b,k)=>{
 const dif=Math.min(Math.abs(a-b),360-Math.abs(a-b)),ang=[0,60,90,120,180].find(v=>Math.abs(dif-v)<=6)
 if(ang!==undefined)links.push([i,i+k+1,ang])
 }))
 return {pos,start,links,rising,zone}
}
