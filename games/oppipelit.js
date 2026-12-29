(function(){
"use strict";
const configs={
 math:{id:"avaruuslaskut",title:"Avaruuden laskumestari",kicker:"MATEMATIIKKA · 2. LUOKKA",subtitle:"Auta rakettia matkaan ratkaisemalla yhteen- ja vähennyslaskuja. Jokainen oikea vastaus lataa rakettiin lisää voimaa!",mascot:"🚀",mascotText:"Robotti Ruu tarvitsee apuasi!",scene:"math"},
 finnish:{id:"sanapaja",title:"Pöllön sanapaja",kicker:"SUOMEN KIELI · 2. LUOKKA",subtitle:"Etsi kuvan sana ja tarkista sen kirjoitusasu. Harjoittelet erityisesti kaksoiskonsonantteja ja pitkiä äänteitä.",mascot:"🦉",mascotText:"Pöllö Pirkko etsii taitavaa sanaseikkailijaa!",scene:"finnish"},
 environment:{id:"siilikierratys",title:"Siilin kierrätyspuoti",kicker:"YMPÄRISTÖOPPI · 2. LUOKKA",subtitle:"Auta Siiri-siiliä lajittelemaan tavarat oikeisiin astioihin. Opit, miten arjen jätteet lajitellaan.",mascot:"🦔",mascotText:"Pidetään yhdessä huolta luonnosta!",scene:"environment"},
 english:{id:"animalsafari",title:"Eläinsafari – Animal Safari",kicker:"ENGLANTI · 2. LUOKKA",subtitle:"Lähde viidakkoon etsimään eläimiä. Yhdistä suomenkielinen eläinnimi englanninkieliseen sanaan.",mascot:"🦁",mascotText:"Leo-leijona näyttää sinulle tien!",scene:"english"}
};
const type=document.body.dataset.game,config=configs[type];
if(!config)return;
const $=id=>document.getElementById(id);
const ui={title:$("game-title"),kicker:$("game-kicker"),subtitle:$("game-subtitle"),mascot:$("mascot"),mascotText:$("mascot-text"),player:$("player-name-display"),end:$("end-session"),score:$("score"),correct:$("correct-count"),progress:$("progress-fill"),progressText:$("progress-text"),qNumber:$("question-number"),qText:$("question-text"),visual:$("question-visual"),visualLabel:$("visual-label"),answers:$("answers"),feedback:$("feedback"),replay:$("replay"),retry:$("retry-save"),saveStatus:$("save-status"),boardDate:$("board-date"),board:$("leader-list")};
const player=window.PelipesaPlayer&&PelipesaPlayer.get();
if(!player){location.replace("../../");return;}
ui.player.textContent=player;
ui.end.addEventListener("click",()=>{if(confirm("Lopetetaanko pelaaminen? Seuraava pelaaja valitsee uuden nimimerkin.")){PelipesaPlayer.end();location.href="../../";}});
document.body.dataset.theme=(localStorage.getItem("pelipesa-theme")==="blue"?"white":(localStorage.getItem("pelipesa-theme")||"white"));
ui.title.textContent=config.title;ui.kicker.textContent=config.kicker;ui.subtitle.textContent=config.subtitle;ui.mascot.textContent=config.mascot;ui.mascotText.textContent=config.mascotText;
const TOTAL=10;
let questions=[],index=0,score=0,correct=0,boardMode="daily",locked=false,finished=false,saved=false,currentQuestion=null;
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const option=(value,label,icon)=>({value:String(value),label:String(label),icon:icon||""});
function mathQuestion(){
 const add=Math.random()<.57;let a,b,answer;
 if(add){a=rand(12,68);b=rand(3,Math.min(25,99-a));answer=a+b;}
 else{a=rand(25,95);b=rand(3,Math.min(30,a));answer=a-b;}
 const vals=new Set([answer]);while(vals.size<4){let n=answer+rand(-12,12);if(n>=0&&n<=100&&n!==answer)vals.add(n);}
 return{prompt:"Paljonko on "+a+" "+(add?"+":"−")+" "+b+"?",visual:"🚀",visualLabel:"Auta rakettia laskemalla!",answer:String(answer),options:shuffle([...vals].map(n=>option(n,n))),explain:a+" "+(add?"+":"−")+" "+b+" = "+answer+"."};
}
function rand(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
const spelling=[
 ["🐱","kissa","kisa","kisssa"],["🌼","kukka","kuka","kukkaa"],["⚽","pallo","palo","palllo"],["💡","lamppu","lampu","lampppu"],["🧸","nalle","nale","nallee"],["🎂","kakku","kaku","kakkuu"],["🎩","hattu","hatu","hattuu"],["🧦","sukka","suka","sukkka"],["🍅","tomaatti","tomati","tomatti"],["🍌","banaani","banani","banaanni"],["🐶","koira","koirra","koiraa"],["🚪","ovi","ovvi","ovii"],["🪑","tuoli","tuolli","tuolii"],["🍎","omena","ommena","omenna"],["🚌","bussi","busi","bussii"],["🦋","perhonen","perhonnen","perhoonen"]
];
function finnishQuestion(item){
 const wrongs=shuffle([item[2],item[3]]).slice(0,2);
 return{prompt:"Valitse kuvan sanan oikea kirjoitusasu.",visual:item[0],visualLabel:"Mikä sana sopii kuvaan?",answer:item[1],options:shuffle([option(item[1],item[1]),option(wrongs[0],wrongs[0]),option(wrongs[1],wrongs[1])]),explain:"Oikea kirjoitusasu on "+item[1]+"."};
}
const bins=[
 option("bio","Biojäte","🍌"),option("paper","Paperi","🗞️"),option("carton","Kartonki","📦"),option("glass","Lasi","🫙"),option("metal","Metalli","🥫"),option("plastic","Muovi","🧴")
];
const waste=[
 ["🍌","Banaaninkuori","bio"],["🗞️","Sanomalehti","paper"],["🥛","Tyhjä maitotölkki","carton"],["🫙","Tyhjä lasipurkki","glass"],["🥫","Tyhjä säilyketölkki","metal"],["🧴","Tyhjä muovinen pesuainepullo","plastic"],["☕","Kahvinporot","bio"],["✉️","Paperikirje","paper"],["📦","Pahvinen muropaketti","carton"],["🥡","Puhdas metallifolio","metal"],["🥣","Tyhjä jogurttipurkki","plastic"],["🍏","Omenan kara ja kuori","bio"]
];
function environmentQuestion(item){return{prompt:"Mihin tämä lajitellaan?",visual:item[0],visualLabel:item[1],answer:item[2],options:shuffle(bins),explain:item[1]+" lajitellaan "+bins.find(b=>b.value===item[2]).label.toLowerCase()+"astiaan."};}
const animals=[
 ["🐶","koira","dog"],["🐱","kissa","cat"],["🐦","lintu","bird"],["🐟","kala","fish"],["🐴","hevonen","horse"],["🐮","lehmä","cow"],["🐰","kani","rabbit"],["🐻","karhu","bear"],["🦊","kettu","fox"],["🐭","hiiri","mouse"],["🐸","sammakko","frog"],["🦆","ankka","duck"],["🐷","sika","pig"],["🐑","lammas","sheep"],["🐢","kilpikonna","turtle"],["🦁","leijona","lion"]
];
function englishQuestion(item){
 const distractors=shuffle(animals.filter(a=>a[2]!==item[2])).slice(0,2);
 return{prompt:"Mikä on sanan \""+item[1]+"\" englanninkielinen vastine?",visual:item[0],visualLabel:item[1],answer:item[2],options:shuffle([option(item[2],item[2]),...distractors.map(a=>option(a[2],a[2]))]),explain:item[1]+" on englanniksi "+item[2]+"."};
}
function makeQuestions(){
 if(type==="math")return Array.from({length:TOTAL},mathQuestion);
 if(type==="finnish")return shuffle(spelling).slice(0,TOTAL).map(finnishQuestion);
 if(type==="environment")return shuffle(waste).slice(0,TOTAL).map(environmentQuestion);
 return shuffle(animals).slice(0,TOTAL).map(englishQuestion);
}
function updateStats(){
 ui.score.textContent=score;ui.correct.textContent=correct;ui.progress.style.width=(index/TOTAL*100)+"%";ui.progressText.textContent=Math.min(index+1,TOTAL)+" / "+TOTAL;
}
function renderQuestion(){
 currentQuestion=questions[index];locked=false;
 ui.qNumber.textContent="KYSYMYS "+(index+1)+" / "+TOTAL;
 ui.qText.textContent=currentQuestion.prompt;ui.visual.textContent=currentQuestion.visual;ui.visualLabel.textContent=currentQuestion.visualLabel;
 ui.answers.hidden=false;ui.answers.innerHTML=currentQuestion.options.map((o,i)=>'<button class="answer-choice" type="button" data-answer="'+escapeHtml(o.value)+'">'+(o.icon?'<span class="choice-icon">'+o.icon+'</span>':'')+'<span>'+escapeHtml(o.label)+'</span></button>').join("");
 ui.feedback.className="feedback";ui.feedback.textContent="Valitse oikea vastaus. Jokaisesta oikeasta vastauksesta saat 10 pistettä.";
 ui.answers.querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>answer(button.dataset.answer,button)));
 updateStats();
}
function answer(value,button){
 if(locked||finished)return;locked=true;
 const good=value===currentQuestion.answer;
 ui.answers.querySelectorAll("button").forEach(b=>{b.disabled=true;if(b.dataset.answer===currentQuestion.answer)b.classList.add("correct");});
 if(good){score+=10;correct++;ui.feedback.className="feedback good";ui.feedback.textContent="Hienosti! ⭐ "+currentQuestion.explain;}
 else{button.classList.add("wrong");ui.feedback.className="feedback try";ui.feedback.textContent="Hyvä yritys! Oikea vastaus: "+currentQuestion.options.find(o=>o.value===currentQuestion.answer).label+". "+currentQuestion.explain;}
 index++;ui.progress.style.width=(index/TOTAL*100)+"%";ui.progressText.textContent=index+" / "+TOTAL;ui.score.textContent=score;ui.correct.textContent=correct;
 window.setTimeout(()=>{if(index>=TOTAL)finishRound();else renderQuestion();},1050);
}
function finishRound(){
 finished=true;ui.qNumber.textContent="KIERROS VALMIS";ui.qText.textContent="Mahtavaa työtä!";ui.visual.textContent="🏆";ui.visualLabel.textContent="Sait "+score+" pistettä!";
 ui.answers.hidden=true;ui.feedback.className="feedback good";ui.feedback.textContent="Vastasit oikein "+correct+" / "+TOTAL+" kysymykseen. "+(correct===TOTAL?"Täydellinen kierros!":"Harjoittelemalla opit koko ajan lisää!");
 ui.replay.hidden=false;saveScore();
}
async function saveScore(){
 if(saved||score===0){ui.saveStatus.textContent=score===0?"Kierros valmis! Saat pisteitä seuraavalla onnistuneella vastauksella.":ui.saveStatus.textContent;return;}
 ui.retry.hidden=true;ui.saveStatus.textContent="Tallennetaan ennätystä…";
 try{
  const response=await fetch("/api/scores",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({game:config.id,nickname:player,score:score})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Tulosta ei voitu tallentaa.");
  saved=true;ui.saveStatus.textContent="Tulos tallennettu! Päivän paras tuloksesi: "+Number(data.best.score).toLocaleString("fi-FI")+" pistettä.";
  loadBoard();
 }catch(e){ui.saveStatus.textContent="Tulos ei tallentunut: "+e.message;ui.retry.hidden=false;}
}
async function loadBoard(){
 try{
  const response=await fetch("/api/scores?game="+encodeURIComponent(config.id),{cache:"no-store"});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Ennätyksiä ei saatu ladattua.");
  ui.boardDate.textContent="Päivä "+data.day+" · Suomen aikaa";
  const list=boardMode==="daily"?data.daily:data.alltime;
  ui.board.innerHTML=list&&list.length?list.map(row=>'<li><span class="leader-name">'+escapeHtml(row.nickname)+'</span><span class="leader-points">'+Number(row.score).toLocaleString("fi-FI")+' p</span></li>').join(""):"<li>Ei ennätyksiä vielä. Ole ensimmäinen!</li>";
 }catch(e){ui.boardDate.textContent=e.message;ui.board.innerHTML="<li>Ennätyksiä ei voitu ladata.</li>";}
}
document.querySelectorAll("[data-board]").forEach(button=>button.addEventListener("click",()=>{boardMode=button.dataset.board;document.querySelectorAll("[data-board]").forEach(b=>b.classList.toggle("active",b===button));loadBoard();}));
ui.replay.addEventListener("click",startRound);ui.retry.addEventListener("click",saveScore);
function startRound(){
 questions=makeQuestions();index=0;score=0;correct=0;locked=false;finished=false;saved=false;
 ui.replay.hidden=true;ui.retry.hidden=true;ui.saveStatus.textContent="";ui.progress.style.width="0%";ui.answers.hidden=false;renderQuestion();
}
loadBoard();startRound();
})();