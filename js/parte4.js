
(function(){
'use strict';
const D=window.SIM_DATA,root=document.getElementById('sim-root');
if(!D||!root)return;
const CLS=D.C,EN=D.E,WP=D.W,IT=D.I.slice(),AR=D.A;
const ACOMP=[{"id": "npc-aster", "n": "Aster", "cl": "Observador", "pg": 10, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Psíquico", "esp": "Carta del cielo: una vez por combate, revela la debilidad de un enemigo; el siguiente ataque contra él hace +2.", "hab": {"n": "Alineación de los astros", "d": "Elige un enemigo: el siguiente ataque de un aliado contra él ignora su armadura y hace +2 de daño.", "p": false, "mis": "El ritual de los astrónomos"}}, {"id": "npc-audrey", "n": "Audrey", "cl": "Acumulador", "pg": 14, "ar": 1, "d": 4, "dmg": "1d4", "dt": "Contundente", "esp": "Lata de consejo: una vez por combate, un aliado recupera 1d4 PG o pierde 1 de Estrés.", "hab": null}, {"id": "npc-dan", "n": "Dan", "cl": "Cotilla", "pg": 12, "ar": 0, "d": 6, "dmg": "1d6", "dt": "Contundente", "esp": "Sonrisa enorme: un enemigo que lo ataque tira Control (12) o pierde su siguiente acción mirándolo.", "hab": {"n": "Partida a dobles", "d": "Cuando tú y otro aliado (o tu acompañante) golpeáis al mismo enemigo en la misma ronda, el segundo golpe hace +1 de daño.", "p": true, "mis": "La consola de Dan"}}, {"id": "npc-ernest", "n": "Ernest", "cl": "Sintonizado", "pg": 10, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Psíquico", "esp": "Canción del callejón: todos los aliados pierden 1 de Estrés. Al final de su turno su gato araña a un enemigo (1d2).", "hab": {"n": "Estribillo pegadizo", "d": "Tarareas la canción de Ernest: todos los aliados pierden 1 de Estrés y un enemigo tira Control (12); si falla, queda Aturdido y pierde su siguiente acción.", "p": false, "mis": "Rescatar a Ernest"}}, {"id": "npc-hellen", "n": "Hellen", "cl": "Cocinero", "pg": 14, "ar": 0, "d": 6, "dmg": "1d6", "dt": "Cortante", "esp": "Cuchilla de carnicero: si saca el máximo, el enemigo queda Sangrando.", "hab": {"n": "Hierbas del jardín", "d": "Lo que cocinas lleva hierbas de Hellen: cada plato cura 1 PG más y quita Envenenado a quien se lo coma.", "p": true, "mis": "El jardín de Hellen"}}, {"id": "npc-joel", "n": "Joel", "cl": "Ingenioso", "pg": 8, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Contundente", "esp": "Tirachinas: ataca a distancia. Una vez por combate distrae a un enemigo, que ataca a Joel en vez de a otro.", "hab": null}, {"id": "npc-leigh", "n": "Leigh", "cl": "Fracturado", "pg": 16, "ar": 1, "d": 8, "dmg": "1d8", "dt": "Cortante", "esp": "Bestia sonriente: por debajo de la mitad de sus PG, sus ataques hacen +2 pero gana 1 de Estrés el grupo.", "hab": {"n": "La sonrisa de la bestia", "d": "Dejas salir algo de la Grinning Beast: tu siguiente ataque de este combate hace +1d4 de daño y ganas 1 de Estrés.", "p": false, "mis": "El teléfono de Leigh"}}, {"id": "npc-lyle", "n": "Lyle", "cl": "Observador", "pg": 10, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Contundente", "esp": "Flash: un enemigo queda Cegado hasta el final de la ronda (una vez por combate).", "hab": {"n": "Instantánea", "d": "Sacas una foto con la cámara de Lyle: el DJ te dice los PG y las debilidades de un enemigo, y el siguiente ataque de un aliado contra él tiene ventaja.", "p": false, "mis": "Los besos de Lyle"}}, {"id": "npc-monty-y-xaria", "n": "Monty y Xaria", "cl": "Insomne", "pg": 14, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Psíquico", "esp": "A dúo: atacan dos veces con 1d4; si los dos golpes aciertan al mismo enemigo, este tira Control (12) o queda en Pánico.", "hab": {"n": "Velada gótica", "d": "Mientras estés por debajo de la mitad de tus PG, cada vez que ganes Estrés ganas 1 menos.", "p": true, "mis": "Los góticos"}}, {"id": "npc-morton", "n": "Morton", "cl": "Carroñero", "pg": 12, "ar": 1, "d": 6, "dmg": "1d6", "dt": "Contundente", "esp": "Montón de chatarra: lanza basura a un enemigo (1d4, a distancia) en vez de atacar.", "hab": {"n": "Chatarra útil", "d": "Conviertes un trasto del inventario en un arrojadizo improvisado: 1d6 Contundente a cualquier enemigo. El trasto se pierde.", "p": false, "mis": "La chatarra de Morton"}}, {"id": "npc-papineau", "n": "Papineau", "cl": "Conserje", "pg": 18, "ar": 1, "d": 6, "dmg": "1d6", "dt": "Contundente", "esp": "Fregona: barre el suelo; el siguiente ataque cuerpo a cuerpo de un enemigo contra el grupo hace la mitad.", "hab": null}, {"id": "npc-phillippe", "n": "Phillippe", "cl": "Exterminador", "pg": 12, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Ácido", "esp": "Esporas: un enemigo tira Fuerza (12) o queda Envenenado.", "hab": {"n": "Esporas amigas", "d": "Sueltas las esporas que te dio Phillippe: cada enemigo tira Fuerza (12) o queda Envenenado; los aliados no se ven afectados.", "p": false, "mis": "Rescate en la Guarida Fúngica"}}, {"id": "npc-nino-rata", "n": "Niño Rata", "cl": "Cuidador", "pg": 10, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Punzante", "esp": "Mordisco de alcantarilla: si saca el máximo, el enemigo queda Envenenado.", "hab": {"n": "Hermanos de alcantarilla", "d": "Tus criaturas compañeras tienen +2 PG máximos y las ratas del edificio nunca te atacan primero.", "p": true, "mis": "El niño rata"}}, {"id": "npc-las-cucarachas", "n": "Las Cucarachas", "cl": "Acumulador", "pg": 12, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Punzante", "esp": "Enjambre: ataca a dos enemigos distintos con 1d2 cada uno. Resistentes a Contundente.", "hab": null}, {"id": "npc-sophie", "n": "Sophie", "cl": "Cuidador", "pg": 8, "ar": 0, "d": 4, "dmg": "1d4", "dt": "Contundente", "esp": "¿Has visto a mi mamá?: una vez por combate, un aliado Caído se levanta con 1 PG.", "hab": {"n": "Reencuentro", "d": "Una vez por combate: un aliado Caído se levanta con 1d4 PG y pierde 2 de Estrés.", "p": false, "mis": "La niña perdida"}}, {"id": "npc-la-arana", "n": "La Araña", "cl": "Ingenioso", "pg": 14, "ar": 1, "d": 6, "dmg": "1d6", "dt": "Punzante", "esp": "Seda antigua: un enemigo queda Ralentizado hasta el final de la ronda siguiente.", "hab": {"n": "Telaraña antigua", "d": "Tejes un hilo con lo que aprendiste del caparazón: un enemigo tira Destreza (12); si falla, queda atrapado en la tela (Aturdido) y pierde su siguiente acción.", "p": false, "mis": "El encargo del Spider Husk"}}, {"id": "npc-spine", "n": "Spine", "cl": "Resiliente", "pg": 16, "ar": 1, "d": 6, "dmg": "1d6", "dt": "Punzante", "esp": "Espinas: quien la ataque cuerpo a cuerpo recibe 1 de daño. Solo puede luchar en el Meat World.", "hab": null}];
ACOMP.forEach(a=>{if(!a.hab)return;const c=Object.values(CLS).find(x=>x.n===a.cl);if(c&&!c.skills.some(s=>s.n===a.hab.n))c.skills.push({n:a.hab.n,d:a.hab.d,p:a.hab.p,acomp:a.n,mis:a.hab.mis})});
IT.push({n:'Cinta americana',k:'repair',uses:'1',d:'Repara un arma rota (una vez por arma).'});
const CURE_FIX={'Gotas para los ojos':['Cegado'],'Sales aromáticas':['Pánico'],'Desinfectante':['Envenenado'],'Alcohol desinfectante':['Envenenado'],'Bálsamo curador':['Sangrando','Ardiendo'],'Antídoto':['Envenenado'],'Vendas':['Sangrando'],'Botiquín básico':['Sangrando']};
// objetos cuyo tipo de daño o alcance no coincidía con su propia descripción
const OBJ_FIX={'Explosivo artesanal':{dt:'Explosivo',area:true},'Granada de fragmentación':{dt:'Explosivo',area:true},'Bomba de coágulo':{dt:'Explosivo',area:true},'Súper explosivo':{dt:'Explosivo',area:true},'Tenedor de mesa':{dt:'Cortante'},'Dardo arrojadizo':{dt:'Cortante',dice:'1d8'}};
IT.forEach(i=>{for(const k in OBJ_FIX)if(i.n.startsWith(k))Object.assign(i,OBJ_FIX[k])});
// fuera la tabla de recompensas; y las fases sueltas llevan el nombre de su enemigo
for(let k=EN.length;k--;)if(EN[k].n==='Recompensas del Tejado')EN.splice(k,1);
EN.forEach(e=>{if(/^(Fase \d|Cuerpo$|Cola$|Segmento)/.test(e.n)){const m=/^(Fase \d) · (.+)$/.exec(e.n);e.n=m?m[2]+' ('+m[1].toLowerCase()+')':e.z.split(' (')[0].split(' / ').pop()+' · '+e.n.charAt(0).toLowerCase()+e.n.slice(1)}});
// jefes que actúan dos veces por ronda contra 3 jugadores o más
const JEFES=new Set(["Taxidermy (fase 1)", "Rogue Taxidermy (fase 3)", "Cuerpo de la Hidra (núcleo central)", "Shutterbug · fase 1", "Shutterbug · fase 2", "Hellride Jefe Principal", "Stargazer (Edwin)", "Pompom", "Taxidermy", "Rogue Taxidermy", "Bestia Sonriente (Grinning Beast · Leigh)", "Hidra (cuerpo)", "Shutterbug (Lyle)", "Shutterbug (Lyle) · fase 2", "Eugene (cuerpo)", "Nestor (cabeza)", "Typewrither", "Typewrither maldito", "Drowning (el Ahogamiento)", "Rey de las Ratas (Fabrice)", "Mano de Gusano", "Face Taker · Fase 3", "Crimson Bloom", "Obsession (La Obsesión)", "La Mano Rastreadora (Crawling Hand)", "Tanque (Tank)", "Sr. Henderson / Excavador de Trincheras (Trench Digger)", "El Conserje (Janitor)", "Dustin", "Famine", "Argot Jefe Opcional", "Boss Tick", "Furnace Jefe Opcional", "Boiler Beast Jefe de Persecución", "Sewer Beast Jefe", "Fangipede Jefe Opcional", "Spore Mother Jefa", "Swordmaster Comatus Jefe Opcional / Aliado", "Cop Car Jefe Opcional", "SWAT Truck Jefe Opcional", "Hellride · exterior", "Elevator Thing Jefe Opcional", "Wilhelmina Jefa", "Olm Jefe de Persecución", "Electrophage Jefe Final", "Underbite Jefe", "Meat Worm Jefe", "Hunger Jefe Final", "***** Jefe Final", "Chorus of One 1 Astrónomo", "Unholy Duet 2 Astrónomos", "Discordant Triune 3 Astrónomos", "Chaos Quartet 4 Astrónomos", "Exalted Four Jefe Final", "Hellride · interior"]);EN.forEach(e=>{e.jefe=JEFES.has(e.n)});
// untar un arma
IT.push({n:'Gasolina',k:'mod',dt:'Fuego',uses:'1',d:'Untar un arma: tus 3 próximos ataques cuerpo a cuerpo hacen daño de Fuego.'},{n:'Desatascador',k:'mod',dt:'Ácido',uses:'1',d:'Untar un arma: tus 3 próximos ataques cuerpo a cuerpo hacen daño Ácido.'},{n:'Batería recargable',k:'mod',dt:'Eléctrico',uses:'1',d:'Electrificar un arma: tus 3 próximos ataques cuerpo a cuerpo hacen daño Eléctrico.'});
IT.forEach(i=>{for(const k in CURE_FIX)if(i.n.startsWith(k))i.cures=CURE_FIX[k];});
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[¿?¡!]/g,'').trim();
const rnd=n=>1+Math.floor(Math.random()*n);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,window.SIM_FAST?5:ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const DOT=['Sangrando','Ardiendo','Envenenado'];
const limE=u=>u.a.c+2; // límite de Estrés: Control + 2
const DT2=w=>/^(Bastón paralizante|Electropincho)/.test(w.n)?'Eléctrico':/^(Hellsword|Furnace Edge)/.test(w.n)?'Fuego':'';
const ALIAS={Aturdido:['Aturdido','Paralizado','Congelado','Inmovilizado','Dormido','Sueño'],Pánico:['Pánico','Confusión'],Ardiendo:['Ardiendo','Fuego'],Corroído:['Corroído','Ácido'],Envenenado:['Envenenado','Veneno'],Sangrando:['Sangrando'],Cegado:['Cegado'],Ralentizado:['Ralentizado'],Furia:['Furia'],Encanto:['Encanto'],Sueño:['Sueño']};
function dice(s){const m=/^(\d+)d(\d+)(?:\+(\d+))?$/.exec(s||'1d4')||[0,1,4,0];return{n:+m[1],s:+m[2],b:+(m[3]||0)}}
function rollD(s){const d=dice(s),r=[];for(let i=0;i<d.n;i++)r.push(rnd(d.s));return{r,t:r.reduce((a,b)=>a+b,0)+d.b,max:d.n*d.s+d.b,s:d.s}}
const wOf=n=>WP.find(w=>w.n===n)||WP[0];
const has=(p,n)=>p.skills.some(k=>norm(k).startsWith(norm(n)));
let S={players:[],enemies:[],view:'setup',ed:null,uid:1,log:[],last:null,flash:{},sel:0,over:null};
let C=null;// combate: {P,E,round,phase,seq,act,busy,...}
/* ───────── construcción ───────── */
function leeFicha(){try{const F=JSON.parse(localStorage.getItem('lookoutside_ficha_v1'));return F&&typeof F==='object'?F:null}catch(e){return null}}
function desdeFicha(F){
  const nz=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
  const p=newPlayer(null);if(F.name)p.name=F.name;
  const cl=Object.values(CLS).find(c=>nz(c.n)===nz(F.cls));if(cl)p.cls=cl.id;
  p.mirado=F.look==='si'?'con':'sup';if(p.cls==='fracturado')p.mirado='con';
  p.dia=clamp(+F.day||1,1,15);p.jefes=Math.max(0,+F.bosses||0);
  const pts=(F.pts||[0,0,0]).map(x=>Math.max(0,+x||0)),b=[1+pts[0],1+pts[1],1+pts[2]],ex=[0,0,0];let sobra=b[0]+b[1]+b[2]-8;
  while(sobra>0){const k=b.indexOf(Math.max(...b));b[k]--;ex[k]++;sobra--}
  p.base={f:b[0],d:b[1],c:b[2]};p.extra={f:ex[0],d:ex[1],c:ex[2]};
  const nB=(F.colB||[]).filter(x=>x&&x.n&&String(x.n).trim()).length;p.foExtra=Math.max(0,nB-(p.mirado==='con'?1:0));
  p.pos=F.pos==='Fondo'?'B':'F';p.stress=Math.max(0,+F.stress||0);p.hpSet=F.pg!=null&&F.pg!==''?+F.pg:null;
  const busca=(L,name)=>{const m=nz(name),m0=nz(String(name).split('/')[0]);return L.find(x=>nz(x.full)===m||nz(x.n)===m||nz(x.n)===m0||(nz(x.n).length>3&&m.startsWith(nz(x.n))))};
  p.weapons=['Manos vacías'];(F.inv||[]).forEach(s=>{if(s&&s.k==='arma'&&s.n){const w=busca(WP,s.n);if(w&&!p.weapons.includes(w.n))p.weapons.push(w.n)}});
  p.eq=p.weapons[1]||'Manos vacías';
  ['cuerpo','cabeza','pies','acc'].forEach(sl=>{const e=F.equip&&F.equip[sl];if(e&&e.n){const a=busca(AR.filter(z=>z.slot===sl),e.n);if(a)p.armor[sl]=a.n}});
  p.items=[];(F.inv||[]).forEach(s=>{if(s&&s.k==='objeto'&&s.n){const it=busca(IT,s.n);if(it){const q=p.items.find(i=>i.n===it.n);if(q)q.q++;else p.items.push({...it,q:1})}}});
  if(cl){const mias=Object.keys(F.abil||{}).filter(k=>F.abil[k]).map(nz);const sk=cl.skills.filter(x=>mias.includes(nz(x.n))).map(x=>x.n);if(sk.length)p.skills=sk;}
  p.compMode=F.compMode==='una'?'una':'dos';p.npc=F.comp||'';p.petNames=(F.comps||[]).map(c=>c&&c.n||'');
  return p;
}
function newPlayer(src){
  const id='p'+(S.uid++);const n=S.players.length+1;
  if(src){const q=JSON.parse(JSON.stringify(src));q.id=id;q.name='Jugador '+n;return q;}
  const c=CLS.resiliente;
  return{id,name:'Jugador '+n,cls:'resiliente',mirado:'sup',dia:1,jefes:0,pos:'F',stress:0,base:{f:3,d:3,c:2},extra:{f:0,d:0,c:0},foExtra:0,hpSet:null,weapons:['Manos vacías'],eq:'Manos vacías',armor:{cuerpo:'',cabeza:'',pies:'',acc:''},items:[],compMode:'dos',petNames:[],skills:c.skills.slice(0,2).map(s=>s.n),resist:'Cortante'};
}
function derived(p){
  const c=CLS[p.cls],ctl=p.mirado==='sup'?1:0;
  const a={f:clamp(p.base.f+c.f+p.extra.f,1,8),d:clamp(p.base.d+c.d+p.extra.d,1,8),c:clamp(p.base.c+c.c+ctl+p.extra.c,1,8)};
  const fo=(p.mirado==='con'?1:0)+(+p.foExtra||0);
  const hpMax=12+2*a.f+2*fo;
  let ar=c.ar;for(const sl in p.armor){const x=AR.find(z=>z.n===p.armor[sl]&&z.slot===sl);if(x)ar+=x.ar;}
  const sartén=p.eq==='Sartén'?1:0;
  const slots=c.sp+(has(p,'Carga pesada')?1:0)+(has(p,'Montaña de trastos')?2:0);
  const nskills=Math.min(6,2+Math.floor((p.dia-1)/3));
  const used=p.items.reduce((s,i)=>s+i.q,0);
  return{a,fo,hpMax,ar:Math.min(3,ar+sartén),slots,nskills,used,sum:p.base.f+p.base.d+p.base.c};
}
function compsOf(p){const nm=p.petNames||[],x=has(p,'Hermanos de alcantarilla')?2:0;return p.compMode==='una'?[{hp:8+x,max:8+x,d:4,n:nm[0]||'Criatura grande'}]:[{hp:4+x,max:4+x,d:2,n:nm[0]||'Criatura 1'},{hp:4+x,max:4+x,d:2,n:nm[1]||'Criatura 2'}]}
function npcOf(p){const a=ACOMP.find(x=>x.id===p.npc);return a?[{hp:a.pg,max:a.pg,d:a.d,n:a.n,npc:a.id,dt:a.dt,ar:a.ar}]:[]}
const petsMin=u=>u.cfg&&u.cfg.compMode==='una'?1:2;
function mkUnitP(p){
  const d=derived(p);
  return{kind:'p',id:p.id,name:p.name,cfg:p,cls:p.cls,a:d.a,max:d.hpMax,hp:p.hpSet!=null&&p.hpSet!==''?clamp(+p.hpSet,1,d.hpMax):d.hpMax,en:5,stress:p.stress,pos:p.pos,s:{},fallen:false,dead:false,fled:false,fl:false,baseAr:d.ar,corr:0,
    weapons:p.weapons.slice(),eq:p.eq,broken:{},fixed:{},items:p.items.map(i=>({...i})),skills:p.skills.slice(),used:{},seen:{},dtHit:{},adv:false,dis:false,
    comp:(p.cls==='cuidador'?compsOf(p):[]).concat(npcOf(p)),mod:null,trap:false,muro:false,shield:false,decoy:false,buddy:0,pw:null,auto:0,calmed:{},acted:false,fo:d.fo};
}
function mkUnitE(x){return{kind:'e',id:x.id,name:x.name,base:x.base,max:x.pg,hp:x.pg,ar:x.ar,corr:0,s:{},dead:false,dmg:x.dmg,dt:x.dt,hits:x.hits,fx:x.fx,stress:x.stress,w:x.w,r:x.r,ranged:x.ranged,sp:x.sp,ci:x.ci,fi:x.fi||0,atks:x.atks||[],nx:x.nx==null?null:x.nx,thr:x.thr||null,t:0,taunt:null,calm:0}}
function unitOf(id){return C.P.find(u=>u.id===id)||C.E.find(u=>u.id===id)}
const armorOf=u=>u.kind==='p'?Math.max(0,Math.min(3,u.baseAr)-u.corr):Math.max(0,u.ar-u.corr);
const alive=u=>!u.dead&&!u.fled;
const stand=u=>alive(u)&&!u.fallen;
/* ───────── log y feedback ───────── */
function log(msg,cls){C.log.unshift({m:msg,c:cls||''});if(C.log.length>120)C.log.pop();}
function flash(id,txt,cls){C.flash[id]={t:txt,c:cls||'dmg',k:Math.random()};setTimeout(()=>{if(C&&C.flash[id]&&C.flash[id].t===txt){delete C.flash[id];}},1400);}
function setLast(o){C.last=o;}
function R(){render();}
/* ───────── modal ───────── */
function choose(title,opts,o){
  o=o||{};
  return new Promise(res=>{
    const m=document.createElement('div');m.className='sim-modal';
    m.innerHTML='<div class="sim-mbox"><h4>'+esc(title)+'</h4>'+(o.sub?'<p>'+o.sub+'</p>':'')+'<div class="sim-mopts">'+opts.map((x,i)=>'<button class="sbtn '+(x.cls||'')+'" data-i="'+i+'"'+(x.dis?' disabled':'')+'>'+x.label+(x.sub?'<small>'+x.sub+'</small>':'')+'</button>').join('')+'</div>'+(o.cancel===false?'':'<button class="sbtn ghost mc">Cancelar</button>')+'</div>';
    const done=v=>{m.remove();res(v)};
    m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('mc'))return done(undefined);if(b.dataset.i!=null)done(opts[+b.dataset.i].val)});
    document.body.appendChild(m);
  });
}
/* ───────── estados ───────── */
function resists(u,st){if(u.kind!=='e')return false;return (ALIAS[st]||[st]).some(a=>u.r.includes(a));}
function addState(u,st,src){
  if(u.ultForm)return false;
  if(u.kind==='p'&&u.tres&&['Pánico','Aturdido','Sueño','Congelado','Paralizado','Inmovilizado','Dormido'].includes(st)){log(u.name+' (Tres días despierto) ignora '+st+'.','note');return false}
  if(u.kind==='p'&&st==='Corroído'&&has(u.cfg,'Guantes de nitrilo')){log(u.name+' (Guantes de nitrilo) no se corroe.','note');return false}
  if(resists(u,st)){log(u.name+' es resistente a '+st+'.','note');return false}
  if(u.kind==='p'){
    if(has(u.cfg,'Ya no me duele')&&!u.used.ynmd&&[...DOT,'Aturdido','Pánico','Corroído'].includes(st)){u.used.ynmd=1;log(u.name+' ignora '+st+' (Ya no me duele).','note');return false}
  }
  if(DOT.includes(st))u.s[st]=Math.min(3,(u.s[st]||0)+1);
  else if(st==='Corroído'){u.corr++;u.s[st]=u.corr;}
  else if(st==='Aturdido'||st==='Sueño')u.s[st]=1;
  else if(st==='Furia')u.s[st]=2;
  else u.s[st]=1;
  log((src?src+': ':'')+u.name+' ahora está '+st+(DOT.includes(st)?' (nivel '+u.s[st]+')':'')+'.','state');
  flash(u.id,st,'st');
  return true;
}
function addStress(u,n,horror){
  if(u.kind!=='p'||n<=0)return;
  if(u.noSt===C.round){log(u.name+' (Ojeras de acero) ignora '+n+' de Estrés.','note');return}
  if(u.cls==='sintonizado'&&!u.used.sint){u.used.sint=1;n+=1;}
  if(has(u.cfg,'Velada gótica')&&u.hp<u.max/2){n-=1;log(u.name+' (Velada gótica) gana 1 de Estrés menos.','note');if(n<=0)return}
  if(has(u.cfg,'Resistencia al Estrés')&&!u.used.res){u.used.res=1;log(u.name+' ignora el Estrés (Resistencia al Estrés).','note');return}
  if(horror&&has(u.cfg,'Resistencia al pánico')){const t=d20(u.a.c);if(t.total>=t.dc){n=Math.floor(n/2);log(u.name+' supera Control ('+t.total+') y reduce el Estrés a la mitad.','note');}}
  u.stress+=n;log(u.name+' gana '+n+' de Estrés ('+u.stress+'/'+limE(u)+').','stress');flash(u.id,'+'+n+' Estrés','st');
  if(u.stress>=limE(u)){if(u.used.col){u.stress=limE(u)-1;log(u.name+' ya ha tenido un Colapso hoy: su Estrés se queda en '+u.stress+'.','note');}else{u.used.col=1;log('⚠ '+u.name+' llega a su límite de Estrés: sufre un COLAPSO (tira en las tablas del manual). El Estrés vuelve a 0.','fallout');u.stress=0;}}
}
/* ───────── tiradas ───────── */
function d20(attr,adv,dis,dc0){
  const die=rnd(20),A=!!adv&&!dis,Dd=!!dis&&!adv;
  return{die,all:[die],total:die+(attr||0),attr:attr||0,mode:A?'ventaja':Dd?'desventaja':'',dc:(dc0||12)+(A?-4:Dd?4:0)};
}
const dlabel=t=>'d20 '+t.die+(t.attr?(t.attr>0?' + ':' − ')+Math.abs(t.attr):'')+' = '+t.total+' (dificultad '+t.dc+(t.mode?', '+t.mode:'')+')';
/* ───────── daño ───────── */
function curW(u){let w=wOf(u.eq);if(u.broken[u.eq])w=wOf('Manos vacías');if(w.n==='Manos vacías'&&u.cfg&&has(u.cfg,'Todo sirve'))return{...w,n:'Objeto improvisado',full:'Objeto improvisado',dice:'1d4',fixed:null,frag:false};return w}
function hurt(u,n,o){
  o=o||{};if(n<=0)return;
  if(u.kind==='e'){
    u.hp=Math.max(0,u.hp-n);flash(u.id,'−'+n,'dmg');if(u.s['Sueño'])delete u.s['Sueño'];
    if(checkPhase(u))return;
    if(u.hp<=0){u.dead=true;log('☠ '+u.name+' cae derrotado.','kill');}
    return;
  }
  if(u.auto>0){flash(u.id,'−'+n,'dmg');return}
  if(u.fallen&&!u.dead){u.dead=true;u.hp=0;log('☠ '+u.name+' estaba Caído y recibe daño: MUERE.','kill');flash(u.id,'muere','dmg');return}
  u.hp=Math.max(0,u.hp-n);flash(u.id,'−'+n,'dmg');
  if(u.hp<=0)zero(u,o.src);
}
function checkPhase(e){
  if(e.nx==null||e.dead)return false;
  if(!(e.hp<=0||(e.thr&&e.hp/e.max*100<=e.thr)))return false;
  const n=EN[e.nx],old=e.name,m=/ (\d+)$/.exec(old),num=m&&!/Fase/.test(n.n)?m[0]:'';
  Object.assign(e,{name:n.n+num,max:n.pg,hp:n.pg,ar:n.ar,dmg:n.dmg,dt:n.dt,hits:n.hits,fx:n.fx,stress:n.stress,w:n.w,r:n.r,sp:n.sp,atks:n.atks||[],nx:n.nx==null?null:n.nx,thr:n.thr||null,fi:n.fi||0,t:0,corr:0,s:{},calm:0});
  log('⚡ ¡'+old+' se transforma en '+e.name+'! ('+e.max+' PG, armadura '+e.ar+')','special');flash(e.id,'¡Nueva fase!','st');
  return true;
}
function zero(u,src){
  const cfg=u.cfg;
  log('💀 '+u.name+' llega a 0 PG: tirada de Fuerza (dificultad 12).','note');
  const t=d20(u.a.f,false,!!u.s['Envenenado']);
  setLast({who:u.name,title:'Salvación de Fuerza al caer',dice:t.all,res:dlabel(t),out:t.total>=t.dc?'ÉXITO · se queda a 1 PG':'FALLO · queda Caído',ok:t.total>=t.dc});
  if(t.total>=t.dc){
    u.hp=1;log(u.name+' aguanta con 1 PG.','heal');
    if(has(cfg,'Umbral de dolor')&&!u.used.umbral&&src&&src.dead===false){u.used.umbral=1;log(u.name+' (Umbral de dolor) contraataca a '+src.name+'.','note');pendingCounter=src.id;}
    return;
  }
  if(has(cfg,'Cuerpo en piloto automático')&&u.en>0){u.auto=u.en;u.hp=0;log(u.name+' sigue actuando por inercia durante '+u.auto+' turnos (Cuerpo en piloto automático).','note');return}
  fall(u);
}
let pendingCounter=null;
function fall(u){
  u.fallen=true;u.hp=0;
  log('🩸 '+u.name+' queda CAÍDO y sufre una herida crítica (elige el DJ). Si algo le ataca, muere.','kill');
  addStress(u,2);
  if(has(u.cfg,'El visitante me conoce')&&!u.used.visit){u.used.visit=1;const t=d20(u.a.c);log(u.name+' (El visitante me conoce) tira Control: '+dlabel(t)+'.','note');if(t.total>=t.dc){u.fallen=false;u.hp=1;log('El Visitante devuelve a '+u.name+' a 1 PG.','heal');}}
}
function healU(u,n){const o=u.hp;u.hp=Math.min(u.max,u.hp+n);if(u.hp>0)u.fallen=false;if(u.auto)u.auto=0;flash(u.id,'+'+(u.hp-o),'heal');return u.hp-o}
/* ───────── ataque del jugador ───────── */
function calcAttack(u,w,t,o){
  o=o||{};
  const dt=(u.mod&&u.mod.uses>0&&w.melee)?u.mod.dt:w.dt;
  let adv=u.adv||(u.s['Furia']&&w.melee)||!!t.foto,dis=!!u.s['Pánico']||u.dis||(u.s['Envenenado']&&false);
  let r=w.fixed!=null?{r:[w.fixed],t:w.fixed,max:w.fixed,s:w.fixed}:rollD(w.dice);
  let r2=null;
  if(adv&&!dis&&w.fixed==null){r2=rollD(w.dice);}
  if(dis&&!adv&&w.fixed==null){r2=rollD(w.dice);}
  let base=r.t,rolls=r.r.slice();
  if(r2){const take=adv&&!dis?(r2.t>r.t?r2:r):(r2.t<r.t?r2:r);rolls=[...r.r,...r2.r];base=take.t;r=take;}
  let reroll=false;
  if(has(u.cfg,'Ya lo vi antes')&&!u.used.reroll&&base<=Math.ceil(r.max/4)&&w.fixed==null){u.used.reroll=1;const x=rollD(w.dice);reroll=base+' → '+x.t;rolls.push(...x.r);base=x.t;}
  const natural=base,notes=[];
  const d2=DT2(w),weak2=!!d2&&!t.w.includes(dt)&&t.w.includes(d2),weak=weak2||t.w.includes(dt),res=!weak&&t.r.includes(dt);
  if(weak){base*=2;notes.push('Débil a '+(weak2?d2:dt)+' ×2')}
  else if(res){base=Math.max(1,Math.floor(base/2));notes.push('Resistente a '+dt+' ÷2')}
  let bonus=0;
  if(u.s['Furia']){bonus+=2;notes.push('+2 Furia')}if(u.ultForm){bonus+=4;notes.push('+4 verdadera forma')}if(u.borrow&&w.melee){bonus+=2;notes.push('+2 forma prestada')}if(has(u.cfg,'Plagas, no monstruos')&&isPest(t)){bonus+=1;notes.push('+1 plaga')}
  if(u.buddy>0&&o.comp){bonus+=2;notes.push('+2 (buen chico)')}
  if(t.foto){notes.push('Ventaja por Instantánea');delete t.foto}
  if(t.alin){bonus+=2;notes.push('+2 Alineación de los astros');delete t.alin}
  if(u.bestia){bonus+=u.bestia;notes.push('+'+u.bestia+' sonrisa de la bestia');u.bestia=0}
  if(has(u.cfg,'Partida a dobles')&&t.golpeR===C.round&&t.golpeU!==u.id){bonus+=1;notes.push('+1 Partida a dobles')}
  t.golpeR=C.round;t.golpeU=u.id;
  if(u.cfg.caramelo_dmg)bonus+=0;
  let arm=armorOf(t);if(t.marked){delete t.marked;arm=0;notes.push('Señalado: ignora armadura');}else if(u.pw===t.id){arm=0;notes.push('Punto débil: ignora armadura');}else if(w.pierce){arm=Math.max(0,arm-1);notes.push('ignora 1 de armadura')}
  let dmg=Math.max(1,base+bonus-arm);
  if(u.s['Cegado']){dmg=Math.max(1,Math.floor(dmg/2));notes.push('Cegado: mitad de daño')}
  return{w,dt,rolls,natural,base,bonus,arm,dmg,weak,res,notes,reroll,adv:adv&&!dis,dis:dis&&!adv,sides:r.s,max:r.max};
}
function showAtk(u,t,a,label){
  const parts=[a.rolls.join(' + ')+(a.rolls.length>1&&!a.adv&&!a.dis?'':'')];
  setLast({who:u.name,title:label||(u.name+' ataca a '+t.name+' con '+a.w.n),dice:a.rolls,res:'dado '+(a.reroll?'('+a.reroll+') ':'')+a.natural+(a.weak?' ×2':a.res?' ÷2':'')+' = '+a.base+(a.bonus?' + '+a.bonus:'')+' − armadura '+a.arm+' → '+a.dmg+' de daño',notes:a.notes,mode:a.adv?'ventaja':a.dis?'desventaja':'',out:t.name+': '+(t.hp)+'/'+t.max+' PG',ok:true,tgt:t.id});
}
function playerHit(u,t,w,o){
  o=o||{};
  const a=calcAttack(u,w,t,o);
  const before=t.hp;hurtApply(u,t,a.dmg);
  showAtk(u,t,a);
  log(u.name+' → '+t.name+' ('+w.n+'): '+a.rolls.join('+')+(a.weak?' ×2':a.res?' ÷2':'')+(a.bonus?' +'+a.bonus:'')+' −'+a.arm+' arm = '+a.dmg+' · '+t.name+' '+before+'→'+t.hp+' PG.','atk');
  if(a.weak&&has(u.cfg,'Dos por uno')&&!u.used.dos){u.used.dos=1;u.adv=true;log(u.name+' (Dos por uno) atacará con ventaja la próxima vez.','note');}
  else if(u.adv&&!o.keepAdv&&!o.comp)u.adv=false;
  u.pw=null;
  if(!t.dead){
    if(w.onnear&&a.natural>=a.max-1)addState(t,w.onnear,w.n);
    if(w.onmaxhalf&&a.natural>=a.max&&t.hp<t.max/2)addState(t,w.onmaxhalf,w.n);
    if(w.onmax&&a.natural>=a.max)addState(t,w.onmax,w.n);
    (w.fx||[]).forEach(f=>{if(rnd(100)<=f.pct)addState(t,f.st,w.n)});
    if(u.mod&&u.mod.uses>0&&w.melee){if(!u.mod.un&&u.mod.dt!=='Eléctrico'&&rnd(100)<=50)addState(t,u.mod.dt==='Fuego'?'Ardiendo':'Corroído','Arma modificada');u.mod.uses--;}
  }
  if(w.frag&&w.n!=='Manos vacías'&&!(has(u.cfg,'Manos de cocina')&&/cuchill|sart|navaj|machete|hacha/i.test(w.n))){const lim=has(u.cfg,'Nada se rompe del todo')?3:2;u.ones=u.ones||{};u.ones[w.n]=a.natural===1?(u.ones[w.n]||0)+1:0;if(u.ones[w.n]>=lim){u.ones[w.n]=0;u.broken[w.n]=true;log('🔧 '+w.n+' se rompe ('+lim+' unos seguidos). Repárala con una cinta americana.','warn');}else if(u.ones[w.n]>0)log('⚠ '+w.n+': '+u.ones[w.n]+' uno(s) seguido(s); con '+lim+' se rompe.','warn');}
  if(w.notes&&/Aturdir/.test(w.notes)&&/50%/.test(w.notes)&&t.hp<t.max/2&&!t.dead&&rnd(100)<=50)addState(t,'Aturdido',w.n);
  return a;
}
function petHit(u,c,t){c.acted=true;const r=rnd(c.d||2),bon=u.buddy>0&&!c.npc?2:0;let base=r+bon;const notes=[];const dt=c.dt||'Contundente';
  if(t.w&&t.w.includes(dt)){base*=2;notes.push('Débil a '+dt+' ×2')}else if(t.r&&t.r.includes(dt)){base=Math.max(1,Math.floor(base/2));notes.push('Resistente a '+dt+' ÷2')}
  if(bon){notes.push('+2 (buen chico)');u.buddy=0}
  if(has(u.cfg,'Partida a dobles')&&t.golpeR===C.round&&t.golpeU!==u.id+c.n){base+=1;notes.push('+1 Partida a dobles')}t.golpeR=C.round;t.golpeU=u.id+c.n;
  const arm=armorOf(t),dm=Math.max(1,base-arm),b=t.hp;hurt(t,dm,{src:u});
  setLast({who:c.n,title:c.n+' ('+u.name+') ataca a '+t.name,dice:[r],res:'dado '+r+(bon?' +2':'')+' − armadura '+arm+' = '+dm+' de daño',notes,out:t.name+': '+b+' → '+t.hp+'/'+t.max+' PG',ok:true,tgt:t.id});
  log(c.n+' de '+u.name+' ataca a '+t.name+': '+r+(bon?'+2':'')+' − '+arm+' = '+dm+' ('+b+'→'+t.hp+').','atk');checkEnd();}
function hurtApply(u,t,n){hurt(t,n,{src:u})}
function companionsAttack(u,t,n,o){
  o=o||{};let k=0;
  u.comp.filter(c=>c.hp>0).slice(0,n||9).forEach(c=>{
    if(t.dead)return;
    const r=rnd(c.d||2)+(u.buddy>0&&k===0?2:0);const arm=armorOf(t);const dm=Math.max(1,r-arm);const b=t.hp;
    hurt(t,dm,{src:u});log(c.n+' de '+u.name+' ataca a '+t.name+': '+r+' − '+arm+' = '+dm+' ('+b+'→'+t.hp+').','atk');k++;
  });
  if(k&&u.buddy>0)u.buddy=0;
}
/* ───────── acciones ───────── */
function endAct(u,free){if(!free){if(u.tres&&!u.second&&!u.lost&&!C.over){u.second=true;log(u.name+' (Tres días despierto) tiene una segunda acción.','note');}else{u.acted=true;C.act++;}}checkEnd();R();}
function finCombate(){C.P.filter(alive).forEach(u=>{
  if(has(u.cfg,'Carne que se cierra')&&u.fo>=2&&!u.fallen&&u.hp<u.max){u.hp++;log(u.name+' (Carne que se cierra) recupera 1 PG.','heal');}
  if(u.tres){u.tres=false;addStress(u,2);}
});}
function checkEnd(){
  if(C.over)return true;
  if(C.E.every(e=>e.dead)){C.over='win';log('🏆 Todos los enemigos han caído. VICTORIA.','kill');finCombate();return true}
  const act=C.P.filter(u=>alive(u));
  if(!act.length||act.every(u=>u.fallen&&u.auto<=0)){C.over='lose';log('💀 El grupo ha caído. DERROTA.','kill');return true}
  const mov=C.P.filter(u=>stand(u));
  if(mov.length&&mov.every(u=>u.fl)){C.over='fled';log('🏃 Todo el grupo escapa del combate.','heal');finCombate();return true}
  return false;
}
async function pickEnemy(txt,filter){
  const L=C.E.filter(e=>!e.dead&&(!filter||filter(e)));if(L.length===1)return L[0];
  const id=await choose(txt||'¿A qué enemigo?',L.map(e=>({label:esc(e.name),sub:e.hp+'/'+e.max+' PG · Arm '+armorOf(e)+(e.w.length?' · Débil: '+e.w.join(', '):''),val:e.id})));
  return id?unitOf(id):null;
}
async function pickAlly(txt,filter,self){
  const L=C.P.filter(u=>alive(u)&&(!filter||filter(u)));
  const id=await choose(txt||'¿A qué aliado?',L.map(u=>({label:esc(u.name)+(u.fallen?' (Caído)':''),sub:u.hp+'/'+u.max+' PG · Estrés '+u.stress+'/'+limE(u),val:u.id})));
  return id?unitOf(id):null;
}
function pieceAtks(u){const out=[];const cf=u.cfg||u;for(const sl in (cf.armor||{})){const a=AR.find(z=>z.n===cf.armor[sl]&&z.slot===sl);if(!a)continue;const m=/[Dd]a el ataque ([^(]+?) \((\d+d\d+(?:\+\d+)?) ([A-Za-zÁÉÍÓÚáéíóú]+)/.exec(a.eff||'');if(m)out.push({...WP[0],n:m[1].trim(),full:m[1].trim()+' ('+a.n+')',dice:m[2],fixed:null,dt:m[3],melee:true,ext:false,frag:false,notes:'Ataque de '+a.n,src:a.n});}return out}
async function actPiece(u){
  const L=pieceAtks(u);if(!L.length)return;
  if(u.pos==='B'){await choose('No puedes',[],{sub:'Los ataques de piezas son cuerpo a cuerpo: no alcanzan desde el Fondo.'});return}
  let w=L[0];if(L.length>1){const k=await choose('¿Qué ataque?',L.map((x,i)=>({label:esc(x.n),sub:x.dice+' '+x.dt+' · '+esc(x.src),val:i})));if(k==null)return;w=L[k];}
  const t=await pickEnemy(w.n+' ('+w.src+')…');if(!t)return;
  playerHit(u,t,w);counter();endAct(u);
}
async function actAttack(u){
  const w=curW(u);
  if(w.n==='Pulverizador'){if(u.pulv==null)u.pulv=5+(has(u.cfg,'Bote extra')?2:0);if(u.pulv<=0){await choose('Sin carga',[],{sub:'El Pulverizador está vacío. Se recarga con Lejía fuera de combate.'});return}}
  if(w.melee&&u.pos==='B'&&!w.ext){await choose('No puedes',[],{sub:'Las armas cuerpo a cuerpo no alcanzan desde el Fondo. Cambia al Frente o usa un arma a distancia o extendida.'});return}
  const t=await pickEnemy('Atacar con '+w.n+'…');if(!t)return;
  if(w.n==='Pulverizador'){u.pulv--;log('Pulverizador: quedan '+u.pulv+' usos.','note');}
  playerHit(u,t,w);
  counter();
  endAct(u);
}
function counter(){
  if(pendingCounter){const e=unitOf(pendingCounter);pendingCounter=null;const who=C.P.find(p=>p.used.umbral&&p.hp===1&&!p.counterDone);if(who&&e&&!e.dead){who.counterDone=true;playerHit(who,e,curW(who));}}
}
async function actItem(u,free){
  const L=u.items.filter(i=>i.q>0);
  if(!L.length){await choose('Sin objetos',[],{sub:'No llevas ningún objeto.'});return}
  const idx=await choose('¿Qué objeto?',L.map((i,k)=>({label:esc(i.n)+' ×'+i.q,sub:esc((i.d||'').slice(0,90)),val:k})));
  if(idx==null)return;const it=L[idx];
  const used=await applyItem(u,it,u);
  if(used===false)return;
  consume(u,it);
  let free2=free||(has(u.cfg,'Dónde estaba')&&u.items.indexOf(it)>=2);
  if(!free2&&has(u.cfg,'Inventario ordenado')&&!u.used.invord){u.used.invord=1;free2=true;log('(Inventario ordenado) usar este objeto no gasta la acción.','note');}
  if(free2&&!free)log('(¿Dónde estaba?) usar este objeto no gasta la acción.','note');
  endAct(u,free2);
}
function consume(u,it){
  if(it.k==='repair')return;
  if(has(u.cfg,'Uso eficiente')&&it.k!=='attack'&&rnd(6)>=4){log('(Uso eficiente) '+it.n+' no se consume.','note');return}
  if(has(u.cfg,'No lo voy a necesitar')&&it.k==='attack'&&rnd(6)>=5){log('(No lo voy a necesitar) vuelve a aparecer '+it.n+'.','note');return}
  it.q--;
}
async function applyItem(u,it,by,pre){
  const nm=it.n;
  if(it.k==='attack'){
    const t=pre||await pickEnemy('Lanzar '+nm+' contra…');if(!t)return false;
    const targets=it.area?C.E.filter(e=>!e.dead):[t];
    const r=rollD(it.dice);let dsp=r.r;
    targets.forEach(e=>{
      let b=r.t;const weak=e.w.includes(it.dt),res=e.r.includes(it.dt);if(weak)b*=2;else if(res)b=Math.max(1,Math.floor(b/2));
      const dm=Math.max(1,b-armorOf(e));const bf=e.hp;hurt(e,dm,{src:by});
      log(by.name+' lanza '+nm+' a '+e.name+': '+r.r.join('+')+(weak?' ×2':res?' ÷2':'')+' −'+armorOf(e)+' arm = '+dm+' ('+bf+'→'+e.hp+').','atk');
      if(!e.dead)(it.fx||[]).forEach(f=>{if(rnd(100)<=f.pct)addState(e,f.st,nm)});
    });
    setLast({who:by.name,title:by.name+' lanza '+nm,dice:dsp,res:'dado '+r.t+' (daño '+it.dt+') '+(it.area?'· área: '+targets.length+' enemigos':''),out:targets.map(e=>e.name+': '+e.hp+'/'+e.max).join(' · '),ok:true});
    return true;
  }
  if(it.k==='mod'){by.mod={dt:it.dt,uses:3,un:1};log(by.name+' prepara su arma con '+nm+': 3 ataques cuerpo a cuerpo de '+it.dt+'.','note');return true}
  if(it.k==='repair'){
    const r=await repairW(by);return r===false?false:true;
  }
  const tg=pre||await pickAlly('¿Sobre quién usar '+nm+'?',null);if(!tg)return false;
  if(it.k==='revive'){if(!tg.fallen){await choose('No hace falta',[],{sub:tg.name+' no está Caído.'});return false}tg.fallen=false;tg.hp=Math.max(1,Math.ceil(tg.max*.2));log(by.name+' revive a '+tg.name+' con '+nm+' ('+tg.hp+' PG).','heal');flash(tg.id,'+'+tg.hp,'heal');setLast({who:by.name,title:nm,dice:[],res:tg.name+' se levanta',out:tg.hp+'/'+tg.max+' PG',ok:true});return true}
  if(it.k==='stress'){const a=it.amt||2;tg.stress=Math.max(0,tg.stress-a);log(by.name+' usa '+nm+': '+tg.name+' pierde '+a+' de Estrés ('+tg.stress+').','heal');flash(tg.id,'−'+a+' Estrés','heal');return true}
  if(it.k==='cure'){(it.cures||[]).forEach(s=>{if(tg.s[s]){delete tg.s[s];if(s==='Corroído')tg.corr=0;}});log(by.name+' usa '+nm+' en '+tg.name+': elimina '+((it.cures||[]).join(', ')||'infecciones')+'.','heal');return true}
  if(it.k==='heal'||it.k==='energy'){
    let msg=[];
    if(it.dice){const r=rollD(it.dice);if(has(by.cfg,'Hierbas del jardín')&&!/venda|botiqu|kit|spray|medic|analg|ant[ií]|sutur|t[oó]nico|elixir|estimul|pastilla|jeringa|vendaje|desinfect/i.test(nm)){r.t+=1;if(tg.s['Envenenado'])delete tg.s['Envenenado'];log('(Hierbas del jardín) la comida cura 1 PG más y quita Envenenado.','note');}if(by!==tg&&has(by.cfg,'Buen provecho')&&!/venda|botiqu|kit|spray|medic|analg|ant[ií]|sutur|t[oó]nico|elixir|estimul|pastilla|jeringa|vendaje|desinfect/i.test(nm)){r.t+=2;log('(Buen provecho) la comida cura 2 PG más.','note');}const g=healU(tg,r.t);msg.push('+'+g+' PG (dado '+r.r.join('+')+')');setLast({who:by.name,title:nm+' → '+tg.name,dice:r.r,res:'recupera '+r.t+' PG',out:tg.name+': '+tg.hp+'/'+tg.max+' PG',ok:true});}
    if(it.k==='energy'||it.amt_e){const a=it.amt||it.amt_e||1;tg.en=Math.min(5,tg.en+a);msg.push('+'+a+' Energía');}
    (it.cures||[]).forEach(s=>{if(tg.s[s]){delete tg.s[s];msg.push('quita '+s)}});
    if(/Pastilla de combate/.test(nm))addStress(tg,2);if(/Estimulante/.test(nm)){tg.cfg.dis2=true}
    log(by.name+' usa '+nm+' en '+tg.name+': '+msg.join(', ')+'.','heal');return true;
  }
  return false;
}
async function repairW(u){
  const b=Object.keys(u.broken).filter(k=>u.broken[k]);
  if(!b.length){await choose('Nada que reparar',[],{sub:'Ninguna de tus armas está rota.'});return false}
  const free=has(u.cfg,'Reparación de emergencia')&&!u.used.freeRep;
  const tape=u.items.find(i=>i.k==='repair'&&i.q>0);
  if(!free&&!tape){await choose('Falta cinta americana',[],{sub:'Reparar un arma rota gasta una cinta americana.'});return false}
  let w=b[0];if(b.length>1){w=await choose('¿Qué arma reparar?',b.map(x=>({label:esc(x),val:x})));if(!w)return false}
  u.broken[w]=false;
  if(free){u.used.freeRep=1;log(u.name+' repara '+w+' gratis (Reparación de emergencia). La próxima vez necesitará cinta americana.','heal');}
  else{tape.q--;log(u.name+' repara '+w+' gastando una cinta americana.','heal');}
  return true;
}
async function actRepair(u){const r=await repairW(u);if(r===false)return;endAct(u);}
async function actMove(u,free){
  const to=u.pos==='F'?'B':'F';
  u.pos=to;log(u.name+' pasa a '+(to==='F'?'el Frente':'el Fondo')+'.','note');endAct(u,free);
}
async function actFlee(u){
  const adv=u.pos==='B'||has(u.cfg,'Conozco cada rincón'),dis=(u.pos==='F'&&!has(u.cfg,'Conozco cada rincón'))||!!u.s['Pánico'];
  const t=d20(u.a.d+(has(u.cfg,'Puro hueso')&&u.baseAr===0?1:0),adv,dis);
  const ok=t.total>=t.dc;
  setLast({who:u.name,title:u.name+' intenta huir',dice:t.all,res:dlabel(t),mode:t.mode,out:ok?'ÉXITO':'FALLO',ok});
  log(u.name+' intenta huir: '+dlabel(t)+' → '+(ok?'éxito':'fallo')+'.','note');
  if(t.die===1){log('Un 1 natural: ¡tropiezo, trampa o un objeto perdido!','warn');const it=u.items.find(i=>i.q>0);if(it){it.q--;log(u.name+' pierde '+it.n+'.','warn');}else addStress(u,1);}
  if(ok)u.fl=true;else{
    const e=C.E.filter(x=>!x.dead);if(e.length){const x=e[rnd(e.length)-1];log(x.name+' obtiene un ataque gratuito contra '+u.name+'.','warn');enemyHit(x,u);}
  }
  endAct(u);
}
async function actRemove(u){
  const sts=Object.keys(u.s).filter(s=>s!=='Corroído');
  if(!sts.length){await choose('Sin estados',[],{sub:u.name+' no tiene estados que quitar.'});return}
  const st=await choose('¿Qué estado quitar?',sts.map(s=>({label:s,val:s})));if(!st)return;
  const at=st==='Ardiendo'?'d':st==='Pánico'?'c':'f';
  const t=d20(u.a[at],false,st==='Envenenado'&&at==='f'?false:false);
  const ok=t.total>=t.dc;setLast({who:u.name,title:'Quitarse '+st,dice:t.all,res:dlabel(t),out:ok?'Estado eliminado':'Sigue afectado',ok});
  if(ok)delete u.s[st];log(u.name+' intenta quitarse '+st+': '+dlabel(t)+' → '+(ok?'lo consigue':'falla')+'.','note');endAct(u);
}
/* habilidades */
const isPest=t=>/rat|tick|insect|mite|bug|roach|worm|spider|arthrop|garrap|cucar|araña|bicho|chinch|moth|fly|leech|crawl|larva|maggot|mosca|polilla|gusano/i.test(t.name);
const minDie=dd=>{const x=dice(dd);return x.n+x.b};
const eSave=(t,what)=>{const r=d20(0);log(t.name+' tira '+what+': '+r.die+' vs 12 → '+(r.die>=12?'resiste':'falla')+'.','note');return r.die>=12};
const FUERA=['Memoria fotografica','Escucha detras de la puerta','Hurgar en los restos','Fumigar','Mesa para todos','Percepcion alterada','Siempre hay mas','Tengo justo lo que hace falta'];
async function needW(u,dt,txt){const w=curW(u);if((dt&&w.dt!==dt)||(w.melee&&u.pos==='B'&&!w.ext)){await choose('No puedes',[],{sub:txt});return null}return w}
window.LO_SIM={EN,CLS,leeFicha:()=>leeFicha(),
  resumen(F){const p=desdeFicha(F);const d=derived(p);return{name:p.name||'Sin nombre',cls:(CLS[p.cls]||{}).n||'',max:d.hpMax,hp:(F.pg!=null&&F.pg!=='')?Math.min(+F.pg,d.hpMax):d.hpMax,stress:+F.stress||0,ctl:d.a.c+2,en:F.energy!=null?+F.energy:5,ar:d.ar}},
  addEnemies(L){L.forEach(i=>{const base=EN[i];if(!base)return;S.enemies.push({id:'e'+(S.uid++),base:i,name:base.n,pg:base.pg,ar:base.ar,dmg:base.dmg,dt:base.dt,hits:base.hits,fx:base.fx,stress:base.stress,w:base.w,r:base.r,ranged:base.ranged,sp:base.sp,ci:base.ci,fi:base.fi||0,atks:base.atks||[],nx:base.nx==null?null:base.nx,thr:base.thr||null})});if(S.view!=='setup')S.view='setup';renumber();render();},
  clearEnemies(){S.enemies=[];render();}};
async function actSkill(u,skill,free){
  const n=norm(skill.n);const is=k=>n.startsWith(norm(k));
  if(skill.u){if((+u.cfg.dia||1)<(((u.cfg.mirado==='con'?1:0)+(+u.cfg.foExtra||0))>0?9:12)){await choose('Aún no',[],{sub:'La definitiva se desbloquea el día 9 si ya has sufrido algún Colapso, o el día 12 si no.'});return}if(u.used.ult){await choose('Ya usada',[],{sub:'La definitiva solo se usa una vez en toda la campaña.'});return}if(u.en<5){await choose('Sin Energía',[],{sub:'La definitiva necesita las 5 Energía.'});return}
    u.used.ult=1;u.en=0;u.lost=2;let txt=skill.d;
    if(is('Abrir la frecuencia')){C.E.filter(e=>!e.dead).forEach(e=>{const r=rnd(6)+rnd(6),b=e.hp;hurt(e,r,{src:u});addState(e,'Pánico',skill.n);log(e.name+' recibe '+r+' ('+b+'→'+e.hp+').','atk')});u.stress=Math.max(u.stress,limE(u)-1);}
    else if(is('Desinfeccion total')){C.E.filter(e=>!e.dead).forEach(e=>{addState(e,'Envenenado',skill.n);addState(e,'Envenenado',skill.n);addState(e,'Envenenado',skill.n);addState(e,'Corroído',skill.n)});}
    else if(is('Banquete final')){C.P.filter(alive).forEach(a=>{a.hp=a.max;a.fallen=false;a.stress=0;a.s={}});}
    else if(is('Cierre del edificio')){C.E.filter(e=>!e.dead).forEach(e=>addState(e,'Aturdido',skill.n));}
    else if(is('Lo he visto todo')){C.P.filter(alive).forEach(a=>a.adv=true);C.E.filter(e=>!e.dead).forEach(e=>log('Ve a '+e.name+': '+e.hp+'/'+e.max+' PG · débil a '+(e.w.join(', ')||'nada')+(e.sp?' · especial: '+e.sp:'')+'.','note'));}
    else if(is('Montana humana')){u.mountain=true;}
    else if(is('Obra maestra')){const dt=await choose('Tipo de daño del arma',['Contundente','Cortante','Perforante','Fuego','Eléctrico','Ácido','Frío','Explosivo'].map(x=>({label:x,val:x})),{cancel:false})||'Contundente';const nm='Obra maestra ('+dt+')';if(!WP.find(x=>x.n===nm))WP.push({...WP[0],n:nm,full:nm,dice:'2d8',fixed:null,dt,melee:true,ext:true,frag:false,notes:'Arma única fabricada en el acto.'});if(!u.weapons.includes(nm))u.weapons.push(nm);u.eq=nm;txt+=' Arma equipada: 2d8 '+dt+'.';}
    else if(is('La manada')){const n=C.P.filter(stand).length;for(let k=0;k<n;k++)u.comp.push({hp:4,max:4,d:4,n:'Criatura del edificio '+(k+1)});txt+=' Llegan '+n+' criaturas.';}
    else if(is('La gran mudanza')){const L=IT.filter(i=>i.k&&i.k!=='repair');const i=await choose('¿Qué saca de la mochila?',L.map((x,j)=>({label:esc(x.n),sub:esc((x.d||'').slice(0,70)),val:j})),{cancel:false});if(i!=null){const it={...L[i],q:1};const ex=u.items.find(x=>x.n===it.n);if(ex)ex.q++;else u.items.push(it);txt+=' Saca: '+it.n+'.';}}
    else if(is('Tres dias despierto')){u.tres=true;['Pánico','Aturdido','Sueño'].forEach(k=>delete u.s[k]);}
    else if(is('Mostrar la verdadera forma')){u.ultForm=true;u.baseAr=3;u.s={};}
    log('★ '+u.name+' usa su habilidad definitiva «'+skill.n+'»: '+txt+' Pierde sus 2 turnos siguientes.','special');
    setLast({who:u.name,title:'Definitiva: '+skill.n,dice:[],res:txt,out:'Gasta las 5 Energía y pierde 2 turnos',ok:true});
    endAct(u);return}
  if(FUERA.some(k=>norm(skill.n).startsWith(norm(k)))){await choose('Fuera de combate',[],{sub:'«'+esc(skill.n)+'» se usa fuera de combate: resuélvelo con el DJ. No gasta Energía aquí.'});return}
  if(u.en<1){await choose('Sin Energía',[],{sub:'Necesitas 1 Energía.'});return}
  let ok=true,act=true;
  const w=curW(u);
  if(is('Golpe violento')){
    if(w.dt!=='Contundente'||u.pos==='B'&&!w.ext){await choose('No puedes',[],{sub:'Requiere un arma contundente cuerpo a cuerpo usable desde tu posición.'});return}
    const t=await pickEnemy();if(!t)return;u.en--;playerHit(u,t,w);
    if(!t.dead){const r=d20(0);log(t.name+' tira Fuerza: '+r.die+' vs 12 → '+(r.die>=12?'resiste':'cae derribado')+'.','note');if(r.die<12)addState(t,'Aturdido','Golpe violento');}
  }else if(is('Primer muro')){u.en--;u.muro=true;log(u.name+' se prepara para absorber el primer ataque dirigido a un aliado.','note');act=false;}
  else if(is('Provocar')){const t=await pickEnemy();if(!t)return;u.en--;const r=d20(0);log(u.name+' provoca a '+t.name+': Control del enemigo '+r.die+' vs 12 → '+(r.die>=12?'resiste':'atacará a '+u.name)+'.','note');if(r.die<12)t.taunt=u.id;setLast({who:u.name,title:'Provocar a '+t.name,dice:r.all,res:'d20 '+r.die+' vs 12',out:r.die>=12?'Resiste':'Te atacará',ok:r.die<12});}
  else if(is('Trampa improvisada')){u.en--;u.trap=true;log(u.name+' prepara una trampa: el primer enemigo que le ataque tirará Destreza (12) o recibirá 1d10 y quedará Aturdido.','note');}
  else if(is('Modificar arma')){const el=await choose('Efecto elemental',[{label:'Fuego',val:'Fuego'},{label:'Ácido',val:'Ácido'},{label:'Eléctrico',val:'Eléctrico'}]);if(!el)return;u.en--;u.mod={dt:el,uses:3};log(u.name+' modifica su arma con '+el+' (3 usos).','note');}
  else if(is('Centro de mando')){
    const al=await pickAlly('¿Qué aliado ataca contigo?',x=>x!==u&&stand(x)&&x.eq===u.eq&&x.pos===u.pos);if(!al){return}
    const t=await pickEnemy();if(!t)return;u.en--;playerHit(u,t,w);if(!t.dead)playerHit(al,t,curW(al));
  }
  else if(is('Punto debil')){const t=await pickEnemy('¿A quién observar?');if(!t)return;u.en--;u.pw=t.id;log(u.name+' observa a '+t.name+': su próximo ataque contra él ignora armadura.','note');}
  else if(is('Diagnostico rapido')){const t=await choose('¿A quién?',[...C.P.filter(alive).map(x=>({label:esc(x.name),val:x.id})),...C.E.filter(e=>!e.dead).map(x=>({label:esc(x.name),val:x.id}))]);if(!t)return;const x=unitOf(t);u.en--;log('Diagnóstico de '+x.name+': '+x.hp+'/'+x.max+' PG · armadura '+armorOf(x)+' · estados: '+(Object.keys(x.s).join(', ')||'ninguno')+(x.kind==='p'?' · Estrés '+x.stress+'/'+limE(x):'')+'.','note');}
  else if(is('Instrucciones tacticas')){const al=await pickAlly('¿A quién das instrucciones?',x=>x!==u&&stand(x));if(!al)return;u.en--;al.adv=true;log(u.name+' guía a '+al.name+': ventaja en su próxima acción.','note');}
  else if(is('Calma en el caos')){const al=await pickAlly('¿A quién calmas?',x=>stand(x)&&!u.calmed[x.id]&&x.stress>0);if(!al)return;u.en--;u.calmed[al.id]=1;al.stress--;log(u.name+' calma a '+al.name+': −1 Estrés.','heal');flash(al.id,'−1 Estrés','heal');act=false;}
  else if(is('Proyeccion de horror')){const t=await pickEnemy();if(!t)return;u.en--;const r=d20(0);log(u.name+' proyecta un horror en '+t.name+': Control del enemigo '+r.die+' vs 12 → '+(r.die>=12?'resiste':'Aturdido')+'.','note');if(r.die<12)addState(t,'Aturdido','Proyección');}
  else if(is('Absorber estres')){if(u.used.abs){await choose('Ya usada',[],{sub:'Solo una vez al día.'});return}const al=await pickAlly('¿Estrés de quién?',x=>x!==u&&alive(x)&&x.stress>0);if(!al)return;u.en--;u.used.abs=1;const s=Math.min(3,al.stress);al.stress-=s;addStress(u,s);log(u.name+' absorbe '+s+' de Estrés de '+al.name+'.','note');}
  else if(is('Llamada en la oscuridad')){const t=await pickEnemy();if(!t)return;u.en--;const r=d20(u.a.c);log(u.name+' llama a '+t.name+': '+dlabel(r)+' → '+(r.total>=r.dc?'se calma':'no funciona')+'.','note');if(r.total>=r.dc)t.calm=1;setLast({who:u.name,title:'Llamada en la oscuridad',dice:r.all,res:dlabel(r),out:r.total>=r.dc?'No atacará este turno':'Falla',ok:r.total>=r.dc});}
  else if(is('Ven aqui')){const t=await pickEnemy();if(!t)return;u.en--;companionsAttack(u,t,1);act=false;}
  else if(is('Comida para todos')){u.en--;u.comp.forEach(c=>c.hp=c.max);log(u.name+' da de comer a sus criaturas: PG completos.','heal');}
  else if(is('Quien es un buen chico')){u.en--;u.buddy=1;u.adv=false;log(u.name+' anima a una criatura: +2 de daño en su próxima acción.','note');}
  else if(is('Ataque coordinado')){const t=await pickEnemy();if(!t)return;u.en--;companionsAttack(u,t,9);}
  else if(is('Escudo viviente')){u.en--;u.shield=true;log('Una criatura de '+u.name+' se interpone: absorberá el siguiente ataque.','note');}
  else if(is('Senuelo')){u.en--;u.decoy=true;log('Una criatura de '+u.name+' hace de señuelo esta ronda.','note');}
  else if(is('Distribucion de emergencia')){
    u.en--;for(let k=0;k<3;k++){
      const L=u.items.filter(i=>i.q>0&&i.k!=='attack'&&i.k!=='repair'&&i.k!=='mod');if(!L.length)break;
      const i=await choose('Objeto '+(k+1)+' de 3',[...L.map((x,j)=>({label:esc(x.n)+' ×'+x.q,val:j})),{label:'Terminar',val:-1,cls:'ghost'}],{cancel:false});
      if(i==null||i<0)break;const it=L[i];const ok2=await applyItem(u,it,u);if(ok2!==false)consume(u,it);
    }
  }
  else if(is('Regalo envenenado')){
    const L=u.items.filter(i=>i.q>0&&i.k==='attack');if(!L.length){await choose('Sin objetos',[],{sub:'Necesitas un objeto ofensivo.'});return}
    const i=await choose('¿Qué objeto?',L.map((x,j)=>({label:esc(x.n),val:j})));if(i==null)return;const t=await pickEnemy();if(!t)return;u.en--;
    const r=d20(u.a.c);log(u.name+' ofrece '+L[i].n+' a '+t.name+': '+dlabel(r)+'.','note');
    if(r.total>=r.dc){await applyItem(u,{...L[i],area:false},u,t);consume(u,L[i]);}else log('El enemigo no lo acepta.','note');
  }
  else if(is('Microsueno')){u.en--;u.en=Math.min(5,u.en+2);addStress(u,2);log(u.name+' echa un microsueño: +2 Energía, +2 Estrés.','note');}
  else if(is('Colapso controlado')){u.en--;u.en=Math.min(5,u.en+2);u.stress=Math.max(0,u.stress-1);u.dis=true;log(u.name+' colapsa de forma controlada: +2 Energía, −1 Estrés, desventaja física hasta descansar.','note');}
  else if(is('Interferencia')){const t=await pickEnemy();if(!t)return;u.en--;const r=rnd(6),b=t.hp;hurt(t,r,{src:u});setLast({who:u.name,title:'Interferencia',dice:[r],res:r+' de daño (ignora armadura)',out:t.name+': '+b+' → '+t.hp+'/'+t.max+' PG',ok:true,tgt:t.id});log(u.name+' interfiere en la mente de '+t.name+': '+r+' de daño ('+b+'→'+t.hp+').','atk');}
  else if(is('Sintonia rota')){const t=await pickEnemy();if(!t)return;u.en--;addState(t,'Pánico',skill.n);addStress(u,1);}
  else if(is('Estatica')){u.en--;C.E.filter(e=>!e.dead).forEach(e=>{const r=e.s['Pánico']?rnd(4):1,b=e.hp;hurt(e,r,{src:u});log('Estática: '+e.name+' sufre '+r+' ('+b+'→'+e.hp+').','atk')});}
  else if(is('Silencio')){const a=await pickAlly('¿A quién proteges?');if(!a)return;u.en--;delete a.s['Pánico'];delete a.s['Encanto'];log(a.name+' queda en silencio: inmune a Pánico y Encanto este combate.','note');}
  else if(is('Salpicadura de aceite')){const t=await pickEnemy();if(!t)return;u.en--;let r=rnd(6);if(t.w.includes('Fuego'))r*=2;else if(t.r.includes('Fuego'))r=Math.max(1,Math.floor(r/2));const dm=Math.max(1,r-armorOf(t)),b=t.hp;hurt(t,dm,{src:u});addState(t,'Ardiendo',skill.n);log(u.name+' salpica aceite hirviendo a '+t.name+': '+dm+' ('+b+'→'+t.hp+').','atk');}
  else if(is('Caldo caliente')||is('Susurro tranquilo')){const a=await pickAlly('¿Para quién?');if(!a)return;u.en--;const r=2;a.stress=Math.max(0,a.stress-r);log(a.name+' se calma: −'+r+' de Estrés ('+a.stress+'/'+limE(a)+').','heal');if(is('Susurro tranquilo'))addStress(u,1);}
  else if(is('Lo primero que pilla')){const t=await pickEnemy();if(!t)return;u.en--;const r=rnd(4),dm=Math.max(1,r-armorOf(t)),b=t.hp;hurt(t,dm,{src:u});log(u.name+' lanza un trasto a '+t.name+': '+dm+' ('+b+'→'+t.hp+').','atk');}
  else if(is('Cortar la luz')){u.en--;C.E.filter(e=>!e.dead).forEach(e=>addState(e,'Cegado',skill.n));log(u.name+' corta la luz: los enemigos quedan Cegados.','note');}
  else if(is('Atajo por el conducto')){const a=await pickAlly('¿Quién cambia de posición?');if(!a)return;u.en--;a.pos=a.pos==='F'?'B':'F';log(a.name+' usa el conducto: pasa al '+(a.pos==='F'?'Frente':'Fondo')+'.','note');act=false;}
  else if(is('Nube toxica')){u.en--;C.E.filter(e=>!e.dead).forEach(e=>{const r=rnd(20);if(r<12)addState(e,'Envenenado',skill.n);else log(e.name+' aguanta la respiración ('+r+' vs 12).','note')});}
  else if(is('Hablar no cuesta nada')){const t=await pickEnemy();if(!t)return;u.en--;const r=d20(u.a.c);log(u.name+' habla con '+t.name+': '+dlabel(r)+'.','note');if(r.total>=r.dc)t.calm=1;setLast({who:u.name,title:'Hablar no cuesta nada',dice:r.all,res:dlabel(r),out:r.total>=r.dc?'No atacará este turno':'No le convence',ok:r.total>=r.dc});}
  else if(is('Lengua afilada')){const t=await pickEnemy();if(!t)return;u.en--;addState(t,'Pánico',skill.n);}
  else if(is('Grito que no es suyo')){u.en--;C.E.filter(e=>!e.dead).forEach(e=>addState(e,'Pánico',skill.n));}
  else if(is('Animo, que tu puedes')){const a=await pickAlly('¿A quién animas?');if(!a)return;u.en--;a.adv=true;log(u.name+' anima a '+a.name+': ventaja en su próxima tirada.','note');}
  else if(is('Levantar al caido')){const a=await pickAlly('¿A quién levantas?',x=>x.fallen);if(!a)return;u.en--;const r=rnd(4);a.fallen=false;a.hp=Math.min(a.max,r);log(a.name+' se levanta con '+a.hp+' PG.','heal');}
  else if(is('Lamer heridas')){const a=await pickAlly('¿A quién cura la criatura?');if(!a)return;u.en--;const r=rnd(4);a.hp=Math.min(a.max,a.hp+r);log('Una criatura de '+u.name+' cura '+r+' PG a '+a.name+'.','heal');}
  else if(is('Placaje')){const t=await pickEnemy();if(!t)return;u.en--;if(!eSave(t,'Fuerza')){t.calm=1;log(t.name+' cae al suelo: pierde su próximo ataque.','note');}}
  else if(is('Por aqui no se pasa')){const t=await pickEnemy('¿A quién le cierras el paso?');if(!t)return;u.en--;t.calm=1;log(u.name+' atranca la puerta: '+t.name+' no puede atacar esta ronda.','note');}
  else if(is('Ventosa')){const t=await pickEnemy();if(!t)return;u.en--;if(!eSave(t,'Fuerza'))addState(t,'Aturdido','Ventosa');}
  else if(is('Fregona en mano')||is('Sartenazo')){const w=await needW(u,'Contundente','Necesitas un arma Contundente que alcance desde tu posición.');if(!w)return;const t=await pickEnemy();if(!t)return;u.en--;const a=playerHit(u,t,w);if(!t.dead&&(is('Sartenazo')?a.natural>=5:a.natural>=a.max))addState(t,'Aturdido',skill.n);counter();}
  else if(is('Picar fino')){const w=await needW(u,'Cortante','Necesitas un arma Cortante que alcance desde tu posición.');if(!w)return;const t=await pickEnemy();if(!t)return;u.en--;playerHit(u,t,w);if(!t.dead){const m=w.fixed!=null?w.fixed:minDie(w.dice);playerHit(u,t,{...w,fixed:m,frag:false});log('Segundo corte: el mínimo del dado ('+m+').','note');}counter();}
  else if(is('Barrido')){const w=await needW(u,null,'Necesitas un arma que alcance desde tu posición.');if(!w)return;if(!w.melee){await choose('No puedes',[],{sub:'Barrido necesita un arma cuerpo a cuerpo.'});return}const t=await pickEnemy('Primer enemigo');if(!t)return;u.en--;playerHit(u,t,w);const L=C.E.filter(e=>!e.dead&&e!==t);if(L.length){const t2=L.length===1?L[0]:unitOf(await choose('Segundo enemigo',L.map(e=>({label:esc(e.name),sub:e.hp+'/'+e.max+' PG',val:e.id})),{cancel:false}));if(t2)playerHit(u,t2,w);}counter();}
  else if(is('Esto me sirve')){const w=await needW(u,null,'Tu arma no alcanza desde tu posición.');if(!w)return;const t=await pickEnemy();if(!t)return;u.en--;playerHit(u,t,w);log(u.name+' le quita a '+t.name+' un objeto que llevaba encima (el DJ dice cuál).','note');counter();}
  else if(is('Mano rapida')){const t=await pickEnemy('¿A quién le robas?');if(!t)return;u.en--;const r=d20(u.a.d);setLast({who:u.name,title:'Mano rápida',dice:r.all,res:dlabel(r),out:r.total>=r.dc?'Le roba un objeto (el DJ dice cuál)':'No lo consigue',ok:r.total>=r.dc});log(u.name+' intenta robar a '+t.name+': '+dlabel(r)+' → '+(r.total>=r.dc?'le roba un objeto (el DJ dice cuál)':'falla')+'.','note');}
  else if(is('Lanzar la mochila')){const t=await pickEnemy();if(!t)return;u.en--;const n=Math.min(4,u.items.reduce((a,i)=>a+(i.q>0?i.q:0),0));let r=rnd(6),base=r+n;if(t.w.includes('Contundente'))base*=2;else if(t.r.includes('Contundente'))base=Math.max(1,Math.floor(base/2));const dm=Math.max(1,base-armorOf(t)),b=t.hp;hurt(t,dm,{src:u});setLast({who:u.name,title:'Lanzar la mochila',dice:[r],res:'dado '+r+' + '+n+' (objetos) − armadura '+armorOf(t)+' = '+dm,out:t.name+': '+b+' → '+t.hp+'/'+t.max+' PG',ok:true,tgt:t.id});log(u.name+' lanza la mochila a '+t.name+': '+dm+' ('+b+'→'+t.hp+').','atk');}
  else if(is('Al cuello')){const c=u.comp.find(x=>x.hp>0);if(!c){await choose('Sin criaturas',[],{sub:'No te queda ninguna criatura en pie.'});return}const t=await pickEnemy();if(!t)return;u.en--;const sd=c.d||2,r=rnd(sd),dm=Math.max(1,r-armorOf(t)),b=t.hp;hurt(t,dm,{src:u});log(c.n+' se lanza al cuello de '+t.name+': '+r+' − '+armorOf(t)+' = '+dm+' ('+b+'→'+t.hp+').','atk');if(r===sd&&!t.dead)addState(t,'Sangrando',skill.n);}
  else if(is('Anticipar')){const a=await pickAlly('¿A quién avisas?');if(!a)return;u.en--;a.antic=true;log(u.name+' avisa a '+a.name+': el próximo ataque que reciba hará el mínimo de su dado.','note');}
  else if(is('Barricada')){u.en--;C.barr=C.round;log(u.name+' levanta una barricada: hasta su próximo turno, los ataques cuerpo a cuerpo no llegan al Fondo.','note');}
  else if(is('Tapa de cazuela')){u.en--;u.tapa=true;log(u.name+' levanta la tapa: el próximo ataque contra él o un aliado de su posición hará la mitad.','note');}
  else if(is('Trampa de pegamento')){u.en--;u.glue=true;log(u.name+' esparce pegamento: el primer enemigo que le ataque cuerpo a cuerpo quedará Aturdido.','note');}
  else if(is('Escabullirse')){u.en--;u.pos='B';u.hide=C.round;log(u.name+' se escabulle al Fondo: nadie puede atacarle esta ronda.','note');}
  else if(is('Cebo')){u.en--;C.cebo=C.round;log(u.name+' pone un cebo: esta ronda los enemigos solo pueden atacar al Frente.','note');}
  else if(is('Suelo mojado')||is('Escandalo')){u.en--;C.E.filter(e=>!e.dead).forEach(e=>e.dis=1);log(is('Suelo mojado')?u.name+' moja el suelo: los enemigos atacan con desventaja en su próximo turno.':u.name+' monta un escándalo: los enemigos atacan con desventaja en su próximo turno.','note');}
  else if(is('Contrafase')){const t=await pickEnemy();if(!t)return;u.en--;t.nospec=1;log(u.name+' emite una contrafase: '+t.name+' no podrá usar su habilidad especial en su próximo turno.','note');}
  else if(is('Sembrar cizana')){const t=await pickEnemy();if(!t)return;u.en--;const r=d20(0);log(t.name+' tira Control: '+r.die+' vs 12 → '+(r.die>=12?'resiste':'atacará a otro enemigo')+'.','note');if(r.die<12)t.turn=1;}
  else if(is('Distraer')){const a=await pickAlly('¿Quién aprovecha la distracción?',x=>x!==u&&stand(x));if(!a)return;const x=await choose('¿Qué hace '+esc(a.name)+'?',[{label:'Cambiar de posición',val:'m'},{label:'Usar un objeto',val:'o'}]);if(!x)return;u.en--;log(u.name+' distrae a los enemigos mientras '+a.name+' actúa.','note');if(x==='m'){a.pos=a.pos==='F'?'B':'F';log(a.name+' pasa '+(a.pos==='F'?'al Frente':'al Fondo')+' sin gastar su acción.','note');}else{const L=a.items.filter(i=>i.q>0);if(L.length){const i=await choose('¿Qué objeto?',L.map((it,k)=>({label:esc(it.n)+' ×'+it.q,val:k})),{cancel:false});if(i!=null){const ok2=await applyItem(a,L[i],a);if(ok2!==false)consume(a,L[i]);}}else log(a.name+' no lleva objetos.','note');}}
  else if(is('Ojeras de acero')){u.en--;u.noSt=C.round;log(u.name+' aprieta los dientes: ignora todo el Estrés que gane esta ronda.','note');}
  else if(is('Forma prestada')){if(u.borrow){await choose('Ya activa',[],{sub:'Forma prestada ya está activa este combate.'});return}u.en--;u.borrow=true;u.baseAr=Math.max(0,u.baseAr-1);log(u.name+' toma una forma prestada: +2 al daño cuerpo a cuerpo y −1 Armadura hasta el final del combate.','note');}
  else if(is('Absorber el golpe')){await choose('Se activa sola',[],{sub:'Absorber el golpe se usa sola cuando un aliado de tu posición recibe daño (gasta 1 Energía en ese momento).'});return}
  else if(is('Reflejos de madrugada')){await choose('Se usa al empezar',[],{sub:'Reflejos de madrugada se usa sola cuando empieza un combate con emboscada enemiga: actúas antes que los enemigos.'});return}
  else if(is('Señalar')){const t=await pickEnemy();if(!t)return;u.en--;t.marked=1;log(u.name+' señala el punto débil de '+t.name+': el próximo ataque de un aliado ignora su armadura.','note');act=false;}
  else if(is('Cable pelado')||is('Insecticida')){const t=await pickEnemy();if(!t)return;u.en--;const ins=is('Insecticida'),r=ins?(/rat|tick|insect|mite|bug|roach|worm|spider|arthrop|garrap|cucar|ara|bicho|chinch/i.test(t.name+' '+(t.n||''))?rnd(8):rnd(4)):rnd(6),dt=ins?'Ácido':'Eléctrico';let base=r;if(t.w.includes(dt))base*=2;else if(t.r.includes(dt))base=Math.max(1,Math.floor(base/2));const dm=Math.max(1,base-armorOf(t)),b=t.hp;hurt(t,dm,{src:u});log(u.name+' ('+skill.n+') → '+t.name+': '+dm+' de '+dt+' ('+b+'→'+t.hp+').','atk');if(!ins&&r>3&&!t.dead)addState(t,'Paralizado',skill.n);}
  else if(is('Alineacion de los astros')){const t=await pickEnemy();if(!t)return;u.en--;t.marked=1;t.alin=1;log(u.name+' ('+skill.n+') alinea los astros sobre '+t.name+': el próximo ataque de un aliado ignora su armadura y hace +2.','note');}
  else if(is('Instantanea')){const t=await pickEnemy();if(!t)return;u.en--;t.foto=1;log(u.name+' (Instantánea) fotografía a '+t.name+': '+t.hp+'/'+t.max+' PG'+(t.w.length?' · débil a '+t.w.join(', '):' · sin debilidades')+(t.r.length?' · resiste '+t.r.join(', '):'')+'. El próximo ataque contra él tiene ventaja.','note');}
  else if(is('Estribillo pegadizo')){u.en--;C.P.filter(alive).forEach(a=>{if(a.stress>0)a.stress--});log(u.name+' tararea la canción de Ernest: todos los aliados pierden 1 de Estrés.','heal');const t=await pickEnemy('¿A quién se le pega la canción?');if(t){const r=rnd(20);if(r<12){addState(t,'Aturdido',skill.n);log(t.name+' saca '+r+' contra 12: queda Aturdido.','note')}else log(t.name+' saca '+r+' contra 12 y no se distrae.','note')}}
  else if(is('La sonrisa de la bestia')){u.en--;u.bestia=rnd(4);log(u.name+' deja salir a la bestia: +'+u.bestia+' de daño en su próximo ataque.','note');addStress(u,1);act=false;}
  else if(is('Chatarra util')){const t=await pickEnemy();if(!t)return;u.en--;const r=rnd(6);let base=r;if(t.w.includes('Contundente'))base*=2;else if(t.r.includes('Contundente'))base=Math.max(1,Math.floor(base/2));const dm=Math.max(1,base-armorOf(t)),b=t.hp;hurt(t,dm,{src:u});log(u.name+' (Chatarra útil) lanza un trasto a '+t.name+': '+r+' − '+armorOf(t)+' = '+dm+' ('+b+'→'+t.hp+'). El trasto se pierde.','atk');}
  else if(is('Esporas amigas')){u.en--;const L=C.E.filter(e=>!e.dead);L.forEach(e=>{const r=rnd(20);if(r<12){addState(e,'Envenenado',skill.n);log(e.name+' respira las esporas ('+r+' contra 12): Envenenado.','note')}else log(e.name+' aguanta la respiración ('+r+').','note')});}
  else if(is('Reencuentro')){if(u.used.reen){await choose('Ya usada',[],{sub:'Reencuentro solo se usa una vez por combate.'});return}const t=await pickAlly('¿A quién levantas?',x=>x.fallen);if(!t)return;u.en--;u.used.reen=1;t.fallen=false;t.hp=rnd(4);t.stress=Math.max(0,t.stress-2);flash(t.id,'+'+t.hp,'heal');log(u.name+' (Reencuentro) levanta a '+t.name+' con '+t.hp+' PG y le quita 2 de Estrés.','heal');}
  else if(is('Telarana antigua')){const t=await pickEnemy();if(!t)return;u.en--;const r=rnd(20);if(r<12){addState(t,'Aturdido',skill.n);log(t.name+' saca '+r+' contra 12: queda atrapado en la tela y pierde su siguiente acción.','note')}else log(t.name+' saca '+r+' contra 12 y rompe la tela.','note');}
  else{u.en--;log(u.name+' usa «'+skill.n+'»: '+skill.d+' (resuélvelo narrativamente con el DJ).','note');}
  endAct(u,!act||free);
}
async function actThird(u){
  const x=await choose('Tercer turno',[{label:'Cambiar de posición',val:'m'},{label:'Usar un objeto',val:'o'}]);if(!x)return;
  u.used.third=1;if(x==='m')await actMove(u,true);else await actItem(u,true);
}
/* ───────── fase de enemigos ───────── */
function pickTarget(e,atk){
  const mt=C.P.find(x=>x.mountain&&stand(x));if(mt)return mt;
  if(e.taunt){const t=unitOf(e.taunt);e.taunt=null;if(t&&stand(t))return t}
  const live=C.P.filter(x=>stand(x)&&x.hide!==C.round);
  const pool=live.length?live:C.P.filter(u=>alive(u));
  if(!pool.length)return null;
  const far=(e.ranged||(atk&&atk.ranged))&&C.cebo!==C.round;let c=far?pool:pool.filter(u=>u.pos==='F');if(!c.length){if(!far&&C.barr===C.round){log(e.name+' no puede pasar la barricada.','note');return null}c=pool;}
  if(e.seg&&c.length>1){const o=c.filter(u=>u.id!==e.ultT);if(o.length)c=o}
  const pr=c.find(u=>u.comp.filter(x=>x.hp>0).length>=petsMin(u)&&has(u.cfg,'Ya somos muchos'));
  const eleg=pr&&rnd(100)<=70?pr:c[rnd(c.length)-1];e.ultT=eleg.id;return eleg;
}
function enemyHit(e,t,o){
  o=o||{};
  if(t.kind==='p'){
    if(t.trap){t.trap=false;const r=rnd(20);log(e.name+' pisa la trampa de '+t.name+' (tira '+r+' vs 12).','note');if(r<12){const d=rollD('1d10');hurt(e,d.t);log('La trampa hace '+d.t+' a '+e.name+'.','atk');addState(e,'Aturdido','Trampa');}else log(e.name+' la esquiva.','note');if(e.dead)return}
    const mur=C.P.find(x=>x.muro&&stand(x));
    if(mur){mur.muro=false;if(mur!==t){t=mur;log('🛡 '+mur.name+' (Primer muro) absorbe el primer ataque.','note');}}
  }
  const AT=(o.atk&&o.atk.dice)?o.atk:{dice:e.dmg,dt:e.dt,n:''};let dd=rollD(AT.dice);const nm=e.name;const EDT=AT.dt;
  if(e.disNow){const d2=rollD(AT.dice);log(nm+' ataca con desventaja ('+dd.t+' / '+d2.t+').','note');if(d2.t<dd.t)dd=d2;}
  if(t.kind==='p'&&t.antic){t.antic=false;const m=minDie(AT.dice);dd={r:[m],t:m,max:dd.max,s:dd.s};log('(Anticipar) '+t.name+' lo ve venir: el golpe hace el mínimo ('+m+').','note');}
  if(t.kind==='p'&&t.glue&&!(e.ranged||AT.ranged)){t.glue=false;log(nm+' se queda pegado en la trampa de '+t.name+'.','note');addState(e,'Aturdido','Trampa de pegamento');}
  let raw=dd.t;
  if(e.s['Cegado']){raw=Math.max(1,Math.floor(raw/2));}
  if(EDT==='Psíquico'&&t.kind==='p'){const s=raw>=6?2:1;setLast({who:nm,title:nm+(AT.n?' usa '+AT.n:' ataca')+' a '+t.name+' (psíquico)',dice:dd.r,res:'dado '+raw+' → '+s+' de Estrés (ignora armadura)',out:t.name+': Estrés '+t.stress+'/'+limE(t),ok:false,tgt:t.id});log(nm+' ataca la mente de '+t.name+': '+s+' de Estrés.','atk');addStress(t,s,true);return}
  if(t.kind==='p'){
    if(t.shield){const c=t.comp.find(x=>x.hp>raw);if(c){t.shield=false;c.hp-=raw;log('🐾 '+c.n+' de '+t.name+' absorbe el ataque ('+raw+' de daño).','note');flash(t.id,'absorbido','heal');return}t.shield=false}
    if(t.decoy&&t.comp.some(c=>c.hp>0)&&rnd(20)>=10){const c=t.comp.find(x=>x.hp>0);const dm=Math.max(1,raw-0);c.hp=Math.max(0,c.hp-dm);log('🐾 '+c.n+' (señuelo) recibe '+dm+' de daño de '+nm+' ('+c.hp+'/'+c.max+').','note');return}
    const pr=t.comp.filter(c=>c.hp>0);
    if(has(t.cfg,'Ya somos muchos')&&pr.length>=petsMin(t)){const c=pr[0],dm=Math.max(1,raw);c.hp=Math.max(0,c.hp-dm);log(c.n+' de '+t.name+' recibe el golpe de '+nm+' (Ya somos muchos): '+dm+' de daño ('+c.hp+'/'+c.max+').','note');setLast({who:nm,title:nm+' ataca a '+c.n+' ('+t.name+')',dice:[raw],res:'dado '+raw+' = '+dm+' de daño',out:c.n+': '+c.hp+'/'+c.max+' PG',ok:false,tgt:t.id});return}
    let arm=armorOf(t);if(t.pos==='B'&&C.P.some(x=>stand(x)&&x.pos==='F'&&has(x.cfg,'Cuerpo como escudo'))){arm+=1}
    let bonus=0;
    const nt=norm(e.dt);
    if(has(t.cfg,'Cuerpo adaptado')&&t.cfg.resist===EDT)raw=Math.max(1,Math.floor(raw/2));
    if(has(t.cfg,'Piel que recuerda')&&!t.seen[EDT]){t.seen[EDT]=1;raw=Math.max(1,Math.floor(raw/2));log('(Piel que recuerda) '+t.name+' reduce a la mitad el primer golpe '+EDT+'.','note');}
    if(has(t.cfg,'Adaptacion al dano')){t.dtHit[EDT]=(t.dtHit[EDT]||0)+1;if(t.dtHit[EDT]>2)bonus-=1;}
    if(has(t.cfg,'Piel curtida')&&EDT==='Contundente')bonus-=1;
    if(has(t.cfg,'Manos encallecidas')&&(EDT==='Ácido'||EDT==='Fuego'))bonus-=1;
    let dm=Math.max(1,raw+bonus-arm);
    const tp=C.P.find(x=>x.tapa&&stand(x)&&(x===t||x.pos===t.pos));if(tp){tp.tapa=false;dm=Math.max(1,Math.floor(dm/2));log('(Tapa de cazuela) '+tp.name+' para el golpe: mitad de daño.','note');}
    if(t.mountain){dm=Math.max(1,Math.floor(dm/2));if(t.hp-dm<1){dm=Math.max(0,t.hp-1);log('(Montaña humana) '+t.name+' aguanta en pie con 1 PG.','note');}if(dm<=0){setLast({who:nm,title:nm+' ataca a '+t.name,dice:dd.r,res:'Montaña humana: se queda a 1 PG',out:t.name+': '+t.hp+'/'+t.max+' PG',ok:false,tgt:t.id});return}}
    const notes=[];
    const pm=C.P.find(x=>x!==t&&stand(x)&&x.pos===t.pos&&has(x.cfg,'Absorber el golpe')&&x.en>=1);
    if(pm&&!o.noAbs&&dm>1){pm.en--;const half=Math.ceil(dm/2);const other=dm-half;log('🛡 '+pm.name+' (Absorber el golpe) se interpone: reparte el daño ('+half+' para '+t.name+', '+other+' para él).','note');hurt(t,half,{src:e});hurt(pm,other,{src:e});setLast({who:nm,title:nm+' ataca a '+t.name,dice:dd.r,res:'dado '+raw+' − armadura '+arm+' = '+dm+', repartido con '+pm.name,out:t.name+': '+t.hp+'/'+t.max+' PG',ok:false,tgt:t.id});return}
    const b=t.hp;hurt(t,dm,{src:e});
    setLast({who:nm,title:nm+(AT.n&&AT.n!=='Ataque'?' usa «'+AT.n+'» ('+EDT+')':' ataca')+' a '+t.name,dice:dd.r,res:'dado '+raw+' − armadura '+arm+' = '+dm+' de daño',notes,out:t.name+': '+b+' → '+t.hp+'/'+t.max+' PG',ok:false,tgt:t.id});
    log(nm+' → '+t.name+': dado '+raw+' − '+arm+' arm'+' = '+dm+' ('+b+'→'+t.hp+' PG).','hit');
    if(t.hp>0||t.fallen||t.dead){}
  }
}
function interval(e){const p=e.hp/e.max*100;return p>=50?2:p>=30?3:4}
function applyFx(src,fxl,stress,t){
  const seen={};
  (fxl||[]).forEach(f=>{
    if(seen[f.st])return;seen[f.st]=1;
    if(f.save){const a={Fuerza:'f',Destreza:'d',Control:'c'}[f.save.a];const r=d20(t.a[a],a==='c'&&['Pánico','Encanto','Confusión'].includes(f.st)&&t.kind==='p'&&has(t.cfg,'Mente abierta'),!!t.s['Pánico'],f.save.dc);
      log(t.name+' tira '+f.save.a+': '+dlabel(r)+' → '+(r.total>=r.dc?'resiste':'falla')+'.','note');
      if(r.total>=r.dc)return;}
    addState(t,f.st,src);
  });
  if(stress){const n=stress.d?rollD('1d'+stress.d).t+(stress.n>1?stress.n-1:0):stress.n;addStress(t,n,true);}
}
function chooseAtk(e){
  e.t=(e.t||0)+1;
  const A=e.atks||[];const iv0=interval(e);
  const due=A.filter(a=>!a.basic&&(a.once?e.t===1:e.t%(a.iv||iv0)===0));
  due.sort((x,y)=>(y.iv||iv0)-(x.iv||iv0));
  const basics=A.filter(a=>a.basic&&a.dice);
  const basic=basics.length?basics[rnd(basics.length)-1]:{n:'Ataque',dice:e.dmg,dt:e.dt,fx:[],stress:null};
  return{special:due[0]||null,basic};
}
function groupTargets(atk,e){
  const live=C.P.filter(stand);const pool=live.length?live:C.P.filter(alive);
  let g=pool;if(atk.zone)g=pool.filter(u=>u.pos===atk.zone);if(!g.length)g=pool;return g;
}
async function enemyAct(e,seg){
  if(e.dead)return;e.seg=!!seg;const K=C;
  e.disNow=!!e.dis;e.dis=0;const nosp=!!e.nospec;e.nospec=0;
  if(e.turn&&!e.s['Aturdido']&&!e.s['Sueño']){e.turn=0;const o=C.E.filter(x=>!x.dead&&x!==e);if(o.length){const v=o[rnd(o.length)-1],r=rollD(e.dmg),dm=Math.max(1,r.t-armorOf(v)),b=v.hp;hurt(v,dm,{});log('(Sembrar cizaña) '+e.name+' ataca a '+v.name+': '+dm+' ('+b+'→'+v.hp+').','atk');R();return}}
  if(e.s['Aturdido']||e.s['Sueño']){log(e.name+' está '+(e.s['Sueño']?'dormido':'aturdido')+' y pierde su acción.','note');delete e.s['Aturdido'];flash(e.id,'pierde turno','st');return}
  if(e.calm){e.calm=0;log(e.name+' se queda quieto, calmado.','note');return}
  const legacy=!(e.atks&&e.atks.length);
  for(let h=0;h<(e.hits||1);h++){
    let atk,t0;
    if(h===0&&!seg){const c=chooseAtk(e);if(nosp&&c.special){log('(Contrafase) '+e.name+' no puede usar «'+c.special.n+'».','note');c.special=null;}atk=c.special&&c.special.dice?c.special:c.basic;
      t0=pickTarget(e,c.special&&!c.special.dice?c.special:atk);if(!t0)return;
      if(c.special&&!c.special.dice){log('✦ '+e.name+' usa «'+c.special.n+'».','special');applyFx(e.name,c.special.fx,c.special.stress,t0);}
      else if(c.special)log('✦ '+e.name+' usa «'+c.special.n+'» ('+c.special.dice+' '+c.special.dt+(c.special.area?', a varios objetivos':'')+').','special');
      else if(!legacy&&atk.n&&atk.n!=='Ataque')log(e.name+' usa «'+atk.n+'».','note');
      if(legacy&&(e.fx.length||e.stress)&&e.t%interval(e)===0){log('✦ '+e.name+' usa su habilidad especial (cada '+interval(e)+' turnos).','special');applyFx(e.name,e.fx,e.stress,t0);}
    }else{atk=chooseAtk(e).basic;e.t--;t0=pickTarget(e,atk);if(!t0)return;}
    const targets=atk.area?groupTargets(atk,e):[t0];
    for(const t of targets){
      if(e.dead||checkEnd())break;
      enemyHit(e,t,{atk});
      if(atk.fx&&atk.fx.length||atk.stress)applyFx(atk.n,atk.fx,atk.stress,t);
      counter();
    }
    R();await sleep(500);
    if(C!==K||checkEnd())return;
  }
}
async function enemyPhase(){
  if(!C)return;const K=C;C.busy=true;C.phase='E';C.cur=null;R();
  const L=C.E.filter(e=>!e.dead);
  const slow=L.filter(e=>e.s['Ralentizado']),fast=L.filter(e=>!e.s['Ralentizado']);
  log('— Turno de los enemigos —','phase');
  for(const e of [...fast,...slow]){await enemyAct(e);if(C!==K)return;R();await sleep(450);if(C!==K)return;if(C.over)break;}
  // con 3 jugadores o más, los jefes atacan otra vez al final de la ronda
  if(!C.over&&C.P.filter(alive).length>=3)for(const e of L.filter(e=>!e.dead&&(EN[e.base]||{}).jefe)){log(e.name+' es un jefe: ataca otra vez.','special');await enemyAct(e,true);if(C!==K)return;R();await sleep(450);if(C!==K)return;if(C.over)break;}
  C.busy=false;
  if(!C.over){
    if(C.afterE){C.afterE=false;C.skipE=true;startPlayers(null,true);}
    else endRound();
  }
  R();
}
/* ───────── flujo de rondas ───────── */
function startPlayers(only,keep){
  C.phase='P';C.only=only||null;if(!keep)C.P.forEach(u=>{u.acted=false;u.petDone=false;u.petTurn=false;(u.comp||[]).forEach(c=>c.acted=false);u.glue=false;u.second=false;if(u.lost>0&&C.round>1){u.lost--;u.acted=true;u.petDone=true;log(u.name+' sigue agotado por su definitiva y pierde el turno.','note')}});
  log('— Turno de los jugadores —','phase');
  const f=C.P.find(canAct);C.cur=f?f.id:null;
}
function canAct(u){if(!stand(u)&&!(u.auto>0&&alive(u)))return false;if(u.acted)return false;if(C.only&&!C.only.includes(u.id))return false;return true}
function playersDone(){if(C.over)return;if(C.skipE){C.skipE=false;endRound();R();return}enemyPhase();}
function finishTurn(u){
  if(u&&u.kind==='p'&&!C.over&&!u.petDone&&alive(u)&&(u.comp||[]).some(c=>c.hp>0&&!c.acted)&&C.E.some(e=>!e.dead)){u.petTurn=true;C.cur=u.id;return}
  if(u)u.petTurn=false;
  if(u){if(u.s['Pánico'])delete u.s['Pánico'];if(u.auto>0){u.auto--;if(u.auto===0&&u.hp<=0)fall(u);}}
  const nx=C.P.find(canAct);C.cur=nx?nx.id:null;
}
function endRound(){
  log('— Fin de la ronda '+C.round+' —','phase');
  [...C.P.filter(alive),...C.E.filter(e=>!e.dead)].forEach(u=>{
    let tot=0;if(!(u.kind==='p'&&u.fallen))DOT.forEach(s=>{if(u.s[s])tot+=u.s[s]});
    if(tot>0){const b=u.hp;hurt(u,tot,{});log(u.name+' sufre '+tot+' de daño por estados ('+Object.keys(u.s).filter(s=>DOT.includes(s)).map(s=>s+' '+u.s[s]).join(', ')+'): '+b+'→'+u.hp+'.','dot');}
    ['Cegado','Ralentizado'].forEach(s=>delete u.s[s]);
    if(u.s['Furia']){u.s['Furia']--;if(!u.s['Furia'])delete u.s['Furia']}
    if(u.kind==='p'){u.fl=false;u.decoy=false;}
  });
  if(checkEnd())return;
  C.round++;startPlayers(null);
}
function endTurnManual(){const u=unitOf(C.cur);if(u)u.acted=true;finishTurn(u);R();}
async function beginCombat(amb){
  C={P:S.players.map(mkUnitP),E:S.enemies.map(mkUnitE),round:1,log:[],last:null,flash:{},over:null,busy:false,act:0,cur:null,only:null,afterE:false,skipE:false};
  S.view='combat';
  log('⚔ COMIENZA EL COMBATE · '+(amb==='players'?'Emboscada de los jugadores':'Emboscada enemiga'),'phase');
  C.P.filter(u=>has(u.cfg,'Leer la amenaza')).slice(0,1).forEach(u=>C.E.forEach(e=>log(u.name+' (Leer la amenaza) estudia a '+e.name+': débil a '+(e.w.join(', ')||'nada')+(e.r.length?' · resiste '+e.r.join(', '):'')+(e.sp?' · especial: '+e.sp:'')+'.','note')));
  if(amb!=='players'){const ol=C.P.find(u=>has(u.cfg,'Olfato animal')&&u.comp.some(c=>c.hp>0));if(ol){log(ol.name+' (Olfato animal): las criaturas huelen a los enemigos y el grupo no es sorprendido.','note');amb='players';}}
  if(amb==='players'){startPlayers(null);}
  else{
    C.afterE=true;
    C.P.filter(u=>has(u.cfg,'Reflejos de madrugada')&&u.en>=1).forEach(u=>{u.en--;u.refl=1;log(u.name+' usa Reflejos de madrugada (1 Energía): actúa antes que los enemigos.','note');});
    const early=C.P.filter(u=>has(u.cfg,'Intuicion de peligro')||has(u.cfg,'No cierro los ojos')||u.refl);
    if(early.length){startPlayers(early.map(u=>u.id));log('Quien nunca puede ser sorprendido actúa antes: '+early.map(u=>u.name).join(', ')+'.','note');}
    else{C.phase='E';}
  }
  R();
  if(C.phase==='E')setTimeout(enemyPhase,500);
}
/* ───────── render ───────── */
const ST_ICON=new Proxy({},{get:(o,k)=>{const n=window.LO_STNUM&&window.LO_STNUM[k];return n!=null&&window.LO_STICON?'<img class="st-ic" src="'+window.LO_STICON[n]+'" alt="">':''}});
function badges(u){return Object.keys(u.s).map(s=>'<span class="sbadge st-'+norm(s)+'">'+(ST_ICON[s]||'')+' '+s+(DOT.includes(s)||s==='Corroído'?' '+u.s[s]:'')+'</span>').join('')}
function bar(hp,max,cls){const p=Math.max(0,hp/max*100);return'<div class="sbar '+(cls||'')+'"><i style="width:'+p+'%" class="'+(p<=30?'lo':p<=60?'mid':'')+'"></i><b>'+hp+'/'+max+'</b></div>'}
function fl(id){const f=C.flash[id];return f?'<span class="sfl '+f.c+'" key="'+f.k+'">'+esc(f.t)+'</span>':''}
function portrait(e){return'<div class="sport"><img data-pt="'+e.ci+'" data-pn="'+esc(e.name)+'" alt=""><span class="sport-ph">?</span></div>'}
function enemyOpts(){
  const groups={};EN.forEach((e,i)=>{if(e.oculto)return;(groups[e.z]=groups[e.z]||[]).push([i,e])});
  return Object.keys(groups).map(z=>'<optgroup label="'+esc(z)+'">'+groups[z].map(([i,e])=>'<option value="'+i+'"'+(i===S.sel?' selected':'')+'>'+esc(e.n)+' · '+e.pg+' PG</option>').join('')+'</optgroup>').join('');
}
function enemyPrev(i){
  const e=EN[i];if(!e)return'';
  return'<div class="eprev">'+portrait(e)+'<div><b>'+esc(e.n)+'</b><div class="stats"><span>PG <b>'+e.pg+'</b></span><span>Daño <b>'+esc(e.dmg)+' '+esc(e.dt)+'</b>'+(e.hits>1?' ×'+e.hits:'')+'</span><span>Arm <b>'+e.ar+'</b></span></div>'
    +'<div class="tags">'+(e.w.length?'<span class="tg weak">Débil: '+esc(e.w.join(', '))+'</span>':'')+(e.r.length?'<span class="tg res">Resiste: '+esc(e.r.join(', '))+'</span>':'')+(e.fx.length?e.fx.map(f=>'<span class="tg fx">'+esc(f.st)+(f.save?' (sv '+f.save.a+' '+f.save.dc+')':'')+'</span>').join(''):'')+(e.stress?'<span class="tg fx">Estrés</span>':'')+'</div>'
    +((e.atks||[]).length?'<div class="atks">'+e.atks.map(a=>'<span class="tg atk">'+esc(a.n)+(a.dice?' · '+a.dice+' '+esc(a.dt):'')+(a.area?' · área':'')+(a.iv?' · cada '+a.iv:'')+(a.once?' · inicio':'')+'</span>').join('')+'</div>':'')
    +(e.nx!=null?'<div class="tags"><span class="tg fx">Cambia de fase: '+esc(EN[e.nx].n)+(e.thr?' (al '+e.thr+'% de PG)':' (al llegar a 0 PG)')+'</span></div>':'')
    +'<p class="sp">'+esc((e.sp||'').slice(0,260))+((e.sp||'').length>260?'…':'')+'</p></div></div>';
}
function selOpts(list,cur,empty){return(empty?'<option value="">— ninguna —</option>':'')+list.map(x=>'<option'+(x===cur?' selected':'')+'>'+esc(x)+'</option>').join('')}
function playerEditor(p){
  if(p.cls==='exterminador'&&!p.weapons.includes('Pulverizador'))p.weapons.push('Pulverizador');
  const d=derived(p),c=CLS[p.cls];
  const warn=[];
  if(d.sum!==8)warn.push('Los atributos base deben sumar 8: 1 en cada uno y 5 puntos a repartir (ahora suman '+d.sum+').');
  const bp=Math.floor((Math.sqrt(8*p.jefes+1)-1)/2);if(p.extra.f+p.extra.d+p.extra.c>bp)warn.push('Has repartido más puntos extra ('+(p.extra.f+p.extra.d+p.extra.c)+') de los que dan '+p.jefes+' jefes derrotados ('+bp+'): 1 jefe, 3 en total, 6, 10…');
  if(p.skills.filter(x=>!(CLS[p.cls].skills.find(y=>y.n===x)||{}).u).length>d.nskills)warn.push('Demasiadas habilidades: máximo '+d.nskills+' en el día '+p.dia+'.');
  if(d.used>d.slots)warn.push('Llevas '+d.used+' objetos y solo tienes '+d.slots+' espacios.');
  if(p.cls==='fracturado'&&p.mirado==='sup')warn.push('Fracturado no puede ser Superviviente: cambia a Contaminado.');
  const wopts=[0,1,2,3,4].map(pi=>'<optgroup label="'+['Contundente','Cortante','Punzante','Balístico','Elemental'][pi]+'">'+WP.filter(w=>w.pi===pi).map(w=>'<option>'+esc(w.n)+'</option>').join('')+'</optgroup>').join('');
  const arm=['cuerpo','cabeza','pies','acc'].map(sl=>'<label>'+({cuerpo:'Cuerpo',cabeza:'Cabeza',pies:'Pies',acc:'Accesorio'}[sl])+'<select data-p="'+p.id+'" data-f="armor.'+sl+'">'+'<option value="">—</option>'+AR.filter(a=>a.slot===sl).map(a=>'<option value="'+esc(a.n)+'"'+(p.armor[sl]===a.n?' selected':'')+'>'+esc(a.n)+' (+'+a.ar+')</option>').join('')+'</select></label>').join('');
  return'<div class="ped">'+(warn.length?'<div class="swarn">'+warn.map(w=>'<div>⚠ '+esc(w)+'</div>').join('')+'</div>':'')
  +'<div class="grid2"><label>Nombre<input data-p="'+p.id+'" data-f="name" value="'+esc(p.name)+'"></label>'
  +'<label>Clase<select data-p="'+p.id+'" data-f="cls">'+Object.values(CLS).map(x=>'<option value="'+x.id+'"'+(x.id===p.cls?' selected':'')+'>'+esc(x.n)+'</option>').join('')+'</select></label>'
  +'<label>¿Ha mirado?<select data-p="'+p.id+'" data-f="mirado"><option value="sup"'+(p.mirado==='sup'?' selected':'')+'>Superviviente (Control +1)</option><option value="con"'+(p.mirado==='con'?' selected':'')+'>Contaminado (Control +0, +1 Colapsos)</option></select></label>'
  +(p.cls==='cuidador'?'<label>Criaturas<select data-p="'+p.id+'" data-f="compMode"><option value="dos"'+(p.compMode!=='una'?' selected':'')+'>Dos pequeñas (4 PG, 1d2)</option><option value="una"'+(p.compMode==='una'?' selected':'')+'>Una grande (8 PG, 1d4)</option></select></label>':'')
  +'<label>Acompañante (NPC)<select data-p="'+p.id+'" data-f="npc"><option value="">Sin acompañante</option>'+ACOMP.map(a=>'<option value="'+a.id+'"'+(p.npc===a.id?' selected':'')+'>'+esc(a.n)+' · '+a.pg+' PG · '+a.dmg+' '+esc(a.dt)+'</option>').join('')+'</select></label>'
  +'<label>Posición inicial<select data-p="'+p.id+'" data-f="pos"><option value="F"'+(p.pos==='F'?' selected':'')+'>Frente</option><option value="B"'+(p.pos==='B'?' selected':'')+'>Fondo</option></select></label>'
  +'<label>Día (1–15)<input type="number" min="1" max="15" data-p="'+p.id+'" data-f="dia" data-n value="'+p.dia+'"></label>'
  +'<label>Jefes derrotados (1.º punto con 1, 2.º con 3, 3.º con 6…)<input type="number" min="0" max="12" data-p="'+p.id+'" data-f="jefes" data-n value="'+p.jefes+'"></label>'
  +'<label>Estrés inicial<input type="number" min="0" max="8" data-p="'+p.id+'" data-f="stress" data-n value="'+p.stress+'"></label>'
  +'<label>PG iniciales <small>(vacío = máx.)</small><input type="number" min="1" data-p="'+p.id+'" data-f="hpSet" data-n value="'+(p.hpSet==null?'':p.hpSet)+'" placeholder="'+d.hpMax+'"></label></div>'
  +'<h5>Atributos <small>base: 1 en cada uno + 5 a repartir (suman 8) · +clase · +jefes</small></h5><div class="grid3">'
  +['f','d','c'].map(k=>'<div class="attr"><span>'+{f:'Fuerza',d:'Destreza',c:'Control'}[k]+'</span><div><input type="number" min="1" max="6" data-p="'+p.id+'" data-f="base.'+k+'" data-n value="'+p.base[k]+'" title="Base"> <em>'+(c[k]>=0?'+':'')+c[k]+(k==='c'?(p.mirado==='sup'?' +1':''):'')+'</em> <input type="number" min="0" max="12" data-p="'+p.id+'" data-f="extra.'+k+'" data-n value="'+p.extra[k]+'" title="Puntos extra por jefes"></div><b>= '+d.a[k]+'</b></div>').join('')+'</div>'
  +'<div class="derived"><span>PG máx <b>'+d.hpMax+'</b> <small>(12 + 2·F + 2·Colapso B '+d.fo+')</small></span><span>Armadura <b>'+d.ar+'</b> <small>(máx 3)</small></span><span>Energía <b>5</b></span><span>Inventario <b>'+d.used+'/'+d.slots+'</b></span><span>Habilidades <b>'+p.skills.length+'/'+d.nskills+'</b></span></div>'
  +'<label class="inl">Colapso de tabla B extra <input type="number" min="0" max="6" data-p="'+p.id+'" data-f="foExtra" data-n value="'+p.foExtra+'"></label>'
  +'<h5>Armas</h5><div class="rowadd"><select id="wsel-'+p.id+'">'+wopts+'</select><button class="sbtn" data-act="addw" data-p="'+p.id+'">+ Añadir</button></div><div class="chips">'
  +p.weapons.map(w=>'<span class="chip'+(p.eq===w?' on':'')+'"><button data-act="eqw" data-p="'+p.id+'" data-v="'+esc(w)+'" title="Equipar">'+(p.eq===w?'★ ':'☆ ')+esc(w)+'<small>'+(function(){const x=wOf(w);return x.dice+' '+x.dt.slice(0,4)+'.'+(x.melee?(x.ext?' ext':' CaC'):' dist')})()+'</small></button>'+(w!=='Manos vacías'?'<button data-act="rmw" data-p="'+p.id+'" data-v="'+esc(w)+'">✕</button>':'')+'</span>').join('')+'</div>'
  +'<h5>Armadura</h5><div class="grid2">'+arm+'</div>'
  +'<h5>Objetos</h5><div class="rowadd"><select id="isel-'+p.id+'">'+IT.map((i,k)=>'<option value="'+k+'">'+esc(i.n)+'</option>').join('')+'</select><button class="sbtn" data-act="addi" data-p="'+p.id+'">+ Añadir</button></div><div class="chips">'
  +p.items.map((i,k)=>'<span class="chip">'+esc(i.n)+' <button data-act="iq" data-p="'+p.id+'" data-k="'+k+'" data-v="-1">−</button><b>'+i.q+'</b><button data-act="iq" data-p="'+p.id+'" data-k="'+k+'" data-v="1">+</button></span>').join('')+'</div>'
  +'<h5>Habilidades <small>('+(c.special?esc(c.special):'sin especial')+')</small></h5><div class="skl">'
  +c.skills.map(s=>{const on=p.skills.includes(s.n),nU=p.skills.filter(x=>!(c.skills.find(y=>y.n===x)||{}).u).length,dis=s.u?(+p.dia<(((p.mirado==='con'?1:0)+(+p.foExtra||0))>0?9:12)):(!on&&nU>=d.nskills);return'<label class="sk'+(on?' on':'')+(s.u?' ult':'')+'"><input type="checkbox" data-p="'+p.id+'" data-f="skill" data-v="'+esc(s.n)+'"'+(on?' checked':'')+(dis&&!on?' disabled':'')+'><span class="ac">'+(s.u?'Definitiva · desde el día 9 · 5 Energía':s.p?'Pasiva':'1 Energía')+'</span> <b>'+esc(s.n)+'</b><small>'+esc(s.d)+(s.acomp?' <em>(Habilidad de acompañante: '+esc(s.acomp)+'. En la campaña se desbloquea al completar «'+esc(s.mis)+'».)</em>':'')+'</small></label>'}).join('')+'</div>'
  +(has(p,'Cuerpo adaptado')?'<label class="inl">Resistencia (Cuerpo adaptado)<select data-p="'+p.id+'" data-f="resist">'+selOpts(['Contundente','Cortante','Punzante','Balístico','Fuego','Frío','Eléctrico','Ácido','Psíquico'],p.resist)+'</select></label>':'')
  +'<div class="rowadd"><button class="sbtn ghost" data-act="done">Cerrar edición</button><button class="sbtn warn" data-act="delp" data-p="'+p.id+'">Eliminar jugador</button></div></div>';
}
function setupView(){
  const P=S.players.map(p=>{const d=derived(p),c=CLS[p.cls];const open=S.ed===p.id;return'<div class="pcard'+(open?' open':'')+'"><div class="phead"><div><b>'+esc(p.name)+'</b> <span class="tg">'+esc(c.n)+'</span> <span class="tg">'+(p.mirado==='sup'?'Superviviente':'Contaminado')+'</span> <span class="tg">'+(p.pos==='F'?'Frente':'Fondo')+'</span></div><button class="sbtn" data-act="ed" data-p="'+p.id+'">'+(open?'Cerrar':'Editar')+'</button></div>'
    +'<div class="stats"><span>F <b>'+d.a.f+'</b></span><span>D <b>'+d.a.d+'</b></span><span>C <b>'+d.a.c+'</b></span><span>PG <b>'+(p.hpSet!=null&&p.hpSet!==''?p.hpSet+'/':'')+d.hpMax+'</b></span><span>Arm <b>'+d.ar+'</b></span><span>Arma <b>'+esc(p.eq)+'</b></span><span>Día <b>'+p.dia+'</b></span><span>Jefes <b>'+p.jefes+'</b></span></div>'+(open?playerEditor(p):'')+'</div>'}).join('')||'<p class="empty">Aún no hay jugadores. Añade uno para empezar.</p>';
  const Es=S.enemies.map(e=>'<div class="ecard">'+portrait(e)+'<div class="einfo"><b>'+esc(e.name)+'</b><div class="stats"><span>PG <b>'+e.pg+'</b></span><span>Daño <b>'+esc(e.dmg)+'</b></span><span>Arm <b>'+e.ar+'</b></span></div><div class="tags">'+(e.w.length?'<span class="tg weak">Débil: '+esc(e.w.join(', '))+'</span>':'')+(e.r.length?'<span class="tg res">Resiste: '+esc(e.r.join(', '))+'</span>':'')+'</div></div><button class="sbtn warn" data-act="rme" data-e="'+e.id+'">✕</button></div>').join('')||'<p class="empty">Aún no hay enemigos. Elige uno de la lista.</p>';
  const ready=S.players.length&&S.enemies.length;
  return'<div class="scols"><div class="scol"><h3>Jugadores <small>'+S.players.length+'</small></h3>'+P+'<button class="sbtn pri" data-act="addp">+ Añadir jugador</button></div>'
  +'<div class="scol"><h3>Enemigos <small>'+S.enemies.length+'</small></h3><div class="epick"><select id="esel">'+enemyOpts()+'</select><label>Cantidad <input type="number" id="eqty" min="1" max="12" value="1"></label><button class="sbtn pri" data-act="adde">+ Añadir enemigo</button></div><div id="eprev">'+enemyPrev(S.sel)+'</div>'+Es+'</div></div>'
  +'<div class="sbar2"><button class="sbtn go" data-act="start"'+(ready?'':' disabled')+'>⚔ Empezar combate</button><button class="sbtn warn" data-act="clear">Limpiar todo</button>'+(ready?'':'<span class="hint">Necesitas al menos un jugador y un enemigo.</span>')+'</div>';
}
function unitCardP(u){
  const act=C.cur===u.id&&C.phase==='P'&&!C.over;
  return'<div class="ucard p'+(u.dead?' dead':u.fallen?' fallen':'')+(act?' active':'')+(u.fled?' fled':'')+(u.fl?' fleeing':'')+(C.last&&C.last.tgt===u.id?' hit':'')+'" data-u="'+u.id+'">'+fl(u.id)
    +'<div class="uh"><b>'+esc(u.name)+'</b><span class="tg">'+esc(CLS[u.cls].n)+'</span><span class="tg pos">'+(u.pos==='F'?'Frente':'Fondo')+'</span>'+(u.dead?'<span class="tg res">Muerto</span>':u.fallen?'<span class="tg res">Caído</span>':u.auto>0?'<span class="tg fx">Inercia '+u.auto+'</span>':'')+(u.fl?'<span class="tg fx">Huyendo ✓</span>':'')+'</div>'
    +bar(u.hp,u.max,'pl')+'<div class="meters"><span>F <b>'+u.a.f+'</b></span><span>D <b>'+u.a.d+'</b></span><span>C <b>'+u.a.c+'</b></span><span>Arm <b>'+armorOf(u)+'</b></span><span class="pips" title="Energía">'+[0,1,2,3,4].map(i=>'<i class="'+(i<u.en?'on':'')+'"></i>').join('')+'</span><span class="stress" title="Estrés">Estrés <b>'+u.stress+'/'+limE(u)+'</b></span></div>'
    +'<div class="meters"><span>'+esc(u.eq)+(u.broken[u.eq]?' <em>(rota)</em>':'')+'</span>'+(u.comp.length?'<span>Criaturas: '+u.comp.map(c=>esc(c.n)+' '+c.hp+'/'+c.max).join(' · ')+'</span>':'')+'</div><div class="bd">'+badges(u)+(u.adv?'<span class="sbadge good">▲ Ventaja</span>':'')+(u.trap?'<span class="sbadge good">Trampa</span>':'')+(u.muro?'<span class="sbadge good">Primer muro</span>':'')+'</div></div>';
}
function unitCardE(e){
  return'<div class="ucard e'+(e.dead?' dead':'')+(C.last&&C.last.tgt===e.id?' hit':'')+'" data-u="'+e.id+'">'+fl(e.id)
    +'<div class="eh">'+portrait(e)+'<div class="eb"><div class="uh"><b>'+esc(e.name)+'</b>'+(e.dead?'<span class="tg res">Derrotado</span>':'')+'</div>'+bar(e.hp,e.max,'en')
    +'<div class="meters"><span>Dado <b>'+esc(e.dmg)+'</b> '+esc(e.dt)+(e.hits>1?' ×'+e.hits:'')+'</span><span>Arm <b>'+armorOf(e)+'</b></span></div>'
    +'<div class="tags">'+(e.w.length?'<span class="tg weak">Débil: '+esc(e.w.join(', '))+'</span>':'')+(e.r.length?'<span class="tg res">Resiste: '+esc(e.r.join(', '))+'</span>':'')+((e.atks||[]).some(a=>!a.basic)&&!e.dead?'<span class="tg fx">Ataques especiales</span>':(e.fx.length||e.stress)&&!e.dead?'<span class="tg fx">Especial cada '+interval(e)+' turnos</span>':'')+(e.nx!=null&&!e.dead?'<span class="tg fx">Fases</span>':'')+'</div></div></div><div class="bd">'+badges(e)+'</div></div>';
}
function turnPanel(){
  if(C.over){const m={win:['VICTORIA','Los enemigos han caído.'],lose:['DERROTA','El grupo ha caído.'],fled:['HUIDA','El grupo escapa del combate.']}[C.over];return'<div class="turn over '+C.over+'"><h4>'+m[0]+'</h4><p>'+m[1]+'</p><button class="sbtn pri" data-act="back">Volver a preparar</button> <button class="sbtn" data-act="again">Repetir el combate</button></div>'}
  if(C.phase==='E'){return'<div class="turn"><h4>Turno de los enemigos…</h4><p>'+(C.busy?'Atacando…':'')+'</p></div>'}
  const u=unitOf(C.cur);
  if(u&&u.petTurn){const L=u.comp.map((c,i)=>({c,i})).filter(x=>x.c.hp>0&&!x.c.acted);return'<div class="turn"><h4>Turno de las criaturas de <b>'+esc(u.name)+'</b> · ronda '+C.round+'</h4><p class="note">Actúan durante el turno de su dueño: cada una puede atacar una vez.</p><div class="acts">'+L.map(x=>'<button class="sbtn pri" data-act="petatk" data-k="'+x.i+'">Atacar con '+esc(x.c.n)+'<small>1d'+(x.c.d||2)+' Contundente · '+x.c.hp+'/'+x.c.max+' PG'+(u.buddy>0?' · +2 (buen chico)':'')+'</small></button>').join('')+'<button class="sbtn ghost" data-act="petpass">Terminar el turno de las criaturas</button></div></div>'}
  if(!u)return'<div class="turn"><h4>Todos los jugadores han actuado</h4><button class="sbtn go" data-act="toE">'+(C.skipE?'Terminar la ronda →':'Turno de los enemigos →')+'</button></div>';
  const w=curW(u),can=!(w.melee&&u.pos==='B'&&!w.ext);
  const sk=CLS[u.cls].skills.filter(s=>u.skills.includes(s.n)&&!s.p);
  const items=u.items.filter(i=>i.q>0);
  const stunned=u.s['Aturdido']||u.s['Sueño'];
  let h='<div class="turn"><h4>Turno de <b>'+esc(u.name)+'</b> · ronda '+C.round+'</h4>';
  if(stunned){h+='<p class="note">'+esc(u.name)+' está '+(u.s['Sueño']?'dormido':'aturdido')+': pierde su acción.</p><button class="sbtn go" data-act="skipstun">Aceptar</button></div>';return h}
  h+='<div class="acts"><button class="sbtn pri" data-act="atk"'+(can?'':' disabled')+'>⚔ Atacar<small>'+esc(w.n)+' '+(w.fixed!=null?w.fixed:w.dice)+' '+w.dt+(u.broken[u.eq]?' (rota)':'')+'</small></button>'
   +(pieceAtks(u).length?'<button class="sbtn" data-act="patk"'+(u.pos==='B'?' disabled':'')+'>Ataque de pieza<small>'+pieceAtks(u).map(x=>esc(x.n)+' '+x.dice).join(' · ')+'</small></button>':'')+'<button class="sbtn" data-act="skl"'+(sk.length?'':' disabled')+'>✦ Habilidad<small>'+sk.length+' activas · '+u.en+' Energía</small></button>'
   +'<button class="sbtn" data-act="itm"'+(items.length?'':' disabled')+'>🎒 Objeto<small>'+items.length+' tipos</small></button>'
   +(Object.keys(u.broken).some(k=>u.broken[k])?'<button class="sbtn" data-act="repair">🔧 Reparar arma<small>'+(has(u.cfg,'Reparación de emergencia')&&!u.used.freeRep?'gratis (1ª vez)':'gasta cinta americana')+'</small></button>':'')
   +'<button class="sbtn" data-act="mov">'+(u.pos==='F'?'↩ Ir al Fondo':'↪ Ir al Frente')+'<small>gasta la acción</small></button>'
   +'<button class="sbtn" data-act="rm"'+(Object.keys(u.s).filter(s=>s!=='Corroído').length?'':' disabled')+'>✚ Quitar estado</button>'
   +'<button class="sbtn" data-act="flee">🏃 Huir<small>Destreza · dificultad '+(u.pos==='B'?'8 (ventaja)':'16 (desventaja)')+'</small></button>'
   +(has(u.cfg,'Tercer turno')&&!u.used.third?'<button class="sbtn" data-act="third">⏩ Tercer turno<small>gratis: mover u objeto</small></button>':'')
   +'<button class="sbtn ghost" data-act="pass">Pasar / terminar turno</button></div>';
  if(!can)h+='<p class="note">Con un arma cuerpo a cuerpo no alcanzas desde el Fondo.</p>';
  if(u.acted)h+='<p class="note">Ya has actuado.</p>';
  return h+'</div>';
}
function lastPanel(){
  const l=C.last;if(!l)return'<div class="lastroll empty">Aquí aparecerá el resultado de cada tirada.</div>';
  return'<div class="lastroll"><div class="lt">'+esc(l.title)+(l.mode?' <span class="tg fx">'+l.mode+'</span>':'')+'</div><div class="dice">'+(l.dice||[]).map(d=>'<span class="die" style="--r:'+((d*37)%30-15)+'deg">'+d+'</span>').join('')+'</div><div class="lr">'+esc(l.res||'')+'</div>'+((l.notes||[]).length?'<div class="ln">'+l.notes.map(esc).join(' · ')+'</div>':'')+'<div class="lo '+(l.ok?'ok':'bad')+'">'+esc(l.out||'')+'</div></div>';
}
function combatView(){
  return'<div class="cbar"><div><b>Ronda '+C.round+'</b> · '+(C.over?'Fin':C.phase==='P'?'Jugadores':'Enemigos')+'</div><div><button class="sbtn ghost" data-act="back">Salir al preparado</button></div></div>'
  +'<div class="ccols"><div class="ccol"><h3>Jugadores</h3>'+C.P.map(unitCardP).join('')+'</div><div class="ccol mid">'+turnPanel()+lastPanel()+'</div><div class="ccol"><h3>Enemigos</h3>'+C.E.map(unitCardE).join('')+'</div></div>'
  +'<div class="slog"><h4>Registro</h4>'+C.log.map(l=>'<div class="lg L-'+l.c+'">'+esc(l.m)+'</div>').join('')+'</div>';
}
function render(){
  const ae=document.activeElement;const keep=ae&&ae.id;
  root.innerHTML=S.view==='setup'?setupView():combatView();
  root.querySelectorAll('img[data-pt]').forEach(img=>{
    const card=LO_CARTA(+img.dataset.pt,img.dataset.pn);if(!card)return;
    const im=[...card.querySelectorAll('.eimg img')];if(!im.length)return;
    const n=norm(img.dataset.pn);let pick=im.find(x=>{const a=norm(x.alt||'');return a&&(n.includes(a)||a.includes(n))})||im[Math.min(+img.dataset.pf||0,im.length-1)];
    if(pick&&pick.getAttribute('src')){img.src=pick.getAttribute('src');img.classList.add('ok');}
  });
  if(keep){const x=document.getElementById(keep);if(x&&x.focus)try{x.focus()}catch(e){}}
}
/* ───────── eventos ───────── */
function setPath(p,f,v){const k=f.split('.');if(k.length===2)p[k[0]][k[1]]=v;else p[f]=v}
function renumber(){
  const cnt={};S.enemies.forEach(e=>cnt[e.base]=(cnt[e.base]||0)+1);const seen={};
  S.enemies.forEach(e=>{if(cnt[e.base]>1){seen[e.base]=(seen[e.base]||0)+1;e.name=EN[e.base].n+' '+seen[e.base]}else e.name=EN[e.base].n});
}
root.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='esel'){S.sel=+t.value;document.getElementById('eprev').innerHTML=enemyPrev(S.sel);root.querySelectorAll('img[data-pt]').forEach(img=>{const card=LO_CARTA(+img.dataset.pt,img.dataset.pn);const im=card&&[...card.querySelectorAll('.eimg img')];if(im&&im.length){const n=norm(img.dataset.pn);const p=im.find(x=>{const a=norm(x.alt||'');return a&&(n.includes(a)||a.includes(n))})||im[0];if(p.getAttribute('src')){img.src=p.getAttribute('src');img.classList.add('ok')}}});return}
  const pid=t.dataset.p;if(!pid)return;const p=S.players.find(x=>x.id===pid);if(!p)return;
  const f=t.dataset.f;
  if(f==='skill'){const v=t.dataset.v;if(t.checked){if(!p.skills.includes(v))p.skills.push(v)}else p.skills=p.skills.filter(s=>s!==v)}
  else{let v=t.value;if('n' in t.dataset){v=v===''?(f==='hpSet'?null:0):+v}
    setPath(p,f,v);
    if(f==='cls'){p.skills=CLS[p.cls].skills.slice(0,2).map(s=>s.n);if(p.cls==='fracturado')p.mirado='con'}
    if(f==='dia')p.dia=clamp(p.dia,1,15);
  }
  render();
});
root.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;const pid=b.dataset.p;const p=pid&&S.players.find(x=>x.id===pid);
  if(S.view==='setup'){
    if(a==='addp'){
      let src=null;const F=leeFicha();
      const ops=[];const FG=window.LO_FICHAS?LO_FICHAS.lista():[];
      if(F)ops.push({label:'Ficha del jugador',sub:esc(F.name||'Personaje sin nombre')+(F.cls?' · '+esc(F.cls):'')+' · la ficha de este navegador',val:'ficha'});
      else ops.push({label:'Ficha del jugador',sub:'Aún no hay ficha en este navegador',val:'ficha',dis:true});
      ops.push({label:'Fichas guardadas',sub:FG.length?FG.length+' guardada(s): elige una de la lista':'Aún no has guardado ninguna',val:'guard',dis:!FG.length});
      ops.push({label:'Copiar jugador anterior',sub:S.players.length?'Duplica a '+esc(S.players[S.players.length-1].name):'Aún no hay jugadores',val:'copy',dis:!S.players.length});
      ops.push({label:'Desde 0',sub:'Ficha en blanco',val:'new'});
      const r=await choose('Nuevo jugador',ops);if(!r)return;if(r==='copy')src=S.players[S.players.length-1];
      let G=null;if(r==='guard'){const k=await LO_FICHAS.elegir('¿Qué ficha guardada?');if(k==null)return;G=FG[k].data;}
      const np=r==='ficha'?desdeFicha(F):r==='guard'?desdeFicha(G):newPlayer(src);S.players.push(np);S.ed=np.id;render();return;
    }
    if(a==='ed'){S.ed=S.ed===pid?null:pid;render();return}
    if(a==='done'){S.ed=null;render();return}
    if(a==='delp'){S.players=S.players.filter(x=>x.id!==pid);S.ed=null;S.players.forEach((x,i)=>{if(/^Jugador \d+$/.test(x.name))x.name='Jugador '+(i+1)});render();return}
    if(a==='addw'){const v=document.getElementById('wsel-'+pid).value;if(!p.weapons.includes(v))p.weapons.push(v);render();return}
    if(a==='eqw'){p.eq=b.dataset.v;render();return}
    if(a==='rmw'){p.weapons=p.weapons.filter(w=>w!==b.dataset.v);if(p.eq===b.dataset.v)p.eq='Manos vacías';render();return}
    if(a==='addi'){const it=IT[+document.getElementById('isel-'+pid).value];const ex=p.items.find(i=>i.n===it.n);if(ex)ex.q++;else p.items.push({...it,q:1});render();return}
    if(a==='iq'){const i=p.items[+b.dataset.k];i.q+=+b.dataset.v;if(i.q<=0)p.items.splice(+b.dataset.k,1);render();return}
    if(a==='adde'){const n=Math.max(1,Math.min(12,+document.getElementById('eqty').value||1));const base=EN[S.sel];for(let k=0;k<n;k++)S.enemies.push({id:'e'+(S.uid++),base:S.sel,name:base.n,pg:base.pg,ar:base.ar,dmg:base.dmg,dt:base.dt,hits:base.hits,fx:base.fx,stress:base.stress,w:base.w,r:base.r,ranged:base.ranged,sp:base.sp,ci:base.ci,fi:base.fi||0,atks:base.atks||[],nx:base.nx==null?null:base.nx,thr:base.thr||null});renumber();render();return}
    if(a==='rme'){S.enemies=S.enemies.filter(x=>x.id!==b.dataset.e);renumber();render();return}
    if(a==='clear'){const ok=await choose('¿Limpiar todo?',[{label:'Sí, borrar jugadores y enemigos',cls:'warn',val:1}],{sub:'Se eliminarán todos los jugadores y enemigos.'});if(ok){S.players=[];S.enemies=[];S.ed=null;render()}return}
    if(a==='start'){const r=await choose('¿Quién tiene la emboscada?',[{label:'Emboscada de los jugadores',sub:'Los jugadores actúan primero',val:'players'},{label:'Emboscada enemiga',sub:'Los enemigos actúan primero',val:'enemies'}]);if(r){S.ambush=r;beginCombat(r)}return}
    return;
  }
  /* combate */
  if(a==='back'){C=null;S.view='setup';render();return}
  if(a==='again'){beginCombat(S.ambush||'players');return}
  if(C.busy&&a!=='back')return;
  const u=unitOf(C.cur);
  if(a==='toE'){playersDone();return}
  if(!u&&a!=='toE')return;
  C.busy=true;
  try{
    if(a==='atk')await actAttack(u);
    else if(a==='patk')await actPiece(u);
    else if(a==='itm')await actItem(u);
    else if(a==='mov')await actMove(u);
    else if(a==='repair')await actRepair(u);
    else if(a==='flee')await actFlee(u);
    else if(a==='rm')await actRemove(u);
    else if(a==='third')await actThird(u);
    else if(a==='skipstun'){delete u.s['Aturdido'];delete u.s['Sueño'];log(u.name+' pierde su acción.','note');endTurnManual();}
    else if(a==='pass')endTurnManual();
    else if(a==='petatk'){const c=u.comp[+b.dataset.k];if(c&&c.hp>0&&!c.acted){const t=await pickEnemy('¿A quién ataca '+esc(c.n)+'?');if(t)petHit(u,c,t);}if(!u.comp.some(x=>x.hp>0&&!x.acted))u.petDone=true;}
    else if(a==='petpass'){u.petDone=true;}
    else if(a==='skl'){
      const sk=CLS[u.cls].skills.filter(s=>u.skills.includes(s.n)&&!s.p);
      const s=await choose('Habilidad',sk.map(x=>({label:esc(x.n),sub:esc(x.d.slice(0,150)),val:x.n,dis:u.en<1})));
      if(s)await actSkill(u,sk.find(x=>x.n===s));
    }
  }finally{C.busy=false;}
  if(C&&!C.over&&C.phase==='P'&&u&&u.acted&&C.cur===u.id)finishTurn(u);
  R();
});
/* turno acabado de un jugador: avanzar al siguiente */
S.sel=0;
render();
})();

