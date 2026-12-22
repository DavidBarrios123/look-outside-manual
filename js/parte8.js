
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Pintada en la portada
  var hero=document.querySelector('.hero');
  if(hero&&!hero.querySelector('.pintada')){
    var p=document.createElement('div');p.className='pintada';p.setAttribute('aria-hidden','true');
    p.innerHTML='NO MIRES <br>FUERA<small>— día 1 de 15 —</small>';(hero.querySelector('.alfeizar')||hero).appendChild(p);
  }
  // Fotos torcidas, cada una a su manera
  var rots=[-1.6,1.2,-0.8,1.7,-1.3,0.9];
  document.querySelectorAll('.sec-art.r,.sec-art.f,.sec-art.b,.door-fig').forEach(function(f,i){f.style.setProperty('--rot',rots[i%rots.length]+'deg');});
  // Fluorescente al entrar en cada sección
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('encendido');io.unobserve(e.target);}});},{threshold:.6});
    document.querySelectorAll('.sec-head').forEach(function(h){io.observe(h);});
  }
  // Apariciones esporádicas de enemigos del juego en los márgenes + botón para invocarlas
  var activas=[],pool=null;
  function analiza(im){try{var w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.drawImage(im,0,0);
      var d=x.getImageData(0,0,w,h).data,vac=0,tot=0,minx=w,maxx=0,miny=h,maxy=0,X,Y;
      for(Y=0;Y<h;Y++)for(X=0;X<w;X++){var a=d[(Y*w+X)*4+3];tot++;if(a<16){vac++;continue;}if(X<minx)minx=X;if(X>maxx)maxx=X;if(Y<miny)miny=Y;if(Y>maxy)maxy=Y;}
      var esq=[0,(w-1)*4,((h-1)*w)*4,((h-1)*w+w-1)*4].every(function(p){return d[p+3]<16;});
      if(!esq||vac/tot<.25)return null;
      var bw=maxx-minx+1,bh=maxy-miny+1,base=0,banda=Math.max(2,Math.round(bh*.12));
      for(Y=maxy-banda+1;Y<=maxy;Y++)for(X=minx;X<=maxx;X++)if(d[(Y*w+X)*4+3]>=16)base++;
      var lleno=base/(bw*banda);
      return {bw:bw,bh:bh,modo:(lleno>.3||bw/bh>1.35)?'abajo':'lado'};}catch(e){return null;}}
  // Para forzar el lado de un enemigo concreto: 'Nombre':'abajo' o 'Nombre':'lado'
  // Ajustes por enemigo: quitar, modo ('abajo'/'lado'), girar en cada lado y cuánto asoman (0 = mucho, 1 = poco)
  var AJUSTES={
    'Hideface':{modo:'abajo'},
    'Leg Knotworm':{quitar:1},'Rotten Tooth':{quitar:1},'Landmite':{quitar:1},'Hand Grenade':{quitar:1},
    'Rat':{quitar:1},'Rapscallion':{quitar:1},'Hollow Husk':{quitar:1},
    'Worm Foot':{modo:'lado'},
    'Furnace Tick':{modo:'lado',giraIzq:true,giraDer:false},
    'Small Tick':{giraIzq:true,giraDer:false},
    'Jon':{giraIzq:false,giraDer:true},
    'Grasper':{asoma:.6},
    'Leg Mutant':{quitar:1},
    'Hand Mutant':{asoma:.6},
    'Head Mutant':{modo:'lado',asoma:.9}
  };
  var LADOS={};
  function cargaPool(){if(pool)return pool;var vistos={};pool=[];
    document.querySelectorAll('#enemigos img.eimg, #enemigos .eimg img, #enemigos img').forEach(function(im){
      if(!im.src||vistos[im.src]||!im.naturalWidth||Math.max(im.naturalWidth,im.naturalHeight)<100||im.closest('.sec-head')||im.closest('figure'))return;vistos[im.src]=1;var aj=AJUSTES[im.alt]||{};if(aj.quitar)return;var an=analiza(im);if(!an)return;pool.push({src:im.src,w:im.naturalWidth,h:im.naturalHeight,alt:im.alt||'',modo:(aj.modo||an.modo),aj:aj});});
    return pool;}
  function margen(){var page=document.querySelector('.page'),r=page?page.getBoundingClientRect():{left:innerWidth/2-440,right:innerWidth/2+440};return{izq:r.left,der:innerWidth-r.right};}
  function aparece(izq,forzar){
    var lista=cargaPool();if(!lista.length)return false;
    var usados=activas.map(function(a){return a.src;}),e,t=0;do{e=lista[Math.floor(Math.random()*lista.length)];}while(usados.indexOf(e.src)>=0&&t++<20);
    var m=margen(),hueco=izq?m.izq:m.der,esc=Math.min(2,Math.max(1,Math.round(190/Math.max(e.w,e.h))));
    while(esc>1&&e.w*esc>hueco-24)esc--;
    var w=e.w*esc,h=e.h*esc,modo=e.modo;
    if(!forzar&&modo==='abajo'&&w>hueco-16)return false;
    if(!forzar&&modo==='lado'&&w*.6>hueco)return false;
    var aj=e.aj||{},gira;
    if(izq&&aj.giraIzq!==undefined)gira=aj.giraIzq;else if(!izq&&aj.giraDer!==undefined)gira=aj.giraDer;
    else gira=modo==='lado'?!izq:Math.random()<.5;
    var esp=gira?' scaleX(-1)':'',asoma=aj.asoma||0;
    var im=document.createElement('img');im.src=e.src;im.alt='';im.setAttribute('aria-hidden','true');im.className='aparicion';
    im.style.width=w+'px';im.style.height=h+'px';
    if(modo==='abajo'){im.style.bottom='0';var off=Math.max(6,(hueco-w)/2+(Math.random()-.5)*Math.max(0,hueco-w-20));if(izq)im.style.left=off+'px';else im.style.right=off+'px';
      im.style.setProperty('--fuera','translateY(105%)'+esp);im.style.setProperty('--dentro','translateY('+(6+asoma*40+Math.random()*(16-asoma*10))+'%)'+esp);}
    else{im.style.top=Math.round(90+Math.random()*Math.max(10,innerHeight-h-140))+'px';if(izq)im.style.left='0';else im.style.right='0';
      var dentro=(20+asoma*38+Math.random()*(22-asoma*14)).toFixed(0);
      im.style.setProperty('--fuera',(izq?'translateX(-105%)':'translateX(105%)')+esp);im.style.setProperty('--dentro',(izq?'translateX(-'+dentro+'%)':'translateX('+dentro+'%)')+esp);}
    document.body.appendChild(im);
    var a={im:im,src:e.src};activas.push(a);
    im.addEventListener('click',function(){retira(a);});
    requestAnimationFrame(function(){requestAnimationFrame(function(){im.classList.add('dentro');});});
    a.timer=setTimeout(function(){retira(a);},3800+Math.random()*2500);return true;}
  function retira(a){if(a.fuera)return;a.fuera=true;clearTimeout(a.timer);a.im.classList.remove('dentro');a.im.classList.add('saliendo');
    setTimeout(function(){a.im.remove();activas=activas.filter(function(x){return x!==a;});},900);}
  function invoca(forzar){var n=Math.random()<.25?2:1,izq=Math.random()<.5;aparece(izq,forzar);if(n===2)setTimeout(function(){aparece(!izq,forzar);},500+Math.random()*900);}
  var movil=matchMedia('(hover: none), (max-width: 760px)').matches,auto=true;try{auto=localStorage.getItem('lo-apariciones')!=='no';}catch(err){}
  function programa(primera){setTimeout(function(){if(auto&&!movil&&!reduce&&!document.hidden&&!activas.length)invoca(false);programa(false);},primera?(25000+Math.random()*20000):(55000+Math.random()*65000));}
  programa(true);
  document.addEventListener('mousemove',function(ev){activas.forEach(function(a){var r=a.im.getBoundingClientRect();
    if(ev.clientX>r.left-60&&ev.clientX<r.right+60&&ev.clientY>r.top-60&&ev.clientY<r.bottom+60&&!a.forzada)retira(a);});},{passive:true});
  // Botón en la barra de arriba
  var nav=document.getElementById('nav');
  if(nav&&!document.getElementById('btn-aparicion')){var b=document.createElement('button');b.id='btn-aparicion';b.type='button';b.title='Hacer que aparezca algo en los márgenes';
    b.innerHTML='Mirar fuera';
    b.addEventListener('click',function(){activas.slice().forEach(retira);setTimeout(function(){var n0=activas.length;invoca(true);activas.forEach(function(a){a.forzada=true;});},activas.length?400:0);});
    nav.appendChild(b);
    if(!movil){var t=document.createElement('button');t.id='btn-auto';t.type='button';
      var pinta=function(){t.textContent=auto?'Aleatorio: sí':'Aleatorio: no';t.setAttribute('aria-pressed',auto?'true':'false');t.title=auto?'Los enemigos aparecen solos de vez en cuando. Pulsa para desactivarlo.':'Los enemigos solo aparecen con el botón. Pulsa para activarlo.';t.classList.toggle('apagado',!auto);};
      t.addEventListener('click',function(){auto=!auto;try{localStorage.setItem('lo-apariciones',auto?'si':'no');}catch(err){}pinta();if(!auto)activas.slice().forEach(retira);});
      pinta();nav.insertBefore(t,b);}}
})();
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var P=3; // tamaño de cada píxel en pantalla

  // ── Paleta de pixel-art (estilo DB32, como los sprites del juego) ──
  var C={
    neg:[20,12,28],out:[0,0,0],
    noche:[34,32,52],noche2:[34,30,63],morado:[69,40,60],morado2:[61,32,78],violeta:[118,66,138],azulosc:[63,63,116],
    hueso:[238,195,154],hueso2:[217,160,102],blanco:[255,244,232],esclera:[238,226,214],esclera2:[203,186,178],
    sangre:[172,50,50],sangre2:[129,10,0],carne:[217,87,99],rosa:[215,123,186],burdeos:[69,40,60],
    ambar:[223,113,38],naranja:[217,160,102],amarillo:[251,242,54],verde:[106,190,48],azul:[91,110,225]
  };

  function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

  // ── Marcas de días: 1 en el apartamento 01, 20 en el 20 ──
  function rayas(n,seed){
    var r=rng(seed*97+13),g=Math.ceil(n/5),W=g*40,out='';
    for(var k=0;k<g;k++){
      var c=Math.min(5,n-k*5),x0=k*40+4,i,l='';
      for(i=0;i<Math.min(c,4);i++){
        var x=x0+i*6.5+(r()-.5)*1.6,y1=4+r()*2.5,y2=28+r()*2.5,dx=(r()-.5)*2.2;
        l+='M'+x.toFixed(1)+' '+y1.toFixed(1)+'L'+(x+dx).toFixed(1)+' '+y2.toFixed(1);
      }
      if(c===5)l+='M'+(x0-4)+' '+(23+r()*3).toFixed(1)+'L'+(x0+26)+' '+(9+r()*3).toFixed(1);
      out+=l;
    }
    var svg="<svg xmlns='http://www.w3.org/2000/svg' width='"+W+"' height='34' viewBox='-2 0 "+(W+2)+" 34'>"+
      "<path d='"+out+"' stroke='#000' stroke-width='3.4' stroke-linecap='round' fill='none' opacity='.6' transform='translate(1 1)'/>"+
      "<path d='"+out+"' stroke='#e6dcc6' stroke-width='2.2' stroke-linecap='round' fill='none'/></svg>";
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  document.querySelectorAll('section').forEach(function(s,i){s.style.setProperty('--rayas',rayas(i+1,i+1));});

  // ── Temas: solo ojos, dientes y carne ──
  var mapa={resumen:'ojos',tiradas:'ojos',npcs:'ojos',ficha:'pintura',
    combate:'dientes',enemigos:'dientes',estados:'carne',estres:'alcantarillas',energia:'fuego',
    clases:'cosmos',progresion:'cosmos',tiempo:'hongos',armas:'trinchera',simulador:'parking',armaduras:'hilo',
    objetos:'sanidad',crafteo:'moho',inventario:'agua',fallout:'artropodo',loot:'ratas',
    glosario:'pintura',reglas:'trinchera',historia:'cosmos',zonas:'alcantarillas',eventos:'fuego',vecinos:'carne',encuentros:'dientes'};

  var cabeceras=[],visibles=new Set(),mx=innerWidth/2,my=innerHeight/2;

  function zonasLibres(h,W,H){
    var hr=h.getBoundingClientRect(),z=[];
    var rs=[];h.querySelectorAll('h2').forEach(function(e){var rg=document.createRange();rg.selectNodeContents(e);Array.prototype.forEach.call(rg.getClientRects(),function(q){rs.push(q);});});
    h.querySelectorAll('.to-index,.h-ico').forEach(function(e){rs.push(e.getBoundingClientRect());});
    rs.forEach(function(r){if(!r.width)return;
      z.push([(r.left-hr.left)/P-3,(r.top-hr.top)/P-2,(r.right-hr.left)/P+3,(r.bottom-hr.top)/P+2]);});
    z.push([0,0,52,6]); // placa del apartamento
    return z;
  }
  function choca(z,x,y,a,b){for(var i=0;i<z.length;i++){var q=z[i];if(x+a>q[0]&&x-a<q[2]&&y+b>q[1]&&y-b<q[3])return true;}return false;}
  function dist(z,x,y){var d=1e9;z.forEach(function(q){var dx=Math.max(q[0]-x,0,x-q[2]),dy=Math.max(q[1]-y,0,y-q[3]);d=Math.min(d,Math.hypot(dx,dy));});return d;}

  function px(d,W,x,y,c,a){if(x<0||y<0||x>=W||y>=d.length/(4*W))return;var i=(y*W+x)*4;if(a===undefined){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];}else{d[i]=d[i]*(1-a)+c[0]*a;d[i+1]=d[i+1]*(1-a)+c[1]*a;d[i+2]=d[i+2]*(1-a)+c[2]*a;}d[i+3]=255;}
  function mezcla(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}

  // ══ OJOS ══ carne oscura y estriada llena de ojos inyectados en sangre que te siguen
  function baseOjos(o){
    var W=o.W,H=o.H,d=o.base.data,r=o.r;
    for(var y=0;y<H;y++)for(var x=0;x<W;x++){
      var v=Math.sin(y*.9+Math.sin(x*.07+y*.05)*2.2)+(r()-.5)*.5;
      var c=v>.75?C.azulosc:v>-.2?C.noche2:C.neg;
      var dd=dist(o.z,x,y);if(dd<5)c=mezcla(C.neg,c,dd/5*.6);
      px(d,W,x,y,c);
    }
  }
  function nuevosOjos(o){
    var r=o.r,lista=[],intentos=0,irises=[C.ambar,C.sangre,C.ambar,C.naranja,C.sangre,C.verde];
    while(intentos++<500&&lista.length<18){
      var a=6+Math.floor(r()*(r()<.3?10:6)),b=Math.max(2,Math.round(a*.62)),x=a+1+Math.floor(r()*(o.W-2*a-2)),y=b+1+Math.floor(r()*(o.H-2*b-2));
      if(choca(o.z,x,y,a+1,b+1))continue;
      var ok=true;lista.forEach(function(e){if(Math.abs(e.x-x)<e.a+a+2&&Math.abs(e.y-y)<e.b+b+2)ok=false;});
      if(!ok)continue;
      lista.push({x:x,y:y,a:a,b:b,iris:irises[Math.floor(r()*irises.length)],cierre:0,venas:Math.floor(r()*1e6)});
    }
    return lista;
  }
  function dibujaOjo(d,W,H,e,lx,ly){
    var a=e.a,b=e.b*(1-e.cierre),rv=rng(e.venas);
    if(b<.6){for(var x=-a;x<=a;x++)px(d,W,e.x+x,e.y,C.out);return;}
    function dentro(dx,dy){var t=dx/a;return Math.abs(dy)<=b*(1-t*t);}
    var R=Math.max(1.6,e.b*.95),ix=e.x+lx*(a-R)*.7,iy=e.y+ly*Math.max(0,b-R)*.5,pr=Math.max(.8,R*.36);
    for(var dy=-e.b-1;dy<=e.b+1;dy++)for(var dx=-a-1;dx<=a+1;dx++){
      var X=e.x+dx,Y=e.y+dy;
      if(dentro(dx,dy)){
        var borde=!dentro(dx-1,dy)||!dentro(dx+1,dy)||!dentro(dx,dy-1)||!dentro(dx,dy+1);
        if(borde){px(d,W,X,Y,C.out);continue;}
        var c=dy<-b*.45?C.esclera2:C.esclera;
        if(rv()<.11&&Math.abs(dx)>a*.45)c=C.sangre;
        var di=Math.hypot(X-ix,Y-iy);
        if(di<=R){c=di>R-1.1?mezcla(e.iris,C.out,.55):(di<R*.6?mezcla(e.iris,C.blanco,.15):e.iris);
          if(di<=pr)c=C.morado2;
          if(Math.round(X-ix)===-Math.max(1,Math.round(pr))&&Math.round(Y-iy)===-Math.max(1,Math.round(pr)))c=C.blanco;}
        px(d,W,X,Y,c);
      }else if(dentro(dx*.86,dy*.8)){px(d,W,X,Y,C.morado);}
    }
  }
  function pintaOjos(o){
    var d=o.img.data;d.set(o.base.data);
    var hr=o.h.getBoundingClientRect();
    o.ojos.forEach(function(e){
      var sx=hr.left+e.x*P,sy=hr.top+e.y*P,dx=mx-sx,dy=my-sy,n=Math.hypot(dx,dy)||1,k=Math.min(1,n/260);
      dibujaOjo(d,o.W,o.H,e,dx/n*k,dy/n*k);
    });
    o.ctx.putImageData(o.img,0,0);
  }

  // ══ DIENTES ══ encía en carne viva con hileras de dientes irregulares que muerden
  function baseDientes(o){
    var W=o.W,H=o.H,d=o.base.data,r=o.r;
    for(var y=0;y<H;y++)for(var x=0;x<W;x++){
      var n=r(),c=n<.08?C.sangre2:n<.16?C.sangre:C.burdeos;
      var dd=dist(o.z,x,y);c=mezcla(C.neg,c,Math.min(1,dd/7)*.85+.1);
      px(d,W,x,y,c);
    }
    // racimos de dientecillos en la carne, lejos del texto
    o.sueltos=[];var t=0;
    while(t++<400&&o.sueltos.length<0){var x=2+Math.floor(r()*(W-4)),y=8+Math.floor(r()*(H-16));
      if(dist(o.z,x,y)<4||y<12||y>H-14)continue;o.sueltos.push([x,y,2+Math.floor(r()*2),2+Math.floor(r()*2)]);}
    function hilera(arriba){var x=-2,l=[];while(x<W){var w=5+Math.floor(r()*4),h=4+Math.floor(r()*5);if(r()<.12){w=7;h=9+Math.floor(r()*3);}l.push({x:x,w:w,h:h,tono:r(),dy:Math.floor(r()*2)});x+=w-1+(r()<.3?1:0);}return l;}
    o.arriba=hilera(true);o.abajo=hilera(false);
  }
  function diente(d,W,H,x0,y0,w,h,abajo,tono){
    var cx=(w-1)/2;
    for(var i=0;i<w;i++){
      var t=Math.abs(i-cx)/(cx+.5),col=Math.max(2,Math.round(h*(1-t*t*t*.9)));
      for(var j=0;j<col;j++){
        var y=abajo?y0-j:y0+j,c,borde=i===0||i===w-1||j===col-1;
        if(borde)c=C.out;
        else if(j===0)c=C.carne;
        else if(i===1&&j<col-2)c=C.blanco;
        else if(i>=w-2||j>=col-2)c=C.hueso2;
        else c=tono>.75?C.hueso:C.esclera;
        
        px(d,W,x0+i,y,c);
      }
    }
  }
  function pintaDientes(o){
    var d=o.img.data,W=o.W,H=o.H,m=Math.round(o.mordida);d.set(o.base.data);
    for(var x=0;x<W;x++){for(var g=0;g<4;g++){var gc=g===0?C.sangre2:g===3?C.rosa:g===2?C.carne:C.sangre;px(d,W,x,g+m,gc);px(d,W,x,H-1-g-m,gc);}
      for(var g2=0;g2<m;g2++){px(d,W,x,g2,C.sangre2);px(d,W,x,H-1-g2,C.sangre2);}}
    o.arriba.forEach(function(t){diente(d,W,H,t.x,4+m+t.dy,t.w,t.h,false,t.tono);});
    o.abajo.forEach(function(t){diente(d,W,H,t.x,H-5-m-t.dy,t.w,t.h,true,t.tono);});
    o.sueltos.forEach(function(s){for(var i=0;i<s[2]+2;i++)for(var j=0;j<s[3]+2;j++)px(d,W,s[0]+i-1,s[1]+j-1,(i===0||j===0||i===s[2]+1||j===s[3]+1)?C.out:(j===1?C.carne:C.blanco));});
    o.ctx.putImageData(o.img,0,0);
  }
  function muerde(o){
    if(reduce||o.mordiendo)return;o.mordiendo=true;var f=0,seq=[0,2,4,5,4,2,0,1,3,4,3,1,0];
    var iv=setInterval(function(){o.mordida=seq[f++];pintaDientes(o);if(f>=seq.length){clearInterval(iv);o.mordiendo=false;}},55);
  }

  // ══ CARNE ══ masa encefálica, venas y bultos con ojillos que laten
  function baseCarne(o){
    var W=o.W,H=o.H,d=o.base.data,r=o.r,f1=r()*10,f2=r()*10;
    for(var y=0;y<H;y++)for(var x=0;x<W;x++){
      var v=Math.sin(x*.32+Math.sin(y*.41+f1)*2.4+Math.sin((x+y)*.11+f2)*1.6)*Math.cos(y*.28+Math.sin(x*.17)*1.8);
      var c=v>.7?C.rosa:v>.4?C.carne:v>.05?C.sangre:v>-.25?C.sangre2:C.burdeos;if(c===C.rosa)c=mezcla(C.carne,C.rosa,.45);
      if(r()<.03)c=C.sangre2;
      var dd=dist(o.z,x,y);c=mezcla(C.neg,c,Math.min(1,dd/8)*.75+.05);
      px(d,W,x,y,c);
    }
    // venas azules y rojas que salen de los bordes
    for(var k=0;k<7;k++){
      var x=r()<.5?r()*W*.2:W-r()*W*.2,y=r()*H,ang=r()*6.28,col=r()<.55?C.azul:C.sangre2,len=20+r()*40;
      for(var s=0;s<len;s++){ang+=(r()-.5)*.7;x+=Math.cos(ang);y+=Math.sin(ang)*.7;
        if(dist(o.z,x,y)<3)break;px(d,W,Math.round(x),Math.round(y),col);
        if(r()<.08){px(d,W,Math.round(x)+1,Math.round(y),col);}}
    }
    // bultos con ojillos (como órganos que miran)
    o.ojillos=[];var t=0;
    while(t++<300&&o.ojillos.length<7){var ox=3+Math.floor(r()*(W-6)),oy=3+Math.floor(r()*(H-6));
      if(dist(o.z,ox,oy)<6)continue;o.ojillos.push([ox,oy]);}
  }
  function pintaCarne(o){
    var d=o.img.data,W=o.W;d.set(o.base.data);
    o.ojillos.forEach(function(e,i){
      var cerrado=o.parp===i;
      [[-1,0],[1,0]].forEach(function(s){var x=e[0]+s[0]*2,y=e[1];
        if(cerrado){px(d,W,x-1,y,C.out);px(d,W,x,y,C.out);px(d,W,x+1,y,C.out);return;}
        px(d,W,x-1,y,C.out);px(d,W,x+1,y,C.out);px(d,W,x,y-1,C.out);px(d,W,x,y+1,C.out);px(d,W,x,y,C.blanco);
      });
    });
    o.ctx.putImageData(o.img,0,0);
  }

  // ═══════════ TEMAS NUEVOS ═══════════
  var K={
    vacio:[10,9,22],navy:[34,32,52],indigo:[63,63,116],azulm:[48,96,130],azulc:[99,155,255],cian:[95,205,228],hielo:[203,219,252],
    estrella:[251,242,54],blanco:[255,255,255],
    musgo0:[18,24,14],musgo1:[32,44,22],musgo2:[75,105,47],musgo3:[106,190,48],musgo4:[153,229,80],hiedra:[55,80,40],
    marron:[102,57,49],marron2:[143,86,59],gris:[132,126,135],gris2:[89,86,82],gris3:[105,106,106],gris4:[155,173,183],
    rosa:[215,123,186],petalo:[238,238,232]
  };
  function prepDZ(o){o.dz=new Float32Array(o.W*o.H);for(var y=0;y<o.H;y++)for(var x=0;x<o.W;x++)o.dz[y*o.W+x]=dist(o.z,x,y);}
  function osc(o,x,y){var v=o.dz[(y|0)*o.W+(x|0)];return v===undefined?1:Math.min(1,v/7);}
  function pon(o,d,x,y,c,a){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=o.W||y>=o.H)return;var f=osc(o,x,y);if(f<.25)return;px(d,o.W,x,y,mezcla(C.neg,c,f*.9+.1),a);}
  function sitioLibre(o,r,min){for(var t=0;t<300;t++){var x=2+Math.floor(r()*(o.W-4)),y=2+Math.floor(r()*(o.H-4));if(o.dz[y*o.W+x]>min)return[x,y];}return null;}

  // ── COSMOS: vacío estrellado, tentáculos con luces azules y una estrella que late ──
  var Cosmos={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,nx=r()<.5?W*.15:W*.85,ny=H*.3;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){var c=K.vacio,n=Math.hypot((x-nx)/(W*.18),(y-ny)/(H*.9))+(r()-.5)*.35;
        if(n<1){var v=Math.sin(x*.3+y*.5)+Math.sin(x*.11-y*.7);c=v>1?K.azulm:v>.2?K.indigo:v>-.6?[118,66,138]:K.navy;c=mezcla(K.vacio,c,(1-n)*.75);}
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.9+.1));}
      o.estrellas=[];for(var k=0;k<W*H/60;k++)o.estrellas.push([Math.floor(r()*W),Math.floor(r()*H),r()*6.28,r()<.15]);
      o.tent=[];var tries=0;while(o.tent.length<6&&tries++<400){var tx=r()*W;if(o.dz[Math.floor(H/2)*W+Math.floor(tx)]<10)continue;var arriba=o.tent.length%2===0;
        o.tent.push({x:tx,y:arriba?-2:H+2,ang:(arriba?1:-1)*Math.PI/2+(r()-.5)*.8,len:18+r()*26,curl:(r()<.5?1:-1)*(.06+r()*.08),fase:r()*6.28,grosor:3+r()*2.5});}
      o.sol=sitioLibre(o,r,14)||[W*.8,H/2];o.tt=0;},
    pinta:function(o){var d=o.img.data,t=o.tt;d.set(o.base.data);
      o.estrellas.forEach(function(s){var b=(Math.sin(t*.7+s[2])+1)/2;if(b>.35)pon(o,d,s[0],s[1],s[3]?K.estrella:(b>.8?K.blanco:K.hielo),b);});
      o.tent.forEach(function(te){var x=te.x,y=te.y,a=te.ang,pts=[];
        for(var i=0;i<te.len;i++){a+=te.curl+Math.sin(t*.35+te.fase+i*.12)*.045;x+=Math.cos(a);y+=Math.sin(a);pts.push([x,y,Math.max(1,te.grosor*(1-i/te.len))]);}
        pts.forEach(function(p){var w=p[2];for(var dy=-w;dy<=w;dy++)for(var dx=-w;dx<=w;dx++){var q=Math.hypot(dx,dy);if(q<=w)pon(o,d,p[0]+dx,p[1]+dy,(q>w-.6&&w>1.8)?C.out:(dy<-w*.3?[112,100,176]:[78,70,138]));}});
        pts.forEach(function(p,i){if(i%3===0&&i>2&&(Math.sin(t*1.3+i)>-.4))pon(o,d,p[0],p[1]-(p[2]>2?1:0),i%9===0?C.ambar:K.azulc);});});
      var sx=o.sol[0],sy=o.sol[1],L=4+Math.round((Math.sin(t*1.1)+1)*2.5);
      for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var q=Math.hypot(dx,dy);if(q<=4)pon(o,d,sx+dx,sy+dy,q<1.6?K.blanco:q<2.8?K.estrella:C.ambar,q<2.8?1:.55);}
      for(var i=4;i<4+L;i++){var c=i<6?K.estrella:C.ambar;pon(o,d,sx+i,sy,c);pon(o,d,sx-i,sy,c);pon(o,d,sx,sy+i,c);pon(o,d,sx,sy-i,c);}
      for(var j=3;j<5;j++){pon(o,d,sx+j,sy+j,C.ambar,.7);pon(o,d,sx-j,sy-j,C.ambar,.7);pon(o,d,sx+j,sy-j,C.ambar,.7);pon(o,d,sx-j,sy+j,C.ambar,.7);}
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.tt+=.25;this.pinta(o);}
  };

  // ── MOHO Y VEGETACIÓN: limo verde que gotea, hiedra y una flor pálida ──
  var Moho={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,i;
      o.borde=[];for(var x=0;x<W;x++){o.borde.push([3+Math.round(Math.sin(x*.21)*1.5+Math.sin(x*.07)*2+r()*1.5),3+Math.round(Math.sin(x*.17+2)*1.5+r()*2)]);}
      for(var y=0;y<H;y++)for(x=0;x<W;x++){var n=r(),c=n<.1?K.musgo1:n<.5?[24,30,18]:K.musgo0,bt=o.borde[x];
        if(y<bt[0]+2||y>H-bt[1]-3){var v=Math.sin(x*.9+y*1.3)+r()*.8;c=v>1.2?K.musgo4:v>.4?K.musgo3:K.musgo2;}
        if(y===bt[0]+2||y===H-bt[1]-3)c=C.out;
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.9+.1));}
      // hiedra en los laterales
      for(i=0;i<16;i++){var lx=r()<.5?2+r()*W*.12:W-2-r()*W*.12,ly=6+r()*(H-12);this.hoja(o,d,lx,ly,r()<.5?-1:1);}
      o.flores=[];
      o.gotas=[];for(i=0;i<Math.max(6,W/14);i++){var gx=Math.floor(r()*W);o.gotas.push({x:gx,y0:o.borde[gx][0]+2,l:r()*6,max:4+r()*10,v:.08+r()*.2,cae:-1});}},
    hoja:function(o,d,x,y,s){for(var j=-3;j<=3;j++){var w=Math.round(3-Math.abs(j)*.8);for(var i=-w;i<=w;i++){var c=Math.abs(i)===w?C.out:(i===0?K.musgo2:K.hiedra);pon(o,d,x+i+j*s*.4,y+j,c);}}},
    pinta:function(o){var d=o.img.data,W=o.W;d.set(o.base.data);
      o.flores.forEach(function(f){var x=f[0],y=f[1];for(var k=0;k<6;k++){var a=k/6*6.28+.3,px2=x+Math.cos(a)*3,py=y+Math.sin(a)*2.4;
        for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)pon(o,d,px2+dx,py+dy,Math.abs(dx)+Math.abs(dy)===2?C.out:K.petalo);}
        pon(o,d,x,y,C.carne);pon(o,d,x+1,y,C.rosa);pon(o,d,x,y+1,C.sangre);
        for(var t=3;t<9;t++)pon(o,d,x+(t>5?1:0),y+t,K.musgo2);});
      o.gotas.forEach(function(g){var L=Math.round(g.l);
        for(var k=0;k<L;k++){pon(o,d,g.x,g.y0+k,k%3===0?K.musgo4:K.musgo3);}
        pon(o,d,g.x,g.y0+L,K.musgo4);pon(o,d,g.x+1,g.y0+L,K.musgo3);pon(o,d,g.x-1,g.y0+L,K.musgo2);
        if(g.cae>=0){pon(o,d,g.x,g.cae,K.musgo4);pon(o,d,g.x,g.cae+1,K.musgo3);}});
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){var H=o.H;o.gotas.forEach(function(g){g.l+=g.v;if(g.l>g.max){g.cae=g.y0+g.l;g.l=1;}if(g.cae>=0){g.cae+=1.6;if(g.cae>H)g.cae=-1;}});this.pinta(o);}
  };

  // ── RATAS: pelaje negro lleno de ojillos rojos; de vez en cuando cruza una rata ──
  var Ratas={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++)px(d,W,x,y,mezcla(C.neg,r()<.5?[14,9,20]:[20,12,28],osc(o,x,y)*.9+.1));
      for(var k=0;k<W*H/16;k++){var x0=r()*W,y0=r()*H,len=2+r()*3,dx=r()<.5?.5:-.5,c=r()<.06?K.marron:r()<.35?[40,26,46]:[30,26,44];
        for(var i=0;i<len;i++)pon(o,d,x0+dx*i,y0-i,c);}
      for(var x2=0;x2<W;x2+=2){var h=1+Math.floor(r()*4);for(var j=0;j<h;j++){px(d,W,x2+(j>1?1:0),j,C.out);px(d,W,x2-(j>1?1:0),H-1-j,C.out);}}
      o.pares=[];for(var p=0;p<W*H/230;p++){var s=sitioLibre(o,r,4);if(s)o.pares.push({x:s[0],y:s[1],on:r()<.7,brillo:r()<.3});}
      o.rata=null;o.espera=20+Math.floor(r()*40);},
    sprite:function(o,d,x,y,dir,f){
      var cuerpo=[[1,0,8],[0,1,10],[0,2,10],[1,3,8]];
      cuerpo.forEach(function(c){for(var i=0;i<c[2];i++)pon(o,d,x+dir*(c[0]+i-5),y+c[1],(i===0||i===c[2]-1)?C.out:(c[1]===0?C.morado:K.navy));});
      pon(o,d,x+dir*5,y-1,C.morado);pon(o,d,x+dir*4,y-1,C.out);           // oreja
      pon(o,d,x+dir*6,y+1,C.sangre);pon(o,d,x+dir*7,y+2,C.carne);        // ojo y hocico
      for(var t=0;t<7;t++)pon(o,d,x-dir*(6+t),y+2+Math.round(Math.sin(t*.9+f)*1.2),K.marron2);  // cola
      var p=f%2<1;pon(o,d,x+dir*(p?3:2),y+4,C.out);pon(o,d,x-dir*(p?2:3),y+4,C.out);},
    pinta:function(o){var d=o.img.data;d.set(o.base.data);
      o.pares.forEach(function(e){if(!e.on)return;var c=e.brillo?C.carne:C.sangre;pon(o,d,e.x,e.y,c);pon(o,d,e.x+3,e.y,c);if(e.brillo){pon(o,d,e.x,e.y-1,C.sangre2,.6);pon(o,d,e.x+3,e.y-1,C.sangre2,.6);}});
      if(o.rata)this.sprite(o,d,o.rata.x,o.H-7,o.rata.dir,o.rata.f);
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.pares.forEach(function(e){if(Math.random()<.025)e.on=!e.on;});
      if(!o.rata&&--o.espera<0){var dir=Math.random()<.5?1:-1;o.rata={dir:dir,x:dir>0?-14:o.W+14,f:0};}
      if(o.rata){o.rata.x+=o.rata.dir*2.2;o.rata.f+=1;if(o.rata.x<-20||o.rata.x>o.W+20){o.rata=null;o.espera=50+Math.floor(Math.random()*90);}}
      this.pinta(o);}
  };

  // ── AGUA Y MAR: superficie con olas, burbujas, una aleta y el señuelo de un rape ──
  var Agua={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){var t=y/H,c=t<.35?K.azulm:t<.7?K.indigo:K.navy;
        if(((x+Math.floor(y/2))%5===0)&&r()<.5)c=mezcla(c,K.navy,.5);
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.9+.1));}
      for(var k=0;k<8;k++){var x0=r()*W;for(var i=0;i<12;i++)pon(o,d,x0+Math.sin(i*.8)*2,H-1-i,K.hiedra);}
      o.burbujas=[];for(var b=0;b<W/9;b++)o.burbujas.push({x:r()*W,y:r()*H,v:.2+r()*.5,s:r()<.3?2:1,f:r()*6});
      o.senuelo=sitioLibre(o,r,12)||[W*.75,H*.6];o.tt=0;o.aleta=-30;},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H,t=o.tt;d.set(o.base.data);
      for(var x=0;x<W;x++){var h=3+Math.round(Math.sin(x*.18+t)*1.3+Math.sin(x*.05-t*.6));
        for(var y=0;y<h;y++)px(d,W,x,y,y===h-1?K.hielo:(y===h-2?K.cian:K.azulc));
        if(Math.sin(x*.4+y+t*2)>.92)pon(o,d,x,h+2,K.cian,.6);}
      if(o.aleta>-20){var ax=Math.round(o.aleta);for(var j=0;j<7;j++)for(var i=0;i<7-j;i++){var yy=4-j;px(d,W,ax+i+Math.floor(j/2),yy,i===0||i===6-j?C.out:K.gris);}}
      o.burbujas.forEach(function(b){var bx=b.x+Math.sin(t+b.f)*1.2;if(b.s===1)pon(o,d,bx,b.y,K.hielo,.8);else{pon(o,d,bx,b.y-1,K.hielo);pon(o,d,bx-1,b.y,K.hielo);pon(o,d,bx+1,b.y,K.cian);pon(o,d,bx,b.y+1,K.cian);}});
      var sx=o.senuelo[0]+Math.sin(t*.5)*3,sy=o.senuelo[1]+Math.cos(t*.4)*1.5;
      for(var k=0;k<14;k++){var q=k/14;pon(o,d,sx-(1-q)*10+Math.sin(q*3)*2,sy-(1-q)*(sy-4),K.gris2);}
      var g=2.5+Math.sin(t*1.4)*.9;for(var dy=-5;dy<=5;dy++)for(var dx=-5;dx<=5;dx++){var r2=Math.hypot(dx,dy);if(r2<g+2)pon(o,d,sx+dx,sy+dy,r2<1.2?C.blanco:r2<g?K.estrella:K.cian,r2<g?1:.35);}
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.tt+=.18;o.burbujas.forEach(function(b){b.y-=b.v;if(b.y<5){b.y=o.H;b.x=Math.random()*o.W;}});
      if(o.aleta>-20){o.aleta+=1.1;if(o.aleta>o.W+10)o.aleta=-30;}else if(Math.random()<.012)o.aleta=-8;
      this.pinta(o);}
  };

  // ── HILO Y CAZA: pieles de animales cosidas, astas y una aguja que va cosiendo ──
  var Hilo={
    pieles:[[[132,126,135],[105,106,106]],[[143,86,59],[102,57,49]],[[102,57,49],[69,40,60]],[[89,86,82],[63,63,74]],[[143,86,59],[217,160,102]]],
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,self=this,pts=[],x,y;
      for(var k=0;k<Math.max(6,W*H/260);k++)pts.push([r()*W,r()*H,Math.floor(r()*self.pieles.length)]);
      o.celda=new Int16Array(W*H);
      for(y=0;y<H;y++)for(x=0;x<W;x++){var best=1e9,id=0;for(var p=0;p<pts.length;p++){var dd=(pts[p][0]-x)*(pts[p][0]-x)+(pts[p][1]-y)*(pts[p][1]-y)*2.2;if(dd<best){best=dd;id=p;}}o.celda[y*W+x]=id;}
      o.puntadas=[];
      for(y=0;y<H;y++)for(x=0;x<W;x++){var id2=o.celda[y*W+x],pi=self.pieles[pts[id2][2]],c;
        var raya=pts[id2][2]===0||pts[id2][2]===3?Math.sin(x*.5+y*1.6+id2)>.75:((x*3+y*5+id2)%7===0);
        c=raya?pi[1]:pi[0];
        var costura=(x<W-1&&o.celda[y*W+x+1]!==id2)||(y<H-1&&o.celda[(y+1)*W+x]!==id2);
        if(costura){c=C.out;if((x*3+y*5)%11===0)o.puntadas.push([x,y]);}
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.95+.05));}
      var orden=[],rest=o.puntadas.slice(),cur=rest.shift();while(cur){orden.push(cur);var bi=-1,bd=1e9;for(var q=0;q<rest.length;q++){var dd2=Math.hypot(rest[q][0]-cur[0],rest[q][1]-cur[1]);if(dd2<bd){bd=dd2;bi=q;}}cur=bi>=0?rest.splice(bi,1)[0]:null;}o.puntadas=orden;
      // astas en las esquinas superiores
      [[6,1],[W-7,-1]].forEach(function(a){var ax=a[0],dir=a[1];
        for(var i=0;i<10;i++){var x1=ax+dir*i*1.4,y1=Math.max(0,10-i);px(d,W,Math.round(x1),y1,K.marron2);px(d,W,Math.round(x1),y1+1,C.out);
          if(i%3===1)for(var j=1;j<5;j++){px(d,W,Math.round(x1+dir*j*.3),Math.max(0,y1-j),j>2?C.ambar:K.marron2);}}});
      o.espirales=[];
      o.cosidas=o.puntadas.length;o.tt=0;},
    pinta:function(o){var d=o.img.data,t=o.tt;d.set(o.base.data);
      for(var i=0;i<o.cosidas;i++){var p=o.puntadas[i];pon(o,d,p[0]-1,p[1]-1,K.hielo);pon(o,d,p[0],p[1],C.blanco);pon(o,d,p[0]+1,p[1]+1,K.hielo);pon(o,d,p[0]+1,p[1]-1,K.gris4);pon(o,d,p[0]-1,p[1]+1,K.gris4);}
      if(o.cosidas<o.puntadas.length&&o.cosidas>0){var u=o.puntadas[o.cosidas-1],v=o.puntadas[o.cosidas],f=o.paso/4,nx=u[0]+(v[0]-u[0])*f,ny=u[1]+(v[1]-u[1])*f;
        for(var n=0;n<14;n++){var q2=n/14;pon(o,d,u[0]+(nx-u[0])*q2,u[1]+(ny-u[1])*q2+Math.sin(q2*3)*1.2,C.sangre);}
        for(var m=0;m<7;m++)pon(o,d,nx+2+m,ny-2-m,m===6?K.blanco:(m>4?K.gris4:K.hielo));pon(o,d,nx+8,ny-8,C.out);}
      o.ctx.putImageData(o.img,0,0);},
    coser:function(o){if(reduce){o.cosidas=o.puntadas.length;return;}o.cosidas=1;o.paso=0;},
    tick:function(o){if(o.cosidas>0&&o.cosidas<o.puntadas.length){o.paso=(o.paso||0)+1;if(o.paso>=4){o.paso=0;o.cosidas++;}this.pinta(o);}}
  };

  

  var K2={
    neonV:[153,229,80],verde:[106,190,48],azulE:[99,155,255],azul:[91,110,225],violeta:[118,66,138],rosa:[215,123,186],crema:[238,195,154],rojo:[172,50,50],
    oliva:[75,105,47],oliva2:[82,75,36],olivaO:[50,60,57],laton:[217,160,102],cobre:[143,86,59],
    indigo:[63,63,116],indigo2:[45,42,88],una:[132,126,135],una2:[203,219,252],
    baldosa:[155,173,183],junta:[89,86,82],amar:[251,242,54],
    quitina:[102,57,49],quitina2:[69,40,60],quitinaL:[143,86,59],
    seta:[203,219,252],seta2:[155,173,183],seta3:[105,106,106]
  };
  function bulto(o,d,x,y,rad,c,borde){for(var dy=-rad;dy<=rad;dy++)for(var dx=-rad;dx<=rad;dx++){var q=Math.hypot(dx,dy);if(q<=rad)pon(o,d,x+dx,y+dy,q>rad-1&&borde?C.out:c);}}

  // ── PINTURA: pintura neón que chorrea, con ojos redondos asomando ──
  var Pintura={
    cols:[K2.neonV,K2.verde,K2.azulE,K2.azul,K2.violeta,K2.rosa,K2.crema,K2.rojo],
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,self=this,x,y;
      for(y=0;y<H;y++)for(x=0;x<W;x++)px(d,W,x,y,mezcla(C.neg,[20,12,28],1));
      o.seg=[];x=0;while(x<W){var w=4+Math.floor(r()*9);o.seg.push({x:x,w:w,c:self.cols[Math.floor(r()*self.cols.length)],h:3+Math.floor(r()*5),hb:2+Math.floor(r()*5)});x+=w;}
      o.seg.forEach(function(s){for(var i=0;i<s.w;i++){var hh=s.h+Math.round(Math.sin(i*.9)*1.2),hb=s.hb+Math.round(Math.cos(i*.7));
        for(var j=0;j<hh;j++)pon(o,d,s.x+i,j,j===hh-1?mezcla(s.c,C.out,.55):(i===1?mezcla(s.c,C.blanco,.35):(i===s.w-1?mezcla(s.c,C.out,.3):s.c)));
        for(var j2=0;j2<hb;j2++)pon(o,d,s.x+i,H-1-j2,j2===hb-1?mezcla(s.c,C.out,.55):(j2===hb-2?mezcla(s.c,C.blanco,.3):s.c));}});
      // pinceladas que trepan por los lados
      for(var k=0;k<14;k++){var sx=r()<.5?r()*W*.22:W-r()*W*.22,sy=H,a=-Math.PI/2+(r()-.5)*.9,col=self.cols[Math.floor(r()*self.cols.length)],ww=1.5+r()*1.8,len=8+r()*20;
        for(var i2=0;i2<len;i2++){a+=(r()-.5)*.35;sx+=Math.cos(a);sy+=Math.sin(a);for(var q=-ww;q<=ww;q++)pon(o,d,sx+q,sy,Math.abs(q)>ww-1?mezcla(col,C.out,.5):col);}
        bulto(o,d,sx,sy,2,col,true);}
      o.ojos=[];for(var e=0;e<4;e++){var p=sitioLibre(o,r,7);if(p)o.ojos.push({x:p[0],y:p[1],rad:3+Math.floor(r()*2),parp:0});}
      o.chorros=[];o.seg.forEach(function(s){if(r()<.75)o.chorros.push({x:s.x+1+Math.floor(r()*Math.max(1,s.w-3)),y0:s.h,col:s.c,l:r()*8,max:6+r()*20,v:.05+r()*.12,w:r()<.5?3:2});});},
    pinta:function(o){var d=o.img.data;d.set(o.base.data);
      o.chorros.forEach(function(g){var L=Math.round(g.l);for(var k=0;k<L;k++)for(var w=0;w<g.w;w++)pon(o,d,g.x+w,g.y0+k,w===0?mezcla(g.col,C.blanco,.25):(w===g.w-1?mezcla(g.col,C.out,.35):g.col));
        for(var w2=-1;w2<=g.w;w2++){pon(o,d,g.x+w2,g.y0+L,(w2<0||w2===g.w)?C.out:g.col);pon(o,d,g.x+w2,g.y0+L+1,C.out);}});
      o.ojos.forEach(function(e){if(e.parp>0){for(var i=-e.rad;i<=e.rad;i++)pon(o,d,e.x+i,e.y,C.out);return;}bulto(o,d,e.x,e.y,e.rad+.4,C.blanco,true);pon(o,d,e.x,e.y,C.out);pon(o,d,e.x+1,e.y,C.out);pon(o,d,e.x,e.y+1,C.out);pon(o,d,e.x+1,e.y+1,C.out);});
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.chorros.forEach(function(g){g.l+=g.v;if(g.l>g.max){g.l=g.max;if(Math.random()<.008)g.l=0;}});
      o.ojos.forEach(function(e){if(e.parp>0)e.parp--;else if(Math.random()<.01)e.parp=2;});this.pinta(o);}
  };

  // ── DEDOS Y FUEGO: dedos enormes que tamborilean y llamas que suben desde abajo ──
  var Fuego={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){var c=Math.sin(y*.8+Math.sin(x*.05)*3)>.6?K2.indigo2:C.noche;px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.9+.1));}
      o.dedos=[];for(var k=0;k<14&&o.dedos.length<6;k++){var dx=4+r()*(W-8);if(o.dz[Math.floor(H/2)*W+Math.floor(dx)]<9)continue;
        o.dedos.push({x:dx,arriba:o.dedos.length%2===0,w:7+Math.floor(r()*3),l:H*.38+r()*H*.25,f:o.dedos.length*1.1});}
      o.FH=Math.min(16,Math.floor(H*.45));o.fuego=new Uint8Array(W*o.FH);for(var x2=0;x2<W;x2++)o.fuego[(o.FH-1)*W+x2]=26+((Math.sin(x2*.35)+1)*6|0);o.tt=0;},
    pal:function(v){if(v<4)return null;if(v<10)return[129,10,0];if(v<16)return[172,50,50];if(v<22)return[223,113,38];if(v<29)return[251,242,54];return[255,255,220];},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H,t=o.tt,self=this;d.set(o.base.data);
      o.dedos.forEach(function(g){var ext=.72+.28*Math.max(0,Math.sin(t*1.5-g.f)),L=g.l*ext;
        for(var j=0;j<L;j++){var y=g.arriba?j:H-1-j,rest=L-j,w=g.w+((j%11)<2?1:0)-(rest<1?4:rest<2?2:rest<3?1:0);
          for(var i=-w/2;i<=w/2;i++){var edge=Math.abs(i)>w/2-1,c=edge?C.out:(i<0?[72,68,132]:K2.indigo);
            if(j%9===4&&!edge&&rest>8)c=K2.indigo2;
            if(rest<7&&!edge&&Math.abs(i)<w/2-1.4){c=rest<1.6?K.gris4:K2.una;if(i<-w/2+2.6)c=K2.una2;}
            pon(o,d,g.x+i,y,c);}}});
      for(var y2=0;y2<o.FH;y2++)for(var x=0;x<W;x++){var c2=self.pal(o.fuego[y2*W+x]);if(c2)pon(o,d,x,H-o.FH+y2,c2);}
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){var W=o.W,F=o.fuego;o.tt+=.25;for(var bx=0;bx<W;bx++)F[(o.FH-1)*W+bx]=20+(Math.random()*17|0);
      for(var y=0;y<o.FH-1;y++)for(var x=0;x<W;x++){var src=(y+1)*W+x,dec=Math.random()*6.5|0,dst=y*W+Math.min(W-1,Math.max(0,x-(dec&1)+((Math.random()<.5)?1:0)));F[dst]=Math.max(0,F[src]-dec*(1+(o.dz[(o.H-o.FH+y)*W+x]<6?2:0)));}
      this.pinta(o);}
  };

  // ── ALCANTARILLAS: ladrillo húmedo, raíces y limo colgando, y agua sucia con burbujas ──
  var Alcantarillas={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){var c=(x%9===0||y%9===0)?K2.junta:(r()<.06?K.gris:K2.baldosa);if(r()<.012)c=K2.oliva2;
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.7+.04));}
      o.flecos=[];[[.08,.2],[.75,.92]].forEach(function(rg){for(var x2=Math.floor(W*rg[0]);x2<W*rg[1];x2++)if(r()<.7)o.flecos.push({x:x2,l:6+r()*12,f:r()*6,c:r()<.5?K2.olivaO:K2.junta});});
      o.burbujas=[];for(var b=0;b<10;b++)o.burbujas.push({x:r()*W,y:H-3-r()*8,v:.1+r()*.2});o.off=0;o.tt=0;},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H,t=o.tt,f=Math.floor(o.off);d.set(o.base.data);
      o.flecos.forEach(function(m){var sw=Math.sin(t*.5+m.f)*1.4;for(var j=0;j<m.l;j++)pon(o,d,m.x+sw*j/m.l,j,j>m.l-2?C.out:m.c);});
      for(var x2=0;x2<W;x2++){var hh=3+Math.round(Math.sin(x2*.11)*1.5);for(var y2=0;y2<hh;y2++){var c2=y2===hh-1?K.azulc:K.cian;if(Math.sin(x2*.5-t*1.4+y2)>.85)c2=K.hielo;pon(o,d,x2,H-1-y2,c2);}}
      o.burbujas.forEach(function(b){pon(o,d,b.x,b.y,K.hielo);pon(o,d,b.x+1,b.y,K.cian,.6);});
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.off+=.35;o.tt+=.2;o.burbujas.forEach(function(b){b.y-=b.v;b.x+=Math.sin(o.tt+b.v*20)*.2;if(b.y<2){b.y=o.H-3;b.x=Math.random()*o.W;}});this.pinta(o);}
  };

  // ── ARTRÓPODO: caparazón segmentado y brillante, patas con manitas y antenas ──
  var Artropodo={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,SH=8;
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){var yy=y+Math.pow((x-W/2)/(W/2),2)*5+2,s=Math.floor(yy/SH),m=yy-s*SH,c;
        if(m<1)c=C.out;else if(m<2)c=mezcla(K2.quitinaL,C.hueso2,.35);else if(m<4)c=K2.quitinaL;else if(m<6.5)c=K2.quitina;else c=K2.quitina2;
        if(m>=2&&m<3&&((x+s*29)%19)<4)c=C.hueso;
        var dx=(x+s*5)%10,dm=m-4.5;if(s%2===1&&Math.abs(dm)<1.2&&dx<2){c=(dx===0&&dm<0)?C.amarillo:C.ambar;}
        if(Math.abs(x-W/2)<1&&m>1)c=mezcla(c,C.out,.5);
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.95+.05));}
      o.ojo=null;
      o.patas=[];for(var k=0;k<20&&o.patas.length<8;k++){var px0=r()*W;if(o.dz[Math.floor(H/2)*W+Math.floor(px0)]<8)continue;o.patas.push({x:px0,arriba:o.patas.length%2===0,l1:8+r()*6,l2:7+r()*7,f:r()*6,dir:r()<.5?1:-1});}
      o.tt=0;},
    linea:function(o,d,x0,y0,x1,y1,c){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(var i=0;i<=n;i++)pon(o,d,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H,t=o.tt,self=this;d.set(o.base.data);
      o.patas.forEach(function(p){var y0=p.arriba?0:H-1,s=p.arriba?1:-1,tw=Math.sin(t*1.2+p.f)*.35,a1=s*Math.PI/2+p.dir*(.7+tw),x1=p.x+Math.cos(a1)*p.l1,y1=y0+Math.sin(a1)*p.l1,a2=a1-p.dir*s*(1.3+tw*.6),x2=x1+Math.cos(a2)*p.l2,y2=y1+Math.sin(a2)*p.l2;
        [[0,K2.una2],[1,K.gris4],[-1,C.out]].forEach(function(z){self.linea(o,d,p.x+z[0],y0,x1+z[0],y1,z[1]);self.linea(o,d,x1+z[0],y1,x2+z[0],y2,z[1]);});
        pon(o,d,x1,y1,C.out);for(var f=-1;f<=1;f++)pon(o,d,x2+f+Math.cos(a2)*1.5,y2+Math.sin(a2)*1.5+(f===0?1:0),K2.una2);});
      [[W*.04,1],[W*.96,-1]].forEach(function(an){var x=an[0],y=H-1,a=-Math.PI/2+an[1]*.3;for(var i=0;i<22;i++){a+=an[1]*(.06+Math.sin(t*.8+i*.2)*.05);x+=Math.cos(a);y+=Math.sin(a)*.8;if(y<1)break;pon(o,d,x,y,K.gris2);}});
      if(o.ojo){for(var dy=-5;dy<=5;dy++)for(var dx=-8;dx<=8;dx++){var q=Math.hypot(dx/8,dy/5);if(q>1)continue;var punto=(dy%2===0)?(dx%2===0):(((dx+1)%2+2)%2===0);pon(o,d,o.ojo[0]+dx,o.ojo[1]+dy,q>.86?C.out:(punto?(Math.sin(t*1.5+dx*.6+dy*.9)>.2?C.blanco:K2.una2):[24,20,40]));}}
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.tt+=.2;this.pinta(o);}
  };

  // ── HONGOS: láminas de un sombrero gigante que gotean, setas pálidas y esporas ──
  var Hongos={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,cx=W*(r()<.5?.3:.7);
      for(var y=0;y<H;y++)for(var x=0;x<W;x++){var c=[20,16,26];
        if(y<10){var a=Math.atan2(y+30,x-cx),v=Math.sin(a*90);c=v>.6?K2.seta:v>-.2?K2.seta2:K2.seta3;if(y===9)c=C.out;}
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.85+.15));}
      for(var k=0;k<10;k++){var hx=r()<.5?r()*W*.2:W-r()*W*.2,hy=H*r(),a2=r()*6.28;for(var i=0;i<18;i++){a2+=(r()-.5)*1.1;hx+=Math.cos(a2);hy+=Math.sin(a2);pon(o,d,hx,hy,K2.seta3);}}
      var setas=0,ocup=[];for(var t=0;t<120&&setas<6;t++){var sx=Math.floor(3+r()*(W-6));var w=4+Math.floor(r()*4),hs=4+Math.floor(r()*5);
        if(o.dz[(H-4)*W+sx]<6||o.dz[(H-4)*W+Math.max(0,sx-w)]<5||o.dz[(H-4)*W+Math.min(W-1,sx+w+1)]<5)continue;
        if(ocup.some(function(q){return Math.abs(q[0]-sx)<q[1]+w+3;}))continue;ocup.push([sx,w]);setas++;for(var j=0;j<hs;j++){pon(o,d,sx,H-1-j,K2.seta);pon(o,d,sx+1,H-1-j,K2.seta2);}
        for(var cy=0;cy<4;cy++)for(var cxx=-w;cxx<=w+1;cxx++){var e=Math.abs(cxx-.5)>w-cy;if(!e)pon(o,d,sx+cxx,H-1-hs-cy,cy===0?K2.seta3:(cy===3?K2.seta2:(r()<.15?C.ambar:K2.seta)));}}
      o.gotas=[];for(var g=0;g<W/7;g++)o.gotas.push({x:Math.floor(r()*W),l:r()*5,max:3+r()*9,v:.04+r()*.08,cae:-1});
      o.esporas=[];for(var s=0;s<W/10;s++)o.esporas.push({x:r()*W,y:r()*H,v:.05+r()*.12});},
    pinta:function(o){var d=o.img.data;d.set(o.base.data);
      o.gotas.forEach(function(g){var L=Math.round(g.l);for(var k=0;k<L;k++)pon(o,d,g.x,10+k,k===L-1?K2.seta:K2.seta2);if(g.cae>0)pon(o,d,g.x,g.cae,K2.seta2);});
      o.esporas.forEach(function(s){pon(o,d,s.x,s.y,K2.seta2,.7);});
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){var H=o.H;o.gotas.forEach(function(g){g.l+=g.v;if(g.l>g.max){g.cae=10+g.l;g.l=1;}if(g.cae>0){g.cae+=1.2;if(g.cae>H)g.cae=-1;}});
      o.esporas.forEach(function(s){s.y-=s.v;s.x+=Math.sin(s.y*.3)*.15;if(s.y<10)s.y=H-1;});this.pinta(o);}
  };

  // ── TRINCHERA: tierra, sacos terreros y alambre; las bombas no se ven, pero todo tiembla ──
  var Trinchera={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,x,y;
      for(y=0;y<H;y++)for(x=0;x<W;x++){var v=y+Math.sin(x*.08)*2+Math.sin(x*.31)*.8,b=((Math.floor(v/5)%4)+4)%4,c=[[82,60,44],[69,48,38],[58,40,34],[46,32,30]][b];
        if(r()<.05)c=[38,26,24];if(r()<.008)c=K.gris2;
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.9+.1));}
      // raíces
      for(var k=0;k<8;k++){var rx=r()*W,ry=8+r()*(H-14),a=r()*6.28;for(var i=0;i<10;i++){a+=(r()-.5)*.8;rx+=Math.cos(a);ry+=Math.sin(a)*.6;pon(o,d,rx,ry,[102,72,52]);}}
      // postes de madera
      for(var p=0;p<10;p++){var tx=Math.floor(r()*W);if(o.dz[Math.floor(H/2)*W+tx]<7)continue;
        for(y=9;y<H-4;y++)for(var i2=0;i2<3;i2++)pon(o,d,tx+i2,y,i2===0||i2===2?C.out:((y%5===0)?K.marron:K.marron2));}
      // sacos terreros arriba
      for(var fila=0;fila<2;fila++)for(x=-(fila*4);x<W;x+=8){for(var dy=0;dy<4;dy++)for(var dx=0;dx<8;dx++){var e=(dx===0||dx===7||dy===3||(dy===0&&(dx<2||dx>5)));
        if(dy===0&&(dx===0||dx===7))continue;px(d,W,x+dx,fila*4+dy,e?C.out:(dy===1?[238,214,170]:dx>5?[176,140,100]:[217,186,140]));}}
      // pasarela de tablones abajo
      for(x=0;x<W;x++)for(y=H-4;y<H;y++){var c2=(y===H-4||x%11===0)?C.out:(y===H-3?K2.cobre:K.marron);px(d,W,x,y,c2);}
      o.alambre=[];for(x=0;x<W;x++)o.alambre.push(10+Math.round(Math.sin(x*.35)*1.2));
      o.tierra=[];o.espera=25+Math.floor(r()*30);o.flash=0;o.sacude=0;},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H;d.set(o.base.data);
      for(var x=0;x<W;x++){var y=o.alambre[x];pon(o,d,x,y,K.gris);if(x%6===0){pon(o,d,x,y-1,K.gris4);pon(o,d,x,y+1,K.gris4);pon(o,d,x-1,y-1,K.gris2);pon(o,d,x+1,y+1,K.gris2);}}
      o.tierra.forEach(function(p){pon(o,d,p.x,p.y,p.c);});
      if(o.flash>0){var a=o.flash*.28;for(var i=0;i<d.length;i+=4){d[i]=d[i]+(223-d[i])*a;d[i+1]=d[i+1]+(150-d[i+1])*a;d[i+2]=d[i+2]+(80-d[i+2])*a;}}
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){var W=o.W,H=o.H;
      if(--o.espera<0){o.espera=35+Math.floor(Math.random()*60);var lejos=Math.random()<.5;o.flash=lejos?.5:1;o.sacude=lejos?3:7;
        var cx=Math.random()*W;for(var k=0;k<(lejos?12:30);k++)o.tierra.push({x:cx+(Math.random()-.5)*W*.4,y:Math.random()*6,vy:Math.random()*.5,vx:(Math.random()-.5)*.6,c:Math.random()<.5?[102,72,52]:[69,48,38]});}
      o.flash=Math.max(0,o.flash-.12);
      if(o.sacude>0){o.sacude--;o.cv.style.transform='translate('+((Math.random()-.5)*o.sacude*.7).toFixed(1)+'px,'+((Math.random()-.5)*o.sacude*.5).toFixed(1)+'px)';}else o.cv.style.transform='';
      o.tierra=o.tierra.filter(function(p){p.vy+=.12;p.y+=p.vy;p.x+=p.vx;return p.y<H-4;});
      this.pinta(o);}
  };

  // ── SANIDAD (CONSERJERÍA): estantería con productos, bombilla que se balancea, cubo, cartel amarillo y algo peludo que mira ──
  var Sanidad={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,x,y,zocalo=Math.floor(H*.62),repisa=13;
      for(y=0;y<H;y++)for(x=0;x<W;x++){var c;
        if(y<zocalo)c=(x%7===0)?[44,52,50]:[50,60,57];else c=(x%6===0||(y-zocalo)%5===0)?K2.junta:((x+y)%9===0?K.gris3:K.gris2);
        if(y===zocalo)c=C.out;if(y>H-3)c=[40,36,44];
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.9+.1));}
      var cols=[K2.azul,C.sangre,K2.amar,K2.verde,K2.rosa,K.cian];
      for(x=2;x<W-2;x++){if(o.dz[repisa*W+x]<4)continue;px(d,W,x,repisa,K.marron2);px(d,W,x,repisa+1,C.out);}
      x=3;while(x<W-6){var w=3+Math.floor(r()*2),h=5+Math.floor(r()*4);var ok=o.dz[(repisa-h)*W+x]>4&&o.dz[repisa*W+x+w]>4;
        if(ok&&r()<.75){var col=cols[Math.floor(r()*cols.length)];
          for(var j=0;j<h;j++)for(var i=0;i<w;i++){var cc=(i===0||i===w-1)?C.out:(j===h-1?C.blanco:(j===Math.floor(h/2)?C.esclera:(i===1?mezcla(col,C.blanco,.3):col)));if(j===h-1&&(i===0||i===w-1))continue;px(d,W,x+i,repisa-1-j,cc);}}
        x+=w+1;}
      o.cubo=null;o.cartel=null;o.bombilla=sitioLibre(o,r,10);
      for(var t=0;t<80&&(!o.cubo||!o.cartel);t++){var bx=4+Math.floor(r()*(W-14));if(o.dz[(H-6)*W+bx]<7||o.dz[(H-6)*W+bx+9]<7)continue;if(!o.cubo)o.cubo=bx;else if(Math.abs(bx-o.cubo)>16)o.cartel=bx;}
      o.peludo=r()<.5?2:W-16;o.tt=0;o.parp=0;},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H,t=o.tt,self=this;d.set(o.base.data);
      // bombilla que se balancea
      if(o.bombilla){var bx=o.bombilla[0]+Math.sin(t*.5)*3,by=Math.min(o.bombilla[1],10),luz=o.parpadeo?0:1;
        for(var k=0;k<by;k++)pon(o,d,o.bombilla[0]+Math.sin(t*.5)*3*k/by,k,C.out);
        if(luz)for(var yy=by+2;yy<H-2;yy++){var ancho=(yy-by)*.7;for(var xx=-ancho;xx<=ancho;xx++){var X=Math.round(bx+xx);if(X<0||X>=W)continue;var f=osc(o,X,yy);if(f<.4)continue;var i=(yy*W+X)*4,a=.16*(1-(yy-by)/H);d[i]+=(251-d[i])*a;d[i+1]+=(242-d[i+1])*a;d[i+2]+=(150-d[i+2])*a;}}
        bulto(o,d,bx,by+1,2.2,luz?C.amarillo:K.gris3,true);if(luz)pon(o,d,bx-1,by,C.blanco);}
      // cubo con fregona
      if(o.cubo){var cx=o.cubo,cy=H-3;for(var j=0;j<6;j++)for(var i=0;i<9-Math.floor(j/3);i++){var X=cx+i+Math.floor(j/3)*.5,ed=i===0||i===8-Math.floor(j/3)||j===0;pon(o,d,X,cy-j,ed?C.out:(j===5?C.ambar:(i<2?mezcla(K2.amar,C.blanco,.3):K2.amar)));}
        for(var q=0;q<10;q++)pon(o,d,cx+5+q*.5,cy-6-q,K2.cobre);
        for(var m=0;m<5;m++)pon(o,d,cx+2+m,cy-6,K.gris);}
      // cartel amarillo de suelo mojado (sin texto)
      if(o.cartel){var sx=o.cartel,sy=H-3;for(var j2=0;j2<9;j2++){var half=1+j2*.45;for(var i2=-half;i2<=half;i2++){var ed2=Math.abs(i2)>half-1||j2===8;pon(o,d,sx+i2,sy-8+j2,ed2?C.out:(j2===3||j2===4?C.out:K2.amar));}}}
      // algo peludo con ojos en una esquina
      var px0=o.peludo;for(var s=0;s<14;s++){var hh=5+Math.round(Math.sin(s*1.7)*2+3),sw=Math.sin(t*.7+s)*.8;for(var j3=0;j3<hh;j3++)pon(o,d,px0+s+sw*j3/hh,H-1-j3,(s+j3)%3===0?K.gris3:K2.olivaO);}
      if(o.parp<=0){[[4,0],[9,0]].forEach(function(e){bulto(o,d,px0+e[0],H-7,1.6,C.blanco,true);pon(o,d,px0+e[0],H-7,C.out);});}
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.tt+=.2;o.parpadeo=Math.random()<.04;if(o.parp>0)o.parp--;else if(Math.random()<.02)o.parp=2;this.pinta(o);}
  };

  // ── PARKING: asfalto con plazas, manchas de aceite, pilotos traseros y conos que a veces tiemblan ──
  var Parking={
    base:function(o){var d=o.base.data,r=o.r,W=o.W,H=o.H,x,y;
      for(y=0;y<H;y++)for(x=0;x<W;x++){var c=r()<.12?[52,50,62]:(r()<.05?[30,28,36]:[40,38,48]);
        var lx=x%34;if((y>H*.4&&lx<2)||(y===Math.floor(H*.4)&&true&&x%34<2))c=[205,185,85];if(y===H-2)c=[205,185,85];
        px(d,W,x,y,mezcla(C.neg,c,osc(o,x,y)*.85+.15));}
      for(var k=0;k<5;k++){var m=sitioLibre(o,r,5);if(m)for(var dy=-2;dy<=2;dy++)for(var dx=-4;dx<=4;dx++)if(Math.hypot(dx/4,dy/2)<1)pon(o,d,m[0]+dx,m[1]+dy,[22,20,30]);}
      o.conos=[];for(var t=0;t<60&&o.conos.length<3;t++){var cx=3+Math.floor(r()*(W-6));if(o.dz[(H-6)*W+cx]<6)continue;var ok=true;o.conos.forEach(function(c2){if(Math.abs(c2-cx)<10)ok=false;});if(ok)o.conos.push(cx);}
      o.boca=null;o.tt=0;o.parp=0;},
    pinta:function(o){var d=o.img.data,W=o.W,H=o.H,t=o.tt,fase=Math.floor(t*2)%2;d.set(o.base.data);
      // conos
      o.conos.forEach(function(cx0,ci){var cx=cx0+(o.tiembla&&o.tiembla.i===ci?o.tiembla.dx:0);for(var j=0;j<8;j++){var half=.5+j*.4;for(var i=-half;i<=half;i++){var ed=Math.abs(i)>half-.9;pon(o,d,cx+i,H-10+j,ed?C.out:((j===3||j===5)?C.blanco:C.ambar));}}for(var i2=-4;i2<=4;i2++)pon(o,d,cx+i2,H-2,C.out);});

      // pilotos traseros
      [[3,1],[W-12,1]].forEach(function(p){for(var k=0;k<3;k++){var bx=p[0]+k*3,br=.6+.4*Math.max(0,Math.sin(t*1.3+k));bulto(o,d,bx+1,H-4,1.4,mezcla(C.sangre2,C.ambar,br),false);pon(o,d,bx+1,H-4,br>.8?C.amarillo:C.ambar);}});
      o.ctx.putImageData(o.img,0,0);},
    tick:function(o){o.tt+=.15;if(o.tiembla){o.tiembla.n--;o.tiembla.dx=o.tiembla.n%2?1:-1;if(o.tiembla.n<=0)o.tiembla=null;}else if(o.conos.length&&Math.random()<.025)o.tiembla={i:Math.floor(Math.random()*o.conos.length),n:8,dx:1};this.pinta(o);}
  };

  var TEMAS={cosmos:Cosmos,moho:Moho,ratas:Ratas,pintura:Pintura,agua:Agua,hilo:Hilo,trinchera:Trinchera,fuego:Fuego,sanidad:Sanidad,alcantarillas:Alcantarillas,artropodo:Artropodo,hongos:Hongos,parking:Parking};

  function monta(s,t){
    var h=s.querySelector('.sec-head');if(!h)return;
    var cv=document.createElement('canvas');cv.className='motivo-cv motivo-'+t;cv.setAttribute('aria-hidden','true');
    h.insertBefore(cv,h.firstChild);
    var o={s:s,h:h,cv:cv,t:t,ctx:cv.getContext('2d'),mordida:0,parp:-1};
    o.preparar=function(){
      o.W=Math.max(10,Math.ceil(h.clientWidth/P));o.H=Math.max(10,Math.ceil(h.clientHeight/P));
      cv.width=o.W;cv.height=o.H;o.r=rng((s.id.length*7919+o.W)|0);
      o.base=o.ctx.createImageData(o.W,o.H);o.img=o.ctx.createImageData(o.W,o.H);o.z=zonasLibres(h,o.W,o.H);
      if(t==='ojos'){baseOjos(o);o.ojos=nuevosOjos(o);pintaOjos(o);}
      if(t==='dientes'){baseDientes(o);pintaDientes(o);}
      if(t==='carne'){baseCarne(o);pintaCarne(o);}
      if(TEMAS[t]){prepDZ(o);TEMAS[t].base(o);if(t==='hilo')o.cosidas=o.yaCosido?o.puntadas.length:0;TEMAS[t].pinta(o);}
    };
    o.preparar();cabeceras.push(o);
    if(t==='dientes')h.addEventListener('mouseenter',function(){muerde(o);});
  }
  Object.keys(mapa).forEach(function(id){var s=document.getElementById(id);if(s){s.setAttribute('data-horror',mapa[id]);if(!s.querySelector('.sec-head.con-escena'))monta(s,mapa[id]);}});

  // Solo se animan las cabeceras que están en pantalla
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var o=e.target.__o;
      if(e.isIntersecting){visibles.add(o);if(o.t==='hilo'&&!o.yaCosido){o.yaCosido=true;Hilo.coser(o);}if(o.t==='dientes'&&!o.yaMordio){o.yaMordio=true;setTimeout(function(){muerde(o);},350);}}
      else visibles.delete(o);});},{threshold:.3});
    cabeceras.forEach(function(o){o.h.__o=o;io.observe(o.h);});
  }else cabeceras.forEach(function(o){visibles.add(o);});

  var pend=false;
  function mirar(){pend=false;visibles.forEach(function(o){if(o.t==='ojos')pintaOjos(o);});}
  function pedir(){if(!pend){pend=true;requestAnimationFrame(mirar);}}
  if(!reduce){
    document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;pedir();},{passive:true});
    document.addEventListener('touchstart',function(e){var t=e.touches[0];mx=t.clientX;my=t.clientY;pedir();},{passive:true});
    addEventListener('scroll',pedir,{passive:true});
    if(!matchMedia('(hover:hover)').matches){var ang=0;setInterval(function(){ang+=.9;mx=innerWidth/2+Math.cos(ang)*innerWidth*.6;my=innerHeight/2+Math.sin(ang*.7)*innerHeight*.5;pedir();},1500);}
    // parpadeos
    setInterval(function(){visibles.forEach(function(o){
      if(o.t==='ojos'&&o.ojos.length){for(var n=0;n<2;n++){var e=o.ojos[Math.floor(Math.random()*o.ojos.length)];if(e.anim)continue;e.anim=true;
        (function(e){var seq=[.5,1,1,.5,0],i=0,iv=setInterval(function(){e.cierre=seq[i++];pintaOjos(o);if(i>=seq.length){clearInterval(iv);e.anim=false;}},60);})(e);}}
      if(o.t==='carne'&&o.ojillos.length&&Math.random()<.6){o.parp=Math.floor(Math.random()*o.ojillos.length);pintaCarne(o);setTimeout(function(){o.parp=-1;pintaCarne(o);},180);}
    });},900);
  }
  if(!reduce)setInterval(function(){visibles.forEach(function(o){if(TEMAS[o.t])TEMAS[o.t].tick(o);});},90);
  else cabeceras.forEach(function(o){if(o.t==='hilo'){o.cosidas=o.puntadas.length;Hilo.pinta(o);}});
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){cabeceras.forEach(function(o){o.preparar();});},250);});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){cabeceras.forEach(function(o){o.preparar();});});
})();
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var movil=matchMedia('(hover: none), (max-width: 760px)').matches;
  function lee(k,def){try{var v=localStorage.getItem(k);return v===null?def:JSON.parse(v);}catch(e){return def;}}
  function guarda(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;}
  var nav=document.getElementById('nav');
  var LO=window.LO=window.LO||{};
  // Iconos en pixel-art (sin emojis)
  var ICO={
    lupa:['..####..','.#....#.','#......#','#......#','#......#','.#....#.','..####.#','.......##'],
    lista:['########','........','########','........','########','........','........','........'],
    nota:['....##..','....#.#.','....#..#','....#...','....#...','.####...','#####...','.###....'],
    play:['.#......','.##.....','.###....','.####...','.####...','.###....','.##.....','.#......'],
    pausa:['.##..##.','.##..##.','.##..##.','.##..##.','.##..##.','.##..##.','.##..##.','........'],
    ant:['#.....#.','#....##.','#...###.','#..####.','#..####.','#...###.','#....##.','#.....#.'],
    sig:['.#.....#','.##....#','.###...#','.####..#','.####..#','.###...#','.##....#','.#.....#'],
    alta:['...#....','..##..#.','####...#','####.#.#','####.#.#','####...#','..##..#.','...#....'],
    mudo:['...#....','..##....','####.#.#','####..#.','####..#.','####.#.#','..##....','...#....'],
    cerrar:['##....##','###..###','.######.','..####..','..####..','.######.','###..###','##....##'],
    ficha:['######..','#....##.','#.##..#.','#.....#.','#.###.#.','#.....#.','#.###.#.','#######.'],
    ojo:['........','..####..','.#....#.','#..##..#','#..##..#','.#....#.','..####..','........']
  };
  function ico(n){var f=ICO[n],r='';f.forEach(function(row,y){for(var x=0;x<row.length;x++)if(row[x]==='#')r+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>';});
    return '<svg class="lo-svg" viewBox="0 0 8 8" aria-hidden="true" shape-rendering="crispEdges" fill="currentColor">'+r+'</svg>';}
  LO.ico=ico;


  // ════════════ AUDIO (música + efectos) ════════════
  var PISTAS=[{titulo:'Safe Place',n:0},{titulo:'The Window',n:1},{titulo:'Fight',n:2},{titulo:'Iron Crown',n:3},{titulo:'Ride to Hell',n:4}];
  var ctx=null,master=null,efectosGain=null,reproductor=null,urls={};
  var aj=lee('lo-musica',{vol:.5,mute:false,idx:0,on:false});
  if(!(aj.idx>=0&&aj.idx<PISTAS.length))aj.idx=0;
  function audio(){if(ctx)return ctx;var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();
    master=ctx.createGain();master.connect(ctx.destination);efectosGain=ctx.createGain();efectosGain.connect(master);aplicaVol();return ctx;}
  function aplicaVol(){if(master)master.gain.value=aj.mute?0:aj.vol;if(reproductor){reproductor.volume=aj.vol;reproductor.muted=aj.mute;}}
  function ruido(dur){var b=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
  function golpeSordo(dest,t,fuerza){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9*fuerza,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g);g.connect(dest);o.start(t);o.stop(t+.3);
    var n=ctx.createBufferSource();n.buffer=ruido(.12);var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=900;var g2=ctx.createGain();g2.gain.setValueAtTime(.5*fuerza,t);g2.gain.exponentialRampToValueAtTime(.0001,t+.1);n.connect(f);f.connect(g2);g2.connect(dest);n.start(t);}
  // Las canciones van dentro del propio archivo; se convierten en audio solo cuando hacen falta
  function urlPista(n){if(urls[n])return urls[n];var el2=document.getElementById('lo-pista-'+n);if(!el2)return null;if(el2.getAttribute('data-src')){urls[n]=el2.getAttribute('data-src');return urls[n];}
    var b64=el2.textContent.trim(),bin=atob(b64),len=bin.length,arr=new Uint8Array(len);for(var i=0;i<len;i++)arr[i]=bin.charCodeAt(i);
    urls[n]=URL.createObjectURL(new Blob([arr],{type:'audio/mpeg'}));return urls[n];}
  function suena(){audio();var u=urlPista(PISTAS[aj.idx].n);if(!u)return;
    if(!reproductor){reproductor=new Audio();reproductor.preload='auto';reproductor.addEventListener('ended',function(){cambia(1);});}
    if(reproductor.dataset.n!==String(aj.idx)){reproductor.src=u;reproductor.dataset.n=String(aj.idx);}
    aplicaVol();reproductor.play().catch(function(){aj.on=false;pintaReproductor();});aj.on=true;guarda('lo-musica',aj);pintaReproductor();}
  function pausa(){aj.on=false;guarda('lo-musica',aj);pintaReproductor();if(reproductor)reproductor.pause();}
  function cambia(d){aj.idx=((aj.idx+d)%PISTAS.length+PISTAS.length)%PISTAS.length;guarda('lo-musica',aj);if(aj.on)suena();else pintaReproductor();}
  LO.efecto=function(fn){if(!ctx||aj.mute)return;if(ctx.state==='suspended')ctx.resume();fn(ctx,efectosGain);};

  // Reproductor
  var rep=el('div','lo-musica'+(movil?' movil':''));rep.setAttribute('aria-label','Música');
  rep.innerHTML='<button class="lm-icono" type="button" aria-label="Música" aria-expanded="false">'+ico('nota')+'</button>'+
    '<div class="lm-panel"><div class="lm-titulo"><span></span></div><div class="lm-botones">'+
    '<button type="button" class="lm-ant" aria-label="Anterior">'+ico('ant')+'</button><button type="button" class="lm-play" aria-label="Reproducir">'+ico('play')+'</button><button type="button" class="lm-sig" aria-label="Siguiente">'+ico('sig')+'</button></div>'+
    '<div class="lm-vol"><button type="button" class="lm-mute" aria-label="Silenciar">'+ico('alta')+'</button><input type="range" min="0" max="100" aria-label="Volumen"></div></div>';
  document.body.appendChild(rep);
  var rT=rep.querySelector('.lm-titulo span'),rPlay=rep.querySelector('.lm-play'),rMute=rep.querySelector('.lm-mute'),rVol=rep.querySelector('input'),rIco=rep.querySelector('.lm-icono');
  function pintaReproductor(){var p=PISTAS[aj.idx];rT.textContent=p.titulo;
    requestAnimationFrame(function(){var dif=rT.scrollWidth-rT.parentNode.clientWidth;rT.parentNode.classList.toggle('largo',dif>4);rT.style.setProperty('--mv',(-dif-6)+'px');});
    rPlay.innerHTML=ico(aj.on?'pausa':'play');rPlay.setAttribute('aria-label',aj.on?'Pausar':'Reproducir');rMute.innerHTML=ico(aj.mute||aj.vol==0?'mudo':'alta');rVol.value=Math.round(aj.vol*100);
    rIco.classList.toggle('sonando',aj.on&&!aj.mute);rep.classList.toggle('silencio',aj.mute);}
  rPlay.onclick=function(){aj.on?pausa():suena();};
  rep.querySelector('.lm-ant').onclick=function(){cambia(-1);};rep.querySelector('.lm-sig').onclick=function(){cambia(1);};
  rMute.onclick=function(){aj.mute=!aj.mute;audio();aplicaVol();guarda('lo-musica',aj);pintaReproductor();};
  rVol.oninput=function(){aj.vol=rVol.value/100;if(aj.vol>0)aj.mute=false;audio();aplicaVol();guarda('lo-musica',aj);pintaReproductor();};
  rIco.onclick=function(){var ab=!rep.classList.contains('abierto');rep.classList.toggle('abierto',ab);rIco.setAttribute('aria-expanded',ab);};
  document.addEventListener('click',function(e){if(!rep.contains(e.target))rep.classList.remove('abierto');});
  pintaReproductor();
  // Si la música estaba sonando la última vez, vuelve con la primera interacción (los navegadores no dejan sonar sin ella)
  if(aj.on){aj.on=false;var reanuda=function(){document.removeEventListener('pointerdown',reanuda,true);document.removeEventListener('keydown',reanuda,true);suena();};document.addEventListener('pointerdown',reanuda,true);document.addEventListener('keydown',reanuda,true);}
  else{var desbloq=function(){document.removeEventListener('pointerdown',desbloq,true);audio();};document.addEventListener('pointerdown',desbloq,true);}

  // ════════════ LLAMAN A LA PUERTA ════════════
  LO.llamar=function(){LO.efecto(function(c,d){var t=c.currentTime+.05;[0,.32,.62].forEach(function(dt,i){golpeSordo(d,t+dt,i===2?1:.8);});});
    if(reduce)return;document.body.classList.remove('lo-golpe');void document.body.offsetWidth;document.body.classList.add('lo-golpe');setTimeout(function(){document.body.classList.remove('lo-golpe');},1100);};

  // ════════════ CABECERA: día, buscador y menú de extras ════════════
  var btnMirar=document.getElementById('btn-aparicion'),btnAuto=document.getElementById('btn-auto');
  var zona=el('div','lo-zona');nav.insertBefore(zona,btnMirar);if(btnMirar)btnMirar.style.display='none';
  if(document.getElementById('ficha-src')){var bFi=el('button','lo-btn lo-btn-ficha',ico('ficha')+'<span class="lo-txt">Ficha</span>');bFi.type='button';bFi.setAttribute('aria-label','Abrir la ficha de personaje');bFi.onclick=function(){abreFicha();};nav.appendChild(bFi);}
  // Día
  var dia=lee('lo-dia',1);
  var bDia=el('button','lo-btn lo-dia','');bDia.type='button';zona.appendChild(bDia);
  var pDia=el('div','lo-pop lo-pop-dia');pDia.innerHTML='<div class="lo-pop-t">Día de la crisis</div><div class="lo-dias"></div><div class="lo-pop-pie"><button type="button" class="lo-reset">Volver al día 1</button></div>';document.body.appendChild(pDia);
  var cDias=pDia.querySelector('.lo-dias');
  for(var i=1;i<=15;i++){(function(n){var b=el('button','lo-d',''+n);b.type='button';b.onclick=function(){ponDia(n);};cDias.appendChild(b);})(i);}
  pDia.querySelector('.lo-reset').onclick=function(){ponDia(1);};
  function ponDia(n){dia=n;guarda('lo-dia',n);bDia.innerHTML='<span class="lo-raya">'+rayitas(n)+'</span> Día '+n+'<small>/15</small>';
    cDias.querySelectorAll('.lo-d').forEach(function(b,i){b.classList.toggle('pasado',i+1<n);b.classList.toggle('hoy',i+1===n);});
    document.documentElement.style.setProperty('--oscuridad',((n-1)/14*.32).toFixed(3));var pin=document.querySelector('.pintada small');if(window.LO_PINTADA)window.LO_PINTADA(n);else if(pin)pin.textContent='— día '+n+' de 15 —';}
  function rayitas(n){var s='',g=Math.floor(n/5),r=n%5;for(var i=0;i<g;i++)s+='<i class="g5"></i>';for(var j=0;j<r;j++)s+='<i></i>';return s;}
  ponDia(dia);
  var veloDia=el('div','lo-velo-dia');document.body.appendChild(veloDia);
  // Buscador
  var bBus=el('button','lo-btn lo-icono',ico('lupa')+'<span class="lo-txt">Buscar</span>');bBus.type='button';bBus.setAttribute('aria-label','Buscar');zona.appendChild(bBus);
  // Extras
  var bExt=el('button','lo-btn',ico('lista')+'<span class="lo-txt">Extras</span>');bExt.type='button';bExt.setAttribute('aria-expanded','false');zona.appendChild(bExt);
  var pExt=el('div','lo-pop lo-pop-ext');document.body.appendChild(pExt);
  if(btnAuto)btnAuto.style.display='none';
  var modos={jugador:lee('lo-modo-jugador',false),linterna:false};
  function opcion(id,txt,desc,activo,fn){var b=el('button','lo-opt'+(activo?' on':''),'<b>'+txt+'</b><small>'+desc+'</small><i class="lo-sw"></i>');b.type='button';b.dataset.id=id;b.onclick=function(){var v=!b.classList.contains('on');b.classList.toggle('on',v);fn(v);};pExt.appendChild(b);return b;}
  function accion(txt,desc,fn){var b=el('button','lo-opt lo-acc','<b>'+txt+'</b><small>'+desc+'</small>');b.type='button';b.onclick=function(){cierraPops();fn();};pExt.appendChild(b);return b;}
  pExt.appendChild(el('div','lo-pop-t','Modos'));
  opcion('jugador','Modo jugador','Oculta las secciones «Para el DJ» para enseñar el manual sin spoilers',modos.jugador,function(v){modos.jugador=v;guarda('lo-modo-jugador',v);aplicaJugador();});
  var optLint=opcion('linterna','Modo linterna','Todo a oscuras salvo un círculo de luz que sigue al ratón',false,function(v){ponLinterna(v);});
  var autoInicial=(function(){try{return localStorage.getItem('lo-apariciones')!=='no';}catch(e){return true;}})();
  opcion('sustos','Sustos aleatorios','Enemigos que se asoman de vez en cuando por los márgenes'+(movil?' (en el móvil no salen solos)':''),autoInicial,function(v){if(btnAuto){var actual=btnAuto.getAttribute('aria-pressed')==='true';if(actual!==v)btnAuto.click();}else{try{localStorage.setItem('lo-apariciones',v?'si':'no');}catch(e){}}});
  pExt.appendChild(el('div','lo-pop-t','Acciones'));
  accion('Mirar fuera','Haz que un enemigo se asome ahora mismo',function(){if(window.LO_CUENTA_MIRAR&&window.LO_CUENTA_MIRAR())return;if(btnMirar)btnMirar.click();});
  function cierraPops(){[pDia,pExt].forEach(function(p){p.classList.remove('abierto');});bExt.setAttribute('aria-expanded','false');}
  function abrePop(p,b){var ab=!p.classList.contains('abierto');cierraPops();if(!ab)return;var r=b.getBoundingClientRect();p.style.top=(r.bottom+8)+'px';p.style.right=Math.max(8,innerWidth-r.right)+'px';p.classList.add('abierto');if(p===pExt)bExt.setAttribute('aria-expanded','true');}
  bDia.onclick=function(e){e.stopPropagation();abrePop(pDia,bDia);};bExt.onclick=function(e){e.stopPropagation();abrePop(pExt,bExt);};
  document.addEventListener('click',function(e){if(!pDia.contains(e.target)&&!pExt.contains(e.target))cierraPops();});
  addEventListener('keydown',function(e){if(e.key==='Escape'){cierraPops();cierraBuscador();cierraFicha();if(modos.linterna){ponLinterna(false);optLint.classList.remove('on');}}});

  // ════════════ MODO JUGADOR ════════════
  var secDJ=[];document.querySelectorAll('section').forEach(function(s){var f=s.querySelector('.sec-head .for-dj');if(f&&/DJ/i.test(f.textContent))secDJ.push(s.id);});
  function aplicaJugador(){setTimeout(function(){if(window.LO_VISTA&&document.body.dataset.vista&&document.body.dataset.vista!=='inicio')window.LO_VISTA(document.body.dataset.vista,true);},0);document.body.classList.toggle('modo-jugador',modos.jugador);
    secDJ.forEach(function(id){var s=document.getElementById(id);if(s)s.hidden=modos.jugador;
      document.querySelectorAll('a[href="#'+id+'"]').forEach(function(a){var li=a.closest('li');(li||a).classList.toggle('lo-oculto',modos.jugador);if(li)a.classList.remove('lo-oculto');});});}
  aplicaJugador();

  // ════════════ LINTERNA ════════════
  var lint=el('div','lo-linterna');document.body.appendChild(lint);
  function ponLinterna(v){modos.linterna=v;lint.classList.toggle('on',v);document.body.classList.toggle('con-linterna',v);
    if(v&&!lint.dataset.ini){lint.dataset.ini=1;lint.style.setProperty('--lx',innerWidth/2+'px');lint.style.setProperty('--ly',innerHeight/2+'px');}}
  function mueveLuz(x,y){if(!modos.linterna)return;lint.style.setProperty('--lx',x+'px');lint.style.setProperty('--ly',y+'px');}
  document.addEventListener('pointermove',function(e){mueveLuz(e.clientX,e.clientY);},{passive:true});
  document.addEventListener('touchmove',function(e){var t=e.touches[0];mueveLuz(t.clientX,t.clientY);},{passive:true});

  // ════════════ BUSCADOR ════════════
  var bus=el('div','lo-buscador');bus.innerHTML='<div class="lo-bus-caja"><input type="search" placeholder="Busca una regla, enemigo, objeto, NPC…" aria-label="Buscar en el manual"><button type="button" class="lo-cerrar" aria-label="Cerrar">'+ico('cerrar')+'</button></div><div class="lo-bus-res" role="listbox"></div><div class="lo-bus-pie">Enter para ir al primero · Esc para cerrar</div>';document.body.appendChild(bus);
  var bIn=bus.querySelector('input'),bRes=bus.querySelector('.lo-bus-res'),indice=null;
  function norm(t){return(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
  function construye(){indice=[];var vistos=new Set();
    document.querySelectorAll('section').forEach(function(s){var titulo=(s.querySelector('.sec-head h2')||{}).textContent||s.id;titulo=titulo.replace(/Para el DJ|Herramienta/,'').trim();
      indice.push({t:titulo,el:s,tipo:'Sección',sec:'',peso:3});
      s.querySelectorAll('h3,h4,.card-title,.enemy-name,.npc-name,.item-name,.ab-name,.ability-name,th,strong,img[alt]').forEach(function(e){var t=(e.tagName==='IMG'?e.alt:e.textContent).trim();
        if(!t||t.length<3||t.length>70)return;var k=norm(t)+'|'+s.id;if(vistos.has(k))return;vistos.add(k);
        var tipo=e.matches('.enemy-name')||(e.tagName==='IMG'&&e.closest('.enemy-card'))?'Enemigo':e.matches('h3,h4')?'Apartado':e.tagName==='IMG'?'Imagen':e.tagName==='STRONG'?'Regla':'Ficha';
        if(tipo==='Imagen'&&!e.closest('.ithumb,.npc-card,.enemy-card,.ability'))return;
        indice.push({t:t.replace(/:$/,''),el:e.tagName==='IMG'?(e.closest('.enemy-card,.npc-card,.card,.ability,tr,li')||e):e,tipo:tipo==='Imagen'?'Objeto':tipo,sec:titulo,peso:tipo==='Regla'?0:(tipo==='Apartado'?2:1)});});
      s.querySelectorAll('p,li,td').forEach(function(p){var t=p.textContent.trim();if(t.length>20)indice.push({t:t,el:p,tipo:'Texto',sec:titulo,peso:-1,largo:true});});});}
  function busca(q){if(!indice)construye();var n=norm(q.trim());bRes.innerHTML='';if(n.length<2)return;
    var res=[];indice.forEach(function(it){var h=norm(it.t),i=h.indexOf(n);if(i<0)return;if(modos.jugador&&it.el.closest&&it.el.closest('section[hidden]'))return;
      var sc=it.peso*10+(i===0?6:0)+(h===n?10:0)-(it.largo?0:h.length/20);res.push({it:it,sc:sc,i:i});});
    res.sort(function(a,b){return b.sc-a.sc;});var vistos=new Set(),n2=0;
    res.forEach(function(r){if(n2>=14)return;var key=r.it.el;if(vistos.has(key))return;vistos.add(key);n2++;
      var txt=r.it.t;if(r.it.largo){var a=Math.max(0,r.i-40);txt=(a?'…':'')+txt.slice(a,r.i+80)+'…';}
      var safe=txt.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c];}),k=norm(safe).indexOf(n);
      if(k>=0)safe=safe.slice(0,k)+'<mark>'+safe.slice(k,k+q.trim().length)+'</mark>'+safe.slice(k+q.trim().length);
      var b=el('button','lo-res','<span class="lo-res-t">'+safe+'</span><span class="lo-res-m">'+r.it.tipo+(r.it.sec?' · '+r.it.sec:'')+'</span>');b.type='button';b.onclick=function(){ve(r.it.el);};bRes.appendChild(b);});
    if(!n2)bRes.innerHTML='<div class="lo-vacio">Nada por aquí. Prueba con otra palabra.</div>';}
  function revela(e){if(window.LO_IR_A)window.LO_IR_A(e);if(window.LO_ABRE_ENEMIGO)window.LO_ABRE_ENEMIGO(e);var p=e;while(p&&p.tagName!=='SECTION'&&p!==document.body){
      if(getComputedStyle(p).display==='none'&&p.id){var id=p.id,sel=null,m;
        if(id.indexOf('zone-')===0)sel="showZone('"+id.slice(5)+"'";
        else if(id.indexOf('panel-')===0)sel="showClass('"+id.slice(6)+"'";
        else if((m=id.match(/^sp-(.+)-(\d+)$/)))sel="showSub('"+m[1]+"',"+m[2];
        if(sel){var b=Array.prototype.find.call(document.querySelectorAll('[onclick]'),function(x){return x.getAttribute('onclick').replace(/\s/g,'').indexOf(sel.replace(/\s/g,''))===0;});if(b)b.click();}}
      p=p.parentElement;}}
  function ve(e){cierraBuscador();var s=e.closest&&e.closest('section');if(s&&s.hidden){modos.jugador=false;guarda('lo-modo-jugador',false);aplicaJugador();var o=pExt.querySelector('[data-id="jugador"]');if(o)o.classList.remove('on');}
    revela(e);setTimeout(function(){var ir=function(){scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-110),behavior:'instant'})};ir();setTimeout(ir,250);e.classList.remove('lo-encontrado');void e.offsetWidth;e.classList.add('lo-encontrado');setTimeout(function(){e.classList.remove('lo-encontrado');},2600);},60);}
  function abreBuscador(){bus.classList.add('abierto');bIn.value='';bRes.innerHTML='';setTimeout(function(){bIn.focus();},30);}
  function cierraBuscador(){bus.classList.remove('abierto');}
  bBus.onclick=function(e){e.stopPropagation();abreBuscador();};
  bus.querySelector('.lo-cerrar').onclick=cierraBuscador;bus.addEventListener('click',function(e){if(e.target===bus)cierraBuscador();});
  var tb;bIn.addEventListener('input',function(){clearTimeout(tb);tb=setTimeout(function(){busca(bIn.value);},120);});
  bIn.addEventListener('keydown',function(e){if(e.key==='Enter'){var f=bRes.querySelector('.lo-res');if(f)f.click();}});
  addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();abreBuscador();}});

  // ════════════ FICHA DE PERSONAJE ════════════
  var fichaMod=null;
  function abreFicha(){var src=document.getElementById('ficha-src');if(!src)return;if(!src.textContent.trim()&&src.getAttribute('data-src')){if(abreFicha.c)return;abreFicha.c=1;fetch(src.getAttribute('data-src')).then(function(r){return r.text()}).then(function(t){src.textContent=t;abreFicha.c=0;abreFicha();}).catch(function(){abreFicha.c=0;});return;}
    if(!fichaMod){fichaMod=el('div','lo-ficha');fichaMod.innerHTML='<div class="lo-ficha-cab"><span>Ficha de personaje</span><button type="button" class="lo-cerrar" aria-label="Cerrar ficha">'+ico('cerrar')+' Cerrar</button></div>';
      var html=src.textContent.replace(/<\\\/script/g,'<'+'/script');
      var fr=el('iframe');fr.srcdoc=html;fr.title='Ficha de personaje rellenable';fichaMod.appendChild(fr);document.body.appendChild(fichaMod);
      fichaMod.querySelector('.lo-cerrar').onclick=cierraFicha;}
    fichaMod.classList.add('abierto');document.body.classList.add('sin-scroll');}
  function cierraFicha(){if(fichaMod){fichaMod.classList.remove('abierto');document.body.classList.remove('sin-scroll');}}
  LO.abreFicha=abreFicha;
  var secFicha=document.getElementById('ficha');
  if(secFicha&&document.getElementById('ficha-src')){var bf=el('button','lo-abrir-ficha',ico('ficha')+' Abrir la ficha rellenable');bf.type='button';bf.onclick=abreFicha;var ref=secFicha.querySelector('.sec-head');ref.parentNode.insertBefore(bf,ref.nextSibling);}

  // ════════════ VENTANA PROHIBIDA ════════════
  var vecesMirado=lee('lo-mirado',0);
  var ven=el('button','lo-flot lo-ventana');ven.type='button';ven.setAttribute('aria-label','Una ventana. No mires fuera.');ven.title='No mires fuera';
  var vc=document.createElement('canvas');vc.width=20;vc.height=20;ven.appendChild(vc);document.body.appendChild(ven);
  var vx=vc.getContext('2d'),vAbre=0,vObj=0,vT=0,vIv=null;
  function vp(x,y,c){vx.fillStyle=c;vx.fillRect(x,y,1,1);}
  function vr(x,y,w,h,c){vx.fillStyle=c;vx.fillRect(x,y,w,h);}
  function pintaVentana(){vx.clearRect(0,0,20,20);
    // cielo de fuera
    var cielo=['#2a1226','#45283c','#5b1f35','#7a1c25','#ac3232','#c4432c','#df7126','#d9a066'];
    for(var y=3;y<17;y++)vr(3,y,14,1,cielo[Math.min(7,Math.floor((y-3)/14*8))]);
    [[5,4],[13,5],[8,6],[15,8]].forEach(function(e){if(Math.sin(vT+e[0])>-.3)vp(e[0],e[1],'#eec39a');});
    // edificios
    vr(3,14,3,3,'#140c1c');vr(6,12,2,5,'#140c1c');vr(9,13,3,4,'#140c1c');vr(13,11,2,6,'#140c1c');vr(15,14,2,3,'#140c1c');
    vp(7,13,'#fbf236');vp(13,12,'#fbf236');
    // el ojo en el cielo
    if(vAbre>.5){var o=Math.min(1,(vAbre-.5)*2),h=Math.round(o*2);vr(7,8-h,6,1+h*2,'#eee2d6');vr(8,8-h-1,4,1,'#eee2d6');vr(8,8+h+1,4,1,'#eee2d6');if(h>0){vr(9,7,2,2,'#5b6ee1');vp(9,7,'#140c1c');vp(10,8,'#140c1c');vp(10,7,'#140c1c');vp(9,8,'#140c1c');}vp(6,8,'#000');vp(13,8,'#000');}
    // cortinas
    var ancho=Math.round(7-6*vAbre);
    for(var lado=0;lado<2;lado++)for(var i=0;i<ancho;i++){var x=lado?16-i:3+i,col=(i%2?'#810a00':'#ac3232');if(i===ancho-1)col='#45283c';else if(i%3===0)col='#d95763';
      var mece=(vAbre===0&&i===ancho-1&&Math.sin(vT*2.3+lado)>.85)?1:0;vr(x,3,1,14-mece,col);}
    // barra y marco de madera
    vr(1,1,18,2,'#663931');vr(1,1,18,1,'#8f563b');vr(0,0,20,1,'#000');vr(0,0,1,20,'#000');vr(19,0,1,20,'#000');vr(0,19,20,1,'#000');
    vr(1,3,2,15,'#663931');vr(17,3,2,15,'#663931');vr(1,3,1,15,'#8f563b');vr(1,17,18,2,'#663931');vr(1,17,18,1,'#8f563b');
    vr(3,3,14,1,'#2a1a14');vr(9,3,2,14,vAbre>0?'#663931':'transparent');
  }
  function animaVentana(){if(vIv)return;vIv=setInterval(function(){vT+=.25;var d=vObj-vAbre;if(Math.abs(d)<.02)vAbre=vObj;else vAbre+=d*.18;pintaVentana();},70);}
  pintaVentana();animaVentana();
  function abreV(v){vObj=v?1:0;}
  var aviso=el('div','lo-aviso');document.body.appendChild(aviso);document.body.appendChild(el('div','lo-mirado-velo'));
  var mirando=false;
  ven.onclick=function(){if(mirando)return;if(window.LO_CUENTA_MIRAR&&window.LO_CUENTA_MIRAR())return;mirando=true;vecesMirado++;guarda('lo-mirado',vecesMirado);ven.classList.add('abierta');abreV(true);
    setTimeout(function(){document.body.classList.add('has-mirado');audio();LO.efecto(function(c,d){var t=c.currentTime,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type='sawtooth';o2.type='sine';o.frequency.setValueAtTime(55,t);o.frequency.linearRampToValueAtTime(38,t+3.5);o2.frequency.setValueAtTime(880,t);o2.frequency.exponentialRampToValueAtTime(110,t+3.5);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+3.8);o.connect(g);o2.connect(g);g.connect(d);o.start(t);o2.start(t);o.stop(t+4);o2.stop(t+4);});
      aviso.innerHTML='Has mirado.<small>'+(vecesMirado===1?'Es la primera vez.':'Ya van '+vecesMirado+' veces.')+'</small>';aviso.classList.add('on');},700);
    setTimeout(function(){document.body.classList.remove('has-mirado');aviso.classList.remove('on');ven.classList.remove('abierta');abreV(false);mirando=false;},reduce?2200:4600);};

  // ════════════ PANTALLA DE CARGA ════════════
  var yaVisto=false;try{yaVisto=sessionStorage.getItem('lo-intro')==='1';sessionStorage.setItem('lo-intro','1');}catch(e){}
  (function(){var intro=document.getElementById('lo-pre');
    if(!intro&&!yaVisto&&!reduce){var ojo=document.querySelector('.win-eye');intro=el('div','lo-intro');intro.innerHTML='<div class="li-ojo">'+(ojo?'<img src="'+ojo.src+'" alt="">':'')+'<span class="li-par arriba"></span><span class="li-par abajo"></span></div><div class="li-txt">No mires fuera</div>';document.body.appendChild(intro);}
    if(!intro)return;var quita=function(){intro.classList.add('fuera');setTimeout(function(){intro.remove();},700);};intro.onclick=quita;
    if(yaVisto||reduce)setTimeout(quita,150);else{var t0=window.LO_T0||Date.now();setTimeout(quita,Math.max(400,2300-(Date.now()-t0)));}})();

  // ════════════ FINAL DE LA PÁGINA: se asoma un enemigo ════════════
  var col=document.querySelector('.colofon');
  if(col&&'IntersectionObserver' in window&&!movil){var hecho=false,io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!hecho){hecho=true;io.disconnect();
      var auto=(function(){try{return localStorage.getItem('lo-apariciones')!=='no';}catch(x){return true;}})();if(!auto)return;
      setTimeout(function(){if(btnMirar)btnMirar.click();},900);}});},{threshold:.9});io.observe(col);}

  // ════════════ GOLPES EN LA PUERTA: solo al pulsar el recuadro de un título, y no siempre ════════════
  var ultimoGolpe=0;
  document.querySelectorAll('.sec-head').forEach(function(h){h.addEventListener('click',function(e){if(e.target.closest('a,button'))return;
    var ahora=Date.now();if(ahora-ultimoGolpe<6000||Math.random()>.35)return;ultimoGolpe=ahora;audio();setTimeout(LO.llamar,250);});});
})();

/* ===== Iconos de estado junto al nombre del estado en los textos ===== */
(function(){
  if(typeof IIMG==='undefined')return;
  const NUM={Sangrando:450,Sangrado:450,Ardiendo:457,Envenenado:449,Aturdido:453,Congelado:465,Paralizado:454,Inmovilizado:453,'Corroído':455,'Pánico':466,'Confusión':468,Confundido:468,Encanto:469,Furia:467,Cegado:458,'Sueño':456,Dormido:456};
  const ic={};Object.values(NUM).forEach(n=>ic[n]=IIMG[n]);
  window.LO_STICON=ic;window.LO_STNUM=NUM;
  const RX=/\b(Sangrando|Sangrado|Ardiendo|Envenenad[oa]s?|Aturdid[oa]s?|Congelad[oa]s?|Paralizad[oa]s?|Inmovilizad[oa]s?|Corroíd[oa]s?|Pánico|Confusión|Confundid[oa]s?|Encanto|Furia|Cegad[oa]s?|Sueño|Dormid[oa]s?)(?![\wáéíóúñ])/;
  const base=w=>{if(NUM[w]!=null)return NUM[w];const w2=w.replace(/s$/,'');if(NUM[w2]!=null)return NUM[w2];const w3=w2.replace(/a$/,'o');return NUM[w3]!=null?NUM[w3]:null};
  const SKIP='script,style,textarea,input,select,option,button,h1,h2,h3,h4,h5,.sec-head,.card-sub,.card-title,.fo-type,.class-tabs,#navpanel,#nav,.indice,.st-w,.sico-row,.lo-panel-head,.lm-panel,.lo-buscar,title,.sbadge,.sim-mopts';
  function deco(root){
    if(!root)return;
    const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){if(!RX.test(n.nodeValue))return NodeFilter.FILTER_REJECT;const p=n.parentElement;if(!p||p.closest(SKIP))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});
    const L=[];let n;while((n=tw.nextNode()))L.push(n);
    L.forEach(t=>{
      const frag=document.createDocumentFragment();let rest=t.nodeValue,m,g=new RegExp(RX.source,'g'),last=0,v=rest;
      while((m=g.exec(v))){const num=base(m[1]);if(num==null)continue;frag.appendChild(document.createTextNode(v.slice(last,m.index)));
        const sp=document.createElement('span');sp.className='st-w';sp.innerHTML='<img class="st-ic" src="'+ic[num]+'" alt="">';sp.appendChild(document.createTextNode(m[1]));frag.appendChild(sp);last=m.index+m[1].length}
      frag.appendChild(document.createTextNode(v.slice(last)));t.parentNode.replaceChild(frag,t);
    });
  }
  window.LO_DECO=deco;
  const st=document.createElement('style');st.textContent='.st-w{white-space:nowrap}.st-ic{width:1.25em;height:1.25em;vertical-align:-.28em;margin-right:.18em;image-rendering:pixelated;display:inline-block}.sbadge .st-ic{width:16px;height:16px;vertical-align:-3px}';document.head.appendChild(st);
  const go=()=>{deco(document.querySelector('main')||document.body);
    const sr=document.getElementById('sim-root');
    if(sr){let tm=0;new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(()=>deco(sr),60)}).observe(sr,{childList:true,subtree:true});deco(sr)}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,50);
})();

/* ===== Menú Partida y herramientas del DJ ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const rnd=n=>1+Math.floor(Math.random()*n),pick=a=>a[Math.floor(Math.random()*a.length)];
  const ST=window.LO_STICON||{},SN=window.LO_STNUM||{};
  const sic=n=>SN[n]!=null&&ST[SN[n]]?'<img class="st-ic" src="'+ST[SN[n]]+'" alt="">':'';

  /* ---------- panel genérico ---------- */
  const PAN={};const BUILD={};
  function panel(id,titulo){
    if(PAN[id])return PAN[id];
    const d=document.createElement('div');d.className='lo-pan';d.id='lo-pan-'+id;d.hidden=true;
    d.innerHTML='<div class="lo-pan-box" role="dialog" aria-label="'+esc(titulo)+'"><div class="lo-pan-head"><h2>'+esc(titulo)+'</h2><button class="lo-pan-x" aria-label="Cerrar">✕</button></div><div class="lo-pan-body"></div></div>';
    document.body.appendChild(d);
    d.querySelector('.lo-pan-x').onclick=()=>cierra(id);
    d.addEventListener('click',e=>{if(e.target===d)cierra(id)});
    PAN[id]={el:d,body:d.querySelector('.lo-pan-body')};return PAN[id];
  }
  function abre(id){const P=BUILD[id]&&BUILD[id]();if(!P)return;Object.keys(PAN).forEach(k=>{if(k!==id)PAN[k].el.hidden=true});P.el.hidden=false;document.body.style.overflow='hidden';P.el.querySelector('.lo-pan-x').focus();}
  function cierra(id){if(PAN[id])PAN[id].el.hidden=true;document.body.style.overflow='';}
  addEventListener('keydown',e=>{if(e.key==='Escape')Object.keys(PAN).forEach(cierra)});
  window.LO_ABRE=abre;window.LO_PANEL={panel,cierra};

  /* ---------- botón Partida ---------- */
  function montaBoton(){
    const fb=$('.lo-btn-ficha');if(!fb||$('#lo-partida'))return;
    const w=document.createElement('div');w.className='lo-partida';w.id='lo-partida';
    w.innerHTML='<button class="'+fb.className+' lo-partida-b" style="display:flex" aria-haspopup="true" aria-expanded="false">'+fb.innerHTML.replace(/Ficha/,'Partida')+' <span class="lo-car">▾</span></button>'
      +'<div class="lo-partida-m" hidden>'
      +'<button data-p="ficha">Ficha del jugador<small>La ficha de tu personaje</small></button>'
      +'<button data-p="hoja">Hoja imprimible<small>Ficha en papel para jugar a lápiz</small></button>'+'<button data-p="dj">Pantalla del DJ<small>Reglas a mano y notas de la sesión</small></button>'
      +'<button data-p="cal">Calendario<small>Los 15 días y sus eventos</small></button>'
      +'<button data-p="grupo">Hoja de grupo<small>PG, Estrés y estados de todos</small></button></div>';
    fb.parentNode.insertBefore(w,fb);fb.style.display='none';
    const b=w.querySelector('.lo-partida-b'),m=w.querySelector('.lo-partida-m');
    b.onclick=e=>{e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden)};
    document.addEventListener('click',e=>{if(!w.contains(e.target)){m.hidden=true;b.setAttribute('aria-expanded','false')}});
    m.onclick=e=>{const x=e.target.closest('[data-p]');if(!x)return;m.hidden=true;if(x.dataset.p==='ficha')fb.click();else abre(x.dataset.p)};
  }
  // enlaces del índice y del menú hacia los paneles
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#p-"]');if(!a)return;e.preventDefault();const id=a.getAttribute('href').slice(3);
    const nb=document.getElementById('navbtn'),nav=document.getElementById('nav');if(nav&&nav.classList.contains('open')&&nb)nb.click();abre(id)},true);

  /* ---------- Pantalla del DJ ---------- */
  const ESTADOS=[['Sangrando','1 de daño por nivel al final de la ronda (máx. 3).','Fuerza (12) o vendas'],['Ardiendo','1 de daño por nivel al final de la ronda.','Destreza (12) o bálsamo'],['Envenenado','1 de daño por nivel al final de la ronda.','Fuerza (12) o antídoto'],['Aturdido','Pierde su siguiente acción. Incluye Congelado, Paralizado, Inmovilizado y Dormido.','Se pasa solo'],['Corroído','−1 Armadura por aplicación.','Descanso largo'],['Pánico','Desventaja en sus tiradas. Incluye Confusión.','Se pasa tras su siguiente turno o con un calmante'],['Encanto','No puede atacar a la fuente.','Control (12) o recibir daño de ella'],['Furia','+2 al daño y ventaja cuerpo a cuerpo durante 2 rondas.','Se pasa solo'],['Cegado','Hace la mitad de daño esta ronda.','Fin de la ronda'],['Sueño','Pierde turnos hasta recibir daño o que le despierten.','Recibir daño']];
  BUILD.dj=function(){
    const P=panel('dj','Pantalla del DJ');if(P.done)return P;P.done=1;
    const D=LS.get('lo-dj',{pct:0,n1:'',n2:'',n3:''});
    const card=(t,h)=>'<div class="dj-c"><h3>'+t+'</h3>'+h+'</div>';
    P.body.innerHTML='<div class="dj-top"><div class="dj-dia"><span class="dj-l">Tiempo del día</span><div class="dj-bar"><i id="dj-fill"></i><b id="dj-pct">0 %</b></div>'
      +'<div class="dj-bt"><button data-d="10">+10 % sala pequeña</button><button data-d="20">+20 % mediana</button><button data-d="40">+40 % grande</button><button data-d="10" data-t="c">+10 % descanso corto</button><button data-d="30">+30 % descanso largo</button><button data-d="-10">−10 %</button><button data-d="0" data-r="1">Nuevo día</button></div></div></div>'
      +'<div class="dj-grid">'
      +card('Tiradas','<p><b>d20 + atributo ≥ dificultad</b></p><table class="dj-t"><tr><td>Fácil · ventaja</td><td>8</td></tr><tr><td>Normal</td><td>12</td></tr><tr><td>Difícil · desventaja</td><td>16</td></tr><tr><td>Extrema (poco recomendable)</td><td>18</td></tr></table>')
      +card('Orden de la ronda','<ol><li>Posiciones: Frente o Fondo.</li><li>Jugadores, en el orden que quieran, una acción cada uno.</li><li>Enemigos.</li><li>Daño de estados.</li></ol><p>Con emboscada, quien embosca empieza en la ronda 1.</p>')
      +card('Daño','<p>Siempre acierta: <b>dado − armadura</b>, mínimo 1.</p><p>Debilidad ×2 · Resistencia ÷2.</p><p>A 0 PG: Fuerza (12). Falla → Caído. Atacado Caído → muere.</p>')
      +card('Estados','<table class="dj-t dj-st">'+ESTADOS.map(e=>'<tr><td>'+sic(e[0])+'<b>'+e[0]+'</b></td><td>'+e[1]+'</td><td>'+e[2]+'</td></tr>').join('')+'</table>')
      +card('Ruido','<p>Disparar dentro del edificio: al final de la ronda tira <b>1d6</b>.</p><p>Con <b>4–6</b> acude la criatura más cercana. Con silenciador, solo con un 6.</p>')
      +card('Descansos','<p><b>Corto</b> (10 %, sala sin enemigos): 1d6 PG, +1 Energía.</p><p><b>Largo</b> (30 %, en casa, una vez al día): todos los PG, +3 Energía, −1d4 Estrés.</p><p>Evento de puerta: 1d6, con 4+ llaman (1d10 en la tabla).</p>')
      +card('Tiempo','<p>Sala pequeña <b>10 %</b> · mediana <b>20 %</b> · grande <b>40 %</b>. Las salas ya vistas no gastan tiempo.</p>')
      +card('Huir y persecución','<p>Huir: Destreza (8 desde el Fondo, 16 desde el Frente). Quien falla recibe un ataque gratis.</p><p>Persecución: distancia 0–3, Destreza (12) por ronda. A 3 escapan; a 0, emboscada enemiga.</p>')
      +card('Estrés y Colapso','<p>Al igualar el Control: Colapso y el Estrés vuelve a 0.</p><p>Tabla A mental (máx. 3). Tabla B física (máx. 6, el 7.º transforma; no al Fracturado).</p>')
      +'</div><div class="dj-notas">'
      +'<label>Notas de la sesión<textarea data-k="n1" placeholder="Qué ha pasado hoy, qué queda pendiente…"></textarea></label>'
      +'<label>Vecinos y PNJ activos<textarea data-k="n2" placeholder="Quién está vivo, quién ha mirado, quién les debe algo…"></textarea></label>'
      +'<label>Secretos y pistas<textarea data-k="n3" placeholder="Lo que los jugadores aún no saben…"></textarea></label>'
      +'<p class="hint">Todo lo que escribes aquí se guarda solo en este navegador.</p></div>';
    $$('textarea[data-k]',P.body).forEach(t=>{t.value=D[t.dataset.k]||'';t.oninput=()=>{D[t.dataset.k]=t.value;LS.set('lo-dj',D)}});
    const pinta=()=>{const p=Math.max(0,Math.min(100,D.pct));$('#dj-fill',P.body).style.width=p+'%';$('#dj-pct',P.body).textContent=D.pct+' %'+(D.pct>=100?' · fin del día':'')};
    $$('.dj-bt button',P.body).forEach(b=>b.onclick=()=>{if(b.dataset.r)D.pct=0;else D.pct=Math.max(0,D.pct+ +b.dataset.d);LS.set('lo-dj',D);pinta()});
    pinta();return P;
  };

  /* ---------- Calendario ---------- */
  const EV_DEF={1:'Empieza el evento. Nadie debe mirar fuera. Los Onlookers vagan por el pasillo de la planta 3.',2:'Los vecinos empiezan a llamar a las puertas pidiendo comida o ayuda.',3:'Algunos Onlookers mutan (Observer). Serge, en el 36, deja de responder.',4:'Nueva habilidad. Con la llave de la escalera se puede bajar a la planta 2.',5:'Posible apagón si ya cayó el Elevator Thing (20 %).',6:'Ruidos en las tuberías: algo se mueve en el sótano. Apagón posible (30 %).',7:'Nueva habilidad. Se abre el acceso a la planta 1.',8:'Apagón posible (40 %). Las ratas se vuelven más agresivas.',9:'Definitivas disponibles. Túneles de dientes en el apartamento 32.',10:'Nueva habilidad. Se puede bajar a la planta baja y al sótano. Apagón posible (60 %).',11:'Los astrónomos preparan algo en la planta 4.',12:'Apagón posible (80 %). Las criaturas del sótano suben de planta.',13:'Nueva habilidad. El Visitante está muy cerca: más Estrés en cada encuentro de horror.',14:'Último día para prepararse. Los vecinos que queden piden refugio.',15:'Último día: el ritual en el tejado y la batalla final.'};
  BUILD.cal=function(){
    if(window.LO_FIJOS&&!EV_DEF.fijo){EV_DEF.fijo=1;for(let d=1;d<=15;d++){const f=LO_FIJOS[d],n=(window.LO_NOTICIAS||{})[d];EV_DEF[d]=((f?f+' ':'')+(n?'Portátil: '+n:''))||EV_DEF[d]}}
    const P=panel('cal','Calendario de la campaña');
    const C=LS.get('lo-cal',{});const hoy=+(localStorage.getItem('lo-dia')||1)||1;
    let h='<p class="hint">Cada día muestra lo que cambia y los eventos posibles. Puedes editarlos y marcar los que ya han pasado: se guarda en este navegador. El día marcado es el del contador «Día» de arriba.</p><div class="cal-g">';
    for(let d=1;d<=15;d++){const c=C[d]||{};const tags=[];if([4,7,10,13].includes(d))tags.push('<span class="cal-t hab">Nueva habilidad</span>');if(d===9)tags.push('<span class="cal-t ult">Definitivas</span>');if(window.LO_FIJOS&&LO_FIJOS[d])tags.push('<span class="cal-t fijo">Evento fijo</span>');if(d===15)tags.push('<span class="cal-t fin">Final</span>');
      h+='<div class="cal-d'+(d===hoy?' hoy':'')+(c.hecho?' hecho':'')+'" data-d="'+d+'"><div class="cal-h"><b>Día '+d+'</b>'+(d===hoy?'<span class="cal-hoy">hoy</span>':'')+'<label class="cal-ok"><input type="checkbox" data-hecho="'+d+'"'+(c.hecho?' checked':'')+'> hecho</label></div>'+tags.join('')
        +'<textarea data-ev="'+d+'" rows="4">'+esc(c.ev!=null?c.ev:EV_DEF[d])+'</textarea></div>';}
    h+='</div><div class="notice"><strong>El apagón:</strong> tras derrotar al Elevator Thing, cada mañana se tira 1d10: si sale igual o menos que los días que han pasado desde entonces, se va la luz de todo el edificio. Desventaja en percepción y nada que necesite luz hasta derrotar al Electrophage en la sala eléctrica. <label style="display:inline-flex;gap:6px;align-items:center">Días desde el Elevator Thing <input type="number" id="cal-luz-d" min="0" max="15" value="1" style="width:60px"></label> <button class="sbtn" id="cal-luz">Tirar apagón (1d10)</button> <span id="cal-luz-r" class="herr-res"></span></div>'
      +'<div class="herr"><button class="sbtn" id="cal-reset">Volver a los eventos por defecto</button></div>';
    P.body.innerHTML=h;
    $$('[data-ev]',P.body).forEach(t=>t.oninput=()=>{const d=t.dataset.ev;C[d]=C[d]||{};C[d].ev=t.value;LS.set('lo-cal',C)});
    $$('[data-hecho]',P.body).forEach(x=>x.onchange=()=>{const d=x.dataset.hecho;C[d]=C[d]||{};C[d].hecho=x.checked;LS.set('lo-cal',C);x.closest('.cal-d').classList.toggle('hecho',x.checked)});
    $('#cal-reset',P.body).onclick=()=>{if(confirm('¿Volver a los eventos por defecto? Se pierden los cambios del calendario.')){LS.set('lo-cal',{});BUILD.cal()}};
    $('#cal-luz',P.body).onclick=()=>{const dd=Math.max(0,+$('#cal-luz-d',P.body).value||0);const r=rnd(10);$('#cal-luz-r',P.body).textContent='1d10 = '+r+' contra '+dd+' → '+(dd>=2&&r<=dd?'SE VA LA LUZ':'hoy no')+(dd<2?' (el primer día después aún no)':'');};
    return P;
  };

  /* ---------- Hoja imprimible ---------- */
  function hojaHTML(osc){
    const cajas=(n,c)=>Array.from({length:n},(_,i)=>'<i class="'+(c||'')+'">'+(c==='d'?i+1:'')+'</i>').join('');
    const L=(n)=>Array.from({length:n},()=>'<div class="ln"></div>').join('');
    return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Hoja de personaje · Look Outside</title><style>'
    +'@page{size:A4;margin:9mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.3 Georgia,serif;color:'+(osc?'#e8dcc4':'#1b130e')+';background:'+(osc?'#0d0a09':'#fff')+';-webkit-print-color-adjust:exact;print-color-adjust:exact}'
    +'.pg{width:192mm;min-height:277mm;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:4mm;align-content:start}'
    +'h1{grid-column:1/-1;margin:0;font:700 22pt/1 "Courier New",monospace;letter-spacing:.12em;text-transform:uppercase;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid '+(osc?'#b3263a':'#000')+';padding-bottom:2mm}'
    +'h1 small{font:9pt Georgia,serif;letter-spacing:0;text-transform:none;opacity:.75}'
    +'.bx{border:2.5px solid '+(osc?'#000':'#000')+';box-shadow:0 0 0 1.5px '+(osc?'#6b4a3a':'#999')+';background:'+(osc?'#1a1411':'#fff')+';padding:2.5mm 3mm;position:relative}'
    +'.bx>b{display:block;font:700 9pt "Courier New",monospace;letter-spacing:.14em;text-transform:uppercase;color:'+(osc?'#f4c95d':'#7a1b14')+';margin-bottom:1.5mm}'
    +'.full{grid-column:1/-1}.ln{border-bottom:1px solid '+(osc?'#4a3a2e':'#bbb')+';height:6.2mm}'
    +'.fl{display:flex;gap:3mm;align-items:flex-end}.fl span{flex:1}.fl em{font-style:normal;font-size:8pt;opacity:.7}'
    +'.atr{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}.atr div{border:2px solid '+(osc?'#6b4a3a':'#000')+';text-align:center;padding:1.5mm}.atr div b{display:block;font:700 9pt "Courier New",monospace}.atr div i{display:block;height:11mm;font-style:normal}'
    +'.trk{display:flex;flex-wrap:wrap;gap:1.2mm}.trk i{width:5.5mm;height:5.5mm;border:1.5px solid '+(osc?'#8a6b4a':'#000')+';display:inline-flex;align-items:center;justify-content:center;font:7pt monospace;font-style:normal}'
    +'.trk i.r{transform:rotate(45deg) scale(.82);border-color:'+(osc?'#f4c95d':'#000')+'}.trk i.d{width:6mm}'
    +'.slots{display:grid;grid-template-columns:1fr 1fr;gap:0 4mm}.eq{display:grid;grid-template-columns:auto 1fr;gap:0 2mm;align-items:end}.eq em{font-style:normal;font-size:8.5pt;opacity:.75}'
    +'.pie{grid-column:1/-1;text-align:center;font-size:7.5pt;opacity:.6;margin-top:1mm}'
    +'@media screen{body{padding:8mm 0}}</style></head><body><div class="pg">'
    +'<h1>Look Outside <small>Hoja de personaje · No mires fuera</small></h1>'
    +'<div class="bx full"><div class="fl"><span><b style="display:inline">Nombre</b><div class="ln"></div></span><span><b style="display:inline">Clase</b><div class="ln"></div></span><span style="flex:.7"><b style="display:inline">Jugador</b><div class="ln"></div></span></div>'
    +'<div class="fl" style="margin-top:2mm"><em>Superviviente (Control +1) ☐ &nbsp; Contaminado (Control +0, +1 Colapsos) ☐</em></div></div>'
    +'<div class="bx"><b>Atributos</b><div class="atr"><div><b>Fuerza</b><i></i></div><div><b>Destreza</b><i></i></div><div><b>Control</b><i></i></div></div><div class="fl" style="margin-top:2mm"><em>Jefes derrotados:</em><span class="ln" style="height:5mm"></span></div></div>'
    +'<div class="bx"><b>Puntos de golpe</b><div class="fl"><span>Máximo <span class="ln" style="display:inline-block;width:14mm;height:5mm"></span></span><span>Armadura <span class="ln" style="display:inline-block;width:12mm;height:5mm"></span></span></div><div class="trk" style="margin-top:2mm">'+cajas(30)+'</div></div>'
    +'<div class="bx"><b>Estrés</b><div class="trk">'+cajas(8)+'</div><em style="font-size:8pt;opacity:.75">Al llegar a tu Control: Colapso y el Estrés vuelve a 0.</em></div>'
    +'<div class="bx"><b>Energía</b><div class="trk">'+cajas(5,'r')+'</div><em style="font-size:8pt;opacity:.75">Se recupera con el descanso largo.</em></div>'
    +'<div class="bx"><b>Equipo puesto</b><div class="eq"><em>Arma</em><div class="ln"></div><em>Cabeza</em><div class="ln"></div><em>Cuerpo</em><div class="ln"></div><em>Pies</em><div class="ln"></div><em>Accesorio</em><div class="ln"></div></div></div>'
    +'<div class="bx"><b>Inventario</b><div class="slots">'+L(10)+'</div><em style="font-size:8pt;opacity:.75">8 espacios (Ingenioso 9, Acumulador 10). Los objetos grandes ocupan 2.</em></div>'
    +'<div class="bx"><b>Habilidades</b>'+L(6)+'<div class="fl"><em>Definitiva (día 9 + 1 Colapso B):</em><span class="ln"></span></div></div>'
    +'<div class="bx"><b>Colapsos</b><div class="fl"><em>Tabla A</em></div>'+L(2)+'<div class="fl"><em>Tabla B</em></div>'+L(2)+'</div>'
    +'<div class="bx"><b>Acompañante</b><div class="fl"><span class="ln"></span><em>PG</em><span class="ln" style="flex:.3"></span></div><div class="fl"><em>Misiones completadas</em></div>'+L(2)+'</div>'
    +'<div class="bx"><b>Días</b><div class="trk">'+cajas(15,'d')+'</div><div class="fl" style="margin-top:2mm"><em>Dinero</em><span class="ln"></span></div></div>'
    +'<div class="bx full"><b>Vecinos, vínculos y notas</b>'+L(5)+'</div>'
    +'<div class="pie">Material de fans no oficial, inspirado en Look Outside.</div></div></body></html>';
  }
  BUILD.hoja=function(){
    const P=panel('hoja','Hoja imprimible');if(P.done)return P;P.done=1;
    P.body.innerHTML='<p class="hint">Una ficha en blanco para jugar a lápiz, con el aspecto del juego. Elige el estilo y pulsa imprimir (o guarda como PDF).</p>'
      +'<div class="herr"><label class="hj-op"><input type="radio" name="hj" value="1" checked> Oscura, como el juego</label><label class="hj-op"><input type="radio" name="hj" value="0"> Clara (ahorra tinta)</label>'
      +'<button class="sbtn pri" id="hj-imp">Imprimir / PDF</button></div><iframe id="hj-ver" title="Vista previa de la hoja" style="width:100%;height:70vh;border:3px solid #000;background:#fff"></iframe>';
    const f=$('#hj-ver',P.body);const pon=()=>{f.srcdoc=hojaHTML($('input[name=hj]:checked',P.body).value==='1')};
    $$('input[name=hj]',P.body).forEach(x=>x.onchange=pon);pon();
    $('#hj-imp',P.body).onclick=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){const w=open('','_blank');if(w){w.document.write(hojaHTML($('input[name=hj]:checked',P.body).value==='1'));w.document.close();w.focus();w.print()}}};
    return P;
  };
  /* ---------- Hoja de grupo ---------- */
  const SLIST=['Sangrando','Ardiendo','Envenenado','Aturdido','Corroído','Pánico','Encanto','Furia','Cegado','Sueño'];
  let G=LS.get('lo-grupo',[]);const gsave=()=>LS.set('lo-grupo',G);
  function gNuevo(o){return Object.assign({id:'g'+Date.now()+Math.floor(Math.random()*999),name:'Jugador',cls:'',hp:14,max:14,stress:0,ctl:2,en:5,ar:0,st:{},nt:''},o||{})}
  function deFicha(F){try{if(window.LO_SIM&&LO_SIM.resumen)return gNuevo(LO_SIM.resumen(F));}catch(e){}return gNuevo({name:F.name||'Jugador',cls:F.cls||''})}
  BUILD.grupo=function(){
    const P=panel('grupo','Hoja de grupo');
    const tieneFicha=!!localStorage.getItem('lookoutside_ficha_v1');const guard=(window.LO_FICHAS?LO_FICHAS.lista():[]);
    let h='<div class="herr"><button class="sbtn" data-g="nuevo">+ Jugador vacío</button><button class="sbtn" data-g="ficha"'+(tieneFicha?'':' disabled')+'>+ Desde la ficha de este navegador</button>'
      +'<button class="sbtn" data-g="guard"'+(guard.length?'':' disabled')+'>+ Desde fichas guardadas</button><button class="sbtn pri" data-g="imp">Importar archivo (.json o .pdf)</button><input type="file" id="g-file" accept=".json,.pdf,application/json,application/pdf" multiple hidden>'
      +(G.length?'<button class="sbtn ghost" data-g="borrar">Vaciar</button>':'')+'</div><p class="hint" id="g-msg">Los PDF deben ser de la ficha impresa con «Imprimir / PDF» de este manual. Todo se guarda en este navegador.</p><div class="g-grid">';
    if(!G.length)h+='<p class="hint">Aún no hay nadie en el grupo.</p>';
    G.forEach((g,i)=>{const pct=Math.max(0,Math.min(100,g.hp/g.max*100));
      h+='<div class="g-c'+(g.hp<=0?' caido':'')+'" data-i="'+i+'"><div class="g-h"><input class="g-n" data-f="name" value="'+esc(g.name)+'"><input class="g-cls" data-f="cls" value="'+esc(g.cls)+'" placeholder="Clase"><button class="g-x" data-g="del" title="Quitar">✕</button></div>'
        +'<div class="g-r"><span>PG</span><button data-s="hp" data-v="-1">−</button><b>'+g.hp+' / <input type="number" data-f="max" value="'+g.max+'"></b><button data-s="hp" data-v="1">+</button></div><div class="g-bar"><i style="width:'+pct+'%"></i></div>'
        +'<div class="g-r"><span>Estrés</span><button data-s="stress" data-v="-1">−</button><b>'+g.stress+' / <input type="number" data-f="ctl" value="'+g.ctl+'"></b><button data-s="stress" data-v="1">+</button></div>'
        +'<div class="g-r"><span>Energía</span><button data-s="en" data-v="-1">−</button><b class="g-en">'+'◆'.repeat(Math.max(0,g.en))+'<i>'+'◇'.repeat(Math.max(0,5-g.en))+'</i></b><button data-s="en" data-v="1">+</button></div>'
        +'<div class="g-r"><span>Armadura</span><button data-s="ar" data-v="-1">−</button><b>'+g.ar+'</b><button data-s="ar" data-v="1">+</button></div>'
        +'<div class="g-st">'+SLIST.map(s=>'<button class="g-sb'+(g.st[s]?' on':'')+'" data-st="'+s+'" title="'+s+'">'+sic(s)+(g.st[s]>1?'<sup>'+g.st[s]+'</sup>':'')+'</button>').join('')+'</div>'
        +'<textarea data-f="nt" placeholder="Notas">'+esc(g.nt)+'</textarea></div>';});
    h+='</div>';P.body.innerHTML=h;
    const msg=t=>{const m=$('#g-msg',P.body);if(m)m.textContent=t};
    P.body.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const c=b.closest('.g-c'),i=c?+c.dataset.i:-1;
      if(b.dataset.g==='nuevo'){G.push(gNuevo({name:'Jugador '+(G.length+1)}));gsave();BUILD.grupo();return}
      if(b.dataset.g==='ficha'){try{G.push(deFicha(JSON.parse(localStorage.getItem('lookoutside_ficha_v1'))));gsave();BUILD.grupo()}catch(x){msg('No se pudo leer la ficha.')}return}
      if(b.dataset.g==='guard'){const L=window.LO_FICHAS?LO_FICHAS.lista():[];if(!L.length)return;const k=await LO_FICHAS.elegir('¿Qué ficha añades al grupo?');if(k==null)return;G.push(deFicha(L[k].data));gsave();BUILD.grupo();return}
      if(b.dataset.g==='imp'){$('#g-file',P.body).click();return}
      if(b.dataset.g==='borrar'){if(confirm('¿Quitar a todo el grupo?')){G=[];gsave();BUILD.grupo()}return}
      if(b.dataset.g==='del'){G.splice(i,1);gsave();BUILD.grupo();return}
      if(b.dataset.s){const g=G[i],k=b.dataset.s,v=+b.dataset.v;const lim={hp:[0,g.max],stress:[0,99],en:[0,5],ar:[0,3]}[k];g[k]=Math.max(lim[0],Math.min(lim[1],g[k]+v));if(k==='stress'&&g.stress>=g.ctl){alert(g.name+' llega a su Control: Colapso. El Estrés vuelve a 0.');g.stress=0}gsave();BUILD.grupo();return}
      if(b.dataset.st){const g=G[i],s=b.dataset.st;const dot=['Sangrando','Ardiendo','Envenenado'].includes(s);g.st[s]=g.st[s]?(dot&&g.st[s]<3?g.st[s]+1:0):1;if(!g.st[s])delete g.st[s];gsave();BUILD.grupo();return}};
    P.body.oninput=e=>{const t=e.target,c=t.closest('.g-c');if(!c||!t.dataset.f)return;const g=G[+c.dataset.i];g[t.dataset.f]=t.type==='number'?Math.max(1,+t.value||1):t.value;if(t.dataset.f==='max')g.hp=Math.min(g.hp,g.max);gsave()};
    $('#g-file',P.body).onchange=async e=>{const fs=[...e.target.files];e.target.value='';let ok=0,bad=[];
      for(const f of fs){try{const F=await leeArchivo(f);G.push(deFicha(F));ok++}catch(x){bad.push(f.name)}}
      gsave();BUILD.grupo();msg(ok+' importado(s).'+(bad.length?' No se pudo leer: '+bad.join(', ')+'.':''));};
    return P;
  };
  // lee un .json exportado o un .pdf impreso desde la ficha
  async function leeArchivo(f){
    if(/\.json$/i.test(f.name)||f.type==='application/json')return JSON.parse(await f.text());
    const pdfjs=await cargaPdf();const doc=await pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;let txt='';
    for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p);const an=await pg.getAnnotations();an.forEach(x=>{const u=x.url||x.unsafeUrl||'';if(u.includes('LOFICHA'))txt+=decodeURIComponent(u.split('#')[1]||'')})}
    const m=/LOFICHA([ZJ])([A-Za-z0-9_\-]+)FINLO/.exec(txt);if(!m)throw new Error('sin datos');
    let b64=m[2].replace(/-/g,'+').replace(/_/g,'/');while(b64.length%4)b64+='=';
    const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    let out=u;if(m[1]==='Z'){const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));out=new Uint8Array(await new Response(st).arrayBuffer())}
    return JSON.parse(new TextDecoder().decode(out));
  }
  window.LO_LEE_ARCHIVO=leeArchivo;
  let PDFP=null;
  function cargaPdf(){if(PDFP)return PDFP;PDFP=new Promise((res,rej)=>{const a=document.getElementById('lo-pdfjs'),w=document.getElementById('lo-pdfjs-w');if(!a){rej(new Error('sin pdf.js'));return}if(a.getAttribute('data-src')){const sc=document.createElement('script');sc.src=a.getAttribute('data-src');sc.onload=()=>{const L=window.pdfjsLib;L.GlobalWorkerOptions.workerSrc=w.getAttribute('data-src');res(L)};sc.onerror=rej;document.head.appendChild(sc);return}
    const sc=document.createElement('script');sc.src=URL.createObjectURL(new Blob([a.textContent],{type:'text/javascript'}));
    sc.onload=()=>{const L=window.pdfjsLib;L.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w.textContent],{type:'text/javascript'}));res(L)};sc.onerror=rej;document.head.appendChild(sc)});return PDFP}

  /* ---------- Eventos del edificio ---------- */
  function montaEventos(){const b=$('.lo-tirar[data-tabla="ev"]');if(!b)return;b.onclick=()=>{const r=rnd(20);$$('#ev-tabla tr').forEach(x=>x.classList.toggle('on',+x.dataset.n===r));const tr=$('#ev-tabla tr[data-n="'+r+'"]');$('#ev-res').innerHTML='1d20 = <b>'+r+'</b> · '+esc(tr.children[1].textContent);tr.scrollIntoView({block:'nearest',behavior:'smooth'})}}

  /* ---------- Generador de vecinos ---------- */
  const VN={nom:['Gérard','Monique','Ruth','Albert','Denise','Hugo','Colette','Bernard','Agnès','Rémi','Odile','Marcel','Yvette','Félix','Ginette','Théo','Lucien','Maryse','Paul','Irène','Walter','Doris','Nadia','Otto','Brenda','Sylvain','Pauline','Roch','Hélène','Jacques','Lise','Ambroise','Fernande','Victor','Cécile'],
   ape:['Gagnon','Tremblay','Bouchard','Pelletier','Lavoie','Fortin','Gauthier','Morin','Ouellet','Bélanger','Côté','Leblanc','Paquette','Girard','Simard','Roy','Caron','Dubé','Poirier','Lemieux'],
   asp:['Bata de cuadros y zapatillas de casa','Gafas de culo de botella, siempre limpiándolas','Muy alto, encorvado, voz ronca','Uniforme de enfermera arrugado','Traje bueno con manchas de café','Chándal viejo y una gorra de hockey','Mucho maquillaje, mal puesto','Barba de una semana y ojeras enormes','Delantal manchado de pintura','Siempre con un gato en brazos','Abrigo puesto aunque haga calor','Vendas en las manos que no explica'],
   ofi:['conductor de autobús jubilado','profesora de piano','vigilante nocturno','estudiante de medicina','carnicero','contable sin trabajo','enfermera de urgencias','taxidermista aficionado','pintor de brocha gorda','bibliotecaria','cocinero de un diner','electricista'],
   quiere:['Comida para dos días','Medicinas para alguien que no deja ver','Que alguien revise ruidos en su baño','Saber si su hija, en otra planta, sigue viva','Pilas para su radio','Que nadie entre en su dormitorio','Compañía: no quiere estar solo','Un arma, la que sea','Llegar a la planta de abajo','Que le devuelvan algo que le robaron'],
   ofrece:['Una llave de otro apartamento','Comida casera (cura 1d6 PG)','Información sobre un vecino','Vendas y desinfectante','Refugio para una noche','Un plano a mano del edificio','Herramientas de su caja','Una pista sobre el Visitante','Calmantes (−2 Estrés)','Su ayuda en un combate'],
   oculta:['Ha mirado fuera, solo un segundo','Tiene a alguien atado en la bañera','Le está saliendo un ojo en la nuca','Robó comida a los vecinos de al lado','Sabe quién dejó abierta la ventana del rellano','Alimenta a algo por la rejilla del baño','Habla con una voz que solo él oye','No es quien dice ser: el verdadero vecino murió','Guarda un arma bajo el colchón','Nada: es lo que parece, y eso es raro'],
   act:['Amable pero nervioso','Desconfiado: habla a través de la puerta','Hostil si le presionan','Asustado: quiere que se vayan','Demasiado tranquilo','Charlatán: no para de hablar','Agradecido y leal si le ayudan'],
   mira:['Sus ojos se vuelven negros y deja de parpadear','Le crecen dientes por todo el cuerpo','Su piel se cubre de moho','Empieza a imitar las voces de los demás','Sus brazos se alargan hasta el suelo','Se queda mirando la ventana y ya no responde','Se vuelve muy amable… y luego ataca'],
   mania:['Cuenta las cosas en voz alta','Tararea la misma canción','Se rasca hasta hacerse sangre','No suelta una foto vieja','Repite la última palabra que oye','Se ríe en momentos raros','Cierra cada puerta dos veces']};
  let vecActual=null;
  function genVec(){const p=rnd(3),pu=p*10+rnd(9);return{nom:pick(VN.nom)+' '+pick(VN.ape),apt:'Planta '+p+' · Apartamento '+pu,asp:(o=>pick(VN.asp)+'. '+o[0].toUpperCase()+o.slice(1)+'.')(pick(VN.ofi)),quiere:pick(VN.quiere),ofrece:pick(VN.ofrece),oculta:pick(VN.oculta),act:pick(VN.act),mira:pick(VN.mira),mania:pick(VN.mania)}}
  function vecHTML(v,i){return '<div class="vec">'+(i!=null?'<button class="sbtn ghost vec-x" data-vx="'+i+'">Quitar</button>':'')+'<h4>'+esc(v.nom)+'</h4><div class="vec-g"><b>Dónde vive</b><span>'+esc(v.apt)+'</span><b>Aspecto</b><span>'+esc(v.asp)+'</span><b>Actitud</b><span>'+esc(v.act)+'</span><b>Qué quiere</b><span>'+esc(v.quiere)+'</span><b>Qué ofrece</b><span>'+esc(v.ofrece)+'</span><b>Qué oculta</b><span>'+esc(v.oculta)+'</span><b>Manía</b><span>'+esc(v.mania)+'</span><b>Si alguien mira fuera</b><span>'+esc(v.mira)+'</span></div></div>'}
  function montaVecinos(){const g=$('#vec-gen');if(!g)return;let L=LS.get('lo-vecinos-gen',[]);
    const lista=()=>{$('#vec-list').innerHTML=L.length?L.map((v,i)=>vecHTML(v,i)).join(''):'<p class="hint">Aún no has guardado ninguno.</p>'};
    g.onclick=()=>{vecActual=genVec();$('#vec-out').innerHTML=vecHTML(vecActual);$('#vec-save').disabled=false};
    $('#vec-save').onclick=()=>{if(!vecActual)return;L.unshift(vecActual);LS.set('lo-vecinos-gen',L);vecActual=null;$('#vec-save').disabled=true;$('#vec-out').innerHTML='<p class="hint">Guardado.</p>';lista()};
    $('#vec-list').onclick=e=>{const b=e.target.closest('[data-vx]');if(!b)return;L.splice(+b.dataset.vx,1);LS.set('lo-vecinos-gen',L);lista()};lista();}

  /* ---------- Generador de encuentros ---------- */
  const normz=t=>(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\(.*?\)/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  let ZONAS=null,encProp=null;
  function zonas(){if(ZONAS)return ZONAS;ZONAS=[];const EN=(window.LO_SIM&&LO_SIM.EN)||[];const OK=i=>!EN[i].oculto;
    const nk=EN.map(e=>normz(e.n)),zk=EN.map(e=>(e.z||'').split(/[·,/—\-]|→/).map(normz).filter(x=>x.length>2));
    const busca=t=>{const k=normz(t);if(k.length<3||/^(fase|cuerpo|cola|cabeza|brazo|jefe)/.test(k))return[];const r=new Set();EN.forEach((e,i)=>{const n=nk[i];if(n===k||(k.length>=5&&(n.startsWith(k+' ')||k.startsWith(n+' '))))r.add(i);if(k.length>=5&&zk[i].includes(k))r.add(i)});return[...r]};
    $$('#zone-tabs .class-tab').forEach(t=>{const m=/showZone\('([^']+)'/.exec(t.getAttribute('onclick')||'');if(!m)return;const pnl=document.getElementById('zone-'+m[1]);if(!pnl)return;
      const toks=new Set();
      $$('.enemy-name',pnl).forEach(n=>n.textContent.split(/[·/,]|→/).forEach(x=>toks.add(x.trim())));
      $$('.eimg img[alt]',pnl).forEach(im=>toks.add(im.alt.trim()));
      const L=new Set();toks.forEach(tk=>busca(tk).filter(OK).forEach(i=>L.add(i)));
      if(L.size)ZONAS.push({id:m[1],n:t.textContent.trim(),L:[...L]});});return ZONAS}
  const eImg=e=>{if(e.img)return e.img;const card=(window.LO_CARTA?LO_CARTA(e.ci,e.n):document.querySelectorAll('#enemigos .enemy-card')[e.ci]);if(!card)return'';const im=[...card.querySelectorAll('.eimg img')];if(!im.length)return'';const n=normz(e.n);const p=im.find(x=>{const a=normz(x.alt||'');return a&&(n.includes(a)||a.includes(n))})||im[e.fi||0]||im[0];return p.src};
  window.LO_EIMG=eImg;
  const avgD=d=>{const m=/(\d*)d(\d+)(?:\s*[+]\s*(\d+))?/.exec(d||'');if(!m)return +d||2;return (+(m[1]||1))*((+m[2]+1)/2)+(+(m[3]||0))};
  const amen=e=>e.pg+3*avgD(e.dmg)*(e.hits||1);
  const esJefe=e=>!!e.jefe||/jefe|boss/i.test((e.z||'')+' '+(e.n||''))||e.pg>=60;
  const RANG={facil:[.5,.75,'Fácil'],normal:[.8,1.1,'Normal'],dificil:[1.15,1.45,'Difícil']};
  window.LO_ENC_RESET=()=>{ZONAS=null;montaEncuentros()};
  function montaEncuentros(){const g=$('#enc-gen');if(!g)return;const Z=zonas();const sel=$('#enc-zona');
    sel.innerHTML=Z.map((z,i)=>'<option value="'+i+'">'+esc(z.n)+' · '+z.L.length+' enemigos</option>').join('');
    $('#enc-dia').value=+(localStorage.getItem('lo-dia')||1)||1;
    g.onclick=()=>{const EN=LO_SIM.EN,z=Z[+sel.value];if(!z)return;const dia=Math.max(1,Math.min(15,+$('#enc-dia').value||1)),jug=Math.max(1,Math.min(6,+$('#enc-jug').value||1)),jef=$('#enc-jefes').checked;
      let dk=$('#enc-dif').value;if(dk==='azar')dk=pick(['facil','normal','normal','dificil']);const [lo,hi,nom]=RANG[dk];
      let pool=z.L.filter(i=>jef||!esJefe(EN[i]));if(!pool.length)pool=z.L.slice();
      const pres=jug*(16+dia*3.2),dentro=[],todos=[];
      for(let t=0;t<400;t++){const tipos=[...pool].sort(()=>Math.random()-.5).slice(0,1+Math.floor(Math.random()*Math.min(3,pool.length)));
        const L=[];let tot=0;const max=Math.min(7,jug+3);
        while(L.length<max){const i=pick(tipos);const a=amen(EN[i]);if(tot+a>pres*hi&&L.length)break;L.push(i);tot+=a;if(tot>=pres*lo&&Math.random()<.45)break}
        const r=tot/pres;const c={L,tot,r};todos.push(c);if(r>=lo&&r<=hi)dentro.push(c)}
      const best=dentro.length?pick(dentro):todos.sort((a,b)=>Math.abs(a.r-(lo+hi)/2)-Math.abs(b.r-(lo+hi)/2))[0];
      encProp=best.L;const r=best.r;const real=r<.78?'Fácil':r<=1.12?'Normal':r<=1.45?'Difícil':'Mortal';
      const cnt={};best.L.forEach(i=>cnt[i]=(cnt[i]||0)+1);
      $('#enc-out').innerHTML='<div class="enc-dif">Dificultad: <b>'+real+'</b>'+(real!==nom?' (pedida: '+nom+', no había combinación exacta)':'')+' · '+Math.round(r*100)+' % de lo que aguanta el grupo · '+esc(z.n)+' · día '+dia+'</div>'
        +Object.keys(cnt).map(i=>{const e=EN[i];const im=eImg(e);return '<div class="enc-e"><span class="enc-im">'+(im?'<img src="'+im+'" alt="">':'')+'</span><div><b>'+cnt[i]+' × '+esc(e.n)+'</b><small>'+e.pg+' PG · '+esc(e.dmg)+' '+esc(e.dt)+(e.hits>1?' ×'+e.hits:'')+' · Armadura '+e.ar+(e.w&&e.w.length?' · Débil a '+esc(e.w.join(', ')):'')+'</small></div></div>'}).join('')
        +'<p class="hint">Posibles en esta zona: '+pool.map(i=>esc(EN[i].n)).join(', ')+'.</p>';
      $('#enc-sim').disabled=false};
    $('#enc-sim').onclick=()=>{if(!encProp||!window.LO_SIM)return;LO_SIM.clearEnemies();LO_SIM.addEnemies(encProp);document.getElementById('simulador').scrollIntoView({behavior:'smooth'})};}

  /* ---------- Reglas rápidas: imprimir ---------- */
  function montaReglas(){const b=$('#rr-print');if(!b)return;b.onclick=()=>{const h=$('#rr-hoja').outerHTML;const w=window.open('','_blank');if(!w){window.print();return}
    w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Look Outside · Reglas rápidas</title><style>body{margin:0;font-family:system-ui,sans-serif}@page{size:A4;margin:10mm}.rr{padding:6mm}.rr-tit{font-family:monospace;font-size:18px;text-align:center;margin-bottom:10px;letter-spacing:.08em;color:#7a1c14}.rr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rr-c{border:1.5px solid #111;padding:7px 9px}.rr-c h4{margin:0 0 4px;font-family:monospace;font-size:12px;text-transform:uppercase;color:#7a1c14}.rr-c p{margin:0 0 3px;font-size:11.5px;line-height:1.35}.st-ic{width:14px;height:14px;vertical-align:-3px;image-rendering:pixelated}</style></head><body>'+h+'<script>onload=()=>{print()}<\/script></body></html>');w.document.close()}}

  const init=()=>{montaEventos();montaVecinos();montaReglas();setTimeout(montaEncuentros,300)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else setTimeout(init,120);

  const css=document.createElement('style');css.textContent=`
.enc-im{flex:0 0 56px;width:56px;height:56px;background:#0a0807;border:1px solid #3d322b;display:flex;align-items:center;justify-content:center;overflow:hidden}.enc-im img{max-width:100%;max-height:100%;image-rendering:pixelated}
.lo-partida{position:relative;display:inline-block}
.lo-partida-b{display:inline-flex;align-items:center;gap:6px}
.lo-car{font-size:10px;opacity:.8}
.lo-partida-m{position:absolute;right:0;top:calc(100% + 8px);z-index:70;background:#16110e;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22),6px 6px 0 #000;min-width:270px;padding:6px}
.lo-partida-m button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px dashed #3d322b;color:var(--text,#e6dcc6);padding:10px 12px;font:inherit;font-size:14px;cursor:var(--lo-ptr)}
.lo-partida-m button:last-child{border-bottom:0}
.lo-partida-m button small{display:block;color:var(--muted,#a89c88);font-size:12px;margin-top:2px}
.lo-partida-m button:hover,.lo-partida-m button:focus-visible{background:#2a211b;color:var(--lamp,#f2c14e)}
.lo-pan{position:fixed;inset:0;z-index:10050;background:rgba(5,4,3,.82);display:flex;align-items:flex-start;justify-content:center;padding:3vh 2vw;overflow:auto}
.lo-pan[hidden]{display:none}
.lo-pan-box{background:#120e0c;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22),8px 8px 0 #000;width:min(1180px,100%);max-height:none}
.lo-pan-head{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:2px solid #2a211b;position:sticky;top:0;background:#120e0c;z-index:2}
.lo-pan-head h2{margin:0;font-family:var(--cond);color:var(--lamp,#f2c14e);font-size:22px;letter-spacing:.06em}
.lo-pan-x{background:#1a1614;border:1px solid #3d322b;color:var(--text);font-size:18px;width:38px;height:38px;cursor:var(--lo-ptr)}
.lo-pan-body{padding:18px 20px 24px}
.dj-top{margin-bottom:16px}.dj-l{font-family:var(--cond);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.dj-bar{position:relative;height:26px;background:#0a0807;border:1px solid #3d322b;margin:6px 0 8px}.dj-bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#6b3a14,#c2741f);transition:width .3s}.dj-bar b{position:relative;display:block;text-align:center;line-height:26px;font-family:var(--cond);color:#fff;text-shadow:1px 1px 0 #000}
.dj-bt{display:flex;flex-wrap:wrap;gap:6px}.dj-bt button{background:#1a1614;border:1px solid #3d322b;color:var(--text);padding:6px 10px;font:inherit;font-size:13px;cursor:var(--lo-ptr)}.dj-bt button:hover{border-color:var(--lamp);color:var(--lamp)}
.dj-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.dj-c{background:#1a1614;border:1px solid #3d322b;border-top:3px solid var(--blood,#8a2a22);padding:12px 14px;box-shadow:3px 3px 0 #000}
.dj-c:nth-child(4){grid-column:span 3}
.dj-c h3{margin:0 0 8px;font-family:var(--cond);font-size:14px;letter-spacing:.1em;text-transform:uppercase;color:var(--lamp)}
.dj-c p,.dj-c li{font-size:14px;line-height:1.45;margin:0 0 6px}.dj-c ol{padding-left:18px;margin:0 0 6px}
.dj-t{width:100%;border-collapse:collapse;font-size:13.5px}.dj-t td{border-bottom:1px solid #2a211b;padding:5px 6px;vertical-align:top}.dj-t td:last-child{text-align:right;font-family:var(--cond);color:var(--lamp)}
.dj-st td:last-child{font-family:inherit;color:var(--muted);text-align:left;font-size:12.5px}
.dj-notas{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}
.dj-notas label{display:flex;flex-direction:column;gap:6px;font-family:var(--cond);font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--lamp)}
.dj-notas textarea,.cal-d textarea,.g-c textarea{background:#0a0807;color:var(--text);border:1px solid #3d322b;padding:9px;font:inherit;font-size:14px;line-height:1.45;min-height:150px;resize:vertical;text-transform:none;letter-spacing:0}
.dj-notas .hint{grid-column:1/-1}
.cal-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:12px 0 16px}
.cal-d{background:#1a1614;border:1px solid #3d322b;padding:10px;box-shadow:3px 3px 0 #000;display:flex;flex-direction:column;gap:6px}
.cal-d.hoy{border-color:var(--lamp);box-shadow:0 0 0 2px var(--lamp),3px 3px 0 #000}.cal-d.hecho{opacity:.6}
.cal-h{display:flex;align-items:center;gap:6px}.cal-h b{font-family:var(--cond);color:var(--lamp);font-size:15px}
.cal-hoy{background:var(--lamp);color:#120e0c;font-size:10px;padding:1px 5px;font-family:var(--cond);text-transform:uppercase}
.cal-ok{margin-left:auto;font-size:11px;color:var(--muted);display:flex;gap:4px;align-items:center}
.cal-t{display:inline-block;align-self:flex-start;font-size:10.5px;padding:1px 6px;margin-right:4px;font-family:var(--cond);text-transform:uppercase;letter-spacing:.06em;border:1px solid}
.cal-t.hab{color:#a9c95e;border-color:#a9c95e}.cal-t.ult{color:#e0574f;border-color:#e0574f}.cal-t.luz{color:#9fb0ff;border-color:#9fb0ff}.cal-t.fin{color:var(--lamp);border-color:var(--lamp)}.cal-t.fijo{color:#e8a0ff;border-color:#e8a0ff}.hj-op{display:inline-flex;gap:6px;align-items:center;margin-right:10px}
.cal-d textarea{min-height:110px;font-size:13px}
.g-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:10px}
.g-c{background:#1a1614;border:1px solid #3d322b;border-top:3px solid #a9c95e;padding:12px;box-shadow:3px 3px 0 #000;display:flex;flex-direction:column;gap:7px}
.g-c.caido{border-top-color:#e0574f;opacity:.85}
.g-h{display:flex;gap:6px}.g-h input{background:#0a0807;border:1px solid #3d322b;color:var(--text);padding:6px;font:inherit;min-width:0}.g-n{flex:1.4;font-family:var(--cond)!important;color:var(--lamp)!important}.g-cls{flex:1}
.g-x{background:none;border:1px solid #3d322b;color:var(--muted);cursor:var(--lo-ptr);width:32px}
.g-r{display:grid;grid-template-columns:72px 30px 1fr 30px;align-items:center;gap:6px;font-size:13px}.g-r span{color:var(--muted);text-transform:uppercase;font-size:11px;letter-spacing:.08em}
.g-r button{background:#0a0807;border:1px solid #3d322b;color:var(--text);height:28px;cursor:var(--lo-ptr);font-size:15px}.g-r b{text-align:center;font-family:var(--cond)}.g-r b input{width:42px;background:#0a0807;border:1px solid #3d322b;color:var(--text);font:inherit;text-align:center}
.g-en{color:var(--lamp)}.g-en i{color:#5a4c40;font-style:normal}
.g-bar{height:6px;background:#0a0807;border:1px solid #2a211b}.g-bar i{display:block;height:100%;background:#c0392b}
.g-st{display:flex;flex-wrap:wrap;gap:4px}.g-sb{background:#0a0807;border:1px solid #2a211b;width:32px;height:32px;padding:3px;cursor:var(--lo-ptr);opacity:.35;position:relative}.g-sb.on{opacity:1;border-color:var(--lamp)}.g-sb .st-ic{width:100%;height:100%;margin:0}.g-sb sup{position:absolute;right:1px;top:-3px;font-size:10px;color:#fff}
.g-c textarea{min-height:54px;font-size:13px}
@media(max-width:900px){.dj-grid,.dj-notas{grid-template-columns:1fr}.dj-c:nth-child(4){grid-column:auto}.cal-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.cal-g{grid-template-columns:1fr}.lo-pan{padding:0}.lo-pan-box{box-shadow:none}}

.herr .sbtn,.lo-pan .sbtn,.notice .sbtn{font-family:var(--cond);font-size:14px;letter-spacing:.03em;background:#241e1a;color:var(--bright,#f6eedb);border:2px solid var(--border,#3d322b);padding:8px 12px;cursor:var(--lo-ptr);box-shadow:3px 3px 0 #000;line-height:1.2;transition:transform .08s,box-shadow .08s,border-color .15s}
.herr .sbtn:hover:not(:disabled),.lo-pan .sbtn:hover:not(:disabled),.notice .sbtn:hover{border-color:var(--lamp);transform:translate(-1px,-1px);box-shadow:4px 4px 0 #000}
.herr .sbtn:disabled,.lo-pan .sbtn:disabled{opacity:.4;cursor:not-allowed}
.herr .sbtn.pri,.lo-pan .sbtn.pri{background:var(--lamp,#f2c14e);color:#1a1405;border-color:#000}
.herr .sbtn.ghost,.lo-pan .sbtn.ghost{background:transparent}
.notice .sbtn{padding:4px 10px;font-size:13px;margin:0 6px}
.vec .vec-x{font-size:12px;padding:4px 8px}
`;document.head.appendChild(css);
})();

/* ===== Fichas de ejemplo y fichas guardadas ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
  const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
  const norm=t=>(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ñ/g,'n');
  const FD=()=>window.LO_FDATA||{classes:[],cat:[],colB:[]};
  const KEY='lo-fichas';
  function clsImg(nombre){const id=norm(nombre).replace(/ñ/g,'n');const im=document.querySelector('#panel-'+id+' .clase-ref img');return im?im.src:''}
  function img(e){return (e.data&&e.data.portrait)||clsImg(e.cls)}
  function lista(){return LS.get(KEY,[])}
  function guardar(data,aviso){const L=lista();const d=JSON.parse(JSON.stringify(data));(d.comps||[]).forEach(c=>{if(c&&c.foto&&c.foto.length>60000)c.foto=''});
    L.unshift({id:'f'+Date.now(),name:d.name||'Sin nombre',cls:d.cls||'',fecha:new Date().toLocaleDateString('es-ES'),data:d});
    if(!LS.set(KEY,L)){d.portrait='';L[0].data=d;LS.set(KEY,L)}return L.length}
  function borrar(i){const L=lista();L.splice(i,1);LS.set(KEY,L)}

  /* modal de elegir (por encima de todo, también de la ficha) */
  function elegir(titulo){return new Promise(res=>{
    const L=lista();const m=document.createElement('div');m.className='lo-fg';
    const pinta=()=>{const L=lista();m.innerHTML='<div class="lo-fg-box"><div class="lo-fg-h"><h3>'+esc(titulo||'Fichas guardadas')+'</h3><button class="lo-fg-x" data-x>✕</button></div>'
      +(L.length?'<div class="lo-fg-g">'+L.map((e,i)=>'<div class="lo-fg-c" data-i="'+i+'" tabindex="0"><div class="lo-fg-im">'+(img(e)?'<img src="'+img(e)+'" alt="">':'')+'</div><b>'+esc(e.name)+'</b><small>'+esc(e.cls||'Sin clase')+' · '+esc(e.fecha||'')+'</small><button class="lo-fg-del" data-del="'+i+'" title="Borrar">Borrar</button></div>').join('')+'</div>':'<p class="hint">No hay fichas guardadas. Guárdalas desde la ficha del jugador o desde «Generar ficha de ejemplo» en Clases.</p>')+'</div>'};
    pinta();document.body.appendChild(m);
    const fin=v=>{m.remove();res(v)};
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-x]'))return fin(null);const d=e.target.closest('[data-del]');if(d){e.stopPropagation();if(confirm('¿Borrar esta ficha guardada?')){borrar(+d.dataset.del);pinta()}return}const c=e.target.closest('[data-i]');if(c)fin(+c.dataset.i)});
    m.addEventListener('keydown',e=>{if(e.key==='Escape')fin(null);if(e.key==='Enter'){const c=e.target.closest('[data-i]');if(c)fin(+c.dataset.i)}});
  })}

  /* generador de ficha aleatoria */
  const NOM=['Marta','Leo','Inés','Bruno','Clara','Hugo','Nora','Teo','Julia','Raúl','Elena','Iván','Sara','Óscar','Lucía','Dani','Alba','Marco','Vera','Pablo','Noelia','Jon','Irene','Saúl'];
  const APE=['Roy','Gagnon','Pelletier','Morin','Côté','Lavoie','Simard','Caron','Fortin','Ouellet','Bélanger','Girard'];
  const OFI=['camarera','repartidor','estudiante','enfermero','fontanera','guardia de seguridad','profesora en paro','cocinero de noche','dependienta','mecánico','teleoperadora','artista sin éxito'];
  const HIST=['Vive sola desde que su hermana se marchó. Nadie la echará de menos durante unos días.','Llegó al edificio hace un mes huyendo de algo que no cuenta.','Trabaja de noche y duerme de día; cuando todo empezó, estaba despierto.','Comparte piso con un compañero que lleva dos días sin salir de su cuarto.','Heredó el apartamento de su abuela y aún no ha deshecho las cajas.','Iba a mudarse la semana que viene. Ya tenía las maletas hechas.'];
  const PERS=['Callada y metódica.','Bromea cuando tiene miedo.','Desconfía de todo el mundo.','Protege a los demás antes que a sí mismo.','Impulsiva, actúa antes de pensar.','Habla mucho para no oír el silencio.'];
  const MIED=['La oscuridad total.','Los ruidos dentro de las paredes.','Quedarse sola.','Las ventanas.','Los insectos.','Perder el control.'];
  const OBJ=['Encontrar a alguien de otra planta.','Aguantar los 15 días sin mirar.','Saber qué es lo que hay fuera.','Proteger al vecino de al lado.','Salir del edificio.','Reunir comida para todos.'];
  function generar(clsName){
    const D=FD(),C=D.classes.find(c=>c.n===clsName)||pick(D.classes);const cat=D.cat;
    const S={name:pick(NOM)+' '+pick(APE),player:'',age:String(19+rnd(45)),job:pick(OFI),home:'Planta '+(1+rnd(3))+', apartamento '+(10*(1+rnd(3))+1+rnd(8)),gen:'',
      look:C.n==='Fracturado'?'si':(Math.random()<.25?'si':'no'),cls:C.n,day:1,pg:null,stress:0,energy:5,pos:'Frente',abil:{},bio:{historia:pick(HIST),personalidad:pick(PERS),miedos:pick(MIED),objetivo:pick(OBJ)}};
    // puntos: favorecer los atributos con modificador positivo
    const pts=[0,0,0],w=C.mod.map(m=>m>0?3:m<0?1:2);for(let k=0;k<5;k++){let t=rnd(w[0]+w[1]+w[2]),i=0;while(t>=w[i]){t-=w[i];i++}if(pts[i]<4)pts[i]++;else k--}S.pts=pts;
    // habilidades: dos al azar, al menos una activa
    const H=C.hab.filter(h=>h.t!=='U');const act=H.filter(h=>h.t==='E');const a1=pick(act.length?act:H);let a2=pick(H);let g=0;while(a2===a1&&g++<20)a2=pick(H);S.abil={[a1.n]:true,[a2.n]:true};
    // colapsos
    S.colB=Array.from({length:6},()=>({n:'',c:'',b:'',f:''}));
    const B=[].concat(...(D.colB||[]).map(t=>t.e||[]));const nB=S.look==='si'?(C.n==='Fracturado'?2:1):0;
    for(let k=0;k<nB&&B.length;k++){const e=pick(B);S.colB[k]={n:e.n,c:e.c||'',b:e.b||'',f:e.f||''}}
    // equipo
    const eqd=()=>({n:'',k:'armadura',ci:-1,a:0,e:''});S.equip={cuerpo:eqd(),cabeza:eqd(),pies:eqd(),acc:eqd()};
    const arm=(slot,p)=>{if(Math.random()>p)return;const L=cat.map((x,i)=>[x,i]).filter(([x])=>x.k==='armadura'&&x.slot===slot&&x.a<=1&&!/maldit/i.test(x.e||'')&&!/Mano izq/.test(x.c||''));if(!L.length)return;const [x,i]=pick(L);S.equip[slot]={n:x.n,k:'armadura',ci:i,a:x.a,e:x.e||''}};
    arm('cuerpo',.9);arm('cabeza',.45);arm('pies',.5);arm('acc',.2);
    // inventario: siempre un arma
    const slotd=()=>({n:'',k:'',ci:-1,d:'',tipo:'',alc:'',e:'',frag:false,ones:0,rota:false,big:false,nt:''});
    S.inv=Array.from({length:12},()=>slotd());let n=0;
    const pon=(x,i)=>{const o=S.inv[n++];o.n=x.n;o.k=x.k;o.ci=i;if(x.k==='armadura'){o.a=x.a;o.e=x.e||''}else{o.d=x.d||'';o.tipo=x.tipo||'';o.alc=x.alc||'';o.e=x.e||x.nt||''}o.frag=(x.k==='arma'&&x.r==='Común'&&/^CaC/.test(x.alc||''));};
    const W=cat.map((x,i)=>[x,i]).filter(([x])=>x.k==='arma'&&x.r==='Común'&&/^CaC/.test(x.alc||'')&&x.n!=='Manos vacías');
    pon(...pick(W));
    if(C.n==='Exterminador'){const p=cat.findIndex(x=>/^Pulverizador/.test(x.n));if(p>=0)pon(cat[p],p)}
    else if(Math.random()<.3){const R=cat.map((x,i)=>[x,i]).filter(([x])=>x.k==='arma'&&/distancia/i.test(x.alc||'')&&/Común|Poco común/.test(x.r||''));if(R.length)pon(...pick(R))}
    const O=cat.map((x,i)=>[x,i]).filter(([x])=>x.k==='objeto'&&/Recuperación|Alimentos|Herramientas|Bebidas/i.test(x.c||''));
    const no=2+rnd(3);for(let k=0;k<no&&O.length;k++)pon(...pick(O));
    if(C.n==='Cuidador'){S.compMode=Math.random()<.5?'dos':'una';S.comps=[{n:pick(['Bigotes','Trufa','Nube','Pelusa','Canela','Rata Ana']),pg:S.compMode==='una'?8:4,foto:''},{n:pick(['Moka','Lenteja','Botón','Chispa']),pg:4,foto:''}]}
    return S;
  }
  // resumen para la vista previa
  function resumen(S){const C=FD().classes.find(c=>c.n===S.cls)||{mod:[0,0,0],arm:0,inv:8,hab:[]};const at=[0,1,2].map(i=>Math.max(1,Math.min(8,1+S.pts[i]+C.mod[i]+(i===2&&S.look==='no'?1:0))));
    const nB=(S.colB||[]).filter(x=>x.n).length;const pg=12+2*at[0]+2*nB;const ar=Math.min(3,C.arm+['cuerpo','cabeza','pies'].reduce((a,k)=>a+(+S.equip[k].a||0),0));
    const inv=S.inv.filter(o=>o.n);const hab=C.hab.filter(h=>S.abil[h.n]);
    return '<div class="fe"><div class="fe-im">'+(clsImg(S.cls)?'<img src="'+clsImg(S.cls)+'" alt="">':'')+'</div><div class="fe-d"><h3>'+esc(S.name)+'</h3><p class="fe-sub">'+esc(S.cls)+' · '+(S.look==='si'?'Contaminado (ha mirado)':'Superviviente (no ha mirado)')+' · '+esc(S.age)+' años · '+esc(S.job)+'</p>'
      +'<div class="fe-at"><span>Fuerza <b>'+at[0]+'</b></span><span>Destreza <b>'+at[1]+'</b></span><span>Control <b>'+at[2]+'</b></span><span>PG <b>'+pg+'</b></span><span>Armadura <b>'+ar+'</b></span><span>Energía <b>5</b></span></div>'
      +'<p><b>Equipo:</b> '+(['cuerpo','cabeza','pies','acc'].map(k=>S.equip[k].n).filter(Boolean).map(esc).join(' · ')||'—')+'</p>'
      +'<p><b>Mochila:</b> '+inv.map(o=>esc(o.n)+(o.d?' ('+esc(o.d)+')':'')).join(' · ')+'</p>'
      +'<p><b>Habilidades:</b> '+hab.map(h=>esc(h.n)).join(' · ')+'</p>'
      +((S.colB||[]).filter(x=>x.n).length?'<p><b>Colapso B:</b> '+(S.colB.filter(x=>x.n).map(x=>esc(x.n)).join(' · '))+'</p>':'')
      +'<p class="fe-bio">'+esc(S.bio.historia)+' '+esc(S.bio.personalidad)+' Miedo: '+esc(S.bio.miedos.toLowerCase())+'</p></div></div>'}

  function abreFichaCon(data){try{localStorage.setItem('lookoutside_ficha_v1',JSON.stringify(data))}catch(e){alert('No se pudo guardar en la ficha.');return}
    const ifr=document.querySelector('.lo-ficha iframe');if(ifr){try{ifr.contentWindow.location.reload()}catch(e){}}
    if(window.LO&&LO.abreFicha)LO.abreFicha();}

  let actual=null;
  function vista(clsName){const P=window.LO_PANEL.panel('fej','Ficha de ejemplo');actual=generar(clsName);
    P.body.innerHTML=resumen(actual)+'<div class="herr"><button class="sbtn" data-fe="otra">Otra al azar</button><button class="sbtn pri" data-fe="guardar">Guardar en fichas guardadas</button><button class="sbtn" data-fe="abrir">Abrir en mi ficha</button></div><p class="hint" id="fe-msg">Todo es aleatorio pero válido: siempre lleva un arma, sus puntos suman 5 y sus habilidades son de la clase.</p>';
    P.body.onclick=e=>{const b=e.target.closest('[data-fe]');if(!b)return;const k=b.dataset.fe;
      if(k==='otra'){vista(clsName);return}
      if(k==='guardar'){const n=guardar(actual);$('#fe-msg',P.body).textContent='Guardada. Tienes '+n+' ficha(s) guardada(s). Las encontrarás al importar en la ficha, en el simulador y en la hoja de grupo.';return}
      if(k==='abrir'){if(confirm('¿Abrir esta ficha en tu ficha del jugador? Se sustituirá la que tengas ahora (guárdala antes si la quieres).')){window.LO_PANEL.cierra('fej');abreFichaCon(actual)}}};
    P.el.hidden=false;document.body.style.overflow='hidden'}

  function montaBotones(){$$('.class-panel').forEach(p=>{const fig=p.querySelector('.clase-ref');if(!fig||p.querySelector('.fe-btn'))return;
    const id=p.id.replace('panel-','');const C=FD().classes.find(c=>norm(c.n)===id);if(!C)return;
    const b=document.createElement('button');b.className='fe-btn';b.textContent='Ficha de ejemplo';b.onclick=()=>vista(C.n);fig.appendChild(b)})}

  window.LO_FICHAS={lista,guardar,borrar,elegir,img,generar,abreFichaCon};
  const init=()=>setTimeout(montaBotones,200);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

  const css=document.createElement('style');css.textContent=`
.fe-btn{display:block;margin:8px auto 0;font-family:var(--cond);font-size:12px;line-height:1.25;white-space:normal;background:#241e1a;color:var(--bright,#f6eedb);border:2px solid var(--cc,var(--border));padding:7px 10px;cursor:var(--lo-ptr);box-shadow:3px 3px 0 #000;width:100%}
.fe-btn:hover{border-color:var(--lamp);color:var(--lamp)}
.fe{display:grid;grid-template-columns:150px 1fr;gap:18px;align-items:start}
.fe-im img{width:150px;height:150px;object-fit:cover;image-rendering:pixelated;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22),4px 4px 0 #000}
.fe-d h3{margin:0;font-family:var(--cond);color:var(--lamp);font-size:22px}.fe-sub{color:var(--muted);margin:4px 0 10px}
.fe-at{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.fe-at span{background:#1a1614;border:1px solid #3d322b;padding:5px 9px;font-size:13px}.fe-at b{color:var(--lamp);font-family:var(--cond);font-size:15px}
.fe-d p{margin:0 0 7px;font-size:14.5px;line-height:1.5}.fe-bio{color:var(--muted);font-style:italic}
@media(max-width:640px){.fe{grid-template-columns:1fr}.fe-im img{width:110px;height:110px}}
.lo-fg{position:fixed;inset:0;z-index:10200;background:rgba(5,4,3,.85);display:flex;align-items:flex-start;justify-content:center;padding:6vh 3vw;overflow:auto}
.lo-fg-box{background:#120e0c;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22),8px 8px 0 #000;width:min(900px,100%);padding:16px 18px 20px;color:var(--text,#e6dcc6)}
.lo-fg-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.lo-fg-h h3{margin:0;font-family:var(--cond);color:var(--lamp,#f2c14e)}
.lo-fg-x{background:#1a1614;border:1px solid #3d322b;color:var(--text,#e6dcc6);width:36px;height:36px;cursor:var(--lo-ptr);font-size:16px}
.lo-fg-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.lo-fg-c{background:#1a1614;border:1px solid #3d322b;padding:10px;cursor:var(--lo-ptr);text-align:center;box-shadow:3px 3px 0 #000;display:flex;flex-direction:column;align-items:center;gap:4px}
.lo-fg-c:hover,.lo-fg-c:focus-visible{border-color:var(--lamp,#f2c14e);outline:none}
.lo-fg-im{width:96px;height:96px;background:#0a0807;border:1px solid #3d322b}.lo-fg-im img{width:100%;height:100%;object-fit:cover;image-rendering:pixelated}
.lo-fg-c b{font-family:var(--cond);color:var(--lamp,#f2c14e);font-size:14px}.lo-fg-c small{color:var(--muted,#a89c88);font-size:12px}
.lo-fg-del{margin-top:4px;background:none;border:1px solid #3d322b;color:var(--muted,#a89c88);font-size:11px;padding:2px 8px;cursor:var(--lo-ptr)}
.lo-fg-del:hover{border-color:#e0574f;color:#e0574f}
`;document.head.appendChild(css);
})();

/* ===== Bestiario compacto, colores por tipo de horror y mapa de zonas ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const HZ={ojos:['Ojos','#e0574f'],dientes:['Dientes','#e8dcb8'],carne:['Carne','#c2415a'],cosmos:['Cósmico','#8a6cff'],moho:['Moho','#7fa63a'],ratas:['Ratas','#a07a52'],pintura:['Pintura','#d46ad8'],agua:['Agua','#3f97e0'],hielo:['Hielo','#9fd3ff'],hilo:['Hilo','#d4a72c'],trinchera:['Guerra','#8f8f62'],fuego:['Fuego','#ff7a2a'],sanidad:['Sanidad','#4fb3a8'],alcantarillas:['Alcantarillas','#6b8a3c'],artropodo:['Artrópodos','#c4703c'],hongos:['Hongos','#a77bd1'],parking:['Parking','#f2c14e'],glitch:['Eléctrico','#5fcde4'],custom:['Custom','#f2c14e']};
  const ZT={custom:'custom',pasillo:'ojos',apt36:'ojos',apt37:'ojos',apt38:'carne',apt31:'carne',apt32:'dientes',apt34:'hielo',apt30:'hilo',p2pasillo:'carne',apt20:'agua',apt21:'pintura',apt24:'carne',apt25:'carne',apt27:'pintura',apt28:'agua',p1pasillo:'carne',p1ratnest:'ratas',p1frederic:'carne',p1apt18:'moho',p1apt11:'carne',p1apt12:'carne','gf-lobby':'fuego','gf-mutt':'ratas','gf-landlord':'trinchera','gf-sanitation':'sanidad','gf-womensbath':'agua','gf-convenience':'carne','basement-stairwell':'cosmos','basement-arthropod':'artropodo','basement-office':'cosmos','basement-storage':'carne','basement-sewers':'alcantarillas','basement-boiler':'fuego','basement-fungal':'hongos','basement-parking':'parking','basement-elevator':'cosmos','basement-tomb':'cosmos','basement-pit':'carne','other-poweroutage':'glitch','other-meatworld':'carne','other-glitch':'glitch','other-floor4':'cosmos','other-rafta':'agua','other-roof':'ojos'};
  const PL=[['Planta 3','días 1–4',t=>!t.getAttribute('style')],['Planta 2','días 3–7',t=>/accent3/.test(t.getAttribute('style'))],['Planta 1','días 6–9',t=>/accent4/.test(t.getAttribute('style'))],['Planta baja','días 7–11',t=>/--fire/.test(t.getAttribute('style'))],['Sótano','días 9–14',t=>/ff6666/.test(t.getAttribute('style'))],['Otros lugares','según la historia',t=>/var\(--accent\)/.test(t.getAttribute('style'))],['El tejado','día 15',t=>/ffd700/.test(t.getAttribute('style'))],['Custom','creados por vuestra mesa',t=>t.dataset.custom==='1']];
  const zid=t=>{const m=/showZone\('([^']+)'/.exec(t.getAttribute('onclick')||'');return m?m[1]:null};

  function separadores(){$$('#enemigos [id^="zone-"]').forEach(p=>{if(p.id==='zone-tabs'||p.querySelector(':scope > .hz-sep'))return;const z=p.id.slice(5),k=ZT[z];if(!k)return;const [n,c]=HZ[k];
    p.style.setProperty('--hz',c);const d=document.createElement('div');d.className='hz-sep';d.innerHTML='<span class="hz-px"></span><span class="hz-l">Horror · '+n+'</span><span class="hz-px"></span>';p.insertBefore(d,p.firstChild)});}

  function pon(c,ab){c.classList.toggle('abierta',ab);const t=c.querySelector('.ec-tog');if(t){t.firstChild.textContent=ab?'Reducir':'Ampliar';t.setAttribute('aria-expanded',ab)}if(ab&&window.LO_MONTA_ENEMIGO)LO_MONTA_ENEMIGO(c)}
  function compactas(){$$('#enemigos .enemy-card').forEach(c=>{if(c.dataset.mini)return;c.dataset.mini='1';const h=c.querySelector('.enemy-header'),b=c.querySelector('.enemy-body');if(!h||!b)return;
    const t=document.createElement('button');t.className='ec-tog';t.type='button';t.setAttribute('aria-expanded','false');t.innerHTML='<span>Ampliar</span>';const nb=h.children[1]||h;nb.appendChild(t);
    h.addEventListener('click',e=>{if(e.target.closest('a,.eimg img'))return;pon(c,!c.classList.contains('abierta'))});});
    const z=$('#enemigos #zone-tabs');if(z&&!$('#ec-todas')){const b=document.createElement('div');b.className='ec-bar';b.innerHTML='<button id="ec-todas" type="button">Ampliar todas</button><button id="ec-ninguna" type="button">Reducir todas</button>';z.insertAdjacentElement('afterend',b);
      $('#ec-todas').onclick=()=>$$('#enemigos .class-panel.active .enemy-card').forEach(c=>pon(c,true));
      $('#ec-ninguna').onclick=()=>$$('#enemigos .enemy-card.abierta').forEach(c=>pon(c,false));}
    window.LO_ABRE_ENEMIGO=el=>{const c=el&&el.closest&&el.closest('.enemy-card');if(c&&!c.classList.contains('abierta'))pon(c,true)};
    if(!window.__loHerm){window.__loHerm=1;document.addEventListener('click',e=>{const b=e.target.closest('.ec-hermano');if(!b)return;const c=document.querySelector('#enemigos .enemy-card[data-ci="'+b.dataset.ci+'"][data-fi="'+b.dataset.fi+'"]');if(!c)return;
      pon(c,true);c.scrollIntoView({behavior:'smooth',block:'start'});c.classList.remove('ec-flash');void c.offsetWidth;c.classList.add('ec-flash')})}}

  function mapa(){const M=$('#zonas-mapa');if(!M)return;const tabs=$$('#zone-tabs .class-tab');let h='';
    PL.forEach(([n,d,f])=>{const L=tabs.filter(f);if(!L.length)return;
      h+='<div class="zm-pl"><div class="zm-h"><b>'+n+'</b><span>'+d+'</span></div><div class="zm-g">'+L.map(t=>{const id=zid(t);const p=document.getElementById('zone-'+id);if(!p)return'';const k=ZT[id],hz=HZ[k]||['','#888'];
        const im=p.querySelector('.enemy-card .eimg img');const ds=(p.querySelector('.card p')||{}).textContent||'';const ne=p.querySelectorAll('.enemy-card').length;
        return '<button class="zm-z" data-z="'+id+'" style="--hz:'+hz[1]+'"><span class="zm-im">'+(im?'<img src="'+im.src+'" alt="">':'')+'</span><span class="zm-t"><b>'+esc(t.textContent.trim())+'</b><small>'+esc(hz[0])+' · '+ne+' enemigo'+(ne===1?'':'s')+'</small><em>'+esc(ds.split(/(?<=\.)\s/)[0].slice(0,140))+'</em></span></button>'}).join('')+'</div></div>'});
    M.innerHTML=h;
    M.onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const t=tabs.find(x=>zid(x)===b.dataset.z);if(t)t.click();const en=document.getElementById('enemigos');if(en.hidden){alert('El bestiario está oculto en Modo jugador.');return}document.getElementById('zone-tabs').scrollIntoView({behavior:'smooth',block:'start'})};}

  const init=()=>{separadores();compactas();mapa()};window.LO_BEST_REFRESH=init;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else setTimeout(init,60);
  const css=document.createElement('style');css.textContent=`
#enemigos .enemy-card{border-left:4px solid var(--hz,#3d322b)!important}
#enemigos .enemy-card:not(.abierta) .enemy-body{display:none}
#enemigos .enemy-card .enemy-header{cursor:var(--lo-ptr);position:relative}
#enemigos .enemy-card:not(.abierta){padding-bottom:10px!important;margin-bottom:10px!important}
.ec-grupo{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:14px;padding-top:10px;border-top:1px dashed #3d322b}
.ec-grupo-l{font-family:var(--cond);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#a89c88);margin-right:4px}
.ec-hermano{background:#0f0c0a;border:1px solid #3d322b;color:var(--text,#e6dcc6);font-family:var(--cond);font-size:12px;padding:4px 8px;cursor:var(--lo-ptr)}
.ec-hermano:hover,.ec-hermano:focus-visible{border-color:var(--hz,var(--lamp));color:var(--lamp);outline:none}
.ec-dt{display:block;margin-top:3px}.ec-dt .tag{font-size:9px}
#enemigos .enemy-card.ec-flash{animation:ecFl 1.2s steps(6)}@keyframes ecFl{0%,50%{box-shadow:0 0 0 3px var(--lamp,#f2c14e)}100%{box-shadow:none}}
.ec-tog{display:inline-block;margin-top:8px;background:#0f0c0a;border:1px solid var(--hz,#3d322b);color:var(--text,#e6dcc6);font-family:var(--cond);font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding:5px 9px;cursor:var(--lo-ptr);white-space:nowrap}
.ec-tog:hover{color:var(--lamp);border-color:var(--lamp)}
.ec-bar{display:flex;gap:8px;justify-content:flex-end;margin:10px 0 4px}.ec-bar button{background:#1a1614;border:1px solid #3d322b;color:var(--muted,#a89c88);font-family:var(--cond);font-size:11px;letter-spacing:.08em;text-transform:uppercase;padding:5px 10px;cursor:var(--lo-ptr)}.ec-bar button:hover{color:var(--lamp);border-color:var(--lamp)}
.hz-sep{display:flex;align-items:center;gap:10px;margin:0 0 14px}
.hz-px{flex:1;height:8px;background:repeating-linear-gradient(90deg,var(--hz) 0 8px,transparent 8px 12px,var(--hz) 12px 14px,transparent 14px 20px);opacity:.85;image-rendering:pixelated;box-shadow:0 2px 0 #000}
.hz-l{font-family:var(--cond);font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--hz);text-shadow:1px 1px 0 #000;white-space:nowrap}
.zonas-mapa{display:flex;flex-direction:column;gap:18px;margin-top:14px}
.zm-h{display:flex;align-items:baseline;gap:10px;border-bottom:1px dashed #3d322b;padding-bottom:6px;margin-bottom:10px}.zm-h b{font-family:var(--cond);color:var(--lamp);font-size:16px;letter-spacing:.08em;text-transform:uppercase}.zm-h span{color:var(--muted,#a89c88);font-size:13px}
.zm-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.zm-z{display:grid;grid-template-columns:64px 1fr;gap:12px;text-align:left;background:#1a1614;border:1px solid #3d322b;border-left:4px solid var(--hz);padding:10px;cursor:var(--lo-ptr);color:var(--text,#e6dcc6);font:inherit;box-shadow:3px 3px 0 #000}
.zm-z:hover,.zm-z:focus-visible{border-color:var(--hz);outline:none;transform:translate(-1px,-1px);box-shadow:4px 4px 0 #000}
.zm-im{width:64px;height:64px;background:#0a0807;border:1px solid #2a211b;display:flex;align-items:center;justify-content:center;overflow:hidden}.zm-im img{max-width:100%;max-height:100%;image-rendering:pixelated}
.zm-t b{display:block;font-family:var(--cond);font-size:14px;color:var(--bright,#f6eedb)}.zm-t small{display:block;color:var(--hz);font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin:2px 0 4px}.zm-t em{font-style:normal;font-size:13px;color:var(--muted,#a89c88);line-height:1.4}
@media(max-width:700px){.zm-g{grid-template-columns:1fr}}
`;document.head.appendChild(css);
})();

/* ===== Easter eggs ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OJOS=['data:image/png;base64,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','data:image/png;base64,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','data:image/png;base64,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'];
  const LO=window.LO||{};

  /* --- sonido corto con WebAudio --- */
  let AC=null;function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
  function mudo(){try{const a=JSON.parse(localStorage.getItem('lo-musica')||'{}');return !!a.mute}catch(e){return false}}
  function chirrido(dur,vol){const c=ac();if(!c||mudo())return;const t=c.currentTime,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(c.destination);
    const b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.02?1:.45);
    const n=c.createBufferSource();n.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(380,t+dur);f.Q.value=.8;n.connect(f);f.connect(g);n.start(t);
    [55,58.3,110.6].forEach(fr=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(fr*2,t);o.frequency.exponentialRampToValueAtTime(fr,t+dur);const og=c.createGain();og.gain.value=.35;o.connect(og);og.connect(g);o.start(t);o.stop(t+dur)})}
  function zumbido(dur){const c=ac();if(!c||mudo())return;const t=c.currentTime,g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+dur);g.connect(c.destination);[49,73.5].forEach(f=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+dur)})}

  /* --- 1. escribir «look outside» --- */
  let buf='';
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(t.tagName)))return;
    if(e.key.length!==1)return;buf=(buf+e.key.toLowerCase()).slice(-14);if(/look ?outside$/.test(buf)){buf='';miradaCorta()}});
  function miradaCorta(){const av=$('.lo-aviso');document.body.classList.add('has-mirado');zumbido(1.6);
    if(av){av.innerHTML='Lo has escrito.<small>Escribirlo también cuenta.</small>';av.classList.add('on')}
    setTimeout(()=>{document.body.classList.remove('has-mirado');if(av)av.classList.remove('on')},reduce?900:1700)}

  /* --- 2. siete toques en la placa del apartamento --- */
  const IMPOS=['00','666','13½','∞','−1','404','4̷4̷','??','0.5','99999'];
  let toques=[];
  document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.sec-head');if(!h||e.target.closest('a,button'))return;
    const r=h.getBoundingClientRect(),cs=getComputedStyle(h,'::before');const bl=r.left+(parseFloat(cs.left)||0),bt=r.top+(parseFloat(cs.top)||0),bw=parseFloat(cs.width)||170,bh=parseFloat(cs.height)||28;
    const enPlaca=e.clientX>=bl-6&&e.clientX<=bl+bw+6&&e.clientY>=bt-6&&e.clientY<=bt+bh+6;if(!enPlaca)return;
    const ahora=Date.now();toques=toques.filter(x=>ahora-x.t<2600&&x.h===h);toques.push({t:ahora,h});
    if(toques.length>=7){toques=[];h.dataset.imposible=IMPOS[Math.floor(Math.random()*IMPOS.length)];h.classList.add('lo-placa-rara');if(LO.llamar)LO.llamar();setTimeout(()=>h.classList.remove('lo-placa-rara'),1400)}},true);

  /* --- 3. día 15: la pintada cambia --- */
  window.LO_PINTADA=n=>{const p=$('.pintada');if(!p)return;if(n>=15){p.classList.add('final');p.innerHTML='YA ESTÁ<br>AQUÍ<small>— día 15 de 15 —</small>'}else{p.classList.remove('final');p.innerHTML='NO MIRES <br>FUERA<small>— día '+n+' de 15 —</small>'}};
  setTimeout(()=>{const n=+(localStorage.getItem('lo-dia')||1)||1;if(n>=15)LO_PINTADA(n)},400);

  /* --- 4. diez veces seguidas mirando fuera: el ojo --- */
  let mir=[];
  window.LO_CUENTA_MIRAR=function(){const ahora=Date.now();mir=mir.filter(t=>ahora-t<180000);mir.push(ahora);if(mir.length>=10){mir=[];screamer();return true}return false};
  function screamer(){
    const d=document.createElement('div');d.className='lo-grito';
    d.innerHTML='<div class="lg-ojo"><img class="lg-r" src="'+OJOS[0]+'" alt=""><img class="lg-c" src="'+OJOS[0]+'" alt=""><img class="lg-m" src="'+OJOS[0]+'" alt=""></div><div class="lg-ruido"></div><div class="lg-txt">TE ESTABA MIRANDO</div>';
    document.body.appendChild(d);chirrido(reduce?.9:1.9,.55);
    const im=$$('img',d);let k=0;const sec=[0,1,2,1,0,2,2,1,0,2];
    const iv=setInterval(()=>{k++;const f=OJOS[sec[k%sec.length]];im.forEach(x=>x.src=f);d.style.setProperty('--gx',(Math.random()*24-12)+'px');d.style.setProperty('--gy',(Math.random()*10-5)+'px');d.style.setProperty('--c1',Math.floor(Math.random()*70)+'%');d.style.setProperty('--c2',Math.floor(Math.random()*30+8)+'%')},reduce?220:75);
    requestAnimationFrame(()=>d.classList.add('on'));
    setTimeout(()=>{d.classList.add('fuera')},reduce?1000:1900);
    setTimeout(()=>{clearInterval(iv);d.remove()},reduce?1400:2500);
  }

  /* --- 5. las fotos del manual tienen una nota detrás --- */
  const NOTAS=['No abras la cortina del salón. La tela ya no es tela.','Día 9. El del 32 ya no tiene boca. Tiene muchas.','Si llaman tres veces y paran, no es un vecino. No abras.','Los astrónomos mienten sobre una cosa. Todavía no sé cuál.','Conté los escalones al bajar: 41. Al subir: 42.','Guardé comida bajo la tabla suelta del baño. Si sigue ahí, cógela. Yo ya no la necesito.','Sybil lo oye todo. TODO. Habla bajo.','Si estás leyendo esto, has mirado detrás de la foto. Eso también cuenta.','El ascensor baja a una planta que no existe. No pulses el botón sin número.','Las ratas no huyen de nosotros. Huyen de lo que viene detrás.','Hoy el pintor me ha pedido que posara. Le he dicho que no. Él ya me había pintado.','No comas nada que esté caliente si nadie lo ha cocinado.','Si el pasillo es más largo de lo normal, vuelve. No sigas.','Mi reflejo parpadea un segundo tarde.','Jasper dice que el ritual nos salvará. Jasper no tiene sombra.','Quedan pocos días. Después, ya no hará falta esconderse.'];
  function sangre(cv,seed){const x=cv.getContext('2d');let s=seed*9301+49297;const r=()=>((s=(s*9301+49297)%233280)/233280);
    const C=['#5a0a0a','#7a1010','#9b1a14','#3a0606'];const n=3+Math.floor(r()*3);
    for(let k=0;k<n;k++){const borde=r()<.5,cx=borde?(r()<.5?Math.floor(r()*14):cv.width-1-Math.floor(r()*14)):Math.floor(r()*cv.width),cy=borde?Math.floor(r()*cv.height):(r()<.5?Math.floor(r()*12):cv.height-1-Math.floor(r()*10)),R=2+Math.floor(r()*4);x.fillStyle=C[Math.floor(r()*C.length)];
      for(let y=-R;y<=R;y++)for(let xx=-R;xx<=R;xx++)if(xx*xx+y*y<=R*R+r()*3)x.fillRect(cx+xx,cy+y,1,1);
      for(let g=0;g<6;g++){const a=r()*6.28,dd=R+2+r()*6;x.fillRect(Math.round(cx+Math.cos(a)*dd),Math.round(cy+Math.sin(a)*dd),1+Math.floor(r()*2),1+Math.floor(r()*2))}
      if(r()<.6){const L=4+Math.floor(r()*14);for(let y=0;y<L;y++)x.fillRect(cx+(y%5===4?1:0),cy+R+y,1+(y<L-3?1:0),1)}}}
  function fotos(){$$('figure.sec-art.r,figure.sec-art.f,figure.sec-art.b,figure.door-fig').forEach((f,i)=>{if(f.dataset.nota)return;if(f.closest('#simulador'))return;f.dataset.nota='1';
    f.classList.add('lo-foto');f.setAttribute('tabindex','0');f.setAttribute('role','button');f.setAttribute('aria-label','Foto: pulsa para darle la vuelta');f.title='Dale la vuelta';
    const b=document.createElement('div');b.className='lo-foto-b';b.innerHTML='<canvas width="80" height="60"></canvas><span>'+NOTAS[i%NOTAS.length]+'</span>';f.appendChild(b);sangre(b.firstChild,i+3);
    const gira=()=>{if(f.classList.contains('girando'))return;f.classList.add('girando');setTimeout(()=>f.classList.toggle('vuelta'),reduce?0:170);setTimeout(()=>f.classList.remove('girando'),reduce?0:360)};
    f.addEventListener('click',e=>{if(e.target.closest('a,button'))return;gira()});f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();gira()}});});}
  setTimeout(fotos,300);

  const css=document.createElement('style');css.textContent=`
.sec-head.lo-placa-rara::before{content:"APARTAMENTO " attr(data-imposible)!important;color:#ff3b30!important;animation:loPlaca .12s steps(2) infinite}
@keyframes loPlaca{0%{transform:translate(0,0)}50%{transform:translate(-2px,1px) skewX(-6deg)}100%{transform:translate(2px,-1px)}}
.pintada.final{color:#ff2a2a!important;text-shadow:0 0 8px rgba(255,0,0,.6),2px 3px 0 rgba(0,0,0,.7)!important;animation:loPint 3s steps(1) infinite}
@keyframes loPint{0%,92%,100%{opacity:.92}94%{opacity:.3}96%{opacity:1}}
.lo-grito{position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;overflow:hidden}
.lo-grito.on{opacity:1}.lo-grito.fuera{opacity:0;transition:opacity .5s steps(4)}
.lg-ojo{position:relative;width:min(118vw,180vh);aspect-ratio:407/346;transform:translate(var(--gx,0),var(--gy,0)) scale(1.04);animation:lgZoom 1.9s cubic-bezier(.2,.9,.3,1) forwards}
@keyframes lgZoom{0%{transform:scale(.35)}18%{transform:scale(1.05)}100%{transform:scale(1.35)}}
.lg-ojo img{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.lg-r{transform:translate(-7px,0);mix-blend-mode:screen;filter:saturate(3) hue-rotate(-30deg) brightness(.9);opacity:.8}
.lg-c{transform:translate(7px,0);mix-blend-mode:screen;filter:saturate(3) hue-rotate(160deg) brightness(.9);opacity:.8}
.lg-m{clip-path:inset(var(--c1,40%) 0 calc(100% - var(--c1,40%) - var(--c2,12%)) 0);transform:translateX(calc(var(--gx,0px) * 2))}
.lg-ruido{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 2px,transparent 2px 4px);mix-blend-mode:overlay;animation:lgRu .08s steps(2) infinite}
@keyframes lgRu{50%{transform:translateY(2px)}}
.lg-txt{position:absolute;bottom:7vh;left:0;right:0;text-align:center;font-family:var(--cond);color:#ff2a2a;font-size:clamp(16px,3vw,30px);letter-spacing:.4em;text-shadow:3px 0 #00e5ff,-3px 0 #ff00aa;opacity:.85}
.lo-foto{cursor:var(--lo-ptr)}
.lo-foto.girando{animation:loGira .36s steps(6)}
@keyframes loGira{0%{scale:1 1}50%{scale:0 1}100%{scale:1 1}}
.lo-foto-b{position:absolute;inset:0;background:#e9dfc9;display:none;align-items:center;justify-content:center;text-align:center;padding:10px;overflow:hidden}
.lo-foto.vuelta .lo-foto-b{display:flex}.lo-foto.vuelta img{visibility:hidden}
.lo-foto-b canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.lo-foto-b span{position:relative;font-family:'Special Elite',var(--mono);color:#1e120c;font-size:clamp(12px,1.4vw,16px);font-weight:600;line-height:1.35;transform:rotate(-2deg)}

`;document.head.appendChild(css);
})();

/* ===== Cuatro partes: Manual, El edificio, Herramientas y Partida ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const G=window.LO_GRUPOS||[];if(!G.length)return;
  const ET=window.LO_ETIQ||{};
  const DE={};G.forEach(g=>g.L.forEach(x=>DE[x]=g.id));
  const indice=$('#indice');
  const cab=document.createElement('div');cab.id='vista-cab';cab.className='vista-cab';
  const firstSec=$('section');firstSec.parentNode.insertBefore(cab,firstSec);
  const iniciales=[$('.hero'),$('.city-banner'),indice].filter(Boolean);
  let actual=null;

  function srcIco(x){const a=$('#navpanel a[href="#'+x+'"] img');return a?a.src:''}
  function pinta(g){const gr=G.find(z=>z.id===g);if(!gr){cab.innerHTML='';return}
    const gi=$('.v4[data-vista="'+g+'"] img');
    cab.innerHTML='<div class="vc-top"><a href="#v-inicio" class="vc-back">← Índice general</a><span class="vc-mig">Índice › '+gr.n+'</span></div>'
      +'<div class="vc-tit">'+(gi?'<img src="'+gi.src+'" alt="">':'')+'<div><h2>'+gr.n+'</h2><p>'+gr.d+'</p></div></div>'
      +'<ul class="menu menu-6 vc-menu">'+gr.L.filter(x=>{const sc=document.getElementById(x);return !(sc&&sc.hidden)}).map(x=>'<li><a href="#'+x+'"><span class="m-ico"><img src="'+srcIco(x)+'" alt=""></span><span class="m-name">'+(ET[x]||x)+'</span></a></li>').join('')+'</ul>'
      +(g==='partida'?'<p class="vc-nota">Todo lo que se apunta aquí se guarda en este navegador. La ficha también se abre desde el menú, en cualquier momento.</p>':'<p class="vc-nota">Debajo tienes todos los apartados de esta parte, en este orden. Puedes bajar leyendo o saltar a uno.</p>');}

  function vista(g,sinScroll){
    if(g==='inicio')g=null;actual=g;document.body.dataset.vista=g||'inicio';
    try{sessionStorage.setItem('lo-vista',g||'inicio')}catch(e){}
    iniciales.forEach(e=>e.classList.toggle('lo-fuera',!!g));
    $$('section').forEach(s=>{const v=DE[s.id];s.classList.toggle('lo-fuera',!g||v!==g)});
    cab.classList.toggle('lo-fuera',!g);pinta(g);
    requestAnimationFrame(()=>{dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'))});setTimeout(()=>dispatchEvent(new Event('scroll')),500);if(!sinScroll)irY(g?cab:indice);
  }
  const cabeza=el=>el.tagName==='SECTION'&&el.querySelector('.sec-head')||el;
  function irY(el){if(!el)return;el=cabeza(el);const f=()=>{const y=el.getBoundingClientRect().top+scrollY-(el.classList.contains('sec-head')?92:74);window.scrollTo({top:Math.max(0,y),behavior:'instant'})};requestAnimationFrame(()=>requestAnimationFrame(f));setTimeout(f,160);setTimeout(f,420);
    // las imágenes que cargan después empujan el texto: se recoloca salvo que ya se haya movido la persona o haya otro salto
    const n=irY.n=(irY.n||0)+1;let quieto=true;const para=()=>{quieto=false};const EV=['wheel','touchstart','keydown','pointerdown'];EV.forEach(x=>addEventListener(x,para,{passive:true}));
    [900,1600,2400].forEach(t=>setTimeout(()=>{if(quieto&&irY.n===n)f();if(t===2400)EV.forEach(x=>removeEventListener(x,para))},t))}
  // historial: cada salto deja una entrada y recuerda por dónde ibas, para que atrás y adelante funcionen
  function apunta(h){if(location.hash==='#'+h)return;try{history.replaceState({y:scrollY},'');history.pushState(null,'','#'+h)}catch(e){location.hash=h;return}
    dispatchEvent(new HashChangeEvent('hashchange'))}
  let volverY=null;
  addEventListener('popstate',e=>{volverY=e.state&&typeof e.state.y==='number'?e.state.y:null});
  addEventListener('hashchange',e=>{if(!e.isTrusted)return;const h=location.hash.slice(1),y=volverY;volverY=null;
    const t=h&&!h.startsWith('v-')&&!h.startsWith('p-')?document.getElementById(h):null;
    const v=!h?'inicio':h.startsWith('v-')?h.slice(2):t&&(vistaDe(t)||DE[h]);if(!v)return;
    if((v==='inicio'?null:v)!==actual)vista(v,true);
    const f=()=>scrollTo({top:y!=null?y:t?Math.max(0,cabeza(t).getBoundingClientRect().top+scrollY-92):0,behavior:'instant'});
    f();if(y!=null){irY.n=(irY.n||0)+1;requestAnimationFrame(f);setTimeout(f,120)}else if(t)irY(t)});
  function vistaDe(el){const s=el&&el.closest&&el.closest('section');return s?DE[s.id]:null}
  window.LO_VISTA=vista;
  window.LO_IR_A=function(el){const v=vistaDe(el);if(v&&v!==actual)vista(v,true)};

  // enlaces internos: cambiar de parte si hace falta
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const h=a.getAttribute('href').slice(1);if(!h)return;
    if(h.startsWith('v-')){e.preventDefault();const nb=$('#nav');if(nb&&nb.classList.contains('open')&&$('#navbtn'))$('#navbtn').click();apunta(h);vista(h.slice(2));return}
    if(h==='p-ficha'){e.preventDefault();e.stopPropagation();const nb=$('#nav');if(nb&&nb.classList.contains('open')&&$('#navbtn'))$('#navbtn').click();if(window.LO&&LO.abreFicha)LO.abreFicha();return}
    if(h==='p-online'){e.preventDefault();e.stopPropagation();location.href='partida.html';return}
    if(h.startsWith('p-'))return; // los paneles de Partida los abre partida.js
    if(h==='indice'){e.preventDefault();if(actual)cab.scrollIntoView({block:'start',behavior:'smooth'});else indice.scrollIntoView({block:'start',behavior:'smooth'});return}
    const t=document.getElementById(h);if(!t)return;const v=vistaDe(t)||DE[h];
    if(v&&v!==actual){e.preventDefault();const nb=$('#nav');if(nb&&nb.classList.contains('open')&&$('#navbtn'))$('#navbtn').click();apunta(h);vista(v,true);irY(t);return}
    if(t.tagName==='SECTION'&&!Object.keys(a.dataset).length){e.preventDefault();const nb=$('#nav');if(nb&&nb.classList.contains('open')&&$('#navbtn'))$('#navbtn').click();apunta(h);irY(t)}
  },true);

  // botón «Índice general» en lugar del de Partida
  (function(){const fb=$('.lo-btn-ficha');if(!fb)return;const b=document.createElement('button');b.type='button';b.className='lo-btn lo-btn-indice';b.innerHTML='<svg class="lo-ico-ind" viewBox="0 0 8 8" width="16" height="16" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M3 0h2v1h1v1h1v1h1v1H7v4H5V5H3v3H1V4H0V3h1V2h1V1h1z"/></svg><span class="lo-txt">Índice general</span>';b.title='Volver al índice general';b.setAttribute('aria-label','Volver al índice general');
    b.onclick=()=>{const nb=$('#nav');if(nb&&nb.classList.contains('open')&&$('#navbtn'))$('#navbtn').click();apunta('v-inicio');vista('inicio')};fb.parentNode.insertBefore(b,fb);})();
  // inicio
  const h0=location.hash.slice(1);let ini='inicio';try{ini=sessionStorage.getItem('lo-vista')||'inicio'}catch(e){}
  if(h0.startsWith('v-'))ini=h0.slice(2);else if(h0&&document.getElementById(h0)){const v=vistaDe(document.getElementById(h0))||DE[h0];if(v)ini=v}
  vista(ini,true);
  if(h0&&!h0.startsWith('v-')&&document.getElementById(h0))setTimeout(()=>irY(document.getElementById(h0)),300);

  const css=document.createElement('style');css.textContent=`
.lo-fuera{display:none!important}
.vistas4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:14px}
.v4{display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:center;background:#1a1614;border:2px solid #070605;box-shadow:0 0 0 2px var(--border,#3d322b),5px 5px 0 #000;padding:14px;text-decoration:none;color:var(--text,#e6dcc6);transition:transform .08s,box-shadow .08s}
.v4:hover,.v4:focus-visible{box-shadow:0 0 0 2px var(--lamp,#f2c14e),7px 7px 0 #000;transform:translate(-2px,-2px);outline:none}
.v4-im{width:96px;height:96px;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22);background:#120e0c;overflow:hidden}.v4-im img{width:100%;height:100%;image-rendering:pixelated;display:block}
.v4-t b{display:block;font-family:var(--cond);font-size:24px;color:var(--lamp,#f2c14e);letter-spacing:.04em}
.v4-t small{display:block;font-size:14px;color:var(--text);line-height:1.45;margin:4px 0}
.v4-t em{font-style:normal;font-family:var(--cond);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted,#a89c88)}
@media(max-width:700px){.vistas4{grid-template-columns:1fr}.v4{grid-template-columns:72px 1fr}.v4-im{width:72px;height:72px}.v4-t b{font-size:20px}}
.vista-cab{padding:24px 0 10px;scroll-margin-top:70px}
.vc-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px;flex-wrap:wrap}
.vc-back{font-family:var(--cond);font-size:13px;color:var(--lamp,#f2c14e);text-decoration:none;border:1px solid #3d322b;padding:6px 12px;background:#1a1614;box-shadow:3px 3px 0 #000}
.vc-back:hover{border-color:var(--lamp)}
.vc-mig{font-family:var(--cond);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#a89c88)}
.vc-tit{display:flex;gap:18px;align-items:center;margin-bottom:16px}.vc-tit img{width:88px;height:88px;image-rendering:pixelated;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22),4px 4px 0 #000}
.vc-tit h2{margin:0;font-family:var(--cond);font-size:34px;color:var(--bright,#f6eedb)}.vc-tit p{margin:6px 0 0;color:var(--muted,#a89c88)}
.vc-nota{color:var(--muted,#a89c88);font-size:14px;margin-top:12px}
#navpanel .nav-gr{display:contents}
#navpanel{border-bottom:3px solid var(--blood,#8a2a22)!important;box-shadow:0 0 0 2px var(--blood,#8a2a22),0 6px 0 #000!important}
.lo-btn-indice{border-color:var(--blood)!important;background:#1a1614!important;margin-left:2px}
.lo-btn-indice{display:inline-flex!important;align-items:center;gap:7px}
@media(max-width:760px){.lo-btn-indice{min-width:44px;min-height:40px;justify-content:center;padding:0 10px!important}.lo-ico-ind{width:20px;height:20px}
.vc-back{font-size:16px;padding:12px 16px}.vc-tit h2{font-size:26px}.vc-tit img{width:64px;height:64px}}
.lo-btn-indice:hover{background:var(--blood)!important;border-color:var(--lamp)!important}
.lo-btn-ficha{display:none!important}
.vc-menu{grid-template-columns:repeat(6,minmax(0,1fr))!important}
@media(max-width:780px){.vc-menu{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(min-width:701px){
#navpanel{grid-template-columns:repeat(9,minmax(0,1fr))!important;gap:10px!important;max-width:1240px}
#navpanel a,#nav #navpanel a.active{padding:10px 4px 9px!important;gap:7px!important;font-size:13.5px!important}
#navpanel .n-ico{width:54px!important;height:54px!important}
#navpanel a{white-space:normal!important;line-height:1.2;text-align:center}
#navpanel .nav-g{grid-column:1/-1!important}}
`;document.head.appendChild(css);
})();
/* ===== Herramientas nuevas: planta 3 al detalle, creador de enemigos (bestiario Custom) y creador de tokens ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const LS={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
  const norm=t=>(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const slug=t=>norm(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'enemigo';
  const irA=el=>{if(!el)return;if(window.LO_IR_A)LO_IR_A(el);const f=()=>{const y=el.getBoundingClientRect().top+scrollY-80;scrollTo({top:Math.max(0,y),behavior:'instant'})};setTimeout(f,30);setTimeout(f,250)};

  /* ---------- Aviso de confirmación propio ---------- */
  function confirma(tit,txt,ok,peligro){return new Promise(res=>{const m=document.createElement('div');m.className='lo-cf';
    m.innerHTML='<div class="lo-cf-box" role="dialog" aria-modal="true"><h3>'+esc(tit)+'</h3><p>'+txt+'</p><div class="lo-cf-b"><button type="button" class="sbtn" data-n>Cancelar</button><button type="button" class="sbtn '+(peligro?'lo-cf-pel':'pri')+'" data-s>'+esc(ok||'Aceptar')+'</button></div></div>';
    document.body.appendChild(m);const fin=v=>{m.remove();document.removeEventListener('keydown',kd);res(v)};const kd=e=>{if(e.key==='Escape')fin(false)};document.addEventListener('keydown',kd);
    m.onclick=e=>{if(e.target===m||e.target.closest('[data-n]'))fin(false);else if(e.target.closest('[data-s]'))fin(true)};setTimeout(()=>$('[data-n]',m).focus(),20)})}
  function aviso(txt,boton,fn){const t=document.createElement('div');t.className='lo-toast';t.innerHTML='<span>'+esc(txt)+'</span>'+(boton?'<button type="button">'+esc(boton)+'</button>':'');document.body.appendChild(t);
    if(boton)t.querySelector('button').onclick=()=>{t.remove();fn&&fn()};setTimeout(()=>t.classList.add('fuera'),4200);setTimeout(()=>t.remove(),4800)}
  window.LO_CONFIRMA=confirma;

  /* ---------- Imágenes del bestiario y de los NPCs, por secciones ---------- */
  function imagenesBestiario(){const out=[],vistos=new Set();
    $$('#zone-tabs .class-tab').forEach(t=>{const m=/showZone\('([^']+)'/.exec(t.getAttribute('onclick')||'');const pn=m&&document.getElementById('zone-'+m[1]);if(!pn)return;const sec=t.textContent.trim();
      $$('.enemy-card',pn).forEach(c=>{const nm=c.querySelector('.enemy-name');const base=nm?((nm.childNodes[0]||{}).textContent||nm.textContent).trim():'';
        $$('.eimg img',c).forEach(im=>{if(!im.src||vistos.has(im.src))return;vistos.add(im.src);out.push({n:(im.alt||base||'Enemigo').trim(),src:im.src,full:window.LO_EFULL_DE?LO_EFULL_DE(im.alt):'',sec,custom:!!c.dataset.cid})})})});
    return out}
  function imagenesNPC(){const out=[],M=window.LO_NIMG||{},src=k=>M[k]||'';
    $$('#npc-grid details.npc-cat').forEach(cat=>{const sec=(cat.querySelector('.npc-ct')||{}).textContent||'NPCs';
      $$('.npc-card',cat).forEach(c=>{const h=c.querySelector('h4'),n=h?h.childNodes[0].textContent.trim():'NPC';const sb=c.closest('details.npc-sub');const s2=sb?sec+' · '+sb.querySelector('summary span').textContent:sec;
        const pi=c.querySelector('.npc-por img'),ret=pi?src(pi.dataset.n)||pi.src:'';const fm=$$('.npc-fm',c);const f1=c.querySelector('.npc-fimg img');
        const formas=fm.length?fm.map(b=>({l:b.textContent,k:b.dataset.n})):(f1?[{l:'',k:f1.dataset.n}]:[]);
        if(!formas.length){if(ret)out.push({n,src:ret,full:'',sec:s2});return}
        formas.forEach((f,j)=>{const full=src(f.k);out.push({n:j&&f.l?n+' ('+f.l+')':n,src:j?full:(ret||full),full,sec:s2})})})});
    return out}
  /* Selector con secciones, imagen y buscador */
  function selector(host,items,sel,onPick,ph){host.classList.add('lo-sel');
    const cur=items[sel];
    host.innerHTML='<button type="button" class="lo-sel-b" aria-haspopup="listbox" aria-expanded="false"><span class="lo-sel-im">'+(cur?'<img src="'+cur.src+'" alt="">':'')+'</span><span class="lo-sel-t"><b>'+esc(cur?cur.n:(ph||'Elegir…'))+'</b>'+(cur&&cur.sec?'<small>'+esc(cur.sec)+'</small>':'')+'</span><span class="lo-sel-fl" aria-hidden="true"></span></button>'
      +'<div class="lo-sel-p" hidden><input type="search" class="lo-sel-q" placeholder="Escribe para buscar…" aria-label="Buscar"><div class="lo-sel-l" role="listbox"></div></div>';
    const B=host.querySelector('.lo-sel-b'),P=host.querySelector('.lo-sel-p'),Q=host.querySelector('.lo-sel-q'),L=host.querySelector('.lo-sel-l');
    const pinta=()=>{const q=norm(Q.value.trim());let h='',last=null,n=0;
      items.forEach((it,i)=>{if(q&&!norm(it.n+' '+(it.sec||'')).includes(q))return;if(it.sec!==last){h+='<div class="lo-sel-h">'+esc(it.sec||'')+'</div>';last=it.sec}n++;
        h+='<button type="button" role="option" class="lo-sel-o'+(i===sel?' on':'')+'" data-i="'+i+'"><span class="lo-sel-im"><img src="'+it.src+'" alt="" loading="lazy"></span><span>'+esc(it.n)+'</span></button>'});
      L.innerHTML=n?h:'<p class="lo-sel-0">Nada coincide con «'+esc(Q.value)+'».</p>'};
    const abre=v=>{P.hidden=!v;B.setAttribute('aria-expanded',v);if(v){Q.value='';pinta();setTimeout(()=>{Q.focus();const o=L.querySelector('.on');if(o)o.scrollIntoView({block:'center'})},20)}};
    B.onclick=()=>abre(P.hidden);Q.oninput=pinta;
    Q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const o=L.querySelector('.lo-sel-o');if(o)o.click()}else if(e.key==='Escape'){abre(false);B.focus()}else if(e.key==='ArrowDown'){e.preventDefault();const o=L.querySelector('.lo-sel-o');if(o)o.focus()}};
    L.onkeydown=e=>{const o=e.target.closest('.lo-sel-o');if(!o)return;const os=[...L.querySelectorAll('.lo-sel-o')],i=os.indexOf(o);if(e.key==='ArrowDown'){e.preventDefault();(os[i+1]||o).focus()}else if(e.key==='ArrowUp'){e.preventDefault();(os[i-1]||Q).focus()}else if(e.key==='Escape'){abre(false);B.focus()}};
    L.onclick=e=>{const o=e.target.closest('.lo-sel-o');if(!o)return;abre(false);onPick(+o.dataset.i)};
    const fuera=e=>{if(!host.isConnected){document.removeEventListener('mousedown',fuera);return}if(!P.hidden&&!host.contains(e.target))abre(false)};document.addEventListener('mousedown',fuera)}
  function cargaImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src})}
  async function reduce(src,max){const im=await cargaImg(src);const f=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*f));c.height=Math.max(1,Math.round(im.height*f));const x=c.getContext('2d');x.imageSmoothingEnabled=f<.5;x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/png')}
  const leeArchivo=(f,como)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;como==='texto'?r.readAsText(f):r.readAsDataURL(f)});

  /* =====================================================================
     1. PLANTA 3 AL DETALLE
     ===================================================================== */
  function planta3(){
    $$('.p3').forEach(P=>{
      const muestra=id=>{$$('.p3-f',P).forEach(f=>f.hidden=f.dataset.p!==id);$$('button[data-p]',P).forEach(b=>b.classList.toggle('on',b.dataset.p===id))};
      P.addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(b){muestra(b.dataset.p);if(b.classList.contains('p3-pt')){const f=$('.p3-f[data-p="'+b.dataset.p+'"]',P);if(f&&f.getBoundingClientRect().top>innerHeight*.7)f.scrollIntoView({behavior:'smooth',block:'start'})}return}
        const v=e.target.closest('.p3-ver');if(v){const t=$$('#zone-tabs .class-tab').find(x=>(x.getAttribute('onclick')||'').includes("'"+v.dataset.z+"'"));if(t)t.click();irA(document.getElementById('zone-tabs'));return}
        const im=e.target.closest('.p3-im img');if(im){const m=document.createElement('div');m.className='lo-cf p3-zoom';m.innerHTML='<figure><img src="'+im.src+'" alt=""><figcaption>'+esc(im.alt)+'</figcaption></figure>';m.onclick=()=>m.remove();document.body.appendChild(m)}});
      muestra(P.dataset.ini)});
    $$('.pz').forEach(Z=>Z.addEventListener('click',e=>{const t=e.target.closest('.pz-tab');if(!t)return;$$('.pz-tab',Z).forEach(x=>{x.classList.toggle('on',x===t);x.setAttribute('aria-selected',x===t)});$$('.p3',Z).forEach(b=>b.hidden=b.id!==t.dataset.pl)}))}

  /* =====================================================================
     2. CREADOR DE ENEMIGOS + BESTIARIO CUSTOM
     ===================================================================== */
  const KEY='lo-enemigos-custom';
  const DT=['Contundente','Cortante','Punzante','Ácido','Fuego','Frío','Eléctrico','Balístico','Explosivo','Psíquico'];
  const TAG={Contundente:'blunt',Cortante:'slash',Punzante:'pierce','Ácido':'acid',Fuego:'fire','Frío':'cold','Eléctrico':'elec','Balístico':'bullet',Explosivo:'explo','Psíquico':'psych'};
  const ST=['Sangrando','Ardiendo','Envenenado','Aturdido','Corroído','Pánico','Encanto'];
  const DADOS=['1d3','1d4','1d6','1d8','1d10','1d12','2d6','2d8','2d10'];
  const ACT={basico:'Ataque básico',c2:'Cada 2 turnos',c3:'Cada 3 turnos',c4:'Cada 4 turnos',once:'Una vez por combate',pasiva:'Pasiva'};
  const RANGO={normal:'Enemigo',minijefe:'Minijefe',jefe:'Jefe'};
  const lista=()=>LS.get(KEY,[]);
  const guardaLista=L=>LS.set(KEY,L);
  const nuevoId=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const vacio=()=>({id:'',n:'',tipo:'',zona:'',rango:'normal',img:'',pg:20,dmg:'1d6',dt:'Contundente',ar:0,hits:1,ranged:false,w:[],r:[],desc:'',drop:'',habs:[],nota:''});
  const fecha=iso=>{try{return new Date(iso).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})}catch(e){return''}};

  function tarjeta(E,conAcc){const tags=(L,c)=>L.map(t=>'<span class="tag tag-'+(TAG[t]||'neut')+'">'+esc(t)+'</span>').join('');
    const hab=E.habs.map(h=>{const bits=[];if(h.dice)bits.push(h.dice+' '+(h.dt||E.dt));if(h.st)bits.push((h.pct||100)+' % de '+h.st);if(h.saveA)bits.push('salvación de '+h.saveA+' ('+(h.saveDc||12)+')');if(+h.stress)bits.push('+'+h.stress+' Estrés');if(h.area)bits.push('a todos en Frente');
      return '<div class="ability-enemy"><div class="ae-name">'+esc(h.n||'Habilidad')+'</div><div class="ae-trigger">'+esc(ACT[h.act]||'')+(h.actTxt?' · '+esc(h.actTxt):'')+'</div>'+(bits.length?'<div class="ce-bits">'+esc(bits.join(' · '))+'</div>':'')+esc(h.txt||'')+'</div>'}).join('');
    return '<div class="enemy-card ce-card" data-cid="'+esc(E.id)+'"><div class="enemy-header"><div class="eimg" style="--c:1">'+(E.img?'<img src="'+E.img+'" alt="'+esc(E.n)+'" title="'+esc(E.n)+'">':'<span class="ce-sinimg">?</span>')+'</div>'
      +'<div><div class="enemy-name">'+esc(E.n||'Sin nombre')+'</div><div class="enemy-type">'+esc([E.tipo,RANGO[E.rango]!=='Enemigo'?RANGO[E.rango]:'',E.zona,'Custom'].filter(Boolean).join(' · '))+'</div></div>'
      +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+(E.rango!=='normal'?'<span class="boss-badge">'+RANGO[E.rango]+'</span>':'')
      +'<div class="enemy-stats" style="margin:0"><div class="estat"><span class="el">PG</span><span class="ev">'+(+E.pg||0)+'</span></div><div class="estat"><span class="el">Daño</span><span class="ev">'+esc(E.dmg)+(E.hits>1?' ×'+E.hits:'')+'</span></div><div class="estat"><span class="el">Armadura</span><span class="ev">'+(+E.ar||0)+'</span></div></div></div></div>'
      +'<div class="enemy-body"><div class="weakness-row"><span class="wl">Daño</span><span class="tag tag-'+(TAG[E.dt]||'neut')+'">'+esc(E.dt)+'</span>'+(E.ranged?'<span class="tag tag-neut">A distancia</span>':'')
      +'<span class="wl" style="margin-left:8px">Débil a</span>'+(E.w.length?tags(E.w):'<span class="tag tag-neut">Sin debilidades</span>')+'<span class="wl" style="margin-left:8px">Resiste</span>'+(E.r.length?tags(E.r):'<span class="tag tag-neut">Sin resistencias</span>')+'</div>'
      +(E.desc?'<p style="font-size:13px;margin-bottom:12px">'+esc(E.desc).replace(/\n/g,'<br>')+'</p>':'')
      +(E.drop?'<p style="font-size:13px;color:var(--accent4);margin-bottom:8px"><strong>Drop:</strong> '+esc(E.drop)+'</p>':'<p style="font-size:13px;color:var(--muted);margin-bottom:8px"><strong>Drop:</strong> no suelta nada</p>')
      +hab+(E.nota?'<div class="notice" style="font-size:12px;margin-top:12px;padding:8px 12px"><strong>Nota del DJ:</strong> '+esc(E.nota)+'</div>':'')
      +(conAcc?'<p class="ce-meta">'+(E.importado?'Importado':'Creado')+' el '+esc(fecha(E.creado))+(E.editado?' · editado el '+esc(fecha(E.editado)):'')+'</p><div class="ce-acc"><button type="button" class="sbtn" data-ce="sim">Llevar al simulador</button><button type="button" class="sbtn" data-ce="editar">Editar</button><button type="button" class="sbtn" data-ce="exportar">Exportar</button><button type="button" class="sbtn ce-del" data-ce="borrar">Borrar</button></div>':'')
      +'</div></div>'}

  /* Datos para el simulador */
  function aSim(E,ci){const atks=E.habs.filter(h=>h.act!=='pasiva').map(h=>({n:h.n||'Habilidad',dice:h.dice||null,dt:h.dt||E.dt,fx:h.st?[{st:h.st,pct:+h.pct||100,save:h.saveA?{a:h.saveA,dc:+h.saveDc||12}:null}]:[],stress:+h.stress?{n:+h.stress,d:0}:null,basic:h.act==='basico',iv:{c2:2,c3:3,c4:4}[h.act]||null,once:h.act==='once',area:!!h.area,zone:h.area?'F':null,ph:null,ranged:!!E.ranged}));
    return {z:'Custom',ci,w:E.w.slice(),r:E.r.slice(),n:E.n,pg:+E.pg||1,dmg:E.dmg,dt:E.dt,ar:+E.ar||0,sp:E.habs.map(h=>(h.n||'')+'. '+(ACT[h.act]||'')+'. '+(h.txt||'')).join(' '),fx:[],stress:null,hits:+E.hits||1,ranged:!!E.ranged,atks,custom:E.id,img:E.img,jefe:E.rango==='jefe'}}
  function sincroniza(){const S=window.LO_SIM;if(!S||!S.EN)return;const EN=S.EN;const cards=$$('#enemigos .enemy-card');const L=lista();
    EN.forEach(e=>{if(e.custom)e.oculto=true});
    L.forEach(E=>{const card=cards.find(c=>c.dataset.cid===E.id);const ci=10000+cards.indexOf(card);const d=aSim(E,ci);const i=EN.findIndex(e=>e.custom===E.id);if(i>=0)Object.assign(EN[i],d,{oculto:false});else EN.push(d)});}

  function pintaCustom(){const box=$('#custom-lista');if(!box)return;const L=lista();
    box.innerHTML=L.length?L.map(E=>tarjeta(E,true)).join(''):'<div class="ce-vacio"><p>Todavía no hay enemigos creados.</p><button type="button" class="sbtn pri" data-ce="ir">Crear un enemigo</button></div>';
    sincroniza();if(window.LO_BEST_REFRESH)LO_BEST_REFRESH();if(window.LO_ENC_RESET)LO_ENC_RESET();pintaMios();if(window.LO_TK_REFRESH)LO_TK_REFRESH()}

  function descarga(nombre,datos){const b=new Blob([JSON.stringify(datos,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=nombre;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
  const paquete=L=>({formato:'look-outside-enemigos',version:1,exportado:new Date().toISOString(),enemigos:L});
  function exporta(E){descarga('enemigo-'+slug(E.n)+'.json',paquete([E]))}

  async function borra(id){const E=lista().find(x=>x.id===id);if(!E)return;
    if(!await confirma('¿Borrar «'+(E.n||'Sin nombre')+'»?','Se quitará del bestiario Custom, del simulador y del generador de encuentros. <b>No se puede deshacer</b>; si quieres conservarlo, expórtalo antes.','Borrar',true))return;
    guardaLista(lista().filter(x=>x.id!==id));if(edit&&edit.id===id)limpia();pintaCustom();aviso('Enemigo borrado.')}

  async function importa(file){let D;try{D=JSON.parse(await leeArchivo(file,'texto'))}catch(e){aviso('Ese archivo no es un enemigo válido.');return}
    const arr=Array.isArray(D)?D:D&&Array.isArray(D.enemigos)?D.enemigos:D&&D.n?[D]:null;if(!arr||!arr.length){aviso('Ese archivo no contiene enemigos.');return}
    const L=lista();let n=0;
    for(const x of arr){if(!x||typeof x!=='object'||!x.n)continue;const E=Object.assign(vacio(),x);E.w=Array.isArray(E.w)?E.w.filter(t=>DT.includes(t)):[];E.r=Array.isArray(E.r)?E.r.filter(t=>DT.includes(t)):[];E.habs=Array.isArray(E.habs)?E.habs.slice(0,8):[];
      if(E.img&&!/^data:image\//.test(E.img))E.img='';
      const i=L.findIndex(y=>y.id===E.id);
      if(i>=0){if(!await confirma('Ya tienes «'+L[i].n+'»','¿Quieres sustituirlo por la versión del archivo?','Sustituir'))continue;E.editado=new Date().toISOString();L[i]=E}
      else{E.id=E.id||nuevoId();E.importado=true;E.creado=new Date().toISOString();L.push(E)}n++}
    if(!n)return;if(!guardaLista(L)){aviso('No queda espacio en el navegador para guardarlo.');return}pintaCustom();aviso(n===1?'Enemigo importado al bestiario.':n+' enemigos importados.','Ver en el bestiario',verBestiario)}

  function verBestiario(){const t=$('#zone-tabs [data-custom]');if(t)t.click();irA(document.getElementById('zone-tabs'))}

  /* --- formulario --- */
  let edit=null,F=vacio();
  const opt=(L,v)=>L.map(x=>'<option'+(x===v?' selected':'')+'>'+esc(x)+'</option>').join('');
  const chk=(nm,L,sel)=>'<div class="ce-chips">'+L.map(t=>'<label class="ce-chip tag tag-'+TAG[t]+'"><input type="checkbox" name="'+nm+'" value="'+esc(t)+'"'+(sel.includes(t)?' checked':'')+'>'+esc(t)+'</label>').join('')+'</div>';
  function habHTML(h,i){return '<fieldset class="ce-hab" data-h="'+i+'"><legend>Habilidad '+(i+1)+'</legend><button type="button" class="ce-hx" data-hdel="'+i+'" aria-label="Quitar habilidad">Quitar</button>'
    +'<div class="ce-g3"><label>Nombre<input data-k="n" value="'+esc(h.n||'')+'" maxlength="40"></label><label>Cuándo la usa<select data-k="act">'+Object.keys(ACT).map(k=>'<option value="'+k+'"'+(h.act===k?' selected':'')+'>'+ACT[k]+'</option>').join('')+'</select></label><label>Detalle (opcional)<input data-k="actTxt" value="'+esc(h.actTxt||'')+'" placeholder="Al bajar del 50 % de PG" maxlength="60"></label></div>'
    +'<div class="ce-g4"><label>Daño<select data-k="dice"><option value="">Sin daño</option>'+DADOS.map(d=>'<option'+(h.dice===d?' selected':'')+'>'+d+'</option>').join('')+'</select></label><label>Tipo<select data-k="dt">'+opt(DT,h.dt||F.dt)+'</select></label><label>Estado<select data-k="st"><option value="">Ninguno</option>'+opt(ST,h.st)+'</select></label><label>Probabilidad %<input type="number" data-k="pct" min="5" max="100" step="5" value="'+(h.pct||30)+'"></label></div>'
    +'<div class="ce-g4"><label>Salvación<select data-k="saveA"><option value="">Ninguna</option>'+opt(['Fuerza','Destreza','Control'],h.saveA)+'</select></label><label>Dificultad<select data-k="saveDc">'+[8,12,16,18].map(d=>'<option'+(+h.saveDc===d||(!h.saveDc&&d===12)?' selected':'')+'>'+d+'</option>').join('')+'</select></label><label>Estrés<input type="number" data-k="stress" min="0" max="5" value="'+(+h.stress||0)+'"></label><label class="ce-inl"><input type="checkbox" data-k="area"'+(h.area?' checked':'')+'> A todos en Frente</label></div>'
    +'<label>Qué hace<textarea data-k="txt" rows="2" maxlength="400">'+esc(h.txt||'')+'</textarea></label></fieldset>'}
  function formHTML(){return '<form class="ce-form" autocomplete="off" onsubmit="return false">'
    +'<div class="ce-img"><div class="ce-imgbox" id="ce-imgbox">'+(F.img?'<img src="'+F.img+'" alt="">':'<span>Sin imagen</span>')+'</div><div class="ce-imgc"><label class="sbtn ce-file">Subir imagen<input type="file" id="ce-file" accept="image/*" hidden></label><div class="ce-bl">o usar una del bestiario</div><div id="ce-bes"></div>'+(F.img?'<button type="button" class="sbtn ghost" id="ce-noimg">Quitar imagen</button>':'')+'<small>Mejor en pixel art y con fondo transparente. Se reduce a 160 px para que ocupe poco.</small></div></div>'
    +'<div class="ce-g2"><label>Nombre *<input id="ce-n" value="'+esc(F.n)+'" maxlength="40" required></label><label>Rango<select id="ce-rango">'+Object.keys(RANGO).map(k=>'<option value="'+k+'"'+(F.rango===k?' selected':'')+'>'+(k==='normal'?'Normal':RANGO[k])+'</option>').join('')+'</select></label></div>'
    +'<div class="ce-g2"><label>Tipo (opcional)<input id="ce-tipo" value="'+esc(F.tipo)+'" placeholder="Orgánico, Mecánico, Cósmico…" maxlength="40"></label><label>Dónde aparece<input id="ce-zona" value="'+esc(F.zona)+'" placeholder="Planta 2 · Apartamento 26" maxlength="60"></label></div>'
    +'<div class="ce-g5"><label>PG<input type="number" id="ce-pg" min="1" max="999" value="'+(+F.pg||20)+'"></label><label>Daño<select id="ce-dmg">'+opt(DADOS,F.dmg)+'</select></label><label>Tipo de daño<select id="ce-dt">'+opt(DT,F.dt)+'</select></label><label>Armadura<select id="ce-ar">'+[0,1,2,3].map(n=>'<option'+(+F.ar===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Ataques por turno<select id="ce-hits">'+[1,2,3].map(n=>'<option'+(+F.hits===n?' selected':'')+'>'+n+'</option>').join('')+'</select></label></div>'
    +'<label class="ce-inl"><input type="checkbox" id="ce-ranged"'+(F.ranged?' checked':'')+'> Ataca a distancia (llega al Fondo)</label>'
    +'<div class="ce-lab">Débil a</div>'+chk('w',DT,F.w)+'<div class="ce-lab">Resiste</div>'+chk('r',DT,F.r)
    +'<label>Descripción<textarea id="ce-desc" rows="3" maxlength="900" placeholder="Qué es, cómo se mueve, qué ruido hace…">'+esc(F.desc)+'</textarea></label>'
    +'<label class="ce-inl"><input type="checkbox" id="ce-hasdrop"'+(F.drop?' checked':'')+'> Suelta algo al morir</label><input id="ce-drop" value="'+esc(F.drop)+'" placeholder="Llave del sótano · 2 vendas" maxlength="120"'+(F.drop?'':' hidden')+'>'
    +'<div class="ce-lab">Habilidades</div><div id="ce-habs">'+F.habs.map(habHTML).join('')+'</div><button type="button" class="sbtn" id="ce-addh"'+(F.habs.length>=8?' disabled':'')+'>Añadir habilidad</button>'
    +'<label>Nota del DJ (opcional)<textarea id="ce-nota" rows="2" maxlength="400">'+esc(F.nota)+'</textarea></label>'
    +'<div class="herr"><button type="button" class="sbtn pri" id="ce-guardar">'+(edit?'Guardar cambios':'Guardar en el bestiario')+'</button><button type="button" class="sbtn" id="ce-exp">Exportar a archivo</button><button type="button" class="sbtn ghost" id="ce-nuevo">'+(edit?'Cancelar edición':'Empezar de cero')+'</button></div><p class="hint" id="ce-msg"></p></form>'}
  function leeForm(){const R=$('#ce-app');if(!R)return;const v=id=>{const e=$('#'+id,R);return e?e.value:''};
    F.n=v('ce-n').trim();F.rango=v('ce-rango');F.tipo=v('ce-tipo').trim();F.zona=v('ce-zona').trim();F.pg=Math.max(1,Math.min(999,+v('ce-pg')||1));F.dmg=v('ce-dmg');F.dt=v('ce-dt');F.ar=+v('ce-ar');F.hits=+v('ce-hits');F.ranged=$('#ce-ranged',R).checked;
    F.w=$$('input[name=w]:checked',R).map(x=>x.value);F.r=$$('input[name=r]:checked',R).map(x=>x.value);F.desc=v('ce-desc').trim();F.drop=$('#ce-hasdrop',R).checked?v('ce-drop').trim():'';F.nota=v('ce-nota').trim();
    F.habs=$$('.ce-hab',R).map(fs=>{const h={};$$('[data-k]',fs).forEach(e=>{h[e.dataset.k]=e.type==='checkbox'?e.checked:e.value.trim()});h.pct=+h.pct||0;h.saveDc=+h.saveDc||12;h.stress=+h.stress||0;return h})}
  function preview(){const p=$('#ce-prev');if(p)p.innerHTML=tarjeta(Object.assign({},F,{id:'prev'}),false)}
  function pintaForm(){const R=$('#ce-app');if(!R)return;
    R.innerHTML='<div class="ce-cols"><div>'+formHTML()+'</div><aside class="ce-side"><div class="ce-lab">Vista previa</div><div id="ce-prev" class="ce-prev"></div></aside></div><div class="ce-mios"><div class="ce-mh"><h3>Tus enemigos</h3><div class="herr"><label class="sbtn">Importar archivo<input type="file" id="ce-imp" accept=".json,application/json" hidden multiple></label><button type="button" class="sbtn" id="ce-expall">Exportar todos</button><button type="button" class="sbtn" id="ce-verbes">Ver en el bestiario</button></div></div><div id="ce-mios"></div></div>';
    const bes=imagenesBestiario();selector($('#ce-bes',R),bes,-1,async i=>{leeForm();F.img=await reduce(bes[i].src,160);const keep=JSON.parse(JSON.stringify(F));pintaForm();F=keep;preview()},'Elegir un enemigo…');
    preview();pintaMios()}
  function pintaMios(){const b=$('#ce-mios');if(!b)return;const L=lista();$('#ce-expall')&&($('#ce-expall').disabled=!L.length);
    b.innerHTML=L.length?'<div class="ce-lst">'+L.map(E=>'<div class="ce-it'+(edit&&edit.id===E.id?' on':'')+'" data-id="'+esc(E.id)+'"><span class="ce-itim">'+(E.img?'<img src="'+E.img+'" alt="">':'?')+'</span><span class="ce-itt"><b>'+esc(E.n)+'</b><small>'+esc(RANGO[E.rango])+' · '+E.pg+' PG · '+(E.importado?'importado':'creado')+' el '+esc(fecha(E.creado))+'</small></span><span class="ce-itb"><button type="button" class="sbtn" data-ce="editar">Editar</button><button type="button" class="sbtn" data-ce="exportar">Exportar</button><button type="button" class="sbtn ce-del" data-ce="borrar">Borrar</button></span></div>').join('')+'</div>'
      :'<p class="hint">Aún no has guardado ninguno. Los que guardes aparecerán aquí y en la pestaña Custom del bestiario.</p>'}
  function limpia(){edit=null;F=vacio();pintaForm()}
  function editar(id){const E=lista().find(x=>x.id===id);if(!E)return;edit=E;F=JSON.parse(JSON.stringify(E));pintaForm();irA($('#creador'))}

  function montaCreador(){const R=$('#ce-app');if(!R)return;pintaForm();
    R.addEventListener('input',e=>{if(e.target.type==='file')return;leeForm();preview()});
    R.addEventListener('change',async e=>{const t=e.target;
      if(t.id==='ce-file'&&t.files[0]){try{F.img=await reduce(await leeArchivo(t.files[0]),160)}catch(err){aviso('No se pudo leer esa imagen.')}leeForm();const keep=F.img;pintaForm();F.img=keep;preview();return}
      if(t.id==='ce-hasdrop'){$('#ce-drop',R).hidden=!t.checked;if(t.checked)$('#ce-drop',R).focus()}
      if(t.id==='ce-imp'){for(const f of t.files)await importa(f);t.value='';return}
      leeForm();preview()});
    R.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
      if(b.id==='ce-addh'){leeForm();F.habs.push({n:'',act:'c2',dt:F.dt,pct:30,saveDc:12});const keep=JSON.parse(JSON.stringify(F));pintaForm();F=keep;const H=$$('.ce-hab',R);H[H.length-1].querySelector('input').focus();return}
      if(b.dataset.hdel!=null){leeForm();F.habs.splice(+b.dataset.hdel,1);const keep=JSON.parse(JSON.stringify(F));pintaForm();F=keep;preview();return}
      if(b.id==='ce-noimg'){leeForm();F.img='';const keep=JSON.parse(JSON.stringify(F));pintaForm();F=keep;return}
      if(b.id==='ce-nuevo'){leeForm();if(!edit&&(F.n||F.desc||F.habs.length)&&!await confirma('¿Empezar de cero?','Se borrará lo que has escrito en el formulario. Los enemigos ya guardados no se tocan.','Empezar de cero',true))return;limpia();return}
      if(b.id==='ce-exp'){leeForm();if(!F.n){$('#ce-msg').textContent='Ponle un nombre antes de exportarlo.';$('#ce-n').focus();return}exporta(Object.assign({},F,{id:F.id||nuevoId(),creado:F.creado||new Date().toISOString()}));return}
      if(b.id==='ce-guardar'){leeForm();if(!F.n){$('#ce-msg').textContent='Falta el nombre.';$('#ce-n').focus();return}
        const L=lista();const ahora=new Date().toISOString();
        if(edit){const i=L.findIndex(x=>x.id===edit.id);const E=Object.assign({},F,{id:edit.id,creado:edit.creado,importado:edit.importado,editado:ahora});if(i>=0)L[i]=E;else L.push(E)}
        else L.push(Object.assign({},F,{id:nuevoId(),creado:ahora}));
        if(!guardaLista(L)){$('#ce-msg').textContent='No queda espacio en el navegador. Prueba con una imagen más pequeña o borra algún enemigo.';return}
        const nm=F.n;edit=null;F=vacio();pintaForm();pintaCustom();aviso('«'+nm+'» guardado en el bestiario.','Ver en el bestiario',verBestiario);return}
      if(b.id==='ce-expall'){const L=lista();if(L.length)descarga('enemigos-custom.json',paquete(L));return}
      if(b.id==='ce-verbes'){verBestiario();return}
      const it=b.closest('[data-id]');if(it)acciones(b.dataset.ce,it.dataset.id)});
  }
  function acciones(k,id){const E=lista().find(x=>x.id===id);if(!E)return;
    if(k==='editar')editar(id);else if(k==='exportar')exporta(E);else if(k==='borrar')borra(id);
    else if(k==='sim'){const S=window.LO_SIM;if(!S)return;const i=S.EN.findIndex(e=>e.custom===id&&!e.oculto);if(i<0)return;S.addEnemies([i]);irA(document.getElementById('simulador'));aviso('«'+E.n+'» añadido al simulador.')}}
  function montaBestiarioCustom(){const box=$('#custom-lista');if(!box)return;
    box.addEventListener('click',e=>{const b=e.target.closest('[data-ce]');if(!b)return;e.stopPropagation();if(b.dataset.ce==='ir'){irA($('#creador'));return}const c=b.closest('[data-cid]');if(c)acciones(b.dataset.ce,c.dataset.cid)});
    const L=lista();box.innerHTML=L.length?L.map(E=>tarjeta(E,true)).join(''):'<div class="ce-vacio"><p>Todavía no hay enemigos creados.</p><button type="button" class="sbtn pri" data-ce="ir">Crear un enemigo</button></div>';
    sincroniza()}

  /* =====================================================================
     3. CREADOR DE TOKENS
     ===================================================================== */
  const FONDOS={papel:'Papel pintado',moqueta:'Moqueta',madera:'Tarima',sangre:'Sangre',carne:'Carne',noche:'Noche',hielo:'Hielo',estatica:'Estática',negro:'Negro',ninguno:'Transparente'};
  const BORDES={simple:'Simple',doble:'Doble',oro:'Latón',sangre:'Goteo',dientes:'Dientes',ojos:'Ojos',hielo:'Escarcha',hilo:'Costuras',placa:'Placa de puerta'};
  const COLORES={hueso:['#e6dcc6','Hueso'],rojo:['#c93a40','Rojo'],azul:['#4f8fe0','Azul'],verde:['#6fbf5a','Verde'],amarillo:['#f2c14e','Amarillo'],morado:['#9a6cff','Morado']};
  const T={tipo:'enemigo',cuerpo:false,idx:0,src:'',nombre:'',fondo:'papel',borde:'simple',color:'rojo',zoom:100,dx:0,dy:0,pix:true,etiqueta:true,num:0,tam:512};
  let fuentesTk=[];
  function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%10000)/10000}}
  function fondoPix(k){const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const r=rng(7);const px=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
    if(k==='ninguno')return c;
    if(k==='papel'){px(0,0,N,N,'#2a1d1a');for(let i=0;i<N;i+=16){px(i,0,8,N,'#33231f');px(i+3,0,2,N,'#3d2a24')}for(let y=4;y<N;y+=16)for(let i=0;i<N;i+=16){px(i+5,y,6,2,'#4a332b');px(i+7,y-2,2,6,'#4a332b')}}
    else if(k==='moqueta'){for(let y=0;y<N;y+=8)for(let i=0;i<N;i+=8)px(i,y,8,8,((i+y)/8)%2?'#231a2b':'#2c2036');for(let n=0;n<300;n++)px(r()*N|0,r()*N|0,1,1,'#3a2c45')}
    else if(k==='madera'){px(0,0,N,N,'#3a2619');for(let y=0;y<N;y+=12){px(0,y,N,1,'#21150e');const o=(y/12%2)*40;for(let i=o;i<N;i+=80)px(i,y,1,12,'#21150e')}for(let n=0;n<220;n++)px(r()*N|0,r()*N|0,3,1,'#46301f')}
    else if(k==='sangre'){px(0,0,N,N,'#1c0707');for(let n=0;n<14;n++){const a=r()*N,b=r()*N,s=4+r()*14;x.fillStyle=n%3?'#5a0f12':'#7a1418';x.beginPath();x.arc(a,b,s,0,Math.PI*2);x.fill();for(let d=0;d<5;d++)px(a+(r()-.5)*s*3|0,b+(r()-.5)*s*3|0,2,2,'#6a1216')}}
    else if(k==='carne'){px(0,0,N,N,'#5a1a22');for(let n=0;n<900;n++)px(r()*N|0,r()*N|0,2,2,['#6e2430','#4a141b','#7d2e3a','#86343f'][n%4]);x.strokeStyle='#2e0a10';x.lineWidth=2;for(let v=0;v<6;v++){x.beginPath();let a=r()*N,b=r()*N;x.moveTo(a,b);for(let s=0;s<6;s++){a+=(r()-.5)*40;b+=(r()-.5)*40;x.lineTo(a,b)}x.stroke()}}
    else if(k==='noche'){px(0,0,N,N,'#0b0f22');for(let n=0;n<70;n++){const c2=r()<.2?'#f6eedb':'#5e6aa8';px(r()*N|0,r()*N|0,1,1,c2)}for(let n=0;n<6;n++){const a=r()*N|0,b=r()*N|0;px(a,b,1,1,'#fff');px(a-1,b,3,1,'#9aa6e8');px(a,b-1,1,3,'#9aa6e8')}}
    else if(k==='hielo'){px(0,0,N,N,'#9fc6e8');for(let n=0;n<500;n++)px(r()*N|0,r()*N|0,2,2,n%2?'#b9d8f2':'#86b2db');x.strokeStyle='#e8f4ff';x.lineWidth=1;for(let v=0;v<10;v++){x.beginPath();let a=r()*N,b=r()*N;x.moveTo(a,b);for(let s=0;s<4;s++){a+=(r()-.5)*30;b+=(r()-.5)*30;x.lineTo(a,b)}x.stroke()}}
    else if(k==='estatica'){for(let y=0;y<N;y+=2)for(let i=0;i<N;i+=2){const v=40+r()*90|0;px(i,y,2,2,'rgb('+v+','+v+','+v+')')}for(let y=0;y<N;y+=6)px(0,y,N,1,'rgba(0,0,0,.25)')}
    else px(0,0,N,N,'#0c0b0a');
    return c}
  function bordePix(k,col){const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const C=N/2;const r=rng(11);
    const anillo=(R1,R2,color)=>{x.fillStyle=color;x.beginPath();x.arc(C,C,R1,0,Math.PI*2);x.arc(C,C,R2,Math.PI*2,0,true);x.fill()};
    const fuera=()=>{x.globalCompositeOperation='destination-out';x.beginPath();x.rect(0,0,N,N);x.arc(C,C,63,Math.PI*2,0,true);x.fill();x.globalCompositeOperation='source-over'};
    if(k==='simple'){anillo(63,54,'#000');anillo(62,56,col)}
    else if(k==='doble'){anillo(63,52,'#000');anillo(62,59,col);anillo(57,54,col)}
    else if(k==='oro'){anillo(63,53,'#000');anillo(62,55,'#b8892c');anillo(62,60,'#e6c15a');anillo(56,55,'#6e4f14');for(let a=0;a<8;a++){const t=a/8*Math.PI*2,px=C+Math.cos(t)*58.5,py=C+Math.sin(t)*58.5;x.fillStyle='#3a2a0a';x.fillRect(px-2,py-2,4,4);x.fillStyle='#fff2b0';x.fillRect(px-1,py-1,1,1)}}
    else if(k==='sangre'){anillo(63,54,'#000');anillo(62,56,'#8a1418');for(let a=0;a<16;a++){const t=a/16*Math.PI*2+r()*.2,l=3+r()*9;x.fillStyle='#8a1418';for(let d=0;d<l;d++){const R=55-d;x.fillRect(C+Math.cos(t)*R-1,C+Math.sin(t)*R-1,2+(d===l-1?1:0),2+(d===l-1?1:0))}}anillo(62,61,'#c93a40')}
    else if(k==='dientes'){anillo(63,54,'#000');anillo(62,56,'#5a1a22');const n=22;for(let a=0;a<n;a++){const t=a/n*Math.PI*2,t2=t+Math.PI/n;x.fillStyle='#e8dcb8';x.beginPath();x.moveTo(C+Math.cos(t-.1)*56,C+Math.sin(t-.1)*56);x.lineTo(C+Math.cos(t2)*47,C+Math.sin(t2)*47);x.lineTo(C+Math.cos(t+2*Math.PI/n+.1)*56,C+Math.sin(t+2*Math.PI/n+.1)*56);x.closePath();x.fill()}}
    else if(k==='ojos'){anillo(63,52,'#000');anillo(62,53,'#2a1a14');for(let a=0;a<10;a++){const t=a/10*Math.PI*2,px=C+Math.cos(t)*57.5,py=C+Math.sin(t)*57.5;x.fillStyle='#e6dcc6';x.beginPath();x.ellipse(px,py,4,3,t+Math.PI/2,0,Math.PI*2);x.fill();x.fillStyle='#c93a40';x.fillRect(px-1.5,py-1.5,3,3);x.fillStyle='#000';x.fillRect(px-.5,py-.5,1,1)}}
    else if(k==='hielo'){anillo(63,54,'#0a1a2a');anillo(62,56,'#9fd3ff');for(let a=0;a<30;a++){const t=a/30*Math.PI*2,l=2+r()*6;x.fillStyle=a%2?'#e8f4ff':'#9fd3ff';x.beginPath();x.moveTo(C+Math.cos(t-.06)*55,C+Math.sin(t-.06)*55);x.lineTo(C+Math.cos(t)*(55-l),C+Math.sin(t)*(55-l));x.lineTo(C+Math.cos(t+.06)*55,C+Math.sin(t+.06)*55);x.fill()}}
    else if(k==='hilo'){anillo(63,53,'#000');anillo(62,55,'#7a5a3a');anillo(62,61,'#9a7650');for(let a=0;a<24;a++){const t=a/24*Math.PI*2,px=C+Math.cos(t)*58.5,py=C+Math.sin(t)*58.5;x.save();x.translate(px,py);x.rotate(t);x.fillStyle='#e6dcc6';x.fillRect(-3,-.5,6,1);x.rotate(Math.PI/2);x.fillRect(-2,-.5,4,1);x.restore()}}
    else if(k==='placa'){anillo(63,53,'#000');anillo(62,55,'#3d2a1c');anillo(62,60,'#5a3e28')}
    fuera();return c}
  function fuentes(){const L=[];
    if(T.tipo==='jugador'){const yo=LS.get('lookoutside_ficha_v1',null);const F=window.LO_FICHAS;
      if(yo&&(yo.name||yo.cls)){const s=F&&F.img?F.img({data:yo,cls:yo.cls}):'';if(s)L.push({n:yo.name||'Mi ficha',src:s,sec:'Tu ficha'})}
      (F&&F.lista?F.lista():[]).forEach(e=>{const s=F.img(e);if(s)L.push({n:e.name||'Sin nombre',src:s,sec:'Fichas guardadas'})});
      ((window.LO_FDATA||{}).classes||[]).forEach(c=>{const s=F&&F.img?F.img({cls:c.n}):'';if(s)L.push({n:c.n,src:s,sec:'Clases'})})}
    else if(T.tipo==='enemigo')return imagenesBestiario();
    else if(T.tipo==='npc')return imagenesNPC();
    return L}
  let imgTk=null;
  async function dibuja(){const cv=$('#tk-cv');if(!cv)return;const S=T.tam;cv.width=cv.height=S;const x=cv.getContext('2d');x.clearRect(0,0,S,S);x.imageSmoothingEnabled=false;
    const C=S/2,R=S/2*(62/64);
    x.save();x.beginPath();x.arc(C,C,R,0,Math.PI*2);x.clip();x.drawImage(fondoPix(T.fondo),0,0,S,S);
    if(imgTk){const iw=imgTk.width,ih=imgTk.height;const base=Math.min(S*.78/iw,S*.78/ih);let f=base*T.zoom/100;if(T.pix&&f>1)f=Math.max(1,Math.round(f*2)/2);
      const w=iw*f,h=ih*f;x.imageSmoothingEnabled=!T.pix;x.drawImage(imgTk,Math.round(C-w/2+T.dx*S/200),Math.round(C-h/2+T.dy*S/200),Math.round(w),Math.round(h));x.imageSmoothingEnabled=false}
    const g=x.createRadialGradient(C,C,R*.55,C,C,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(0,0,S,S);x.restore();
    x.drawImage(bordePix(T.borde,COLORES[T.color][0]),0,0,S,S);
    const fuente=f=>f+'px "Pixel LO", "Pixelify Sans", monospace';
    if(T.etiqueta&&T.nombre){const txt=T.nombre.toUpperCase().slice(0,18);let fs=S*.075;x.font=fuente(fs);while(x.measureText(txt).width>S*.62&&fs>8){fs-=1;x.font=fuente(fs)}
      const w=x.measureText(txt).width+S*.06,h=fs*1.45,y=T.borde==='placa'?S*.80:S*.79;
      x.fillStyle='#000';x.fillRect(C-w/2-3,y-h/2-3,w+6,h+6);x.fillStyle=T.borde==='placa'?'#c9a15a':'#120e0c';x.fillRect(C-w/2,y-h/2,w,h);
      x.fillStyle=T.borde==='placa'?'#2a1a0a':COLORES[T.color][0];x.textAlign='center';x.textBaseline='middle';x.fillText(txt,C,y+fs*.05)}
    if(+T.num){const r2=S*.085,px=S*.83,py=S*.17;x.fillStyle='#000';x.beginPath();x.arc(px,py,r2+3,0,Math.PI*2);x.fill();x.fillStyle=COLORES[T.color][0];x.beginPath();x.arc(px,py,r2,0,Math.PI*2);x.fill();x.fillStyle='#0c0b0a';x.font=fuente(S*.1);x.textAlign='center';x.textBaseline='middle';x.fillText(String(T.num),px,py+S*.006)}}
  async function eligeFuente(i){const f=fuentesTk[i];T.idx=i;if(!f){imgTk=null;dibuja();return}T.src=f.src;const cb=$('#tk-cuerpo');if(cb){cb.disabled=!f.full;cb.closest('label').classList.toggle('off',!f.full)}T.nombre=f.n.replace(/\s*\(.*?\)\s*/g,' ').trim().slice(0,18);const n=$('#tk-nombre');if(n)n.value=T.nombre;try{imgTk=await cargaImg(T.tipo==='enemigo'&&T.cuerpo&&f.full?f.full:f.src)}catch(e){imgTk=null}dibuja()}
  function pintaTk(){const R=$('#tk-app');if(!R)return;fuentesTk=fuentes();
    const op=(o,v)=>Object.keys(o).map(k=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+esc(Array.isArray(o[k])?o[k][1]:o[k])+'</option>').join('');
    R.innerHTML='<div class="tk-cols"><div class="tk-prev"><canvas id="tk-cv" width="512" height="512" aria-label="Vista previa del token"></canvas><div class="herr"><button type="button" class="sbtn pri" id="tk-dl">Descargar PNG</button><select id="tk-tam" aria-label="Tamaño"><option value="256"'+(T.tam===256?' selected':'')+'>256 px</option><option value="512"'+(T.tam===512?' selected':'')+'>512 px</option><option value="1024"'+(T.tam===1024?' selected':'')+'>1024 px</option></select></div></div>'
      +'<div class="tk-form"><div class="tk-tabs" role="tablist">'+[['enemigo','Enemigo'],['npc','NPC'],['jugador','Jugador'],['subir','Subir imagen']].map(([k,n])=>'<button type="button" role="tab" class="tk-tab'+(T.tipo===k?' on':'')+'" data-tipo="'+k+'" aria-selected="'+(T.tipo===k)+'">'+n+'</button>').join('')+'</div>'
      +(T.tipo==='subir'?'<label class="sbtn ce-file">Elegir imagen<input type="file" id="tk-file" accept="image/*" hidden></label>'
        :(fuentesTk.length?'<div class="ce-bl">'+({jugador:'Personaje',npc:'NPC',enemigo:'Enemigo'})[T.tipo]+'</div><div id="tk-src"></div>'
          :'<p class="hint">'+(T.tipo==='jugador'?'No hay fichas con retrato o clase todavía. Rellena la ficha del jugador o guarda una ficha.':'No se han encontrado imágenes.')+'</p>'))
      +(T.tipo==='enemigo'?'<div class="tk-modo" role="radiogroup" aria-label="Imagen del enemigo"><button type="button" class="tk-tab'+(!T.cuerpo?' on':'')+'" data-cuerpo="0" aria-pressed="'+(!T.cuerpo)+'">Icono</button><button type="button" class="tk-tab'+(T.cuerpo?' on':'')+'" data-cuerpo="1" aria-pressed="'+T.cuerpo+'">Cuerpo entero</button></div>':'')
      +'<label>Nombre en el token<input id="tk-nombre" maxlength="18" value="'+esc(T.nombre)+'"></label>'
      +'<div class="ce-g2"><label>Fondo<select id="tk-fondo">'+op(FONDOS,T.fondo)+'</select></label><label>Borde<select id="tk-borde">'+op(BORDES,T.borde)+'</select></label></div>'
      +'<div class="ce-g2"><label>Color<select id="tk-color">'+op(COLORES,T.color)+'</select></label><label>Número<select id="tk-num">'+[0,1,2,3,4,5,6,7,8,9].map(n=>'<option value="'+n+'"'+(+T.num===n?' selected':'')+'>'+(n?n:'Sin número')+'</option>').join('')+'</select></label></div>'
      +'<label>Tamaño de la imagen <output id="tk-zo">'+T.zoom+' %</output><input type="range" id="tk-zoom" min="40" max="300" step="5" value="'+T.zoom+'"></label>'
      +'<div class="ce-g2"><label>Mover en horizontal<input type="range" id="tk-dx" min="-60" max="60" value="'+T.dx+'"></label><label>Mover en vertical<input type="range" id="tk-dy" min="-60" max="60" value="'+T.dy+'"></label></div>'
      +'<label class="ce-inl"><input type="checkbox" id="tk-etq"'+(T.etiqueta?' checked':'')+'> Mostrar el nombre</label><label class="ce-inl"><input type="checkbox" id="tk-pix"'+(T.pix?' checked':'')+'> Mantener el pixel art nítido</label>'
      +'<p class="hint">Consejo: usa el color del borde para distinguir bandos (por ejemplo, azul para jugadores y rojo para enemigos) y el número para enemigos repetidos.</p></div></div>';
    if(T.tipo!=='subir'&&fuentesTk.length){if(T.idx>=fuentesTk.length)T.idx=0;const ini=T.src?fuentesTk.findIndex(f=>f.src===T.src):-1;if(ini>=0)T.idx=ini;else if(T.tipo==='enemigo'){const k=fuentesTk.findIndex(f=>/[a-z]/i.test(f.n));T.idx=Math.max(0,k)}
      selector($('#tk-src',R),fuentesTk,T.idx,i=>{eligeFuente(i);pintaSel()},'Elegir…');eligeFuente(T.idx)}else dibuja()}
  function pintaSel(){const h=$('#tk-src');if(h)selector(h,fuentesTk,T.idx,i=>{eligeFuente(i);pintaSel()},'Elegir…')}
  window.LO_TK_REFRESH=()=>{if(!$('#tk-app')||T.tipo==='subir')return;const src=T.src;fuentesTk=fuentes();const i=fuentesTk.findIndex(f=>f.src===src);if(i>=0)T.idx=i;pintaSel()};
  function montaTokens(){const R=$('#tk-app');if(!R)return;pintaTk();
    R.addEventListener('click',e=>{const cu=e.target.closest('[data-cuerpo]');if(cu){T.cuerpo=cu.dataset.cuerpo==='1';$$('[data-cuerpo]',R).forEach(b=>{const on=b===cu;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});const f=fuentesTk[T.idx];if(T.cuerpo&&f&&!f.full)aviso('Este enemigo no tiene versión a cuerpo entero: se usa el icono.');eligeFuente(T.idx);return}const t=e.target.closest('[data-tipo]');if(t){T.tipo=t.dataset.tipo;T.idx=0;T.src='';if(T.tipo!=='subir')imgTk=null;T.color=({jugador:'azul',enemigo:'rojo',npc:'verde'})[T.tipo]||T.color;pintaTk();return}
      if(e.target.closest('#tk-dl')){const cv=$('#tk-cv');dibuja().then(()=>cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='token-'+slug(T.nombre||'look-outside')+(+T.num?'-'+T.num:'')+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)},'image/png'))}});
    R.addEventListener('input',e=>{const t=e.target;
      if(t.id==='tk-zoom'){T.zoom=+t.value;$('#tk-zo').textContent=T.zoom+' %'}else if(t.id==='tk-dx')T.dx=+t.value;else if(t.id==='tk-dy')T.dy=+t.value;else if(t.id==='tk-nombre')T.nombre=t.value;else return;dibuja()});
    R.addEventListener('change',async e=>{const t=e.target;
      if(t.id==='tk-file'&&t.files[0]){try{const d=await leeArchivo(t.files[0]);imgTk=await cargaImg(d);T.nombre=t.files[0].name.replace(/\.[^.]+$/,'').slice(0,18);$('#tk-nombre').value=T.nombre;T.pix=Math.max(imgTk.width,imgTk.height)<400;$('#tk-pix').checked=T.pix}catch(err){aviso('No se pudo leer esa imagen.')}dibuja();return}
      if(t.id==='tk-tam')T.tam=+t.value;else if(t.id==='tk-fondo')T.fondo=t.value;else if(t.id==='tk-borde')T.borde=t.value;else if(t.id==='tk-color')T.color=t.value;else if(t.id==='tk-num')T.num=+t.value;else if(t.id==='tk-etq')T.etiqueta=t.checked;else if(t.id==='tk-pix')T.pix=t.checked;else return;dibuja()});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>dibuja());}

  /* ---------- arranque ---------- */
  montaBestiarioCustom();
  const init=()=>{planta3();montaCreador();montaTokens()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else setTimeout(init,50);

  const css=document.createElement('style');css.textContent=`

/* botones */
.lo-cf .sbtn,.ce-app .sbtn,.tk-app .sbtn,#custom-lista .sbtn,.p3 .sbtn{font-family:var(--cond);font-size:14px;letter-spacing:.03em;background:#241e1a;color:var(--bright,#f6eedb);border:2px solid var(--border,#3d322b);padding:9px 13px;cursor:var(--lo-ptr);box-shadow:3px 3px 0 #000;line-height:1.2;min-height:42px;transition:transform .08s,box-shadow .08s,border-color .15s}
.lo-cf .sbtn:hover,.ce-app .sbtn:hover,.tk-app .sbtn:hover,#custom-lista .sbtn:hover,.p3 .sbtn:hover{border-color:var(--lamp,#f2c14e);transform:translate(-1px,-1px);box-shadow:4px 4px 0 #000}
.lo-cf .sbtn.pri,.ce-app .sbtn.pri,.tk-app .sbtn.pri,#custom-lista .sbtn.pri,.p3 .sbtn.pri{background:var(--lamp,#f2c14e);color:#1a1405;border-color:#000}
.lo-cf .sbtn.ghost,.ce-app .sbtn.ghost,.tk-app .sbtn.ghost,#custom-lista .sbtn.ghost,.p3 .sbtn.ghost{background:transparent}
.lo-cf .sbtn:disabled,.ce-app .sbtn:disabled,.tk-app .sbtn:disabled,#custom-lista .sbtn:disabled,.p3 .sbtn:disabled{opacity:.45;cursor:not-allowed;transform:none}

/* barras de desplazamiento con la estética del manual */
@supports (-moz-appearance:none){html,*{scrollbar-color:#7a1c18 #0c0a09}.p3-mapa{scrollbar-color:#f2c14e #120e0c}}
::-webkit-scrollbar{width:14px;height:14px}
::-webkit-scrollbar-track{background:#0c0a09;border-left:2px solid #000;box-shadow:inset 2px 0 0 #2a211b}
::-webkit-scrollbar-thumb{min-height:48px;min-width:48px;background:#7a1c18;border:3px solid #0c0a09;box-shadow:inset 2px 2px 0 #b8423a,inset -2px -2px 0 #3e0b09}
::-webkit-scrollbar-thumb:hover{background:#9a2620}
::-webkit-scrollbar-thumb:active{background:var(--lamp,#f2c14e);box-shadow:inset 2px 2px 0 #fff2b0,inset -2px -2px 0 #8a6a1a}
::-webkit-scrollbar-corner{background:#0c0a09}
::-webkit-scrollbar-button{display:none}
.p3-mapa::-webkit-scrollbar{height:16px}
.p3-mapa::-webkit-scrollbar-track{background:repeating-linear-gradient(90deg,#120e0c 0 8px,#1a1614 8px 16px);border-top:2px solid #000;border-left:0;box-shadow:none}
.p3-mapa::-webkit-scrollbar-thumb{background:var(--lamp,#f2c14e);border:3px solid #120e0c;box-shadow:inset 2px 2px 0 #fff2b0,inset -2px -2px 0 #8a6a1a}
.p3-mapa-hint{display:none;font-family:var(--cond);font-size:12px;color:var(--muted,#a89c88);letter-spacing:.06em;margin-top:-6px}
@media(max-width:1000px){.p3-mapa-hint{display:block}}
/* pestañas de plantas */
.pz-tabs{display:flex;gap:8px;margin:18px 0 0;flex-wrap:wrap}
.pz-tab{flex:1;min-width:110px;background:#1a1614;border:2px solid #3d322b;color:var(--text,#e6dcc6);font-family:var(--cond);font-size:16px;letter-spacing:.06em;text-transform:uppercase;padding:10px;cursor:var(--lo-ptr);box-shadow:3px 3px 0 #000;min-height:44px}
.pz-tab.on{background:var(--lamp,#f2c14e);color:#1a1405;border-color:#000}
.pz .p3{margin-top:6px}
/* selector con buscador */
.lo-sel{position:relative}
.lo-sel-b{display:grid;grid-template-columns:44px 1fr 16px;gap:10px;align-items:center;width:100%;background:#0c0a09;border:1px solid #3d322b;color:var(--text,#e6dcc6);padding:6px 10px 6px 6px;cursor:var(--lo-ptr);text-align:left;font:inherit;min-height:56px}
.lo-sel-b:hover,.lo-sel-b[aria-expanded=true]{border-color:var(--lamp,#f2c14e)}
.lo-sel-t b{display:block;font-family:var(--cond);font-size:15px;color:var(--bright,#f6eedb);font-weight:400}.lo-sel-t small{display:block;font-size:12px;color:var(--muted,#a89c88)}
.lo-sel-fl{width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid var(--lamp,#f2c14e)}
.lo-sel-im{width:44px;height:44px;background:#050403;border:1px solid #2a211b;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto}.lo-sel-im img{max-width:100%;max-height:100%;image-rendering:pixelated}
.lo-sel-p{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:50;background:#120e0c;border:2px solid #000;box-shadow:0 0 0 2px var(--lamp,#f2c14e),6px 6px 0 #000;padding:8px}
.lo-sel-q{width:100%;box-sizing:border-box;background:#0c0a09;color:var(--text,#e6dcc6);border:1px solid #3d322b;padding:9px 10px;font:inherit;font-size:16px;min-height:42px;margin-bottom:6px}
.lo-sel-l{max-height:min(380px,55vh);overflow:auto}
.lo-sel-h{position:sticky;top:0;z-index:1;background:#2a211b;color:var(--lamp,#f2c14e);font-family:var(--cond);font-size:12px;letter-spacing:.1em;text-transform:uppercase;padding:5px 8px;border-bottom:1px solid #000}
.lo-sel-o{display:flex;gap:10px;align-items:center;width:100%;background:none;border:0;border-bottom:1px solid #1f1916;color:var(--text,#e6dcc6);padding:5px 8px;cursor:var(--lo-ptr);text-align:left;font-family:var(--cond);font-size:14px;min-height:52px}
.lo-sel-o:hover,.lo-sel-o:focus{background:#241e1a;outline:none;color:var(--lamp,#f2c14e)}.lo-sel-o.on{background:#2a211b;box-shadow:inset 3px 0 0 var(--lamp,#f2c14e)}
.lo-sel-0{color:var(--muted,#a89c88);padding:10px;margin:0}
.ce-bl{font-family:var(--cond);font-size:13px;color:var(--muted,#a89c88);letter-spacing:.03em;margin-bottom:-4px}
/* aviso y confirmación */
.lo-cf{position:fixed;inset:0;z-index:10500;background:rgba(5,4,3,.86);display:flex;align-items:center;justify-content:center;padding:4vw}
.lo-cf-box{background:#120e0c;border:2px solid #070605;box-shadow:0 0 0 2px var(--blood,#8a2a22),8px 8px 0 #000;max-width:440px;width:100%;padding:18px 20px;color:var(--text,#e6dcc6)}
.lo-cf-box h3{font-family:var(--cond);font-size:20px;color:var(--bright,#f6eedb);margin:0 0 8px}.lo-cf-box p{margin:0 0 16px;line-height:1.5}
.lo-cf-b{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}.lo-cf-pel{background:#8a1418!important;color:#fff!important;border-color:#000!important}
.lo-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:10600;background:#120e0c;border:2px solid #000;box-shadow:0 0 0 2px var(--lamp,#f2c14e),5px 5px 0 #000;color:var(--text,#e6dcc6);padding:10px 14px;display:flex;gap:12px;align-items:center;font-family:var(--cond);font-size:15px;max-width:92vw;transition:opacity .5s}
.lo-toast.fuera{opacity:0}.lo-toast button{background:var(--lamp,#f2c14e);color:#1a1405;border:2px solid #000;font-family:var(--cond);font-size:13px;padding:5px 9px;cursor:var(--lo-ptr);white-space:nowrap}
/* planta 3 */
.p3{margin:18px 0 28px}.p3-tit{font-family:var(--cond);color:var(--lamp,#f2c14e);font-size:20px;letter-spacing:.06em;text-transform:uppercase;margin:22px 0 8px}
.p3-mapa{overflow-x:auto;border:2px solid #000;box-shadow:0 0 0 2px #3d322b,5px 5px 0 #000;background:#050403;margin:12px 0}
.p3-mapa-in{position:relative;min-width:980px}.p3-mapa-in img{display:block;width:100%;image-rendering:pixelated}
.p3-pt{position:absolute;transform:translate(-50%,-50%);min-width:34px;height:30px;padding:0 6px;background:#120e0c;color:var(--lamp,#f2c14e);border:2px solid #000;box-shadow:0 0 0 2px var(--lamp,#f2c14e),3px 3px 0 #000;font-family:var(--cond);font-size:15px;cursor:var(--lo-ptr);animation:p3pul 2.4s ease-in-out infinite}
.p3-pt:hover,.p3-pt.on{background:var(--lamp,#f2c14e);color:#1a1405;animation:none}
@keyframes p3pul{50%{box-shadow:0 0 0 2px var(--lamp,#f2c14e),0 0 12px 2px rgba(242,193,78,.5),3px 3px 0 #000}}
.p3-ex{position:absolute;transform:translate(-50%,-50%);font-family:var(--cond);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a89c88;background:rgba(5,4,3,.75);padding:1px 5px;pointer-events:none}
.p3-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}
.p3-chip{display:flex;gap:7px;align-items:center;background:#1a1614;border:1px solid #3d322b;color:var(--text,#e6dcc6);font-family:var(--cond);font-size:14px;padding:6px 10px;cursor:var(--lo-ptr);box-shadow:2px 2px 0 #000}
.p3-chip b{color:var(--lamp,#f2c14e);min-width:22px}.p3-chip.on{border-color:var(--lamp,#f2c14e);background:#241e1a}
.p3-f{background:#120e0c;border:1px solid #3d322b;border-left:4px solid var(--lamp,#f2c14e);padding:16px 18px;box-shadow:4px 4px 0 #000}
.p3-fh{display:flex;gap:14px;align-items:center;margin-bottom:10px}.p3-fh h4{font-family:var(--cond);font-size:20px;color:var(--bright,#f6eedb);margin:0}.p3-fh small{color:var(--muted,#a89c88);font-size:13px}
.p3-num{flex:0 0 auto;min-width:48px;height:48px;display:flex;align-items:center;justify-content:center;background:#2a211b;border:2px solid #000;box-shadow:0 0 0 2px #5a4c40;font-family:var(--cond);font-size:22px;color:var(--lamp,#f2c14e)}
.p3-lead{font-size:15px;line-height:1.55}
.p3-gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;margin:12px 0}
.p3-im{margin:0;background:#050403;border:1px solid #2a211b;padding:6px;cursor:zoom-in}.p3-im img{display:block;width:100%;height:150px;object-fit:contain;image-rendering:pixelated}.p3-im figcaption{font-size:12px;color:var(--muted,#a89c88);margin-top:4px;text-align:center}
.p3-habs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
.p3-hab{background:#1a1614;border:1px solid #2a211b;padding:10px 12px}.p3-hab h5{font-family:var(--cond);font-size:15px;color:var(--lamp,#f2c14e);margin:0 0 4px;letter-spacing:.03em}.p3-hab p{margin:0 0 6px;font-size:14px;line-height:1.5}.p3-loot{color:var(--accent4,#ffb06a)}
.p3-dj{margin-top:10px}.p3-ver{margin-top:12px}
.p3-zoom figure{margin:0;max-width:92vw;max-height:90vh;text-align:center}.p3-zoom img{max-width:92vw;max-height:80vh;image-rendering:pixelated;border:2px solid #000;box-shadow:0 0 0 2px #3d322b}.p3-zoom figcaption{color:var(--muted,#a89c88);font-family:var(--cond);margin-top:8px}
@media(max-width:700px){.p3-habs{grid-template-columns:1fr}.p3-f{padding:12px}}
/* creador de enemigos */
.ce-cols{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;align-items:start}
.ce-side{position:sticky;top:80px}.ce-prev .enemy-card{margin:0}.ce-prev .enemy-card .enemy-body{display:block!important}
.ce-form{display:flex;flex-direction:column;gap:10px}
.ce-form label{display:flex;flex-direction:column;gap:4px;font-family:var(--cond);font-size:13px;color:var(--muted,#a89c88);letter-spacing:.03em}
.ce-form input:not([type=checkbox]):not([type=range]),.ce-form select,.ce-form textarea,.tk-form input:not([type=checkbox]):not([type=range]),.tk-form select,#tk-tam{background:#0c0a09;color:var(--text,#e6dcc6);border:1px solid #3d322b;padding:8px 9px;font:inherit;font-size:15px;min-height:40px;width:100%;box-sizing:border-box}
.ce-form textarea{resize:vertical;font-family:var(--body,inherit)}
.ce-form .ce-inl,.tk-form .ce-inl{flex-direction:row;align-items:center;gap:8px;font-size:14px;color:var(--text,#e6dcc6)}
.ce-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ce-g3{display:grid;grid-template-columns:1.2fr 1fr 1.2fr;gap:10px}.ce-g4{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.ce-g5{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
.ce-lab{font-family:var(--cond);font-size:14px;color:var(--lamp,#f2c14e);letter-spacing:.06em;text-transform:uppercase;margin-top:4px}
.ce-chips{display:flex;flex-wrap:wrap;gap:6px}.ce-chip{flex-direction:row!important;align-items:center;gap:5px!important;cursor:var(--lo-ptr);font-size:12px!important;color:inherit!important;opacity:.55;padding:4px 8px!important}.ce-chip:has(input:checked){opacity:1;outline:2px solid currentColor}.ce-chip input{margin:0}
.ce-img{display:flex;gap:14px;align-items:center;background:#1a1614;border:1px solid #2a211b;padding:10px}
.ce-imgbox{flex:0 0 112px;width:112px;height:112px;background:#050403;border:2px solid #000;box-shadow:0 0 0 2px #3d322b;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#5a4c40;font-family:var(--cond);font-size:12px}.ce-imgbox img{max-width:100%;max-height:100%;image-rendering:pixelated}
.ce-imgc{display:flex;flex-direction:column;gap:8px;flex:1}.ce-imgc small{color:var(--muted,#a89c88);font-size:12px}
.ce-file{display:inline-block!important;text-align:center;width:max-content;color:var(--bright,#f6eedb)!important;font-size:14px!important}
.ce-hab{border:1px solid #3d322b;background:#15110f;padding:10px 12px 12px;margin:0 0 10px;position:relative;display:flex;flex-direction:column;gap:8px}.ce-hab legend{font-family:var(--cond);color:var(--lamp,#f2c14e);padding:0 6px}
.ce-hx{position:absolute;top:-8px;right:10px;background:#120e0c;border:1px solid #3d322b;color:var(--muted,#a89c88);font-family:var(--cond);font-size:12px;padding:3px 8px;cursor:var(--lo-ptr)}.ce-hx:hover{color:#ff8a8a;border-color:#8a1418}
.ce-bits{font-size:12px;color:var(--lamp,#f2c14e);margin:2px 0 4px;font-family:var(--cond)}
.ce-sinimg{display:flex;width:100%;height:100%;align-items:center;justify-content:center;font-family:var(--cond);color:#5a4c40;font-size:24px}
.ce-meta{font-size:12px;color:var(--muted,#a89c88);margin:12px 0 6px}.ce-acc{display:flex;flex-wrap:wrap;gap:8px}.ce-del{border-color:#5a1418!important}.ce-del:hover{background:#8a1418!important;color:#fff!important}
.ce-vacio{text-align:center;padding:24px;border:1px dashed #3d322b;color:var(--muted,#a89c88)}
.ce-mios{margin-top:24px;border-top:1px dashed #3d322b;padding-top:12px}.ce-mh{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}.ce-mh h3{font-family:var(--cond);color:var(--bright,#f6eedb);margin:0}
.ce-lst{display:flex;flex-direction:column;gap:8px}
.ce-it{display:grid;grid-template-columns:56px 1fr auto;gap:12px;align-items:center;background:#1a1614;border:1px solid #3d322b;padding:8px 10px;box-shadow:3px 3px 0 #000}.ce-it.on{border-color:var(--lamp,#f2c14e)}
.ce-itim{width:56px;height:56px;background:#050403;border:1px solid #2a211b;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:var(--cond);color:#5a4c40}.ce-itim img{max-width:100%;max-height:100%;image-rendering:pixelated}
.ce-itt b{display:block;font-family:var(--cond);font-size:16px;color:var(--bright,#f6eedb)}.ce-itt small{color:var(--muted,#a89c88);font-size:12px}
.ce-itb{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.ce-itb .sbtn{padding:6px 9px;font-size:13px}
@media(max-width:900px){.ce-cols{grid-template-columns:1fr}.ce-side{position:static}.ce-g5{grid-template-columns:repeat(3,1fr)}.ce-g4{grid-template-columns:1fr 1fr}.ce-g3{grid-template-columns:1fr}}
@media(max-width:560px){.ce-g2,.ce-g5{grid-template-columns:1fr 1fr}.ce-it{grid-template-columns:48px 1fr}.ce-itb{grid-column:1/-1;justify-content:flex-start}.ce-img{flex-direction:column;align-items:flex-start}}
/* tokens */
.tk-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:20px;align-items:start}
.tk-prev{position:sticky;top:80px;display:flex;flex-direction:column;align-items:center;gap:10px;background:repeating-conic-gradient(#1a1614 0 25%,#120e0c 0 50%) 0 0/24px 24px;border:2px solid #000;box-shadow:0 0 0 2px #3d322b,5px 5px 0 #000;padding:16px}
#tk-cv{width:min(100%,380px);height:auto;aspect-ratio:1;image-rendering:pixelated}
#tk-tam{width:auto}
.tk-form{display:flex;flex-direction:column;gap:10px}.tk-form label{display:flex;flex-direction:column;gap:4px;font-family:var(--cond);font-size:13px;color:var(--muted,#a89c88)}
.tk-form input[type=range]{width:100%;accent-color:var(--lamp,#f2c14e)}
.tk-tabs,.tk-modo{display:flex;gap:6px;flex-wrap:wrap}.tk-modo{margin:-2px 0 4px}.tk-tab{flex:1;background:#1a1614;border:2px solid #3d322b;color:var(--text,#e6dcc6);font-family:var(--cond);font-size:15px;padding:9px 10px;cursor:var(--lo-ptr);min-height:44px}.tk-tab.on{background:var(--lamp,#f2c14e);color:#1a1405;border-color:#000}
@media(max-width:800px){.tk-cols{grid-template-columns:1fr}.tk-prev{position:static}}
`;document.head.appendChild(css);
})();
/* ===== Explorador de zonas: puertas reales del juego, sala a sala ===== */
(function(){
  const D=window.LO_EXP,IM=window.LO_ZIMG||{};const R=document.getElementById('ex-app');if(!D||!R)return;
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const src=k=>k&&IM[k]?IM[k]:'';
  const P=id=>D.pisos.find(p=>p.id===id),Z=id=>D.zonas[id],S=id=>D.salas[String(id)];
  const KEY='lo-explora2';
  let E={modo:'piso',piso:'p3',sala:null,zona:null};
  try{const g=JSON.parse(localStorage.getItem(KEY));if(g&&P(g.piso)&&(g.modo==='piso'||(g.modo==='sala'&&S(g.sala))||(g.modo==='info'&&Z(g.zona))))E=g}catch(e){}
  const guarda=()=>{try{localStorage.setItem(KEY,JSON.stringify(E))}catch(e){}};
  const pisoDeSala=s=>s.pisoEsc||Z(s.z).piso;
  /* a dónde lleva una puerta */
  function destino(a){a=String(a);if(D.suelo[a])return{t:'piso',piso:D.suelo[a]};const s=S(a);if(s)return{t:'sala',sala:+a,s};return null}
  function etiquetaPuerta(p,desdeZona){const d=destino(p.a);if(!d)return null;
    if(d.t==='piso')return{n:'Salir a '+P(d.piso).n.toLowerCase().replace(/^planta/,'la planta').replace(/^sótano/,'el sótano'),c:'salir'};
    const z=Z(d.s.z);
    if(d.s.z==='escalera'){const O=['p3','p2','p1','pb','so'],a=E.modo==='sala'?S(E.sala):null;if(a&&a.z==='escalera'&&a.pisoEsc&&d.s.pisoEsc){const pn=P(d.s.pisoEsc).n.toLowerCase().replace(/^planta/,'la planta').replace(/^sótano/,'el sótano');return{n:(O.indexOf(d.s.pisoEsc)>O.indexOf(a.pisoEsc)?'Bajar a ':'Subir a ')+pn,c:'esc'}}return{n:d.s.n,c:'esc'}}
    if(d.s.z===desdeZona)return{n:d.s.n,c:''};
    return{n:(z.num&&z.num.length<4?z.num+' · ':'')+z.nom.replace(/^Apartamento \d+ · /,''),c:'otra'}}

  /* ---------- panel del edificio ---------- */
  function edificio(){const act=E.modo==='piso'?E.piso:E.modo==='sala'?pisoDeSala(S(E.sala)):Z(E.zona).piso;
    return '<aside class="ex-edif" aria-label="Plantas del edificio"><div class="ex-edif-t">Edificio</div><div class="ex-pbs">'
    +D.pisos.map(p=>'<button type="button" class="ex-pb'+(p.id===act?' on':'')+'" data-piso="'+p.id+'"><span class="ex-pb-b">'+esc(p.b)+'</span><span class="ex-pb-n">'+esc(p.n)+'</span>'+(p.id===act?'<span class="ex-yo" aria-hidden="true"></span>':'')+'</button>').join('')+'</div></aside>'}
  function migas(){const L=[];
    if(E.modo==='piso'){L.push('<span>'+esc(P(E.piso).n)+'</span>')}
    else{const s=E.modo==='sala'?S(E.sala):null,z=s?Z(s.z):Z(E.zona),pz=s?pisoDeSala(s):z.piso;
      L.push('<button type="button" data-piso="'+pz+'">'+esc(P(pz).n)+'</button>');
      if(s&&z.salas.length>1){L.push('<button type="button" data-ir="'+z.ini+'">'+esc(z.nom)+'</button>');L.push('<span>'+esc(s.n)+'</span>')}else L.push('<span>'+esc(z.nom)+'</span>')}
    return '<nav class="ex-mig" aria-label="Dónde estás">'+L.join('<i>›</i>')+'</nav>'}

  /* ---------- escena con puertas ---------- */
  function une(ps,dz){const L=p=>{const e=etiquetaPuerta(p,dz);return e?e.n:String(p.a)};const o=[];ps.forEach(p=>{const q=o.find(q=>L(q)===L(p)&&Math.abs(q.x-p.x)<22&&Math.abs(q.y-p.y)<14);if(q){q.k++;q.x+=(p.x-q.x)/q.k;q.y+=(p.y-q.y)/q.k}else o.push({x:p.x,y:p.y,a:p.a,k:1})});return o}
  function escena(img,puertas,desdeZona,grande,w,alt,plano){puertas=une(puertas,desdeZona);
    const hs=puertas.map(p=>{const e=etiquetaPuerta(p,desdeZona);if(!e)return'';return '<button type="button" class="ex-door '+e.c+'" data-a="'+p.a+'" style="left:'+p.x+'%;top:'+p.y+'%" aria-label="'+esc(e.n)+'"><i></i><span>'+esc(e.n)+'</span></button>'}).join('');
    return '<div class="ex-escena'+(grande?' ex-grande':'')+(plano?' ex-plano':'')+'"><div class="ex-lienzo"'+(w?' style="width:'+w+'px"':'')+'><img src="'+src(img)+'" alt="'+esc(alt||'')+'" draggable="false">'+hs+'</div></div>'}

  /* ---------- vista de planta ---------- */
  function vPiso(){const p=P(E.piso);let h='<div class="ex-ph"><h3>'+esc(p.n)+'</h3>'+(p.intro?'<p>'+esc(p.intro)+'</p>':'')+'</div>';
    if(p.mapa){const pp=p.p.slice();if(p.extra26)pp.push({x:p.extra26.x,y:p.extra26.y,a:'apt26'});
      h+='<p class="ex-ayuda">Pulsa una puerta para entrar. La escalera está al fondo del pasillo.</p>'
       +escena(p.mapa,pp.filter(d=>d.a!=='apt26'),null,true,p.w,'Mapa de '+p.n).replace('</div></div>',(p.extra26?'<button type="button" class="ex-door otra" data-info="apt26" style="left:'+p.extra26.x+'%;top:'+p.extra26.y+'%" aria-label="26 · Jasper"><i></i><span>26 · Jasper</span></button>':'')+'</div></div>')}
    h+='<div class="ex-lab">Sitios de esta planta</div><div class="ex-puertas">'+p.zonas.map(id=>{const z=Z(id);const s=z.ini?S(z.ini):null;
      return '<button type="button" class="ex-puerta" '+(s?'data-ir="'+z.ini+'"':'data-info="'+id+'"')+'><span class="ex-pim">'+(s&&!s.plano?'<img src="'+src(s.img)+'" alt="" loading="lazy">':'<span class="ex-sin">'+esc(z.num)+'</span>')+'</span><span class="ex-pt-t"><b><i>'+esc(z.num)+'</i>'+esc(z.nom)+'</b><small>'+esc(z.abre)+(z.salas.length>1?' · '+z.salas.length+' salas':'')+'</small></span></button>'}).join('')+'</div>';
    if(p.info){h+='<details class="ex-info"><summary>Notas de la planta</summary><div class="ex-notas">'+p.info.habs.map(n=>nota(n)).join('')+'</div>'+(p.info.dj?'<div class="notice p3-dj"><strong>Para el DJ:</strong> '+esc(p.info.dj)+'</div>':'')+(p.info.z?'<button type="button" class="sbtn" data-best="'+p.info.z+'">Ver sus enemigos en el bestiario</button>':'')+'</details>'}
    return h}
  const nota=n=>'<div class="ex-nota"><h5>'+esc(n.n)+'</h5>'+(n.t?'<p>'+esc(n.t)+'</p>':'')+(n.l?'<p class="p3-loot"><b>Botín:</b> '+esc(n.l)+'</p>':'')+'</div>';
  function cabZona(z){return '<header class="ex-zh p3-fh"><span class="p3-num">'+esc(z.num)+'</span><div><h4>'+esc(z.nom)+'</h4><small><b>Se abre:</b> '+esc(z.abre)+(z.hz&&z.hz!=='—'?' · <b>Horror:</b> '+esc(z.hz):'')+'</small></div></header>'}
  function pieZona(z){return (z.extra&&z.extra.length?'<div class="ex-lab">Más sobre este sitio</div><div class="ex-notas">'+z.extra.map(nota).join('')+'</div>':'')
    +(z.dj?'<div class="notice p3-dj"><strong>Para el DJ:</strong> '+esc(z.dj)+'</div>':'')+(z.z?'<div class="ex-escb"><button type="button" class="sbtn" data-best="'+z.z+'">Ver sus enemigos en el bestiario</button></div>':'')}

  /* ---------- vista de sala ---------- */
  const LT=[[/cocina|comedor|despensa/,'cocina'],[/baño|aseo|ducha|lavabo/,'baño'],[/infantil|niñ[oa]|bebé/,'infantil'],[/lavander/,'lavanderia'],[/conserje|limpieza/,'trastero_conserje'],[/trastero|armario|almac[eé]n|cuarto de/,'trastero'],[/despacho|oficina|estudio|biblioteca/,'oficina'],[/dormitorio|habitaci[oó]n|cuarto|cama/,'dormitorio'],[/vest[ií]bulo|lobby|recepci/,'lobby'],[/tienda|mutt/,'tienda'],[/parking|aparcamiento|garaje/,'parking'],[/alcantarill|inundad/,'alcantarillas'],[/taller/,'taller'],[/tejado|azotea/,'azotea'],[/m[aá]quina/,'maquinas'],[/pasillo|escalera|rellano|ascensor/,'pasillo'],[/sal[oó]n|sala|entrada|estar/,'salon']];
  function tipoLoot(s){const t=(s.n||'').toLowerCase();for(const[r,v]of LT)if(r.test(t))return v;const z=s.z;if(z==='alcantarillas')return'alcantarillas';if(/tejado/.test(z))return'azotea';const p=pisoDeSala(s);if(p==='so')return'sotano';if(p==='tejado')return'azotea';return'salon'}
  function tiposLoot(){return $$('#loot .room-btn[data-room]').map(b=>[b.dataset.room,(b.querySelector('.room-name')||b).textContent.trim()])}
  function bloqueLoot(s){const ts=tiposLoot();if(!ts.length)return'';const def=tipoLoot(s);
    return '<div class="ex-loot"><div class="ex-loot-bar"><button type="button" class="sbtn ex-loot-btn" data-loot="1">Generar loot en esta sala</button><label class="ex-loot-l">Tabla <select class="ex-loot-tipo" aria-label="Tabla de loot">'+ts.map(([v,n])=>'<option value="'+esc(v)+'"'+(v===def?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label></div><div class="ex-loot-res" aria-live="polite"></div></div>'}
  function tiraLoot(box){const sel=$('.ex-loot-tipo',box),tipo=sel.value,btn=$('#loot .room-btn[data-room="'+tipo+'"]');if(!btn||!window.lootSelectRoom||!window.lootGenerate)return;
    window.lootSelectRoom(tipo,btn);window.lootGenerate();const e=$('#roll-log .log-entry');if(!e)return;const cl=e.cloneNode(true);const res=$('.ex-loot-res',box);res.insertBefore(cl,res.firstChild);while(res.children.length>3)res.lastChild.remove()}
  function vSala(){const s=S(E.sala),z=Z(s.z);const nueva=!vSala.z||vSala.z!==s.z;vSala.z=s.z;
    const grande=s.plano?false:true;
    let h=cabZona(z)+'<details class="ex-lead"'+(nueva?' open':'')+'><summary>Qué es este sitio</summary><p class="p3-lead">'+esc(z.lead)+'</p></details>';
    h+='<div class="ex-salah"><h5>'+esc(s.n)+'</h5>'+(s.plano?'<span class="ex-tag">Plano</span>':s.rec?'<span class="ex-tag">Reconstruida</span>':'')+'</div>';
    h+=escena(s.img,s.p,s.z,false,0,s.n,s.plano);
    h+='<p class="ex-ayuda">'+(s.p.length?'Las puertas marcadas llevan a la sala correspondiente.':'Esta sala no tiene más salidas.')+(s.plano?' No hay captura de esta sala todavía: es un plano sacado del mapa del juego, con paredes, suelo y muebles en su sitio.':s.rec?' No hay captura completa de esta sala: la imagen está montada con el mapa del juego y trozos de capturas reales, así que algún detalle puede faltar o no cuadrar.':'')+'</p>';
    h+=bloqueLoot(s);
    h+=(s.notas&&s.notas.length?'<div class="ex-notas">'+s.notas.map(nota).join('')+'</div>':'');
    if(z.salas.length>1)h+='<details class="ex-todas"><summary>Todas las salas de '+esc(z.nom.replace(/^Apartamento \d+ · /,''))+' ('+z.salas.length+')</summary><div class="ex-habs">'+z.salas.map(id=>{const x=S(id);return '<button type="button" class="ex-hb'+(id===s.id?' on':'')+'" data-ir="'+id+'"><span class="ex-hbim">'+(x.plano?'':'<img src="'+src(x.img)+'" alt="" loading="lazy">')+'</span><span>'+esc(x.n)+'</span></button>'}).join('')+'</div></details>';
    return h+pieZona(z)}
  function vInfo(){const z=Z(E.zona);return cabZona(z)+'<p class="p3-lead">'+esc(z.lead)+'</p>'+pieZona(z)+'<div class="ex-escb"><button type="button" class="sbtn" data-piso="'+z.piso+'">← Volver a '+esc(P(z.piso).n)+'</button></div>'}

  function pinta(trans){guarda();
    R.innerHTML=edificio()+'<div class="ex-main">'+migas()+'<div class="ex-stage'+(trans?' '+trans:'')+'">'+(E.modo==='sala'?vSala():E.modo==='info'?vInfo():vPiso())+'</div></div>';
    const on=$('.ex-pb.on',R);if(on){const c=on.parentNode;if(c.scrollWidth>c.clientWidth)c.scrollLeft=on.offsetLeft-c.offsetLeft-(c.clientWidth-on.offsetWidth)/2}
    const sc=$('.ex-grande',R);if(sc&&E.modo==='piso'&&E.foco){const b=$('[data-a="'+E.foco+'"]',sc);if(b)requestAnimationFrame(()=>{sc.scrollLeft=Math.max(0,b.offsetLeft-sc.clientWidth/2);sc.scrollTop=Math.max(0,b.offsetTop-sc.clientHeight/2)})}}
  function cambia(fn,trans){const st=$('.ex-stage',R);const top=$('.ex-main',R).getBoundingClientRect().top;const go=()=>{fn();pinta(trans);if(top<0)$('.ex-main',R).scrollIntoView({block:'start'})};
    if(st&&!matchMedia('(prefers-reduced-motion: reduce)').matches){st.classList.add('ex-sale');setTimeout(go,170)}else go()}
  function ir(a,desde){const d=destino(a);if(!d)return;
    if(d.t==='piso'){cambia(()=>{E={modo:'piso',piso:d.piso,sala:null,zona:null,foco:desde||null}},'ex-entra');return}
    const baja=E.modo==='sala'&&S(E.sala).z==='escalera'&&d.s.z==='escalera'?(['p3','p2','p1','pb','so'].indexOf(d.s.pisoEsc)>['p3','p2','p1','pb','so'].indexOf(S(E.sala).pisoEsc)?'ex-baja':'ex-sube'):'ex-entra';
    cambia(()=>{E={modo:'sala',piso:pisoDeSala(d.s),sala:d.sala,zona:null}},baja)}

  R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!R.contains(b))return;
    if(b.dataset.loot){tiraLoot(b.closest('.ex-loot'));return}
    if(b.dataset.a!=null){ir(b.dataset.a,E.modo==='sala'?E.sala:null);return}
    if(b.dataset.ir){ir(b.dataset.ir);return}
    if(b.dataset.info){const id=b.dataset.info;cambia(()=>{E={modo:'info',piso:Z(id).piso,zona:id,sala:null}},'ex-entra');return}
    if(b.dataset.piso){const id=b.dataset.piso;cambia(()=>{E={modo:'piso',piso:id,sala:null,zona:null}},'ex-entra');return}
    if(b.dataset.best){const t=$$('#zone-tabs .class-tab').find(x=>(x.getAttribute('onclick')||'').includes("'"+b.dataset.best+"'"));if(t)t.click();const el=document.getElementById('zone-tabs');if(window.LO_IR_A)LO_IR_A(el);const f=()=>{scrollTo({top:Math.max(0,el.getBoundingClientRect().top+scrollY-80),behavior:'instant'})};setTimeout(f,30);setTimeout(f,250)}});
  document.addEventListener('keydown',e=>{if(E.modo!=='sala'||e.key!=='Escape')return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;const r=R.getBoundingClientRect();if(!R.offsetParent||r.bottom<80||r.top>innerHeight-80)return;const s=S(E.sala);cambia(()=>{E={modo:'piso',piso:pisoDeSala(s),sala:null,zona:null,foco:null}},'ex-entra')});
  window.LO_EXPLORA=(piso,sala)=>{E=sala?{modo:'sala',piso,sala:+sala,zona:null}:{modo:'piso',piso,sala:null,zona:null};pinta('ex-entra')};
  pinta();

  const css=document.createElement('style');css.textContent=`
.ex{display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;margin:16px 0 8px;align-items:start}
.ex-edif{position:sticky;top:76px;background:#15110f;border:2px solid #000;box-shadow:0 0 0 2px #3d322b,5px 5px 0 #000;padding:10px 8px}
.ex-edif-t{font-family:var(--cond);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted,#a89c88);text-align:center;margin-bottom:8px}
.ex-pbs{display:flex;flex-direction:column;gap:6px}
.ex-pb{position:relative;display:flex;align-items:center;gap:8px;background:#0c0a09;border:1px solid #2a211b;color:var(--text,#e6dcc6);padding:5px 6px;cursor:var(--lo-ptr);text-align:left;font-family:var(--cond);font-size:13px;min-height:40px}
.ex-pb:hover{border-color:var(--lamp,#f2c14e)}
.ex-pb-b{flex:0 0 28px;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#241e1a;border:2px solid #000;box-shadow:inset 0 0 0 2px #3d322b;color:var(--lamp,#f2c14e);font-size:14px}
.ex-pb.on{background:#241e1a;border-color:var(--lamp,#f2c14e)}
.ex-pb.on .ex-pb-b{background:var(--lamp,#f2c14e);color:#1a1405;box-shadow:0 0 10px rgba(242,193,78,.6),inset 0 0 0 2px #fff2b0}
.ex-yo{position:absolute;right:6px;top:50%;width:8px;height:8px;margin-top:-4px;background:#c93a40;box-shadow:0 0 0 2px #000;animation:exyo 1.2s steps(2) infinite}
@keyframes exyo{50%{opacity:.25}}
.ex-main{min-width:0}
.ex-mig{position:static!important;top:auto!important;z-index:auto!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;width:auto!important;height:auto!important;backdrop-filter:none!important;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-family:var(--cond);font-size:13px;color:var(--muted,#a89c88);margin-bottom:10px}
.ex-mig button{background:none;border:0;color:var(--lamp,#f2c14e);font:inherit;cursor:var(--lo-ptr);padding:4px 0;text-decoration:underline;text-underline-offset:3px}
.ex-mig i{font-style:normal;color:#5a4c40}
.ex-ph h3{font-family:var(--cond);color:var(--lamp,#f2c14e);font-size:22px;letter-spacing:.06em;text-transform:uppercase;margin:0 0 4px}.ex-ph p{margin:0 0 8px}
.ex-ayuda{font-size:13px;color:var(--muted,#a89c88);margin:6px 0 10px}
.ex-escena{position:relative;background:#050403;border:2px solid #000;box-shadow:0 0 0 2px #3d322b,5px 5px 0 #000;margin:8px 0;overflow:auto;max-height:78vh;text-align:center;padding:22px 8px}
.ex-grande{text-align:left;padding:0}
.ex-plano img{width:480px;max-width:100%}
.ex-lienzo{position:relative;display:inline-block;line-height:0;max-width:100%;vertical-align:top}
.ex-grande .ex-lienzo{max-width:none;min-width:100%}
.ex-lienzo img{display:block;max-width:100%;max-height:70vh;width:auto;height:auto;image-rendering:pixelated;user-select:none}
.ex-grande .ex-lienzo img{max-width:none;max-height:none;width:100%}
.ex-door{position:absolute;transform:translate(-50%,-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:0;cursor:var(--lo-ptr);line-height:1.1}
.ex-door i{display:block;width:22px;height:22px;background:rgba(242,193,78,.25);border:3px solid var(--lamp,#f2c14e);box-shadow:0 0 0 2px #000,0 0 10px rgba(242,193,78,.55);animation:exdoor 1.6s ease-in-out infinite}
.ex-door span{font-family:var(--cond);font-size:12px;color:#fff2d8;background:rgba(12,10,9,.9);border:1px solid #000;padding:2px 6px;white-space:nowrap;max-width:190px;overflow:hidden;text-overflow:ellipsis;text-shadow:1px 1px 0 #000}
.ex-door.salir i{border-color:#9fd3ff;background:rgba(79,143,224,.25);box-shadow:0 0 0 2px #000,0 0 10px rgba(79,143,224,.6)}
.ex-door.esc i{border-color:#9fd3ff;border-radius:0;background:linear-gradient(#9fd3ff,#9fd3ff) 2px 12px/14px 3px no-repeat,linear-gradient(#9fd3ff,#9fd3ff) 6px 7px/10px 3px no-repeat,linear-gradient(#9fd3ff,#9fd3ff) 10px 2px/6px 3px no-repeat,rgba(12,10,9,.6)}
.ex-door.otra i{border-color:#e8a0ff;background:rgba(200,120,255,.2);box-shadow:0 0 0 2px #000,0 0 10px rgba(200,120,255,.5)}
.ex-door:hover i,.ex-door:focus-visible i{background:var(--lamp,#f2c14e);animation:none}.ex-door:focus-visible{outline:none}
.ex-door:hover span,.ex-door:focus-visible span{color:var(--lamp,#f2c14e);border-color:var(--lamp,#f2c14e)}
@keyframes exdoor{50%{box-shadow:0 0 0 2px #000,0 0 18px 3px rgba(242,193,78,.7)}}
.ex-lab{font-family:var(--cond);font-size:13px;color:var(--lamp,#f2c14e);letter-spacing:.1em;text-transform:uppercase;margin:16px 0 8px}
.ex-puertas{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.ex-puerta{display:grid;grid-template-columns:72px 1fr;gap:10px;align-items:center;text-align:left;background:#1a1614;border:1px solid #3d322b;border-left:4px solid #5a4c40;color:var(--text,#e6dcc6);padding:8px;cursor:var(--lo-ptr);box-shadow:3px 3px 0 #000;font:inherit}
.ex-puerta:hover,.ex-puerta:focus-visible{border-left-color:var(--lamp,#f2c14e);outline:none;transform:translate(-1px,-1px);box-shadow:4px 4px 0 #000}
.ex-pim{width:72px;height:60px;background:#050403;border:1px solid #2a211b;display:flex;align-items:center;justify-content:center;overflow:hidden}.ex-pim img{max-width:100%;max-height:100%;image-rendering:pixelated}
.ex-sin{font-family:var(--cond);color:#5a4c40;font-size:18px}
.ex-pt-t b{display:block;font-family:var(--cond);font-size:14px;color:var(--bright,#f6eedb);font-weight:400}.ex-pt-t b i{font-style:normal;color:var(--lamp,#f2c14e);margin-right:6px}.ex-pt-t small{display:block;font-size:12px;color:var(--muted,#a89c88);margin-top:2px}
.ex-salah{display:flex;align-items:center;gap:10px;margin-top:10px}.ex-salah h5{font-family:var(--cond);font-size:19px;color:var(--lamp,#f2c14e);margin:0}
.ex-tag{font-family:var(--cond);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#9fd3ff;border:1px solid #4f8fe0;padding:1px 6px}
.ex-notas{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:8px 0}
.ex-nota{background:#1a1614;border:1px solid #2a211b;padding:10px 12px}.ex-nota h5{font-family:var(--cond);font-size:15px;color:var(--lamp,#f2c14e);margin:0 0 4px}.ex-nota p{margin:0 0 6px;font-size:14px;line-height:1.5}
.ex-lead summary,.ex-todas summary,.ex-info summary{cursor:var(--lo-ptr);font-family:var(--cond);font-size:14px;color:var(--lamp,#f2c14e);letter-spacing:.04em;padding:6px 0;list-style-position:inside}
.ex-lead p{margin:4px 0 6px}
.ex-habs{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}
.ex-hb{display:flex;gap:8px;align-items:center;background:#1a1614;border:1px solid #3d322b;color:var(--text,#e6dcc6);font-family:var(--cond);font-size:13px;padding:4px 10px 4px 4px;cursor:var(--lo-ptr);box-shadow:2px 2px 0 #000;min-height:44px}
.ex-hb.on{border-color:var(--lamp,#f2c14e);background:#241e1a;color:var(--lamp,#f2c14e)}
.ex-hbim{width:40px;height:34px;background:repeating-linear-gradient(45deg,#120e0c 0 4px,#1a1614 4px 8px);border:1px solid #2a211b;display:flex;align-items:center;justify-content:center;overflow:hidden}.ex-hbim img{max-width:100%;max-height:100%;image-rendering:pixelated}
.ex-escb{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 4px}
.ex .sbtn{font-family:var(--cond);font-size:14px;letter-spacing:.03em;background:#241e1a;color:var(--bright,#f6eedb);border:2px solid var(--border,#3d322b);padding:9px 13px;cursor:var(--lo-ptr);box-shadow:3px 3px 0 #000;min-height:42px}
.ex .sbtn:hover{border-color:var(--lamp,#f2c14e)}
.ex-zh{margin-top:4px}
.ex-stage{transition:opacity .17s steps(3),filter .17s}
.ex-stage.ex-sale{opacity:0;filter:brightness(0)}
.ex-entra{animation:exEntra .35s steps(5)}
@keyframes exEntra{from{opacity:0;filter:brightness(0)}to{opacity:1;filter:none}}
.ex-baja .ex-lienzo{animation:exBaja .6s steps(6)}.ex-sube .ex-lienzo{animation:exSube .6s steps(6)}
@keyframes exBaja{from{transform:translateY(-30%);opacity:0;filter:brightness(0)}to{transform:none;opacity:1;filter:none}}
@keyframes exSube{from{transform:translateY(30%);opacity:0;filter:brightness(0)}to{transform:none;opacity:1;filter:none}}

.ex-loot{margin:10px 0 14px;background:#120e0c;border:1px solid #2a211b;padding:10px}
.ex-loot-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.ex-loot-l{display:flex;gap:6px;align-items:center;font-family:var(--cond);font-size:13px;color:var(--muted,#a89c88)}
.ex-loot-tipo{background:#0c0a09;color:var(--text,#e6dcc6);border:1px solid #3d322b;font:inherit;font-size:14px;padding:8px;min-height:42px}
.ex-loot-res:empty{display:none}.ex-loot-res{margin-top:10px;display:flex;flex-direction:column;gap:8px}
.ex-loot .log-entry{background:#1a1614;border:1px solid #2a211b;padding:8px}
.ex-loot .log-entry:first-child{border-color:var(--lamp,#f2c14e)}
.ex-loot .log-entry-header{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:var(--cond);font-size:12px;color:var(--muted,#a89c88);margin-bottom:6px}
.ex-loot .log-roll-num{color:var(--lamp,#f2c14e)}.ex-loot .log-room-badge{border:1px solid #3d322b;padding:1px 6px;color:var(--text,#e6dcc6)}.ex-loot .log-dice span{color:var(--bright,#f6eedb)}
.ex-loot .log-items{display:flex;flex-direction:column;gap:4px}
.ex-loot .log-item{display:grid;grid-template-columns:36px 1fr auto;gap:8px;align-items:center;padding:4px;border-top:1px solid #241e1a}
.ex-loot .log-item-icon{width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:20px}.ex-loot .log-item-icon img{max-width:32px;max-height:32px;image-rendering:pixelated}
.ex-loot .log-item-name{font-family:var(--cond);font-size:14px;color:var(--bright,#f6eedb)}.ex-loot .log-item-desc{font-size:12px;color:var(--muted,#a89c88);line-height:1.35}
.ex-loot .log-item-category{font-family:var(--cond);font-size:11px;border:1px solid #5a4c40;padding:1px 6px;color:var(--muted,#a89c88);white-space:nowrap}
.ex-loot .cat-comida{color:var(--accent3);border-color:var(--accent3);background:rgba(106,255,176,.07);}
.ex-loot .cat-bebida{color:var(--cold);border-color:var(--cold);background:rgba(136,204,255,.07);}
.ex-loot .cat-arma{color:var(--accent2);border-color:var(--accent2);background:rgba(255,106,106,.07);}
.ex-loot .cat-armadura{color:var(--blunt);border-color:var(--blunt);background:rgba(136,136,255,.07);}
.ex-loot .cat-medico{color:#ff88cc;border-color:#ff88cc;background:rgba(255,136,204,.07);}
.ex-loot .cat-municion{color:var(--bullet);border-color:var(--bullet);background:rgba(240,224,64,.07);}
.ex-loot .cat-arrojadizo{color:var(--fire);border-color:var(--fire);background:rgba(255,106,42,.07);}
.ex-loot .cat-crafteo{color:var(--acid);border-color:var(--acid);background:rgba(160,255,42,.07);}
.ex-loot .cat-herramienta{color:var(--accent4);border-color:var(--accent4);background:rgba(255,176,106,.07);}
.ex-loot .cat-dinero{color:var(--slash);border-color:var(--slash);background:rgba(255,204,42,.07);}
.ex-loot .cat-coleccion{color:var(--accent);border-color:var(--accent);background:rgba(228,95,191,.07);}
.ex-loot .cat-especial{color:var(--electric);border-color:var(--electric);background:rgba(42,224,255,.07);}
@media(max-width:800px){.ex-loot .log-item{grid-template-columns:32px 1fr}.ex-loot .log-item-category{grid-column:2;justify-self:start}}
@media(prefers-reduced-motion:reduce){.ex-entra,.ex-baja .ex-lienzo,.ex-sube .ex-lienzo,.ex-door i{animation:none}}
@media(max-width:800px){
  .ex{grid-template-columns:minmax(0,1fr)}.ex-edif{min-width:0;position:static;padding:8px}.ex-zh h4{overflow-wrap:anywhere}
  .ex-edif-t{display:none}
  .ex-pbs{flex-direction:row;overflow-x:auto;gap:6px;padding-bottom:6px}
  .ex-pb{flex:0 0 auto;flex-direction:column;gap:3px;min-width:62px;padding:6px 4px;text-align:center;font-size:11px}
  .ex-pb-n{white-space:nowrap}.ex-yo{right:4px;top:8px;margin:0}
  .ex-puertas{grid-template-columns:1fr}
  .ex-door i{width:26px;height:26px}.ex-door span{font-size:11px;max-width:110px}
  .ex-escena{max-height:66vh}
}
`;document.head.appendChild(css);
})();
/* ===== Enemigos a cuerpo entero (sprites de combate de la wiki) =====
   - Clic en el icono de cualquier enemigo: ventana a cuerpo entero (no amplía la ficha).
   - Al ampliar una ficha: descripción a la izquierda, figura a cuerpo entero a la derecha, habilidades debajo. */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const F=()=>window.LO_EFULL||{};
  const fondo=()=>F().__fondo||'';
  window.LO_EFULL_DE=alt=>F()[(alt||'').trim()]||'';
  const fuente=im=>F()[(im.alt||'').trim()]||im.currentSrc||im.src||'';
  function marca(){$$('.enemy-card .eimg img').forEach(im=>{if(im.dataset.full)return;if(!(im.alt||'').trim())return;im.dataset.full=F()[(im.alt||'').trim()]?'1':'0';im.title=(im.alt||'')+' · ver a cuerpo entero';im.setAttribute('role','button');im.tabIndex=0})}
  let dlg=null,ultimo=null;
  function abre(im){const alt=(im.alt||'').trim(),src=fuente(im);if(!src)return;ultimo=im;
    if(!dlg){dlg=document.createElement('div');dlg.className='lo-cuerpo';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');document.body.appendChild(dlg);
      dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.lo-cuerpo-x'))cierra()});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.classList.contains('on'))cierra()})}
    const chico=im.dataset.full!=='1';
    dlg.innerHTML='<figure class="lo-cuerpo-f'+(chico?' chico':'')+'" style="background-image:url('+fondo()+')"><img src="'+src+'" alt="'+esc(alt)+'"><figcaption>'+esc(alt)+'</figcaption><button type="button" class="lo-cuerpo-x" aria-label="Cerrar">✕</button></figure>';
    dlg.setAttribute('aria-label',alt);dlg.classList.add('on');$('.lo-cuerpo-x',dlg).focus()}
  function cierra(){dlg.classList.remove('on');if(ultimo&&ultimo.focus)ultimo.focus()}
  // captura: se adelanta al clic de la cabecera, así el icono no amplía la ficha
  document.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('.enemy-card .eimg img');if(!im)return;e.preventDefault();e.stopPropagation();abre(im)},true);
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.enemy-card .eimg img')){e.preventDefault();e.stopPropagation();abre(e.target)}},true);

  /* ficha ampliada: descripción | figura, y debajo habilidades */
  function figura(c){const ims=$$('.enemy-header .eimg img',c);if(!ims.length)return null;
    const fig=document.createElement('figure');fig.className='ec-fig';fig.style.backgroundImage='url('+fondo()+')';
    const pinta=i=>{const im=ims[i],full=im.dataset.full==='1'||!!F()[(im.alt||'').trim()];
      fig.querySelector('.ec-fig-in').innerHTML='<img class="'+(full?'':'chico')+'" src="'+fuente(im)+'" alt="'+esc(im.alt)+'">';
      fig.querySelector('figcaption').textContent=im.alt||'';
      $$('.ec-fig-mini button',fig).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};
    fig.innerHTML='<div class="ec-fig-in"></div><figcaption></figcaption>'+(ims.length>1?'<div class="ec-fig-mini">'+ims.map((im,j)=>'<button type="button" title="'+esc(im.alt)+'"><img src="'+fuente(im)+'" alt="'+esc(im.alt)+'"></button>').join('')+'</div>':'');
    fig.addEventListener('click',e=>{const b=e.target.closest('.ec-fig-mini button');if(b){pinta($$('.ec-fig-mini button',fig).indexOf(b));return}
      const im=e.target.closest('.ec-fig-in img');if(im){const k=$$('.ec-fig-mini button',fig).findIndex(x=>x.getAttribute('aria-pressed')==='true');abre(ims[Math.max(0,k)])}});
    pinta(0);return fig}
  window.LO_MONTA_ENEMIGO=c=>{if(!c||c.dataset.monta)return;const b=$('.enemy-body',c);if(!b)return;c.dataset.monta='1';marca();
    const top=document.createElement('div');top.className='ec-top';const izq=document.createElement('div');izq.className='ec-izq';
    // todo lo que va antes de la primera habilidad, tabla o aviso es descripción
    const hijos=[...b.children];for(const x of hijos){if(x.matches('.ability-enemy,table,.notice,.ec-grupo,.drop-w,.enemy-stats')||x.querySelector('table'))break;izq.appendChild(x)}
    if(!izq.querySelector('p')){const n=document.createElement('p');n.className='ec-sin';n.textContent='Sin descripción en esta ficha: la tabla y las habilidades de abajo dicen cómo se comporta.';izq.appendChild(n)}
    top.appendChild(izq);const f=figura(c);if(f)top.appendChild(f);else top.classList.add('sola');b.insertBefore(top,b.firstChild);
    const hab=[...b.children].slice(1);if(hab.length){const t=document.createElement('div');t.className='ec-hab-t';t.textContent='Habilidades y notas';b.insertBefore(t,hab[0])}};
  const ini=()=>{marca();$$('#enemigos .enemy-card.abierta').forEach(c=>LO_MONTA_ENEMIGO(c));new MutationObserver(()=>marca()).observe(document.getElementById('enemigos')||document.body,{childList:true,subtree:true})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(ini,100));else setTimeout(ini,100);
  const css=document.createElement('style');css.textContent=`
.enemy-card .eimg img[data-full]{cursor:zoom-in}
.enemy-card .eimg img[data-full]:hover,.enemy-card .eimg img[data-full]:focus-visible{outline:2px solid var(--lamp,#f2c14e);outline-offset:2px;position:relative;z-index:1}
.ec-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,300px);gap:16px;align-items:start;margin-bottom:12px}
.ec-top.sola{grid-template-columns:1fr}
.ec-izq p{font-size:14px!important;line-height:1.6}
.ec-izq .weakness-row{margin-bottom:10px}
.ec-sin{color:var(--muted,#a89c88);font-style:italic}
.ec-fig{position:relative;margin:0;min-height:260px;background:#0c0a09 center/cover no-repeat;image-rendering:pixelated;border:3px solid #000;box-shadow:0 0 0 2px var(--hz,#3d322b),5px 5px 0 #000;display:flex;flex-direction:column;overflow:hidden}
.ec-fig::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 40%,rgba(0,0,0,.6));pointer-events:none}
.ec-fig-in{flex:1;display:flex;align-items:center;justify-content:center;padding:14px 10px 8px;position:relative;z-index:1}
.ec-fig-in img{max-width:100%;max-height:300px;image-rendering:pixelated;filter:drop-shadow(0 5px 0 rgba(0,0,0,.5));cursor:zoom-in}
.ec-fig-in img.chico{width:60%;max-width:180px}
.ec-fig figcaption{position:relative;z-index:1;align-self:center;margin:0 0 10px;font-family:var(--cond);font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--lamp,#f2c14e);background:rgba(12,10,9,.9);border:2px solid #000;padding:2px 10px;max-width:92%;text-align:center}
.ec-fig-mini{position:relative;z-index:1;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;padding:0 8px 10px}
.ec-fig-mini button{width:38px;height:38px;padding:2px;background:#0f0c0a;border:1px solid #3d322b;cursor:var(--lo-ptr)}
.ec-fig-mini button[aria-pressed="true"],.ec-fig-mini button:hover{border-color:var(--lamp,#f2c14e)}
.ec-fig-mini img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated}
.ec-hab-t{font-family:var(--cond);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--hz,var(--lamp));border-bottom:1px dashed #3d322b;padding-bottom:4px;margin:6px 0 10px}
@media(max-width:700px){.ec-top{grid-template-columns:1fr}.ec-fig{order:-1;min-height:220px}}
.lo-cuerpo{position:fixed;inset:0;z-index:100000;background:rgba(5,4,4,.86);display:none;align-items:center;justify-content:center;padding:16px}
.lo-cuerpo.on{display:flex;animation:loCu .25s steps(4)}
@keyframes loCu{from{opacity:0}to{opacity:1}}
.lo-cuerpo-f{position:relative;margin:0;width:min(720px,94vw);height:min(560px,80vh);background:#0c0a09 center/cover no-repeat;image-rendering:pixelated;border:3px solid #000;box-shadow:0 0 0 3px #3d322b,8px 8px 0 #000;display:flex;align-items:center;justify-content:center;overflow:hidden}
.lo-cuerpo-f::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 35%,rgba(0,0,0,.55));pointer-events:none}
.lo-cuerpo-f img{position:relative;z-index:1;max-width:88%;max-height:80%;image-rendering:pixelated;filter:drop-shadow(0 6px 0 rgba(0,0,0,.5));min-height:45%;object-fit:contain}
.lo-cuerpo-f.chico img{min-height:0;width:min(320px,60%);max-height:70%}
.lo-cuerpo-f figcaption{position:absolute;z-index:2;left:50%;bottom:14px;transform:translateX(-50%);font-family:var(--cond);font-size:18px;letter-spacing:.08em;text-transform:uppercase;color:var(--lamp,#f2c14e);background:rgba(12,10,9,.9);border:2px solid #000;box-shadow:0 0 0 2px #3d322b;padding:4px 14px;white-space:nowrap}
.lo-cuerpo-x{position:absolute;z-index:2;top:10px;right:10px;width:40px;height:40px;background:#241e1a;color:#f6eedb;border:2px solid #3d322b;box-shadow:3px 3px 0 #000;font-size:18px;cursor:var(--lo-ptr)}
.lo-cuerpo-x:hover,.lo-cuerpo-x:focus-visible{border-color:var(--lamp,#f2c14e);outline:none}
@media(prefers-reduced-motion:reduce){.lo-cuerpo.on{animation:none}#enemigos .enemy-card.ec-flash{animation:none}}
`;document.head.appendChild(css);
})();

