import {checkout} from './checkout.js?v=admin2'
const $=s=>document.querySelector(s), dialog=$('dialog'), box=$('#inside')
let hi=document.documentElement.lang==='hi', db, user, topic=0, service=1
const t=s=>s.split('|')[+hi]||s.split('|')[0]
const areas=[
['Jyotish|ज्योतिष','Explore your birth chart and current dasha in the context of a question about work, family or a life transition.|काम, परिवार या जीवन में बदलाव के किसी प्रश्न पर अपनी कुंडली और वर्तमान दशा की चर्चा करें।','<circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="6"/><path d="M24 6L28 15L37 11L33 20L42 24L33 28L37 37L28 33L24 42L20 33L11 37L15 28L6 24L15 20L11 11L20 15Z"/>'],
['Vastu|वास्तु परामर्श','Discuss the entrance, orientation and room layout of your home or workplace. Describe the space without sharing its precise address.|घर या कार्यस्थल की दिशा, प्रवेश और कमरों की व्यवस्था पर चर्चा करें। पूरा पता देने की आवश्यकता नहीं है।','<path d="M3 20L24 4L45 20M8 17V42H40V17M15 42V22H33V42M24 22V42M15 32H33M3 42H45"/>'],
['Numerology|अंक ज्योतिष','Discuss the traditional meanings associated with your name and date of birth. Include the spelling you use in your question.|अपने नाम और जन्मतिथि से जुड़े अंकों के पारंपरिक अर्थ जानें। प्रश्न में नाम की सही वर्तनी लिखें।','<circle cx="24" cy="24" r="21"/><path d="M16 16l3-2v10m7-9q6-4 6 1l-6 7h7M20 29q8-3 7 2q0 2-4 2q5 0 4 3q0 3-7 1"/>'],
['Ratna Vigyan|रत्न विज्ञान','Learn how gemstones are interpreted in Jyotish and what questions to ask before considering a stone. No purchase is required.|ज्योतिष में रत्नों का महत्व समझें। कोई भी रत्न खरीदना अनिवार्य नहीं है।','<path d="M3 17L13 6H35L45 17L24 43Z M3 17H45M13 6L15 17L24 43L33 17L35 6M15 17L24 6L33 17"/>'],
['Meditation|ध्यान साधना','Ask for a meditation routine suited to your experience, schedule and surroundings. Birth details are optional.|अपने अनुभव, समय और परिवेश के अनुसार ध्यान का अभ्यास सीखें। जन्म विवरण वैकल्पिक है।','<circle cx="24" cy="9" r="5"/><path d="M5 30Q12 30 16 20Q24 11 32 20Q36 30 43 30M17 25L15 32Q-1 34 9 41H39Q49 34 33 32L31 25M15 32L34 41M33 32L14 41"/>'],
['Paravidya Shodh|पराविद्या शोध','Bring a question about spiritual knowledge, the meaning of a traditional concept or how it relates to your practice.|आध्यात्मिक ज्ञान, पारंपरिक विचारों के अर्थ या अपनी साधना से जुड़ा प्रश्न पूछें।','<path d="M24 20Q18 14 4 15V37Q15 35 24 41Q33 35 44 37V15Q30 14 24 20V41M24 15V4M17 13L12 7M31 13L36 7M9 22L18 24M9 27L18 29M39 22L30 24M39 27L30 29"/>']]
const plans=[['Written answer|लिखित उत्तर','₹199','One focused question and a private written answer in My requests.|एक प्रश्न और मेरे अनुरोध में निजी लिखित उत्तर।'],['Phone consultation|फ़ोन परामर्श','₹999','A 30-minute audio call to discuss one topic privately.|एक विषय पर ३० मिनट की निजी फ़ोन वार्ता।'],['Kundli report|कुंडली रिपोर्ट','₹1,499','A personal PDF reading of your birth chart, delivered by email.|ईमेल पर आपकी जन्म कुंडली का व्यक्तिगत विश्लेषण पीडीएफ़ में।']]
function paint(){
 document.documentElement.lang=hi?'hi':'en'
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t))
 $('.brand span').innerHTML+='<small>'+t('Soch Sansthan|सोच संस्थान')+'</small>'
 $('#lang').textContent=hi?'English':'हिन्दी'
 $('#lang').href=hi?'/':'/hi.html'
 $('#lang').lang=hi?'en':'hi'
 $('#account span').textContent=user?t('Account|खाता'):t('Sign in|साइन इन')
 $('#topics').innerHTML=areas.map(a=>'<button><svg viewBox="0 0 48 48">'+a[2]+'</svg>'+t(a[0])+'</button>').join('')
 $('#plans').innerHTML=plans.map((a,i)=>'<article><b>'+a[1]+'</b><h3>'+t(a[0])+'</h3><p>'+t(a[2])+'</p><button class="'+(i===1?'gold':'outline')+'">'+t('Choose consultation|परामर्श चुनें')+'</button></article>').join('')
 document.querySelectorAll('#topics button').forEach((b,i)=>b.onclick=()=>{topic=i;show('<h2>'+t(areas[i][0])+'</h2><p>'+t(areas[i][1])+'</p><button class="gold">'+t('Request consultation|परामर्श का अनुरोध')+'</button>');$('dialog .gold').onclick=()=>start(1)})
 document.querySelectorAll('#plans button').forEach((b,i)=>b.onclick=()=>start(i))
}
function show(html){box.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function start(i){service=i;if(i===2)topic=0;user?form():login(true)}
async function registerCustomer(dataIn){
 const response=await fetch(config.url+'/functions/v1/customer-registration',{
  method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},
  body:JSON.stringify(dataIn),signal:AbortSignal.timeout(20000)
 })
 if(!response.ok)return {error:{status:response.status}}
 const {result}=await response.json()
 if(result==='verify')return db.auth.signUp({...dataIn,options:{emailRedirectTo:location.origin+'/'}})
 if(result!=='signin')return {error:{status:503}}
 return db.auth.signInWithPassword(dataIn)
}
let googleLibrary
function loadGoogle(){
 if(window.google?.accounts?.id)return Promise.resolve(window.google.accounts.id)
 return googleLibrary??=new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='https://accounts.google.com/gsi/client'
 script.async=true
 script.onload=()=>window.google?.accounts?.id?resolve(window.google.accounts.id):reject()
 script.onerror=reject
 document.head.append(script)
 }).catch(e=>{googleLibrary=null;throw e})
}
async function mountGoogle(host,state,done,adminMode,booking){
 const production='https://jyotishparamvidya.vercel.app'
 // Google Identity Services accepts this exact HTTPS origin. Keep sessions on
 // that host and transfer only the display language and the public page intent.
 if(location.origin!==production){
 const link=document.createElement('a')
 const next=adminMode?'admin':booking?'book-'+service+'-'+topic:'signin'
 link.href=production+(hi?'/hi.html':'/')+'#'+next
 link.className='googleContinue'
 link.textContent=t('Continue with Google →|Google से आगे बढ़ें →')
 host.replaceChildren(link)
 state.textContent=t('Continue on jyotishparamvidya.vercel.app to choose your Google account.|Google खाता चुनने के लिए jyotishparamvidya.vercel.app पर आगे बढ़ें।')
 return
 }
 const active=()=>host.isConnected&&dialog.open
 const fail=()=>{
 if(!active())return
 state.textContent=t('Google sign-in unavailable. Use email or reopen to retry.|Google साइन इन उपलब्ध नहीं है। ईमेल चुनें या फिर से खोलें।')
 }
 state.textContent=t('Loading Google sign-in…|Google साइन इन लोड हो रहा है…')
 const timer=setTimeout(fail,15000)
 try{
 const nonce=crypto.randomUUID()
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce))
 const id=await loadGoogle()
 if(!active())return
 id.initialize({
 client_id:'190484846881-0a4l38ahm1iotoqq8jvopdkahmluk2m3.apps.googleusercontent.com',
 nonce:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join(''),
 ux_mode:'popup',auto_select:false,use_fedcm_for_button:true,
 callback:async({credential})=>{
 if(!active()||!credential)return
 host.replaceChildren()
 state.textContent=t('Signing in…|साइन इन हो रहा है…')
 try{
 const {data,error}=await db.auth.signInWithIdToken({provider:'google',token:credential,nonce})
 if(error||!data.session)throw Error()
 user=data.session.user
 paint()
 if(active())done()
 }catch{fail()}
 }
 })
 state.textContent=''
 id.renderButton(host,{click_listener:()=>{state.textContent=t('Blank Google window? Close it and open this site directly in Chrome, or use email below.|Google की विंडो खाली है? उसे बंद करके साइट सीधे Chrome में खोलें या नीचे ईमेल से साइन इन करें।')},theme:'outline',size:'large',text:'signin_with',locale:hi?'hi':'en',width:Math.min(320,host.clientWidth)})
 setTimeout(()=>{if(active()&&!host.querySelector('iframe')?.getBoundingClientRect().height&&!state.textContent)fail()},10000)
 }catch{fail()}finally{clearTimeout(timer)}
}
function login(booking=false,adminMode=false){
 show('<h2>'+t('Register or sign in|पंजीकरण या साइन इन')+'</h2><p>'+t('New customer accounts open immediately. Use your own email and a password.|नया ग्राहक खाता तुरंत खुलता है। अपना ईमेल और पासवर्ड डालें।')+'</p><div id="google"></div><small id="googleState" role="status"></small><form id="auth"><label>'+t('Email|ईमेल')+'<input type=email name=email required autocomplete=email></label><label>'+t('Password · 8+ characters|पासवर्ड · कम से कम ८ अक्षर')+'<input name=password type=password autocomplete=current-password required minlength=8 maxlength=128></label><button class="gold" value="login">'+t('Sign in|साइन इन')+'</button><button class="outline" value="register">'+t('Create account|खाता बनाएँ')+'</button></form><p class="notice" id="msg" role=status></p><button id="preview">'+t('Preview consultation form|परामर्श फ़ॉर्म देखें')+' →</button>')
 if(adminMode){
 $('#inside h2').textContent=t('Admin sign-in|व्यवस्थापक साइन इन')
 $('#inside p').textContent=t('First time? Use Google or an email recovery link, then choose “Set website password” in the admin panel.|पहली बार Google या ईमेल रिकवरी लिंक से साइन इन करें। फिर पैनल में “वेबसाइट पासवर्ड सेट करें” चुनें।')

 $('#auth [value=register]').remove()
 $('#preview').remove()
 $('#msg').insertAdjacentHTML('afterend','<details id="recover"><summary>'+t('Can’t sign in? Use a recovery code|साइन इन नहीं हो रहा? रिकवरी कोड का उपयोग करें')+'</summary><p>'+t('Enter the practice email and code. Open the emailed link in this browser to verify ownership.|संस्थान का ईमेल और कोड भरें। सत्यापन के लिए ईमेल का लिंक इसी ब्राउज़र में खोलें।')+'</p><form><label>'+t('Practice email|संस्थान का ईमेल')+'<input type="email" name="address" autocomplete="email" required maxlength="254"></label><label>'+t('Recovery code|रिकवरी कोड')+'<input type="password" name="pin" inputmode="numeric" autocomplete="off" pattern="[0-9]{4}" maxlength="4" required></label><button class="outline">'+t('Email a sign-in link|ईमेल पर लिंक भेजें')+'</button><small role="status"></small></form></details>')
 $('#recover form').onsubmit=async e=>{
 e.preventDefault()
 const form=e.currentTarget,button=form.querySelector('button'),note=form.querySelector('small')
 const {address,pin}=Object.fromEntries(new FormData(form))
 const email=address.trim().toLowerCase()
 button.disabled=true
 form.elements.pin.value=''
 note.textContent=t('Checking…|जाँच जारी है…')
 try{
 const check=await db.rpc('practice_recovery_check',{address:email,pin})
 if(check.error)throw check.error
 if(!check.data){
 note.textContent=t('Check the email and code. After five attempts, wait ten minutes.|ईमेल और कोड जाँचें। पाँच प्रयास के बाद दस मिनट रुकें।')
 return
 }
 const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/'}})
 if(error)throw error
 localStorage.setItem('practiceReturn',String(Date.now()))
 note.textContent=t('Check your inbox. Open the link on this device in the same browser.|ईमेल देखें। इसी डिवाइस के इसी ब्राउज़र में लिंक खोलें।')
 }catch{note.textContent=t('Could not send the link. Try again later or use Google.|लिंक नहीं भेज सके। बाद में प्रयास करें या Google चुनें।')}
 finally{button.disabled=false}
 }
 }else $('#preview').onclick=form
 mountGoogle($('#google'),$('#googleState'),()=>adminMode?desk.admin():booking?form():account(),adminMode,booking)
 const f=$('#auth'),msg=$('#msg')
 f.onsubmit=async ev=>{
 ev.preventDefault()
 const register=ev.submitter?.value==='register'
 const dataIn=Object.fromEntries(new FormData(f))
 dataIn.email=dataIn.email.trim().toLowerCase()
 const buttons=f.querySelectorAll('button')
 buttons.forEach(b=>b.disabled=true)
 msg.textContent=t('Connecting…|संपर्क हो रहा है…')
 try{
 const {data,error}=register?await registerCustomer(dataIn):await db.auth.signInWithPassword(dataIn)
 if(error){msg.textContent=error.status===503?t('Registration temporarily unavailable. Please retry.|पंजीकरण अभी उपलब्ध नहीं है। फिर प्रयास करें।'):error.status===429?t('Too many attempts. Try later.|अधिक प्रयास। बाद में कोशिश करें।'):register?t('Registration unavailable. Check the address or sign in if already registered.|पंजीकरण नहीं हुआ। ईमेल जाँचें या पुराने खाते से साइन इन करें।'):t('Check your email, password and email confirmation.|ईमेल, पासवर्ड और ईमेल की पुष्टि जाँचें।');return}
 if(!data.session){msg.textContent=t('Check your inbox to confirm your email, then sign in here.|ईमेल में पुष्टि लिंक खोलें और फिर यहाँ साइन इन करें।');return}
 user=data.session.user;paint()
 if(f.isConnected)adminMode?desk.admin():booking?form():account()
 }catch{msg.textContent=t('Connection failed. Please try again.|कनेक्शन विफल। फिर प्रयास करें।')}
 finally{buttons.forEach(b=>b.disabled=false)}
 }
}
async function getProfile(){
 return db.from('birth_profiles').select('full_name,dob,birth_time,birth_place,phone,language').eq('user_id',user.id).maybeSingle()
}
function populate(e,data){
 for(const [key,v] of Object.entries(data||{}))if(v&&e[key])e[key].value=key==='birth_time'?v.slice(0,5):v
}
async function profile(){
 show('<h2>'+t('Birth profile|जन्म विवरण')+'</h2><p class="busy" id="wait">'+t('Loading…|लोड हो रहा है…')+'</p>')
 const wait=$('#wait'),{data,error}=await getProfile()
 if(!wait.isConnected)return
 if(error){wait.textContent=t('Unable to load. Please retry.|लोड नहीं हुआ। फिर प्रयास करें।');return}
 const field=(name,title,type='text',attrs='')=>'<label>'+t(title)+'<input name="'+name+'" type="'+type+'" '+attrs+'></label>'
 show('<h2>'+t('Birth profile|जन्म विवरण')+'</h2><p>'+t('Optional details are saved to your account to fill future requests. Deleting this profile leaves submitted requests intact.|वैकल्पिक जानकारी आपके खाते में सहेजी जाएगी ताकि अगला फ़ॉर्म भरना आसान हो। प्रोफ़ाइल हटाने से पुराने अनुरोध नहीं हटेंगे।')+'</p><form id="profile">'+field('full_name','Full name *|पूरा नाम *','text','required maxlength=100')+field('phone','Mobile with country code|देश कोड सहित मोबाइल','tel','pattern="[+]?[0-9]{7,15}"')+field('dob','Date of birth|जन्म तिथि','date','min=1900-01-01 max='+new Date().toISOString().slice(0,10))+field('birth_time','Birth time|जन्म समय','time')+field('birth_place','City, state and country|शहर, राज्य और देश','text','maxlength=120')+'<label>'+t('Language|भाषा')+'<select name=language><option value=en>English</option><option value=hi>हिन्दी</option></select></label><p role=status id=msg></p><button class=gold>'+t('Save profile|विवरण सहेजें')+'</button></form>'+(data?'<button class=outline id=remove>'+t('Delete profile|विवरण हटाएँ')+'</button>':''))
 const f=$('#profile'),msg=$('#msg')
 populate(f.elements,data||{language:hi?'hi':'en',full_name:user.user_metadata?.full_name})
 async function save(op){
 f.querySelector('button').disabled=true
 const {error}=await op.select('user_id').single()
 if(!f.isConnected)return
 if(error){msg.textContent=t('Change failed. Please try again.|बदलाव नहीं हुआ। फिर प्रयास करें।');f.querySelector('button').disabled=false;return}
 account()
 }
 f.onsubmit=ev=>{
 ev.preventDefault()
 const values=Object.fromEntries(new FormData(f))
 for(const key in values)values[key]=values[key].trim()||null
 const table=db.from('birth_profiles')
 save(data?table.update(values).eq('user_id',user.id):table.insert(values))
 }
 if(data)$('#remove').onclick=()=>{if(confirm(t('Delete saved birth profile?|सहेजा जन्म विवरण हटाएँ?')))save(db.from('birth_profiles').delete().eq('user_id',user.id))}
}
function form(){
 const field=(name,label,type='text',attrs='')=>'<label>'+t(label)+'<input name="'+name+'" type="'+type+'" '+attrs+'></label>'
 const select=(n,title,items,v)=>'<label>'+t(title)+'<select name="'+n+'">'+items.map((a,i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+t(a[0])+(n==='service'?' · '+a[1]:'')+'</option>').join('')+'</select></label>'
 show('<h2>'+t('Consultation details|परामर्श का विवरण')+'</h2><p class="notice">'+(!user?t('Preview only. Use fictional details. No data will be sent or saved.|केवल पूर्वावलोकन। काल्पनिक विवरण भरें। जानकारी भेजी या सहेजी नहीं जाएगी।'):t('Next, pay by UPI. After manual verification, written answers appear in My requests. Calls and reports unlock contact details.|अगले चरण में यूपीआई से भुगतान करें। जाँच के बाद लिखित उत्तर मेरे अनुरोध में मिलेगा। कॉल और रिपोर्ट के लिए संपर्क नंबर मिलेगा।'))+'</p><form autocomplete="off">'+select('service','Consultation|परामर्श',plans,service)+select('topic','Area of guidance|मार्गदर्शन का क्षेत्र',areas,topic)+field('full_name','Full name *|पूरा नाम *','text','required maxlength=100')+field('email','Email *|ईमेल *','email','required')+field('phone','Mobile with country code (required for calls)|देश कोड सहित मोबाइल (फ़ोन वार्ता के लिए आवश्यक)','tel','pattern="[+]?[0-9]{7,15}" placeholder="+91…"')+'<label>'+t('Preferred language|पसंदीदा भाषा')+'<select name="language"><option value="hi">हिन्दी</option><option value="en">English</option></select></label><p>'+t('Birth details are optional. For a Kundli, include the details you know. Pandit Ji may ask for clarification.|जन्म विवरण वैकल्पिक है। कुंडली के लिए जो विवरण पता हों, उन्हें भरें। पंडित जी आपसे और जानकारी माँग सकते हैं।')+'</p>'+field('dob','Date of birth|जन्म तिथि','date','min="1900-01-01" max="'+new Date().toISOString().slice(0,10)+'"')+field('birth_time','Local time of birth|जन्म का स्थानीय समय','time')+'<label><input type=checkbox id="unknown"> '+t('Birth time unknown|जन्म समय ज्ञात नहीं है')+'</label>'+field('birth_place','Birth city, state and country|जन्म नगर, राज्य और देश','text','maxlength=120')+'<label>'+t('Your question *|आपका प्रश्न *')+'<textarea name="question" required rows="3" maxlength="1000"></textarea></label><label><input type="checkbox" required name="consent"> '+t('I consent to the practice storing these details for my consultation and contacting me about this request. I can delete my request in Account.|मैं परामर्श के लिए इन विवरणों को सहेजने और मुझसे संपर्क करने की सहमति देता/देती हूँ। मैं अपने खाते से अनुरोध हटा सकता/सकती हूँ।')+'</label><p role=status class="notice" id="msg"></p><button class="gold">'+(user?t('Continue to payment|भुगतान करें'):t('Check sample form|नमूना फ़ॉर्म जाँचें'))+'</button></form>')
 const f=$('dialog form'),e=f.elements
 e.language.value=hi?'hi':'en'
 if(user){e.email.value=user.email;e.email.readOnly=true;e.full_name.value=user.user_metadata.full_name||''
 let dirty=false
 f.addEventListener('input',()=>dirty=true)
 getProfile().then(({data})=>{if(!dirty&&f.isConnected)populate(e,data)})}
 $('#unknown').onchange=ev=>{e.birth_time.disabled=ev.target.checked;e.birth_time.value=''}
 function sync(){e.phone.required=e.service.value==='1';e.topic.disabled=e.service.value==='2';if(e.topic.disabled)e.topic.value='0'}
 e.service.onchange=sync;sync()
 f.onsubmit=async ev=>{
 ev.preventDefault()
 if(!e.full_name.value.trim()||!e.question.value.trim())return $('#msg').textContent=t('Enter a name and a question.|नाम और सवाल लिखें।')
 if(!user)return $('#msg').textContent=t('Sample checked. Nothing was submitted or saved.|नमूना जाँचा गया। कोई जानकारी भेजी या सहेजी नहीं गई।')
 const data=Object.fromEntries(new FormData(f));delete data.email
 Object.assign(data,{consent:true,topic:+e.topic.value,service:+e.service.value,birth_time:e.birth_time.value||null,dob:data.dob||null,birth_place:data.birth_place||null,phone:data.phone||null})
 f.querySelector('button').disabled=true
 const {error,data:created}=await db.from('consultations').insert(data).select('id').single()
 if(!f.isConnected)return
 if(error){f.querySelector('button').disabled=false;$('#msg').textContent=t('Request not sent. Check your details and try again.|अनुरोध नहीं भेजा गया। विवरण जाँचें और पुनः प्रयास करें।');return}
 await desk.open(created.id)}
}
const desk=checkout({t,plans,areas,show,account,login:()=>login(false,true),client:()=>db,session:()=>user})
$('#admin').onclick=desk.admin
async function account(){
 if(!user)return login()
 show('<h2>'+t('My requests|मेरे अनुरोध')+'</h2><button class="outline" id="editProfile">'+t('My birth profile|मेरा जन्म विवरण')+'</button><div id="records">…</div><button id="logout" class="outline">'+t('Sign out|साइन आउट')+'</button>')
 $('#editProfile').onclick=profile
 $('#logout').onclick=async()=>{await db.auth.signOut({scope:'local'});location.replace('/')}
 const list=$('#records'),{data,error}=await db.from('consultations').select('id,created_at,service,status,amount,payment,question').order('created_at',{ascending:false})
 list.textContent=error?t('Unable to load.|लोड नहीं हुआ।'):data.length?'':t('No requests yet.|अभी कोई अनुरोध नहीं है।')
 if(data)desk.records(list,data)
}
$('#policy').onclick=()=>show('<h2>'+t('Privacy & terms|गोपनीयता और शर्तें')+'</h2><p>'+t('Signed-in requests are stored in Supabase for the practice to prepare your consultation and contact you. Optional birth profiles are saved separately for form filling. Delete them under My birth profile. Free chart entries stay on this device. Only include your own details. Payment references are reviewed by the administrator. Verified references and amounts are retained separately to prevent reuse. Never send identity documents, account credentials, PINs or OTPs. You can delete a request from your account. Preview forms send no data.|साइन इन के बाद अनुरोध Supabase में सहेजे जाते हैं ताकि संस्थान परामर्श तैयार कर सके और आपसे संपर्क कर सके। वैकल्पिक जन्म विवरण अलग सहेजे जाते हैं। इन्हें मेरा जन्म विवरण में हटा सकते हैं। निःशुल्क कुंडली की जानकारी इसी डिवाइस पर रहती है। केवल अपना विवरण दें। व्यवस्थापक भुगतान संदर्भ जाँचते हैं। दोबारा इस्तेमाल रोकने के लिए सत्यापित संदर्भ और राशि अलग रखे जाते हैं। पहचान पत्र, पिन, पासवर्ड या ओटीपी न भेजें। अपने खाते से अनुरोध हटा सकते हैं। पूर्वावलोकन में कोई जानकारी नहीं भेजी जाती।')+'</p><p>'+t('A request is not a confirmed appointment. Confirm the price, delivery date and cancellation terms before paying. Spiritual guidance does not guarantee outcomes or replace professional advice.|अनुरोध करने से समय निश्चित नहीं होता। भुगतान से पहले शुल्क, तारीख और रद्द करने की शर्तें जाँचें। आध्यात्मिक मार्गदर्शन परिणाम की गारंटी या पेशेवर सलाह का विकल्प नहीं है।')+'</p>')
$('#lang').onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 history.replaceState(history.state,'',$('#lang').pathname+location.search+location.hash)
 hi=!hi
 paint()
 const url=document.querySelector('link[hreflang="'+(hi?'hi':'en')+'"]').href
 $('link[rel=canonical]').href=url
 $('meta[property="og:url"]').content=url
 document.title=hi?'पं. ए. के. मिश्रा – वैदिक ज्योतिष और वास्तु | पराविद्या सोच संस्थान':'Pandit A.K. Mishra – Vedic Astrology & Vastu | Paravidya Soch Sansthan'
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'))
function closeNavigation(){
 $('#nav').classList.remove('open')
 $('#menu').setAttribute('aria-expanded','false')
}
$('#nav').onclick=closeNavigation
document.addEventListener('click',e=>{
 if($('#nav').classList.contains('open')&&!e.target.closest('#menu,#nav'))closeNavigation()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#nav').classList.contains('open')){closeNavigation();$('#menu').focus()}
})
matchMedia('(max-width:960px)').addEventListener('change',closeNavigation)
$('#book').onclick=()=>start(1);$('#ask').onclick=()=>start(0);$('#account').onclick=account;$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>box.replaceChildren()
paint()
for(let i=0;i<320;i++){let s=document.createElement('i');s.style.cssText='width:'+(.5+Math.random()*1.6)+'px;aspect-ratio:1;left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;opacity:'+Math.random()*.75+';animation-delay:-'+Math.random()*10+'s';$('#sky').append(s)}
if(window.config?.url&&config.key){
 const {createClient}=await import('./supabase.js')
 db=createClient(config.url,config.key,{auth:{flowType:'pkce'}})
 const returning=new URLSearchParams(location.search).has('code')||/[?#&]error=/.test(location.href)
 const {data}=await db.auth.getSession();user=data.session?.user;paint()
 let flow
 try{flow=JSON.parse(sessionStorage.googleFlow||'null')}catch{}
 sessionStorage.removeItem('googleFlow')
 const recovery=returning&&!flow&&Date.now()-Number(localStorage.getItem('practiceReturn'))<3600000
 if(recovery){
 localStorage.removeItem('practiceReturn')
 if(user)desk.admin()
 else{login(false,true);$('#msg').textContent=t('Link invalid or expired. Request a new link.|लिंक अमान्य है या समाप्त हो गया। नया लिंक मँगाएँ।')}
 }else if(returning&&flow&&Date.now()-flow.started<900000){
 if(!user){login(false,flow.adminMode);$('#msg').textContent=t('Sign-in was cancelled or failed. Please retry.|साइन इन रद्द हुआ या विफल रहा। फिर प्रयास करें।')}
 else if(flow.adminMode)desk.admin()
 else if(flow.booking){topic=flow.topic;service=flow.service;form()}
 else account()
 }else if(location.hash==='#admin')desk.admin()
 else if(location.hash==='#signin')account()
 else{
 const intent=/^#book-([0-9])-([0-9])$/.exec(location.hash)
 if(intent&&Number(intent[1])<plans.length&&Number(intent[2])<areas.length){
 topic=Number(intent[2])
 start(Number(intent[1]))
 }
 }
}
