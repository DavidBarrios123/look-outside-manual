/* ===== Panel del ascensor, seguir leyendo, anterior/siguiente y bestiario por plantas ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const norm=t=>(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const G=window.LO_GRUPOS||[],ET=window.LO_ETIQ||{};if(!G.length)return;
  const visible=id=>{const s=document.getElementById(id);return !(s&&s.hidden)};
  const nombre=id=>ET[id]||id;

  /* ---------- Panel del ascensor ---------- */
  const A=document.createElement('div');A.id='ascensor';A.setAttribute('role','navigation');A.setAttribute('aria-label','Apartados de esta parte');
  A.innerHTML='<div class="asc-partes"></div><ul class="asc-lista"></ul>';document.body.appendChild(A);
  const partes=$('.asc-partes',A),lista=$('.asc-lista',A);
  let pintado='';
  function panel(){
    const v=document.body.dataset.vista,g=G.find(x=>x.id===v);
    document.body.classList.toggle('con-ascensor',!!g);if(!g){pintado='';return}
    const ids=g.L.filter(visible),clave=v+ids.join();if(clave===pintado)return;pintado=clave;
    partes.innerHTML=G.map(x=>'<a href="#v-'+x.id+'"'+(x.id===v?' class="on" aria-current="true"':'')+'>'+esc(x.n)+'</a>').join('');
    lista.innerHTML=ids.map((id,i)=>'<li><a href="#'+id+'"><i>'+(i+1)+'</i>'+esc(nombre(id))+'</a></li>').join('');
    lista.scrollTop=0;marcado=null;marca();
  }

  /* ---------- Anterior / siguiente al final de cada apartado ---------- */
  function siguientes(){
    const orden=G.flatMap(g=>g.L).filter(id=>document.getElementById(id)&&visible(id));
    orden.forEach((id,i)=>{const s=document.getElementById(id);let n=$(':scope > .lo-sig',s);
      if(!n){n=document.createElement('div');n.className='lo-sig';s.appendChild(n)}
      const a=orden[i-1],b=orden[i+1];
      n.innerHTML=(a?'<a class="ant" href="#'+a+'"><small>Anterior</small>'+esc(nombre(a))+'</a>':'')+(b?'<a class="sig" href="#'+b+'"><small>Siguiente</small>'+esc(nombre(b))+'</a>':'')});
  }

  /* ---------- Apartado actual y «seguir por donde ibas» ---------- */
  let marcado=null,tic=false;
  function marca(){
    tic=false;const act=$('#navpanel a.active');const id=act?act.getAttribute('href').slice(1):'';if(id===marcado)return;marcado=id;
    $$('a',lista).forEach(a=>{const on=a.getAttribute('href')==='#'+id;a.classList.toggle('on',on);
      if(on){a.setAttribute('aria-current','location');const r=a.getBoundingClientRect(),l=lista.getBoundingClientRect();if(r.top<l.top||r.bottom>l.bottom)lista.scrollTop+=r.top-l.top-l.height/2}
      else a.removeAttribute('aria-current')});
    if(id&&document.getElementById(id))try{localStorage.setItem('lo-ultimo',id)}catch(e){}
  }
  addEventListener('scroll',()=>{if(!tic){tic=true;requestAnimationFrame(()=>requestAnimationFrame(marca))}},{passive:true});
  function seguir(){const a=$('#seguir');if(!a)return;let id=null;try{id=localStorage.getItem('lo-ultimo')}catch(e){}
    /* si ya hay un botón para ese apartado, no se repite */
    const rep=id&&a.parentNode.querySelector('a[href="#'+id+'"]:not(#seguir)');
    const ok=id&&!rep&&ET[id]&&document.getElementById(id)&&visible(id);a.hidden=!ok;if(ok){a.href='#'+id;a.textContent='Seguir leyendo: '+nombre(id)}}

  /* ---------- Bestiario: plantas y buscador ---------- */
  const PISOS=[['Planta 3',/^(pasillo|apt3)/],['Planta 2',/^(p2|apt2)/],['Planta 1',/^p1/],['Planta baja',/^gf-/],['Sótano',/^basement-/],['Otros lugares',/^other-(?!roof)/],['Jefes finales',/^other-roof/],['Custom',/^custom/]];
  function bestiario(){
    const T=$('#zone-tabs');if(!T||$('.bes'))return;
    const zid=t=>(/showZone\('([^']+)'/.exec(t.getAttribute('onclick')||'')||[])[1]||'';
    const piso=t=>PISOS.findIndex(p=>p[1].test(zid(t)));
    const B=document.createElement('div');B.className='bes';
    B.innerHTML='<div class="bes-f"><input type="search" placeholder="Buscar un enemigo por nombre o tipo" aria-label="Buscar un enemigo"><select aria-label="Filtrar por debilidad"><option value="">Cualquier debilidad</option></select></div><div class="bes-r" aria-live="polite"></div><div class="bes-p" role="group" aria-label="Plantas">'
      +PISOS.map((p,i)=>'<button type="button" data-i="'+i+'">'+p[0]+'</button>').join('')+'</div>';
    T.parentNode.insertBefore(B,T);
    const Q=$('input',B),S=$('select',B),R=$('.bes-r',B),tabs=()=>$$('.class-tab',T);
    // la planta mostrada sigue siempre a la zona activa, la abra quien la abra
    function sinc(){const a=tabs().find(t=>t.classList.contains('active'));const n=a?piso(a):0;
      tabs().forEach(t=>t.classList.toggle('otra-planta',piso(t)!==n));$$('.bes-p button',B).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===n))}
    let ult=null;new MutationObserver(()=>{const a=tabs().find(t=>t.classList.contains('active'));if(a!==ult){ult=a;sinc()}}).observe(T,{subtree:true,attributes:true,attributeFilter:['class']});
    $('.bes-p',B).onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=tabs().find(x=>piso(x)===+b.dataset.i);if(t)t.click()};
    const debil=c=>{const out=[];let on=false;const w=$('.weakness-row',c);if(w)[...w.children].forEach(x=>{if(x.classList.contains('wl'))on=/^d[eé]bil/i.test(x.textContent.trim());else if(on&&x.classList.contains('tag')&&!x.classList.contains('tag-neut'))out.push(x.textContent.replace(/[×x]\s*\d.*$/,'').trim())});return out};
    const datos=()=>tabs().flatMap(t=>{const p=document.getElementById('zone-'+zid(t));return p?$$('.enemy-card',p).map(c=>{const n=$('.enemy-name',c);
      return{c,t,n:n?((n.firstChild&&n.firstChild.textContent)||n.textContent).trim():'',tipo:($('.enemy-type',c)||{}).textContent||'',d:debil(c)}}):[]});
    [...new Set(datos().flatMap(x=>x.d))].sort((a,b)=>a.localeCompare(b,'es')).forEach(d=>{const o=document.createElement('option');o.value=d;o.textContent='Débil a '+d;S.appendChild(o)});
    let res=[];
    function busca(){const q=norm(Q.value.trim()),d=S.value;if(!q&&!d){res=[];R.innerHTML='';return}
      res=datos().filter(x=>(!d||x.d.includes(d))&&(!q||norm(x.n+' '+x.tipo).includes(q)));
      if(q)res.sort((a,b)=>norm(b.n).includes(q)-norm(a.n).includes(q));
      R.innerHTML='<p class="bes-n">'+(res.length?res.length+(res.length===1?' enemigo':' enemigos'):'Ningún enemigo coincide. Prueba con otra palabra o quita la debilidad.')+'</p>'
        +res.map((x,i)=>{const im=$('.eimg img',x.c);return'<button type="button" data-i="'+i+'">'+(im&&im.src?'<img src="'+esc(im.src)+'" alt="" loading="lazy">':'<span></span>')+'<span><b>'+esc(x.n)+'</b><small>'+esc(x.t.textContent.trim())+'</small></span></button>'}).join('')}
    let tm;Q.oninput=()=>{clearTimeout(tm);tm=setTimeout(busca,120)};S.onchange=busca;
    R.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=res[+b.dataset.i];x.t.click();if(window.LO_ABRE_ENEMIGO)LO_ABRE_ENEMIGO(x.c);
      requestAnimationFrame(()=>{scrollTo({top:x.c.getBoundingClientRect().top+scrollY-80,behavior:'instant'});x.c.classList.remove('ec-flash');void x.c.offsetWidth;x.c.classList.add('ec-flash')})};
    sinc();
  }

  /* ---------- Arranque y cambios de vista o de modo jugador ---------- */
  function todo(){panel();siguientes();seguir()}
  let pend=0;const pide=()=>{if(!pend)pend=setTimeout(()=>{pend=0;todo()},30)};
  new MutationObserver(pide).observe(document.body,{attributes:true,attributeFilter:['data-vista']});
  const mo=new MutationObserver(pide);$$('section').forEach(s=>mo.observe(s,{attributes:true,attributeFilter:['hidden']}));
  todo();setTimeout(bestiario,120);
})();
