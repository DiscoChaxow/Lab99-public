// node apprendre/compact.js DOSSIER SORTIE : fabrique etiquettes.bin, lu par E.setTags (src/engine.js).
// Seules les étiquettes ni trop rares ni présentes partout servent. Cartes repérées par les 8 premiers caractères de leur identifiant Scryfall.
const fs=require("fs"),path=require("path"),[,,D,OUT]=process.argv,rd=f=>JSON.parse(fs.readFileSync(path.join(D,f),"utf8"));
const cards=rd("cartes.json"),T=rd("etiquettes.json"),N=cards.length,cnt=new Array(T.names.length).fill(0);for(const v of Object.values(T.cards))for(const t of v)cnt[t]++;
const keep=cnt.map((n,i)=>[n,i]).filter(([n])=>n>=25&&n<N*.4).map(x=>x[1]),pos=new Map(keep.map((t,i)=>[t,i])),idf=keep.map(t=>Math.log(N/cnt[t])),rows=new Map(),mean=keep.map(()=>0);let nm=0;
for(const c of cards){const l=[...new Set((T.cards[c.oid]||[]).map(t=>pos.get(t)).filter(x=>x!==undefined))].sort((a,b)=>a-b).slice(0,255),h=parseInt(c.oid.slice(0,8),16);if(l.length&&!rows.has(h))rows.set(h,l);if(c.rk&&c.rk<=12000){nm++;for(const t of l)mean[t]+=idf[t]}}
const R=[...rows].sort((a,b)=>a[0]-b[0]),b=[];const u16=x=>b.push(x&255,x>>8&255),u32=x=>b.push(x&255,x>>>8&255,x>>>16&255,x>>>24&255);
b.push(0x4c,0x39,0x39,0x54);u16(keep.length);u32(R.length);for(const x of idf)u16(Math.round(x*1000));for(const x of mean)u16(Math.min(65535,Math.round(x/nm*10000)));for(const[h]of R)u32(h);
for(const[,l]of R){b.push(l.length);let p=0;for(const t of l){let d=t-p;p=t;while(d>127){b.push(d&127|128);d>>=7}b.push(d)}}
if(R.length<+(process.env.MIN||20000))throw Error("Trop peu de cartes : "+R.length);
const buf=Buffer.from(b);fs.writeFileSync(OUT,buf);console.log(`${keep.length} étiquettes, ${R.length} cartes, ${Math.round(buf.length/1024)} Ko (${Math.round(require("zlib").gzipSync(buf).length/1024)} Ko compressés)`);
