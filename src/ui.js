export const q=s=>document.querySelector(s),t=s=>s.split('|')[document.documentElement.lang==='hi'?1:0]
export const signs=['Aries|मेष','Taurus|वृषभ','Gemini|मिथुन','Cancer|कर्क','Leo|सिंह','Virgo|कन्या','Libra|तुला','Scorpio|वृश्चिक','Sagittarius|धनु','Capricorn|मकर','Aquarius|कुंभ','Pisces|मीन']
export const symbol=i=>String.fromCharCode(0x2648+i)+'︎'
export const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export const L=s=>'<span data-t="'+s+'">'+t(s)+'</span>'
export const sync=fn=>new MutationObserver(fn).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
