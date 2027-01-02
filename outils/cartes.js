// Liste des cartes légales en Commander : identifiant et rang de popularité, rien d'autre.
const fs=require("fs"),path=require("path"),H={"User-Agent":"Lab99 (projet de fan non commercial; https://github.com/DiscoChaxow/Lab99-public)",Accept:"application/json"};
(async()=>{const b=await(await fetch("https://api.scryfall.com/bulk-data",{headers:H})).json(),r=await fetch(b.data.find(x=>x.type==="oracle_cards").jsonl_download_uri,{headers:H});if(!r.ok)throw Error("Scryfall "+r.status);
 const c=require("zlib").gunzipSync(Buffer.from(await r.arrayBuffer())).toString("utf8").split("\n").filter(Boolean).map(JSON.parse).filter(d=>d.legalities?.commander==="legal"&&!d.digital).map(d=>({oid:d.oracle_id||d.card_faces?.[0]?.oracle_id||d.id,rk:d.edhrec_rank||null}));
 fs.writeFileSync(path.join(process.argv[2],"cartes.json"),JSON.stringify(c));console.log(c.length+" cartes")})().catch(e=>{console.error(e);process.exit(1)});
