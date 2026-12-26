/* التشفير بواجهة WebCrypto. نسخة Google تستعمل gas/crypt-gas.js بدلًا منه */
const enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const mac=async(s,t)=>b64(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',enc.encode(s),{name:'HMAC',hash:'SHA-256'},false,['sign']),enc.encode(t)));
export const rid=()=>b64(crypto.getRandomValues(new Uint8Array(12)));
export const hashPass=async(p,salt)=>b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:1e5},await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']),256));
export const pack=o=>b64(enc.encode(JSON.stringify(o))),unpack=p=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
