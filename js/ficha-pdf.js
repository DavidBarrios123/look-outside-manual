/* Ficha en PDF: al imprimir, monta aparte unas hojas A4 con el aspecto del juego y los datos del personaje.
   Usa las funciones de ficha.html (S, cls, attrs, CAT…). Estilos en css/ficha-pdf.css */
(function(){
 const N='img/n/s_';
 const OJO='<svg viewBox="0 0 60 28" shape-rendering="crispEdges"><path fill="#000" d="M18 0h24v2h6v2h5v3h4v4h3v6h-3v4h-4v3h-5v2h-6v2H18v-2h-6v-2H7v-3H3v-4H0v-6h3V7h4V4h5V2h6z"/><path fill="#e9dcc0" d="M18 2h24v2h6v3h5v4h4v6h-4v4h-5v3h-6v2H18v-2h-6v-3H7v-4H3v-6h4V7h5V4h6z"/><path fill="#7d1620" d="M7 12h5v1h3v1H9v1H7zM53 15h-5v-1h-3v-1h6v-1h2z"/><path fill="#22366f" d="M24 2h12v2h3v3h2v14h-2v3h-3v2H24v-2h-3v-3h-2V7h2V4h3z"/><path fill="#5b8fd0" d="M25 4h10v2h2v3h2v10h-2v3h-2v2H25v-2h-2v-3h-2V9h2V6h2z"/><path fill="#0b0708" d="M26 6h8v2h2v3h1v6h-1v3h-2v2h-8v-2h-2v-3h-1v-6h1V8h2z"/></svg>';
 const TELA='<svg class="hj-tela" viewBox="0 0 8 60" preserveAspectRatio="none" shape-rendering="crispEdges"><path fill="#6d131c" d="M0 0h8v60H0z"/><path fill="#4d0c13" d="M0 0h1v60H0zM4 0h1v60H4z"/><path fill="#8e1b24" d="M2 0h1v60H2zM6 0h1v60H6z"/></svg>';
 const nodo=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
 const hay=v=>!!String(v??'').trim();
 const dato=(t,v)=>`<div class="hj-dato"><b>${t}</b><span>${hay(v)?esc(v):'&nbsp;'}</span></div>`;
 const tag=(t,k)=>`<em class="hj-tag ${k||''}">${esc(t)}</em>`;
 const signo=n=>(n>0?'+':'−')+Math.abs(n);

 /* ---- primera hoja: lo que se mira a cada rato ---- */
 function portada(){
  const c=cls(),A=attrs(),pm=pgMax(),pg=S.pg==null?pm:Math.max(0,Math.min(pm,+S.pg||0)),lim=limEst(),es=Math.max(0,+S.stress||0),en=Math.max(0,+S.energy||0);
  const EST=[['sang','Sangrando'],['ard','Ardiendo'],['env','Envenenado'],['atur','Aturdido'],['corr','Corroído'],['panico','Pánico'],['caido','Caído']];
  const marcas=document.querySelector('#portrait .fx-det');
  return `<div class="hj-cab hj-g" style="background-image:url(partida/bg/Back2_NormRoom.png)">
   <img src="${N}JasperLookOutside.png" style="right:42mm;height:39mm;bottom:-9.5mm"><img src="${N}JeanPierre_Stand.png" style="right:14mm;height:40mm;bottom:-9.5mm"><img src="${N}Leigh_full_body.png" style="right:74mm;height:39mm;bottom:-11mm">
   <div><small>${S.muerte?'Expediente cerrado':'Expediente de inquilino'}</small><h1>${esc(hay(S.name)?S.name:'Sin nombre')}</h1></div></div>
  <div class="hj-lado"><div class="hj-foto">${S.portrait?`<img src="${esc(S.portrait)}">`:'<i>?</i>'}${marcas?`<div class="hj-det">${marcas.innerHTML}</div>`:''}${TELA}${TELA}${S.muerte?'<b>Fallecido</b>':''}</div>
   <div class="hj-datos">${dato('Clase',c?(hay(S.clsName)?S.clsName+' ('+c.n+')':c.n):S.clsName)}${dato('Jugador',S.player)}${dato('Ocupación',S.job)}${dato('Apartamento',S.home)}${dato('Edad',S.age)}${dato('Pronombres',S.gen)}
   <p>${S.look==='si'?'<b>Ha mirado.</b> Contaminado: lleva una mutación desde el principio.':'<b>No ha mirado.</b> Superviviente: Control +1.'}${c?` <b>${esc(c.perfil)}.</b> ${esc(c.d)}`:''}</p></div></div>
  <div class="hj-atr">${A.map((a,i)=>`<div><h3>${ATR[i]}</h3><div class="hj-ojo">${OJO}<b>${a.tot}</b></div><small>base 1${a.pts?' · reparto '+signo(a.pts):''}${a.cm?' · clase '+signo(a.cm):''}${a.sv?' · sin mirar +1':''}</small></div>`).join('')}</div>
  <div class="hj-vit"><div class="pg"><h3>Puntos de Golpe</h3><b>${pg}<small>/${pm}</small></b><div class="hj-bar"><i style="width:${Math.round(pg/pm*100)}%"></i></div></div>
   <div class="es"><h3>Estrés</h3><b>${es}<small>/${lim}</small></b><div class="hj-pips">${Array.from({length:lim},(_,i)=>`<i class="${i<es?'on':''}"></i>`).join('')}</div></div>
   <div><h3>Energía</h3><div class="hj-rom">${[0,1,2,3,4].map(i=>`<i class="${i<en?'on':''}"></i>`).join('')}</div><small>${en} de 5</small></div>
   <div><h3>Armadura</h3><b>${armor()}</b><small>máximo 3</small></div><div><h3>Día</h3><b>${esc(S.day)}</b><small>de 15</small></div><div><h3>Dinero</h3><b>${+S.dinero||0}<small> $</small></b></div></div>
  <div class="hj-est">${EST.map(([k,n])=>{const v=S.st[k];return `<span class="${v?'on':''}"><img src="partida/est/${k}_1.png">${n}${v&&typeof v==='number'?' '+v:''}</span>`}).join('')}<span class="on">Posición: ${esc(S.pos)}</span></div>`;
 }

 /* ---- el resto: apartados que se reparten por páginas. k = clase de la caja; it = piezas; tx = [título, texto] ---- */
 function apartados(){
  const c=cls(),R=[],pon=(t,sub,k,it)=>{if(it.length)R.push({t,sub,k,it})};
  // habilidades
  const hb=[],ha=(h,ult)=>`<div class="hj-hab ${ult?'ult':''}"><h4>${esc(h.n)} ${ult?tag('Definitiva · 5 Energía','o'):h.t==='E'?tag('1 Energía','e'):tag('Pasiva')}${ult&&S.ultUsed?tag('Ya usada','r'):''}</h4><p>${esc(h.d)}</p></div>`;
  if(c)c.hab.filter(h=>h.t!=='U'&&S.abil[h.n]).forEach(h=>hb.push(ha(h)));
  habsC().filter(x=>S.abil[x.hab.n]).forEach(x=>hb.push(ha(x.hab)));
  for(let i=hb.length;i<habMax();i++)hb.push('<div class="hj-hab vac"><p>Hueco de habilidad libre</p></div>');
  if(c)c.hab.filter(h=>h.t==='U'&&S.abil[h.n]).forEach(h=>hb.push(ha(h,1)));
  if(c&&c.esp&&c.esp.length)hb.push(`<div class="hj-hab ${hb.length%2&&!hb[hb.length-1].includes('hj-hab ult')?'':'todo'}"><h4>De tu clase</h4><p>${c.esp.map(esc).join('<br>')}</p></div>`);
  pon('Habilidades',`${habN()} de ${habMax()} hasta hoy`,'dos',hb);
  // armas
  pon('Armas','','',weaponList().map(w=>`<div class="hj-arma"><img src="${w.ref?slotIcon(w):KICON.arma}"><div><h4>${esc(w.n)}${w.rota?tag('Rota','r'):''}${w.frag&&!w.rota?tag('Frágil'+(+w.ones?' · 1 de 2':'')):''}</h4><p>${[w.tipo,w.alc,w.nt||w.e].filter(hay).map(esc).join(' · ')}</p></div><b>${esc(w.d||'—')}</b></div>`));
  // equipo puesto
  pon('Equipo puesto',+S.natArm?'armadura natural +'+(+S.natArm):'','dos',EQ.map(([k,n])=>{const e=S.equip[k];return `<div class="hj-pz ${e.n?'':'vac'}">${e.n?`<img src="${slotIcon(e)}">`:'<i></i>'}<div><small>${n}</small><h4>${e.n?esc(e.n):'Nada'}${+e.a?tag('Armadura '+(+e.a),'o'):''}</h4>${hay(e.e)?`<p>${esc(e.e)}</p>`:''}</div></div>`}));
  // mochila
  const cap=invCap();
  const mo=S.inv.map((s,i)=>hay(s.n)?`<div class="hj-pz">${`<img src="${slotIcon(s)}">`}<div><h4>${esc(s.n)}${s.big?tag('Ocupa 2'):''}</h4>${hay(s.nt)||hay(s.e)?`<p>${esc(hay(s.nt)?s.nt:s.e)}</p>`:''}</div></div>`:'').filter(Boolean);
  const li=cap-invUsed();if(li>0)mo.push(`<div class="hj-pz vac"><i></i><div><h4>${li} ${li===1?'espacio libre':'espacios libres'}</h4></div></div>`);
  pon('Mochila',`${invUsed()} de ${cap} espacios`,'tres',mo);
  if(hay(S.small))R.push({t:'Objetos pequeños',tx:[['',S.small]]});
  // colapsos
  const co=T=>S['col'+T].filter(x=>hay(x.n)).map(x=>`<div class="hj-col"><h4>${esc(x.n)} ${tag(T==='A'?'Mente':'Cuerpo',T==='A'?'e':'r')}</h4>${hay(x.f)?`<p><i>${esc(x.f)}</i></p>`:''}${hay(x.c)?`<p><b class="mal">Consecuencia</b> ${esc(x.c)}</p>`:''}${hay(x.b)?`<p><b class="bien">Beneficio</b> ${esc(x.b)}</p>`:''}</div>`);
  const col=[...co('A'),...co('B')];
  pon('Colapsos',col.length?'':'','',col.length?col:['<div class="hj-hab vac"><p>Ninguno, de momento.</p></div>']);
  // acompañante y criaturas
  const cm=COMP.find(x=>x.id===S.comp),ac=[];
  if(cm)ac.push(`<div class="hj-arma"><div><h4>${esc(cm.n)} ${tag(cm.clase)}</h4><p>${S.compPG==null?cm.pg:+S.compPG} de ${cm.pg} PG · Daño ${esc(cm.dmg)} ${esc(cm.dt)}${cm.rng?' a distancia':''} · Armadura ${cm.ar}</p><p>${esc(cm.esp)}</p></div></div>`);
  if(S.cls==='Cuidador'){const sp=petSpec();S.comps.slice(0,sp.n).forEach((x,i)=>ac.push(`<div class="hj-arma">${x.foto?`<img class="ft" src="${esc(x.foto)}">`:''}<div><h4>${esc(hay(x.n)?x.n:sp.t+(sp.n>1?' '+(i+1):''))} ${tag(sp.t)}</h4><p>${Math.max(0,Math.min(sp.pg,+x.pg||0))} de ${sp.pg} PG · Daño ${sp.d}</p></div></div>`))}
  pon('Quién va contigo','','',ac);
  // campaña
  const ne=S.neigh.filter(x=>hay(x.n)||hay(x.nt)).map(x=>`<div class="hj-hab"><h4>${esc(hay(x.n)?x.n:'Sin nombre')}${hay(x.p)?tag(x.p):''}</h4>${hay(x.nt)?`<p>${esc(x.nt)}</p>`:''}</div>`);
  pon('Vecinos y vínculos','','dos',ne);
  const mi=MIS.filter(m=>misHecha(m.id)).map(m=>`<div class="hj-mis">${esc(m.n)}</div>`),je=+S.bosses||0;
  pon('Misiones completadas','','tres',mi);
  if(je)pon('Jefes derrotados','','',[`<div class="hj-hab"><p><b>${je}</b> ${je===1?'jefe':'jefes'} · ${bossPts(je)} ${bossPts(je)===1?'punto de atributo ganado':'puntos de atributo ganados'}</p></div>`]);
  // trasfondo
  const B=S.bio||{},tx=L=>L.filter(x=>hay(x[1])),bl=(t,L)=>{L=tx(L);if(L.length)R.push({t,tx:L})};
  bl('Quién eras',[['Historia',B.historia],['Apariencia',B.apariencia],['Personalidad',B.personalidad]]);
  bl('El edificio y tú',[['Cuando empezó todo',B.inicio],['Lo que viste',B.mirar],['Lo que sabes del Visitante',B.visitante]]);
  bl('Motivaciones',[['Objetivo',B.objetivo],['Miedos y manías',B.miedos],['Secretos',B.secretos]]);
  bl('Vínculos',[['Familia y seres queridos',B.familia],['Los vecinos',B.vecinos],['Mascota o compañero',B.mascota]]);
  bl('Notas',[['Habilidades y efectos',S.habNotes],['Notas libres',B.notas]]);
  bl('Diario de campaña',[['',S.diario]]);
  const m=S.muerte;if(m)bl('Cómo acabó',[['Cayó el día '+m.dia,m.como||'Nadie vio cómo pasó.'],['Últimas palabras',m.ultimas],['Dejó',m.dejo],['Para',m.para]]);
  return R;
 }

 /* ---- reparto en páginas ---- */
 function monta(){
  let R=document.getElementById('hojaPDF');if(R)R.remove();
  R=document.createElement('div');R.id='hojaPDF';R.setAttribute('aria-hidden','true');document.body.appendChild(R);
  let z;
  const hoja=()=>{const h=nodo('<div class="hj"><div class="hj-z"></div><div class="hj-pie"></div></div>');R.appendChild(h);z=h.firstChild};
  const sobra=()=>z.scrollHeight>z.clientHeight+1;
  hoja();z.innerHTML=portada();
  const sigue=()=>{hoja();z.appendChild(nodo(`<div class="hj-cab hj-p" style="background-image:url(partida/bg/Back2_NormCorridor.png)"><div><h1>${esc(hay(S.name)?S.name:'Sin nombre')}</h1></div></div>`))};
  apartados().forEach(a=>{
   let caja,zona,n=0;
   const abre=()=>{caja=nodo(`<div class="hj-caja"><h2>${a.t}${n?'<small>(sigue)</small>':a.sub?`<small>${esc(a.sub)}</small>`:''}</h2><div class="hj-it ${a.k||''}"></div></div>`);z.appendChild(caja);zona=caja.lastChild};
   const pasa=()=>{if(!zona.children.length)caja.remove();sigue();abre()};
   const mete=el=>{zona.appendChild(el);if(sobra()&&(zona.children.length>1||z.children.length>2)){el.remove();pasa();zona.appendChild(el)}n++};
   abre();
   if(a.it)a.it.forEach(h=>mete(nodo(h)));
   else a.tx.forEach(([t,v])=>{
    String(v).trim().split(/\n+/).forEach((p,i)=>{
     let pal=p.split(/(?<=\s)/),cab=t&&!i?`<b>${esc(t)}</b>`:'';
     for(let v=0;pal.length&&v<200;v++){
      const el=nodo('<p class="hj-tx"></p>'),pon=k=>{el.innerHTML=cab+esc(pal.slice(0,k).join(''))};
      zona.appendChild(el);pon(pal.length);
      if(!sobra()){n++;break}
      let lo=0,hi=pal.length;while(lo<hi){const k=(lo+hi+1)>>1;pon(k);if(sobra())hi=k-1;else lo=k}
      const vacia=zona.children.length===1&&z.children.length<=2;
      if(lo<12&&!vacia){el.remove();pasa();continue}
      lo=Math.max(1,lo);pon(lo);pal=pal.slice(lo);cab='';n++;if(pal.length)pasa();
     }})});
  });
  const H=[...R.children];H.forEach((h,i)=>{h.lastChild.innerHTML=`<span>Look Outside · No mires fuera</span><span>${i+1} / ${H.length}</span>`});
  document.body.classList.add('con-hoja');return R;
 }
 let lista=false;const TIT=document.title;
 const prueba=()=>{try{return monta()}catch(e){console.error(e);document.body.classList.remove('con-hoja');return null}}; // si algo falla, se imprime como antes
 const titulo=()=>{document.title=(hay(S.name)?S.name.trim()+' · ':'')+'Ficha de Look Outside'};
 // el botón espera a que carguen letras e imágenes; con Ctrl+P se monta en el momento
 window.LO_HOJA=async()=>{const R=prueba();if(!R)return;const t=new Promise(r=>setTimeout(r,4000));
  await Promise.race([t,Promise.all([document.fonts.ready,...[...R.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))])]);
  prueba();lista=true;titulo()};
 addEventListener('beforeprint',()=>{if(!lista)prueba();lista=false;titulo()});
 addEventListener('afterprint',()=>setTimeout(()=>{document.title=TIT},1500));
 setTimeout(()=>['NormRoom','NormCorridor'].map(f=>'partida/bg/Back2_'+f).concat(['JasperLookOutside','JeanPierre_Stand','Leigh_full_body'].map(f=>N+f),['sang','ard','env','atur','corr','panico','caido'].map(f=>'partida/est/'+f+'_1')).forEach(f=>{new Image().src=f+'.png'}),3000);
})();
