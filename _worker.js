const TZ = "Europe/Helsinki";
const COOKIE = "pelipesa_admin";
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const cleanNick = value => String(value||"").normalize("NFKC").trim().replace(/\s+/g," ").slice(0,20);
const nickKey = value => cleanNick(value).toLocaleLowerCase("fi-FI");
function today(){return new Intl.DateTimeFormat("en-CA",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
function validGame(s){return /^[a-z0-9-]{1,40}$/.test(String(s||""));}
function validScore(n){return Number.isSafeInteger(n)&&n>=0&&n<=1000000000;}
function b64(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
async function sign(value,secret){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return b64(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value)));}
async function adminOK(request,env){if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return false;const raw=request.headers.get("Cookie")||"";const token=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(COOKIE+"="))?.slice(COOKIE.length+1);if(!token)return false;const [exp,sig]=token.split(".");if(!exp||!sig||Number(exp)<Date.now())return false;return (await sign(exp,env.SESSION_SECRET))===sig;}
function cookie(value,maxAge){return COOKIE+"="+value+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+maxAge;}
async function api(request,env,url){
 if(!env.DB)return json({error:"Tietokantaa ei ole vielä yhdistetty. Cloudflareen tarvitaan D1-sidonta nimellä DB."},503);
 const method=request.method, path=url.pathname;
 if(path==="/api/scores"&&method==="GET"){
  const game=url.searchParams.get("game");if(!validGame(game))return json({error:"Virheellinen pelitunniste."},400);
  const day=today();
  const daily=await env.DB.prepare("SELECT nickname, score FROM scores WHERE game_id=? AND day=? ORDER BY score DESC, updated_at ASC LIMIT 10").bind(game,day).all();
  const alltime=await env.DB.prepare("SELECT nickname, MAX(score) AS score FROM scores WHERE game_id=? GROUP BY nickname_key ORDER BY score DESC LIMIT 10").bind(game).all();
  return json({day,daily:daily.results||[],alltime:alltime.results||[]});
 }
 if(path==="/api/scores"&&method==="POST"){
  const body=await request.json().catch(()=>null);if(!body)return json({error:"Virheellinen pyyntö."},400);
  const game=body.game,nickname=cleanNick(body.nickname),score=Number(body.score);
  if(!validGame(game)||nickname.length<2||!validScore(score))return json({error:"Tarkista nimimerkki (2–20 merkkiä) ja pistemäärä."},400);
  const day=today(),key=nickKey(nickname);
  await env.DB.prepare("INSERT INTO scores(game_id,day,nickname_key,nickname,score,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(game_id,day,nickname_key) DO UPDATE SET nickname=excluded.nickname,score=MAX(scores.score,excluded.score),updated_at=CASE WHEN excluded.score>scores.score THEN excluded.updated_at ELSE scores.updated_at END").bind(game,day,key,nickname,score,new Date().toISOString()).run();
  const row=await env.DB.prepare("SELECT nickname,score FROM scores WHERE game_id=? AND day=? AND nickname_key=?").bind(game,day,key).first();
  return json({ok:true,day,best:row});
 }
 if(path==="/api/admin/login"&&method==="POST"){
  const body=await request.json().catch(()=>({}));if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET)return json({error:"Admin-salasanaa ja SESSION_SECRET-arvoa ei ole määritetty Cloudflaressa."},503);
  if(typeof body.password!=="string"||body.password!==env.ADMIN_PASSWORD)return json({error:"Väärä salasana."},401);
  const exp=String(Date.now()+8*60*60*1000),token=exp+"."+await sign(exp,env.SESSION_SECRET);
  return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookie(token,8*60*60)}});
 }
 if(path==="/api/admin/logout"&&method==="POST")return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","set-cookie":cookie("",0)}});
 if(path.startsWith("/api/admin/")){
  if(!await adminOK(request,env))return json({error:"Kirjaudu ensin sisään."},401);
  if(path==="/api/admin/scores"&&method==="GET"){
   const day=url.searchParams.get("day")||today();if(!DAY_RE.test(day))return json({error:"Virheellinen päivämäärä."},400);
   const game=url.searchParams.get("game")||"";
   const query=game?env.DB.prepare("SELECT game_id,day,nickname,score,updated_at FROM scores WHERE day=? AND game_id=? ORDER BY score DESC").bind(day,game):env.DB.prepare("SELECT game_id,day,nickname,score,updated_at FROM scores WHERE day=? ORDER BY game_id,score DESC").bind(day);
   const rows=await query.all();return json({day,rows:rows.results||[]});
  }
  if(path==="/api/admin/scores"&&method==="DELETE"){
   const body=await request.json().catch(()=>({}));const day=body.day||today();if(!DAY_RE.test(day))return json({error:"Virheellinen päivämäärä."},400);
   if(body.clearDay===true){const game=body.game||"";const res=game?await env.DB.prepare("DELETE FROM scores WHERE day=? AND game_id=?").bind(day,game).run():await env.DB.prepare("DELETE FROM scores WHERE day=?").bind(day).run();return json({ok:true,deleted:res.meta?.changes||0});}
   const game=body.game,nickname=cleanNick(body.nickname);if(!validGame(game)||nickname.length<2)return json({error:"Pelin tunniste tai nimimerkki puuttuu."},400);
   const res=await env.DB.prepare("DELETE FROM scores WHERE day=? AND game_id=? AND nickname_key=?").bind(day,game,nickKey(nickname)).run();return json({ok:true,deleted:res.meta?.changes||0});
  }
 }
 return json({error:"Rajapintaa ei löydy."},404);
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname.startsWith("/api/")){
  try{return await api(request,env,url)}catch(e){return json({error:"Palvelinvirhe. Tarkista D1-tietokannan skeema ja sidonta.",detail:env.ENVIRONMENT==="development"?String(e):undefined},500)}
 }
 return env.ASSETS.fetch(request);
}};