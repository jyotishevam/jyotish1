import {q,t,list,signs,sync} from './ui'
import {getSign} from './signs'
import {MoonPhase} from './astro'
const prompts=[
'Give a new idea ten minutes before you decide whether to keep it.|किसी नए विचार को अपनाने से पहले उस पर दस मिनट काम करके देखें।',
'Take a quiet walk. Notice which thoughts return when the noise subsides.|शांति से टहलें। शोर थमने पर मन में लौटने वाले विचारों पर ध्यान दें।',
'Ask a second question before offering advice. The first answer may only be the beginning.|सलाह देने से पहले एक और सवाल पूछें। पहले जवाब से बात की शुरुआत ही हुई हो सकती है।',
'Make time for a familiar ritual with someone you love.|किसी प्रियजन के साथ अपनी पुरानी पसंदीदा गतिविधि के लिए समय निकालें।',
'Share something unfinished with a person whose judgment you trust.|अपना कोई अधूरा काम ऐसे व्यक्ति को दिखाएँ जिसकी राय पर आपको भरोसा है।',
'Set aside one task that can wait. Finish the small thing that keeps interrupting your day.|एक टल सकने वाला काम छोड़कर वह छोटा काम निपटाएँ जो बार-बार ध्यान बाँटता है।',
'Write down what a fair arrangement would look like for both sides.|लिखें कि दोनों पक्षों के लिए उचित समझौता कैसा होगा।',
'Name the question you have been avoiding. You can take your time with the answer.|जिस प्रश्न को टालते आए हैं उसे लिखें। उत्तर के लिए समय ले सकते हैं।',
'Explore an unfamiliar subject and tell a friend what surprised you.|किसी नए विषय के बारे में जानें और जो बात अनोखी लगी उसे मित्र से साझा करें।',
'Choose one promise you can keep before sunset. Let that be enough for today.|एक ऐसा वादा चुनें जिसे सूर्यास्त से पहले निभा सकें। आज के लिए इतना पर्याप्त है।',
'Invite a different perspective into a familiar conversation.|किसी जानी-पहचानी चर्चा में एक अलग दृष्टिकोण को जगह दें।',
'Spend a few minutes with music or a sketchbook before you return to your plans.|अपनी योजनाओं पर लौटने से पहले कुछ मिनट संगीत या चित्रकला के साथ बिताएँ।']
const phases=['New moon|अमावस्या','Waxing crescent|बढ़ता चंद्रमा','First quarter|प्रथम चतुर्थांश','Waxing gibbous|पूर्णिमा की ओर','Full moon|पूर्णिमा','Waning gibbous|घटता चंद्रमा','Last quarter|अंतिम चतुर्थांश','Waning crescent|अमावस्या की ओर']
const cues=['What would you like to begin?|आप क्या शुरू करना चाहते हैं?','Which habit deserves more time?|किस आदत को और समय देना चाहिए?','Where could you take the lead?|आप कहाँ पहल कर सकते हैं?','What needs a final touch?|कौन सा काम थोड़ा सँवारना बाकी है?','What can you celebrate today?|आज किस बात की खुशी मना सकते हैं?','What could you share?|आप क्या साझा कर सकते हैं?','Which commitment can you release?|किस ज़िम्मेदारी को आप छोड़ सकते हैं?','What would help you rest?|आराम के लिए आपको क्या चाहिए?']
function lunar(a,phase){
 q('#moon').innerHTML='<div class="tide"><canvas width="260" height="260"></canvas>'+list(24,i=>'<i style="--i:'+i+'"></i>')+'</div><h3>'+t(phases[phase])+'</h3>'+Math.round(50*(1-Math.cos(a)))+t('% illuminated|% प्रकाशित')
 const ctx=q('#moon canvas').getContext('2d'),img=ctx.createImageData(260,260)
 for(let j=0;j<260;j++)for(let i=0;i<260;i++){
 const x=i/130-1,y=j/130-1,z=Math.sqrt(1-x*x-y*y)
 if(!isFinite(z))continue
 const light=Math.max(0,x*Math.sin(a)-z*Math.cos(a))
 const albedo=.86+.045*Math.sin(13*x+Math.cos(y*9)*3)+.04*Math.cos(y*23+Math.sin(13*x))+Math.random()*.15
 const c=albedo*(22+228*Math.pow(light,.26))
 img.data.set([c,c+4,c+19,255],4*(j*260+i))
 }
 ctx.putImageData(img,0,0)
}
let last=''
function refresh(){
 const now=new Date(),angle=MoonPhase(now),phase=Math.floor((angle+22.5)/45)%8
 const i=getSign(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)
 const date=now.toLocaleDateString(document.documentElement.lang==='hi'?'hi-IN':'en-IN',{day:'numeric',month:'long',year:'numeric'})
 q('#daily').innerHTML='<div class="foil"><small>'+t('Daily reflection|आज का चिंतन')+' · '+date+'</small><h3>'+t(signs[i])+'</h3><p>'+t(prompts[(day+i)%12])+'</p><em>'+t(cues[phase])+'</em></div>'
 if(last!==date){lunar(angle*Math.PI/180,phase);last=date}
}
q('#emblem').addEventListener('sign',refresh)
refresh()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
setInterval(()=>{if(!document.hidden&&new Date().getHours()===0&&new Date().getMinutes()===0)refresh()},60000)
