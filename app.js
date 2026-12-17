(() => {
"use strict";
const $=id=>document.getElementById(id), R=6,C=7;
let board,turn=1,over=false,busy=false,mode="cpu",level="intermediate",stats;
try{stats=JSON.parse(localStorage.getItem("linea4rd_stats"))||{wins:0,losses:0,draws:0,streak:0,best:0}}catch{stats={wins:0,losses:0,draws:0,streak:0,best:0}}
const levels={beginner:1,easy:2,intermediate:3,hard:4,expert:5};
const phrases={baseball:["¡JONRÓN POR TODO EL MEDIO!","¡QUÉ TABLAZO!","¡A LA CALLE!"],basketball:["¡CANASTO DE TRES!","¡CLAVADA ESPECTACULAR!","¡MVP DEL TORNEO!"],colmado:["¡CAPICÚA Y TRANQUE!","¡LE DISTE ZAPATO!","¡DOMINIO TOTAL!"]};
function save(){localStorage.setItem("linea4rd_stats",JSON.stringify(stats));ui()}
function init(){board=Array.from({length:R},()=>Array(C).fill(0));turn=1;over=false;busy=false;render();ui();hideBanner()}
function render(){const el=$("game-board");if(!el)return;el.innerHTML="";for(let r=0;r<R;r++)for(let c=0;c<C;c++){const b=document.createElement("button");b.type="button";b.className="game-cell";b.dataset.row=r;b.dataset.col=c;b.setAttribute("aria-label","Fila "+(r+1)+", columna "+(c+1));if(board[r][c])b.classList.add(board[r][c]===1?"player-one":"player-two");b.onclick=()=>move(c);el.appendChild(b)}}
function rowFor(b,c){for(let r=R-1;r>=0;r--)if(!b[r][c])return r;return -1}
function valid(b){return Array.from({length:C},(_,c)=>c).filter(c=>!b[0][c])}
function win(b,p){for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(b[r][c]===p)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let a=[[r,c]];for(let k=1;k<4;k++){let y=r+dr*k,x=c+dc*k;if(y<0||y>=R||x<0||x>=C||b[y][x]!==p)break;a.push([y,x])}if(a.length===4)return a}return null}
function banner(t){let e=$("game-banner");if(!e){e=document.createElement("p");e.id="game-banner";e.className="game-banner";$("game-panel")?.append(e)}e.textContent=t;e.hidden=false}
function hideBanner(){const e=$("game-banner");if(e)e.hidden=true}
function ui(){const e=$("game-status");if(e&&!over)e.textContent=busy?"La computadora está pensando...":turn===1?"Tu turno. ¡Conecta cuatro!":"Turno de "+(mode==="cpu"?"Computadora":"Jugador 2");const s=$("score");if(s)s.textContent="Victorias "+stats.wins+" · Derrotas "+stats.losses+" · Empates "+stats.draws;const rec=$("record");if(rec)rec.textContent="Victorias: "+stats.wins+" · Mejor racha: "+stats.best;const op=$("opponent-label");if(op)op.textContent=mode==="cpu"?"Computadora":"Jugador 2";if($("difficulty"))$("difficulty").disabled=mode!=="cpu"}
function finish(p,cells){over=true;busy=false;cells.forEach(([r,c])=>document.querySelector('.game-cell[data-row="'+r+'"][data-col="'+c+'"]')?.classList.add("winning"));if(p===1){stats.wins++;stats.streak++;stats.best=Math.max(stats.best,stats.streak);let arr=phrases[document.body.dataset.theme||"baseball"];banner(arr[Math.floor(Math.random()*arr.length)]+" ¡GANASTE!");confetti()}else{stats.losses++;stats.streak=0;banner(mode==="cpu"?"¡La computadora ganó esta!":"¡Gana el Jugador 2!")}save()}
function place(c,p){let r=rowFor(board,c);if(r<0)return;board[r][c]=p;busy=true;render();ui();setTimeout(()=>{let w=win(board,p);if(w){finish(p,w);return}if(valid(board).length===0){over=true;busy=false;stats.draws++;stats.streak=0;save();banner("¡EMPATE!");return}turn=p===1?2:1;busy=false;ui();if(mode==="cpu"&&turn===2){busy=true;ui();setTimeout(()=>{busy=false;let col=aiMove();if(col>=0)place(col,2)},350)}},240)}
function move(c){if(over||busy||(mode==="cpu"&&turn===2))return;if(rowFor(board,c)<0)return;place(c,turn)}
function immediate(b,p){for(const c of valid(b)){let t=b.map(x=>x.slice()),r=rowFor(t,c);t[r][c]=p;if(win(t,p))return c}return -1}
function score(b){let n=0;for(let r=0;r<R;r++)if(b[r][3]===2)n+=4;for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){let a=[];for(let k=0;k<4;k++){let y=r+dr*k,x=c+dc*k;if(y<0||y>=R||x<0||x>=C){a=[];break}a.push(b[y][x])}if(a.length){let own=a.filter(v=>v===2).length,opp=a.filter(v=>v===1).length,empty=a.filter(v=>!v).length;if(own===3&&empty===1)n+=8;if(own===2&&empty===2)n+=3;if(opp===3&&empty===1)n-=10}}return n}
function mm(b,d,a,z,max){let v=valid(b);if(win(b,2))return{n:10000+d,c:v[0]??3};if(win(b,1))return{n:-10000-d,c:v[0]??3};if(!d||!v.length)return{n:score(b),c:v[0]??3};v.sort((x,y)=>Math.abs(x-3)-Math.abs(y-3));let best=v[0],val=max?-Infinity:Infinity;for(const c of v){let t=b.map(x=>x.slice()),r=rowFor(t,c);t[r][c]=max?2:1;let q=mm(t,d-1,a,z,!max).n;if(max?q>val:q<val){val=q;best=c}if(max)a=Math.max(a,val);else z=Math.min(z,val);if(a>=z)break}return{n:val,c:best}}
function aiMove(){let v=valid(board);if(!v.length)return -1;let lv=levels[level]||3;if(lv===1)return v[Math.floor(Math.random()*v.length)];let w=immediate(board,2);if(w>=0)return w;let b=immediate(board,1);if(b>=0)return b;if(lv===2&&Math.random()<.55)return v[Math.floor(Math.random()*v.length)];return mm(board,lv===3?2:lv===4?4:6,-Infinity,Infinity,true).c}
function confetti(){const e=document.createElement("div");e.className="confetti-layer";for(let i=0;i<55;i++){let p=document.createElement("i");p.style.left=Math.random()*100+"%";p.style.animationDelay=Math.random()+"s";p.style.background=["#CE1126","#fff","#1E3A8A","#F59E0B"][i%4];e.append(p)}document.body.append(e);setTimeout(()=>e.remove(),4000)}
function theme(t){document.body.dataset.theme=t;const b={baseball:"radial-gradient(ellipse at 50% 22%,#1c5874,transparent 55%),linear-gradient(#071225,#0B162C)",basketball:"radial-gradient(ellipse at 50% 80%,#8b4c20,transparent 55%),linear-gradient(#111a35,#0B162C)",colmado:"radial-gradient(ellipse at 50% 40%,#70411f,transparent 55%),linear-gradient(#24172a,#0B162C)"};document.body.style.background=b[t]||b.baseball}
function shareSetup(){const url=location.href.split("#")[0],msg="¡Juega LÍNEA 4 RD 🇩🇴 y reta a tus amigos! "+url;const qr=$("share-qr");if(qr){qr.src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data="+encodeURIComponent(url);qr.alt="QR para abrir LÍNEA 4 RD"}if($("share-url"))$("share-url").value=url;$("share-native")?.addEventListener("click",async()=>{if(navigator.share){try{await navigator.share({title:"LÍNEA 4 RD 🇩🇴",text:msg,url})}catch(e){if(e.name!=="AbortError")copy(url)}}else copy(url)});$("copy-link")?.addEventListener("click",()=>copy(url));const links={whatsapp:"https://wa.me/?text="+encodeURIComponent(msg),facebook:"https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url),telegram:"https://t.me/share/url?url="+encodeURIComponent(url)+"&text="+encodeURIComponent("¡Juega LÍNEA 4 RD!"),x:"https://twitter.com/intent/tweet?text="+encodeURIComponent(msg)};Object.entries(links).forEach(([k,v])=>$("share-"+k)?.addEventListener("click",()=>window.open(v,"_blank","noopener,noreferrer")))}
async function copy(u){try{await navigator.clipboard.writeText(u);banner("¡Enlace copiado! Compártelo con tus amigos.")}catch{const e=$("share-url");if(e){e.select();banner("Selecciona y copia el enlace.")}}}
function showScreen(id){["home-screen","setup-screen","game-screen"].forEach(x=>{const e=$(x);if(e)e.hidden=x!==id});window.scrollTo({top:0,behavior:"smooth"})}
function beginConfiguredGame(){mode=$("setup-mode").value;level=$("setup-level").value;const t=$("setup-theme").value;theme(t);document.body.dataset.chip=$("setup-chip").value;const names={baseball:"Estadio de béisbol",basketball:"Arena de baloncesto",colmado:"Colmado dominicano"};const m=$("match-summary");if(m)m.textContent=(mode==="cpu"?"Contra la máquina": "Dos jugadores")+" · "+names[t];init();showScreen("game-screen")}
function setup(){
$("go-setup")?.addEventListener("click",()=>showScreen("setup-screen"));
$("back-home")?.addEventListener("click",()=>showScreen("home-screen"));
$("home-button")?.addEventListener("click",()=>showScreen("home-screen"));
$("start-game")?.addEventListener("click",beginConfiguredGame);
$("replay-button")?.addEventListener("click",init);
$("change-setup")?.addEventListener("click",()=>showScreen("setup-screen"));
$("setup-mode")?.addEventListener("change",e=>{$("setup-level").disabled=e.target.value!=="cpu"});
$("reset-record")?.addEventListener("click",()=>{stats={wins:0,losses:0,draws:0,streak:0,best:0};save()});
$("rules-toggle")?.addEventListener("click",()=>banner("Reglas: coloca una ficha por turno. Gana quien conecte cuatro en horizontal, vertical o diagonal."));
$("sound-toggle")?.addEventListener("click",e=>{e.currentTarget.textContent=e.currentTarget.textContent.includes("apagado")?"Sonido: activado":"Sonido: apagado"});
mode="cpu";level="intermediate";shareSetup();init();showScreen("home-screen");
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setup);else setup();
})();