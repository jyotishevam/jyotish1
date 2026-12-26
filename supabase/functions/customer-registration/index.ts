// Public registration, restricted to creating new customer identities.
// Existing accounts are never changed. Password checks remain with Supabase Auth.
const allowed = new Set(['https://jyotishparamvidya.vercel.app','https://jyotish1-3b3t.vercel.app'])
const url = Deno.env.get('SUPABASE_URL')!
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const headers = {apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'}
Deno.serve(async (req:Request)=>{
 const origin=req.headers.get('origin')||''
 if(!allowed.has(origin)) return new Response(null,{status:403})
 const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'apikey,content-type,authorization,x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store',Vary:'Origin'}
 const send=(result:string,status=200)=>Response.json({result},{status,headers:cors})
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
 if(req.method!=='POST'||!req.headers.get('apikey')||Number(req.headers.get('content-length'))>2048)return send('invalid',400)
 try{
  const settings=await fetch(url+"/auth/v1/settings",{headers:{apikey:req.headers.get("apikey")!}})
  if(!settings.ok)return send("invalid",403)
  const flags=await settings.json()
  if(flags.disable_signup||!flags.external?.email)return send("unavailable",403)
  const {email,password}=await req.json()
  if(typeof email!=='string'||typeof password!=='string'||password.length<8||password.length>128||email.length>254)return send('invalid',400)
  const address=email.trim().toLowerCase()
  if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/.test(address))return send('invalid',400)
  const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()||'shared'
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+'|'+new Date().toISOString().slice(0,13)))
  const check=await fetch(url+'/rest/v1/rpc/customer_registration_check',{method:'POST',headers,body:JSON.stringify({address,source_key:Array.from(new Uint8Array(digest)).join('.')})})
  if(!check.ok)return send('unavailable',503)
  const route=await check.json()
  if(route==='verify')return send('verify')
  if(route!=='customer')return send('slow',429)
  const created=await fetch(url+'/auth/v1/admin/users',{method:'POST',headers,body:JSON.stringify({
   email:address,password,email_confirm:true,app_metadata:{registration:'customer_direct'}
  })})
  await created.body?.cancel()
  if(created.ok||created.status===422||created.status===409)return send('signin')
  return send('unavailable',created.status===429?429:503)
 }catch{return send('invalid',400)}
})
