export function checkout({t,plans,areas,show,account,login,client,session}){
 const $=s=>document.querySelector(s)
 const date=x=>new Date(x).toLocaleString(document.documentElement.lang==='hi'?'hi-IN':'en-IN',{dateStyle:'medium',timeStyle:'short'})
 const fee=r=>'₹'+Number(r.amount).toLocaleString('en-IN')
 const labels={
 unpaid:'Payment due|भुगतान बाकी',review:'Checking payment|भुगतान की जाँच',retry:'Check reference|संदर्भ जाँचें',paid:'Verified|सत्यापित',legacy:'Earlier request|पुराना अनुरोध',confirmed:'Confirmed|पुष्टि हुई',completed:'Completed|पूरा हुआ',cancelled:'Cancelled|रद्द',requested:'Requested|प्राप्त',waiting:'Awaiting reply|उत्तर बाकी',all:'All requests|सभी अनुरोध',open:'In progress|कार्य जारी'}
 const status=r=>t(labels[r.status==='cancelled'?'cancelled':r.payment==='legacy'?r.status:r.payment!=='paid'?r.payment:r.service===0&&!r.reply?'waiting':r.status])
 const node=(parent,tag,str,cls='')=>{const el=document.createElement(tag);el.textContent=str;el.className=cls;parent.append(el);return el}
 const button=(parent,label,fn,cls='outline')=>{const b=node(parent,'button',label,cls);b.type='button';b.onclick=fn;return b}
 const alertText=()=>t('Could not load. Check your connection or sign in again.|लोड नहीं हुआ। इंटरनेट जाँचें या फिर साइन इन करें।')
 function card(el,r,open){
 const b=button(el,'',open,'ticket')
 node(b,'small',date(r.created_at)+' · #'+r.id.slice(0,8))
 node(b,'strong',t(plans[r.service][0])+' · '+fee(r))
 node(b,'span',r.question,'snippet')
 node(b,'b',status(r)+' →')
 return b
 }
 function summary(el,r){
 node(el,'small','#'+r.id.slice(0,8)+' · '+date(r.created_at))
 node(el,'h3',t(plans[r.service][0])+' · '+fee(r))
 node(el,'p',r.question,'question')
 }
 function screen(title){
 show('<div class="desk"></div>')
 const el=$('.desk')
 node(el,'h2',title)
 return el
 }
 async function open(id,anchor){
 if(anchor&&!anchor.isConnected)return
 const el=screen(t('Your request|आपका अनुरोध'))
 const load=node(el,'p',t('Loading…|लोड हो रहा है…'),'busy')
 const read=()=>client().rpc('request_access',{ticket:id})
 const {data,error}=await read()
 if(!el.isConnected)return
 load.remove()
 if(error||!data){node(el,'p',alertText());button(el,t('My requests|मेरे अनुरोध'),account);return}
 const {request:r,phone_number,payee}=data
 const paying=!!payee
 el.querySelector('h2').textContent=paying?t('Pay by UPI|यूपीआई से भुगतान'):status(r)
 summary(el,r)
 if(paying){
 if(r.payment==='retry')node(el,'p',t('We could not match the reference. Check your bank record and correct it below. Do not pay again if already debited.|संदर्भ का मिलान नहीं हुआ। बैंक रिकॉर्ड देखकर सही नंबर भरें। पैसा कट चुका है तो दोबारा भुगतान न करें।'),'notice')
 button(el,t('Already paid? Enter UTR below ↓|भुगतान हो गया? यूटीआर भरें ↓'),()=>{ref.scrollIntoView({block:'center'});ref.focus({preventScroll:true})},'minor')
 const details=node(el,'div','','payment')
 const canvas=node(details,'canvas','')
 canvas.setAttribute('aria-label',t('UPI payment QR|यूपीआई भुगतान क्यूआर'))
 const link='upi://pay?pa='+encodeURIComponent(payee)+'&pn=Shri%20Mishra&am='+r.amount+'.00&cu=INR&tn=PS'+r.id.replaceAll('-','').slice(0,12)
 import('./qr.js').then(({default:qr})=>qr.toCanvas(canvas,link,{width:280,margin:4,errorCorrectionLevel:'M'})).catch(()=>canvas.remove())
 node(details,'strong','Shri Mishra')
 node(details,'span',payee)
 const a=node(details,'a',t('Open UPI app|यूपीआई ऐप खोलें')+' · '+fee(r),'gold')
 a.href=link
 button(details,t('Copy UPI ID|यूपीआई आईडी कॉपी करें'),async ev=>{
 const b=ev.currentTarget
 try{await navigator.clipboard.writeText(payee);b.textContent=t('Copied|कॉपी हुई')}catch{b.textContent=t('Select the UPI ID above to copy.|ऊपर की आईडी चुनकर कॉपी करें।')}
 },'minor')
 node(el,'p',t('Check the recipient and amount before paying. Already paid? Enter the UPI reference below. Never enter a PIN or OTP here.|नाम और रकम जाँचें। भुगतान कर चुके हैं तो नीचे संदर्भ भरें। यहाँ पिन या ओटीपी न डालें।'))
 const f=node(el,'form','')
 const field=node(f,'label',t('12-digit UPI reference (UTR / RRN)|१२ अंकों का यूपीआई संदर्भ (UTR / RRN)'))
 const ref=node(field,'input','')
 Object.assign(ref,{inputMode:'numeric',pattern:'[0-9]{12}',required:true,maxLength:12,placeholder:'000000000000',autocomplete:'off'})
 const msg=node(f,'p','','notice');msg.role='status'
 const send=node(f,'button',t('Submit for verification|जाँच के लिए भेजें'),'gold')
 f.onsubmit=async e=>{
 e.preventDefault();send.disabled=true
 const {error}=await client().rpc('submit_payment',{ticket:id,reference:ref.value.trim()})
 if(error){msg.textContent=t('Could not submit. Reopen this request to check its status.|भेज नहीं सके। अनुरोध फिर खोलकर स्थिति देखें।');send.disabled=false;return}
 open(id,el)
 }
 }else{
 if(r.payment==='review')node(el,'p',t('Reference received. Pandit Ji will check the bank credit. Please do not pay again.|संदर्भ मिल गया। पंडित जी बैंक में भुगतान की जाँच करेंगे। दोबारा भुगतान न करें।')+' · '+r.utr,'notice')
 if(r.payment==='legacy')node(el,'p',t('This request predates online checkout. Follow your original payment arrangement.|यह अनुरोध ऑनलाइन भुगतान से पहले का है। पहले से तय भुगतान प्रक्रिया अपनाएँ।'))
 if(phone_number){
 node(el,'p',t('Payment verified. Contact Pandit Ji to arrange your consultation.|भुगतान सत्यापित है। परामर्श का समय तय करने के लिए पंडित जी से संपर्क करें।'))
 node(el,'a',t('Call|कॉल करें')+' +91 '+phone_number,'gold dial-now').href='tel:+91'+phone_number
 }
 if(r.payment==='paid'&&r.service===0&&!r.reply)node(el,'p',t('Payment verified. Pandit Ji’s written answer will appear here. You can return through My requests.|भुगतान सत्यापित है। पंडित जी का लिखित उत्तर यहीं आएगा। मेरे अनुरोध में इसे फिर खोलें।'),'notice')
 if(r.reply){
 const reply=node(el,'div','','answer')
 node(reply,'small',t('Pandit Ji’s reply|पंडित जी का उत्तर')+' · '+date(r.revised_at))
 node(reply,'p',r.reply)
 }
 if(r.status!=='cancelled'){
 const info=node(el,'small',t('Updates automatically every 15 seconds|हर १५ सेकंड में अपने आप अपडेट होगा'))
 const timer=setInterval(async()=>{
 if(!el.isConnected){clearInterval(timer);return}
 if(document.hidden)return
 const next=await read()
 if(next.error)info.textContent=alertText()
 else if(next.data?.request.version!==r.version||next.data?.request.status!==r.status){clearInterval(timer);open(id,el)}
 },15000)
 button(el,t('Refresh|फिर जाँचें'),()=>open(id))
 }
 }
 button(el,t('My requests|मेरे अनुरोध'),account,'minor')
 }
 function records(el,rows){
 for(const r of rows){
 const line=node(el,'div','','entry')
 card(line,r,()=>open(r.id))
 button(line,t('Delete request|अनुरोध हटाएँ'),async()=>{
 if(!confirm(t('Permanently delete this request, reply and contact access? No refund is issued by deletion.|अनुरोध, उत्तर और संपर्क की सुविधा स्थायी रूप से हटाएँ? इससे पैसे वापस नहीं मिलेंगे।')))return
 const {error}=await client().from('consultations').delete().eq('id',r.id)
 if(error)alert(alertText());else line.remove()
 },'minor')
 }
 }
 let bucket='all',term='',page=0
 function passwordSetup(el){
 const details=node(el,'details','')
 node(details,'summary',t('Set website password|वेबसाइट पासवर्ड सेट करें'),'minor')
 const form=node(details,'form','')
 const email=node(form,'input','')
 email.type='email';email.readOnly=true;email.autocomplete='username'
 email.value=session().email;email.setAttribute('aria-label',t('Admin email|व्यवस्थापक ईमेल'))
 function field(label){
 const input=node(node(form,'label',t(label)),'input','')
 input.type='password';input.autocomplete='new-password';input.required=true
 input.minLength=12;input.maxLength=128
 return input
 }
 const first=field('New website password · 12+ characters|नया वेबसाइट पासवर्ड · कम से कम १२ अक्षर')
 const second=field('Repeat password|पासवर्ड फिर से लिखें')
 const submit=node(form,'button',t('Save password|पासवर्ड सहेजें'),'gold')
 const note=node(form,'small','')
 note.setAttribute('role','status')
 details.ontoggle=()=>{if(!details.open){first.value=second.value='';note.textContent=''}}
 form.onsubmit=async event=>{
 event.preventDefault()
 if(submit.disabled)return
 if(first.value!==second.value){
 note.textContent=t('Passwords do not match.|पासवर्ड मेल नहीं खाते।')
 second.focus()
 return
 }
 submit.disabled=true
 note.textContent=t('Saving…|सहेज रहे हैं…')
 try{
 const auth=client().auth
 const {data,error}=await auth.getUser()
 if(error||data.user.id!==session().id||data.user.email!==email.value||!form.isConnected)throw Error()
 const result=await auth.updateUser({password:first.value})
 if(result.error)throw result.error
 note.textContent=t('Saved. Next time, sign in with this email and your new website password.|सहेजा गया। अगली बार इसी ईमेल और नए वेबसाइट पासवर्ड से साइन इन करें।')
 }catch{
 note.textContent=t('Password not saved. Sign in again and try a different password.|पासवर्ड सहेजा नहीं गया। फिर साइन इन करें और दूसरा पासवर्ड चुनें।')
 }finally{
 first.value=second.value=''
 submit.disabled=false
 }
 }
 }
 async function admin(){
 if(!session()){login();return}
 const el=screen(t('Admin panel|प्रशासन पैनल'))
 const msg=node(el,'p',t('Checking access…|पहुँच की जाँच…'),'busy')
 const check=await client().rpc('practice_admin')
 if(!el.isConnected)return
 msg.className='notice'
 if(!check.data){msg.textContent=check.error?alertText():t('Only the verified practice administrator has access.|केवल सत्यापित व्यवस्थापक को अनुमति है।');button(el,t('Switch to admin sign-in|व्यवस्थापक खाते से साइन इन करें'),login);return}
 msg.remove()
 passwordSetup(el)
 const f=node(el,'form','','filters')
 const search=node(f,'input','')
 search.placeholder=t('Name, contact, request, UTR or question|नाम, संपर्क, अनुरोध, यूटीआर या प्रश्न')
 search.setAttribute('aria-label',search.placeholder);search.type='search';search.value=term;search.maxLength=120
 const select=node(f,'select','');select.setAttribute('aria-label',t('Status|स्थिति'))
 for(const k of ['all','review','waiting','open','unpaid','retry','paid','legacy','completed','cancelled'])node(select,'option',t(labels[k])).value=k
 select.value=bucket
 node(f,'button',t('Search|खोजें'),'gold')
 const results=node(el,'div','','results')
 let seq=0
 async function list(){
 const n=++seq
 results.textContent=t('Loading…|लोड हो रहा है…')
 const {data,error}=await client().rpc('practice_inbox',{bucket,term,page_no:page})
 if(n!==seq||!el.isConnected)return
 results.textContent=error?alertText():data.length?'':t('No requests here.|यहाँ कोई अनुरोध नहीं है।')
 for(const r of (data||[]).slice(0,20)){
 const b=card(results,r,()=>manage(r))
 b.prepend(node(document.createDocumentFragment(),'strong',r.full_name))
 }
 if(page)button(results,t('Previous|पिछला'),()=>{page--;list()})
 if(data?.length>20)button(results,t('Next|अगला'),()=>{page++;list()})
 }
 f.onsubmit=e=>{e.preventDefault();term=search.value.trim();bucket=select.value;page=0;list()}
 select.onchange=()=>f.requestSubmit()
 button(el,t('Refresh inbox|सूची फिर लोड करें'),list,'minor')
 list()
 }
 function manage(r){
 const el=screen(r.full_name)
 button(el,t('← Inbox|← सभी अनुरोध'),admin,'minor')
 summary(el,r)
 node(el,'p',[t(areas[r.topic][0]),r.language==='hi'?'हिन्दी':'English',r.email,r.email_self_declared?t('Email unverified. Confirm the recipient before sending a report.|ईमेल असत्यापित है। रिपोर्ट भेजने से पहले प्राप्तकर्ता की पुष्टि करें।'):null,r.phone,r.dob,r.birth_time,r.birth_place].filter(Boolean).join(' · '))
 node(el,'strong',t(labels[r.payment])+' · '+status(r))
 if(r.utr)node(el,'p','UTR · '+r.utr,'notice')
 const msg=node(el,'p','','notice');msg.role='status'
 async function update(action_name,message=null){
 el.querySelectorAll('button').forEach(b=>b.disabled=true)
 const {error}=await client().rpc('manage_request',{ticket:r.id,expected:r.version,action_name,message})
 if(!el.isConnected)return
 if(!error)return admin()
 msg.textContent=error.code==='23505'?t('Already verified for another payment.|इस संदर्भ का उपयोग हो चुका है।'):t('Not saved. Refresh the inbox and check the request.|सहेजा नहीं गया। सूची फिर खोलकर जाँचें।')
 el.querySelectorAll('button').forEach(b=>b.disabled=false)
 }
 if(r.payment==='review'){
 node(el,'p',t('Check the UTR and full amount in your receiving bank account before approving. A reference alone does not prove payment.|स्वीकृति से पहले अपने बैंक में यूटीआर और पूरी रकम मिलाएँ। केवल संदर्भ भुगतान का प्रमाण नहीं है।'))
 button(el,t('Verify credit|भुगतान सत्यापित करें')+' · '+fee(r),()=>{if(confirm(t('Bank credit matched?|बैंक में रकम मिली और मिलान हुआ?')+' '+fee(r)+' · '+r.utr))update('approve')},'gold')
 button(el,t('Request corrected UTR|सही यूटीआर माँगें'),()=>{if(confirm(t('Return for correction?|सुधार के लिए भेजें?')))update('reject')})
 }
 if(['paid','legacy'].includes(r.payment)&&r.status!=='cancelled'){
 const note=node(el,'label',t('Private response|निजी उत्तर'))
 const body=node(note,'textarea','');body.rows=6;body.maxLength=6000;body.value=r.reply||''
 button(el,r.reply?t('Update reply|उत्तर बदलें'):t('Send reply|उत्तर भेजें'),()=>{if(body.value.trim())update('reply',body.value.trim());else body.focus()},'gold')
 if(r.service!==0&&r.status!=='completed')button(el,t('Mark completed|पूरा हुआ'),()=>{if(confirm(t('Close as completed?|पूरा मानकर बंद करें?')))update('complete')})
 }
 if(r.status==='requested'&&['legacy','unpaid'].includes(r.payment))button(el,t('Cancel request|अनुरोध रद्द करें'),()=>{if(confirm(t('Cancel request?|अनुरोध रद्द करें?')))update('cancel')})
 }
 return {open,admin,records}
}
