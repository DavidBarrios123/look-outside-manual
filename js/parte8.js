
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
  var this_jug=opcion('jugador','Modo jugador','Oculta las secciones «Para el DJ» para enseñar el manual sin spoilers',modos.jugador,function(v){if(!v&&!confirm('El modo jugador tapa lo que solo debe ver el DJ: enemigos, vecinos, misiones y finales. ¿Quitarlo?')){this_jug.classList.add('on');return;}modos.jugador=v;guarda('lo-modo-jugador',v);aplicaJugador();});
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
  var secDJ=[];document.querySelectorAll('section').forEach(function(s){var f=s.querySelector('.sec-head .for-dj');if(f&&/DJ/i.test(f.textContent))secDJ.push(s.id);});secDJ.push('simulador');
  function aplicaJugador(){setTimeout(function(){if(window.LO_VISTA&&document.body.dataset.vista&&document.body.dataset.vista!=='inicio')window.LO_VISTA(document.body.dataset.vista,true);},0);document.body.classList.toggle('modo-jugador',modos.jugador);
    secDJ.forEach(function(id){var s=document.getElementById(id);if(s)s.hidden=modos.jugador;
      document.querySelectorAll('a[href="#'+id+'"]').forEach(function(a){var li=a.closest('.menu li,nav li'),texto=!li&&a.closest('section p,section li,section td,section .notice');if(texto){a.classList.toggle('lo-sinlink',modos.jugador);if(modos.jugador)a.setAttribute('tabindex','-1');else a.removeAttribute('tabindex');return;}(li||a).classList.toggle('lo-oculto',modos.jugador);});});}
  aplicaJugador();

  // ════════════ LINTERNA ════════════
  var lint=el('div','lo-linterna');document.body.appendChild(lint);
  function ponLinterna(v){modos.linterna=v;lint.classList.toggle('on',v);document.body.classList.toggle('con-linterna',v);
    if(v&&!lint.dataset.ini){lint.dataset.ini=1;lint.style.setProperty('--lx',innerWidth/2+'px');lint.style.setProperty('--ly',innerHeight/2+'px');}}
  function mueveLuz(x,y){if(!modos.linterna)return;lint.style.setProperty('--lx',x+'px');lint.style.setProperty('--ly',y+'px');}
  document.addEventListener('pointermove',function(e){mueveLuz(e.clientX,e.clientY);},{passive:true});
  document.addEventListener('touchmove',function(e){var t=e.touches[0];mueveLuz(t.clientX,t.clientY);},{passive:true});

  // ════════════ BUSCADOR ════════════
  var bus=el('div','lo-buscador');bus.setAttribute('role','dialog');bus.setAttribute('aria-modal','true');bus.setAttribute('aria-label','Buscador');bus.innerHTML='<div class="lo-bus-caja"><input type="search" placeholder="Busca una regla, enemigo, objeto, NPC…" aria-label="Buscar en el manual"><button type="button" class="lo-cerrar" aria-label="Cerrar">'+ico('cerrar')+'</button></div><div class="lo-bus-res" role="listbox"></div><div class="lo-bus-pie">Enter para ir al primero · Esc para cerrar</div>';document.body.appendChild(bus);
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
  function ve(e){cierraBuscador();var s=e.closest&&e.closest('section');if(s&&s.hidden)return;
    revela(e);setTimeout(function(){var ir=function(){scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-110),behavior:'instant'})};ir();setTimeout(ir,250);e.classList.remove('lo-encontrado');void e.offsetWidth;e.classList.add('lo-encontrado');setTimeout(function(){e.classList.remove('lo-encontrado');},2600);},60);}
  window.LO_VE=ve;
  // con una ventana abierta, lo de detrás queda fuera del teclado y de los lectores de pantalla (menos la música)
  function fondo(){var v=[bus,fichaMod].filter(function(x){return x&&x.classList.contains('abierto');})[0];
    [].forEach.call(document.body.children,function(x){if(!/^(SCRIPT|STYLE|LINK)$/.test(x.tagName))x.inert=!!v&&x!==v&&!x.classList.contains('lo-musica');});}
  function entra(v){v.antes=document.activeElement;}
  function sale(v){fondo();var a=v.antes;v.antes=null;if(a&&a!==document.body&&a.focus)a.focus({preventScroll:true});}
  function abreBuscador(){if(!bus.classList.contains('abierto'))entra(bus);bus.classList.add('abierto');fondo();bIn.value='';bRes.innerHTML='';setTimeout(function(){bIn.focus();},30);}
  function cierraBuscador(){if(!bus.classList.contains('abierto'))return;bus.classList.remove('abierto');sale(bus);}
  bBus.onclick=function(e){e.stopPropagation();abreBuscador();};
  bus.querySelector('.lo-cerrar').onclick=cierraBuscador;bus.addEventListener('click',function(e){if(e.target===bus)cierraBuscador();});
  var tb;bIn.addEventListener('input',function(){clearTimeout(tb);tb=setTimeout(function(){busca(bIn.value);},120);});
  bIn.addEventListener('keydown',function(e){if(e.key==='Enter'){var f=bRes.querySelector('.lo-res');if(f)f.click();}});
  addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();abreBuscador();}});

  // ════════════ FICHA DE PERSONAJE ════════════
  var fichaMod=null;
  function abreFicha(){var src=document.getElementById('ficha-src');if(!src)return;if(!src.textContent.trim()&&src.getAttribute('data-src')){if(abreFicha.c)return;abreFicha.c=1;fetch(src.getAttribute('data-src')).then(function(r){return r.text()}).then(function(t){src.textContent=t;abreFicha.c=0;abreFicha();}).catch(function(){abreFicha.c=0;});return;}
    if(!fichaMod){fichaMod=el('div','lo-ficha');fichaMod.setAttribute('role','dialog');fichaMod.setAttribute('aria-modal','true');fichaMod.setAttribute('aria-label','Ficha de personaje');fichaMod.innerHTML='<div class="lo-ficha-cab"><span>Ficha de personaje</span><button type="button" class="lo-cerrar" aria-label="Cerrar ficha">'+ico('cerrar')+' Cerrar</button></div>';
      var html=src.textContent.replace(/<\\\/script/g,'<'+'/script');
      var fr=el('iframe');fr.srcdoc=html;fr.title='Ficha de personaje rellenable';fichaMod.appendChild(fr);document.body.appendChild(fichaMod);
      fichaMod.querySelector('.lo-cerrar').onclick=cierraFicha;}
    if(!fichaMod.classList.contains('abierto'))entra(fichaMod);fichaMod.classList.add('abierto');document.body.classList.add('sin-scroll');fondo();fichaMod.querySelector('.lo-cerrar').focus({preventScroll:true});}
  function cierraFicha(){if(fichaMod&&fichaMod.classList.contains('abierto')){fichaMod.classList.remove('abierto');document.body.classList.remove('sin-scroll');sale(fichaMod);}}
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

  // ════════════ MÓVIL: los botones flotantes no tapan el texto mientras se lee ════════════
  (function(){var y0=window.scrollY,pt=false;addEventListener('scroll',function(){if(pt)return;pt=true;requestAnimationFrame(function(){pt=false;var y=window.scrollY;if(Math.abs(y-y0)<8)return;document.body.classList.toggle('lo-bajando',y>y0&&y>200);y0=y;});},{passive:true});})();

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
  function abre(id){if(document.body.classList.contains('modo-jugador')&&['dj','cal'].includes(id))return;const P=BUILD[id]&&BUILD[id]();if(!P)return;Object.keys(PAN).forEach(k=>{if(k!==id)PAN[k].el.hidden=true});P.el.hidden=false;document.body.style.overflow='hidden';P.el.querySelector('.lo-pan-x').focus();}
  function cierra(id){if(PAN[id])PAN[id].el.hidden=true;document.body.style.overflow='';}
  addEventListener('keydown',e=>{if(e.key==='Escape')Object.keys(PAN).forEach(cierra)});
  window.LO_ABRE=abre;window.LO_PANEL={panel,cierra};window.LO_BUILD=BUILD;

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
      +card('Tiradas','<p><b>d20 + atributo ≥ dificultad</b></p><table class="dj-t"><tr><td>Fácil</td><td>8</td></tr><tr><td>Normal</td><td>12</td></tr><tr><td>Difícil</td><td>16</td></tr><tr><td>Extrema (poco recomendable)</td><td>18</td></tr></table><p>Ventaja: −4 a la dificultad. Desventaja: +4.</p>')
      +card('Orden de la ronda','<ol><li>Posiciones: Frente o Fondo.</li><li>Jugadores, en el orden que quieran, una acción cada uno.</li><li>Enemigos.</li><li>Daño de estados.</li></ol><p>Con emboscada, quien embosca empieza en la ronda 1.</p>')
      +card('Daño','<p>Siempre acierta: <b>dado − armadura</b>, mínimo 1.</p><p>Debilidad ×2 · Resistencia ÷2.</p><p>A 0 PG: Fuerza (12). Falla → Caído. Atacado Caído → muere.</p>')
      +card('Estados','<table class="dj-t dj-st">'+ESTADOS.map(e=>'<tr><td>'+sic(e[0])+'<b>'+e[0]+'</b></td><td>'+e[1]+'</td><td>'+e[2]+'</td></tr>').join('')+'</table>')
      +card('Ruido','<p>Disparar dentro del edificio: al final de la ronda tira <b>1d6</b>.</p><p>Con <b>4–6</b> acude la criatura más cercana. Con silenciador, solo con un 6.</p>')
      +card('Descansos','<p><b>Corto</b> (10 %, sala sin enemigos): 1d6 PG, +1 Energía.</p><p><b>Largo</b> (30 %, en casa, una vez al día): todos los PG, +3 Energía, −2 Estrés.</p><p>Evento de puerta: 1d6, con 4+ llaman (1d10 en la tabla).</p>')
      +card('Tiempo','<p>Sala pequeña <b>10 %</b> · mediana <b>20 %</b> · grande <b>40 %</b>. Las salas ya vistas no gastan tiempo.</p>')
      +card('Huir y persecución','<p>Huir: Destreza (8 desde el Fondo, 16 desde el Frente). Quien falla recibe un ataque gratis.</p><p>Persecución: distancia 0–3, Destreza (12) por ronda. A 3 escapan; a 0, emboscada enemiga.</p>')
      +card('Estrés y Colapso','<p>Límite: Control + 2. Al llegar: Colapso y el Estrés vuelve a 0. Máximo uno al día.</p><p>Tabla A mental (máx. 3). Tabla B física (máx. 6, el 7.º transforma; no al Fracturado).</p>')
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
    +'<div class="bx"><b>Estrés</b><div class="trk">'+cajas(10)+'</div><em style="font-size:8pt;opacity:.75">Límite: Control + 2. Al llegar: Colapso y el Estrés vuelve a 0. Máximo uno al día.</em></div>'
    +'<div class="bx"><b>Energía</b><div class="trk">'+cajas(5,'r')+'</div><em style="font-size:8pt;opacity:.75">Se recupera con el descanso largo.</em></div>'
    +'<div class="bx"><b>Equipo puesto</b><div class="eq"><em>Arma</em><div class="ln"></div><em>Cabeza</em><div class="ln"></div><em>Cuerpo</em><div class="ln"></div><em>Pies</em><div class="ln"></div><em>Accesorio</em><div class="ln"></div></div></div>'
    +'<div class="bx"><b>Inventario</b><div class="slots">'+L(10)+'</div><em style="font-size:8pt;opacity:.75">8 espacios (Ingenioso 9, Acumulador 10). Los objetos grandes ocupan 2.</em></div>'
    +'<div class="bx"><b>Habilidades</b>'+L(6)+'<div class="fl"><em>Definitiva (desde el día 9):</em><span class="ln"></span></div></div>'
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
  G.forEach(g=>{if(!g.lim){g.ctl=(+g.ctl||1)+2;g.lim=1}});gsave(); // antes se guardaba el Control; ahora, el límite (Control + 2)
  function gNuevo(o){return Object.assign({id:'g'+Date.now()+Math.floor(Math.random()*999),name:'Jugador',cls:'',hp:14,max:14,stress:0,ctl:4,lim:1,en:5,ar:0,st:{},nt:''},o||{})}
  function deFicha(F){try{if(window.LO_SIM&&LO_SIM.resumen)return gNuevo(LO_SIM.resumen(F));}catch(e){}return gNuevo({name:F.name||'Jugador',cls:F.cls||''})}
  BUILD.grupo=function(){
    const P=panel('grupo','Hoja de grupo');
    const tieneFicha=!!localStorage.getItem('lookoutside_ficha_v1');const guard=(window.LO_FICHAS?LO_FICHAS.lista():[]);
    let h='<div class="herr"><button class="sbtn" data-g="nuevo">+ Jugador vacío</button><button class="sbtn" data-g="ficha"'+(tieneFicha?'':' disabled')+'>+ Desde la ficha de este navegador</button>'
      +'<button class="sbtn" data-g="guard"'+(guard.length?'':' disabled')+'>+ Desde fichas guardadas</button><button class="sbtn pri" data-g="imp">Importar archivo (.json o .pdf)</button><input type="file" id="g-file" accept=".json,.pdf,application/json,application/pdf" multiple hidden>'
      +(G.length?'<button class="sbtn ghost" data-g="borrar">Vaciar</button>':'')+'</div><p class="hint" id="g-msg">Los PDF deben ser de la ficha guardada con «Guardar PDF / imprimir» de este manual. Todo se guarda en este navegador.</p><div class="g-grid">';
    if(!G.length)h+='<p class="hint">Aún no hay nadie en el grupo.</p>';
    G.forEach((g,i)=>{const pct=Math.max(0,Math.min(100,g.hp/g.max*100));
      h+='<div class="g-c'+(g.hp<=0?' caido':'')+'" data-i="'+i+'"><div class="g-h"><input class="g-n" data-f="name" value="'+esc(g.name)+'"><input class="g-cls" data-f="cls" value="'+esc(g.cls)+'" placeholder="Clase"><button class="g-x" data-g="del" title="Quitar">✕</button></div>'
        +'<div class="g-r"><span>PG</span><button data-s="hp" data-v="-1">−</button><b>'+g.hp+' / <input type="number" data-f="max" value="'+g.max+'"></b><button data-s="hp" data-v="1">+</button></div><div class="g-bar"><i style="width:'+pct+'%"></i></div>'
        +'<div class="g-r"><span title="Límite: Control + 2">Estrés</span><button data-s="stress" data-v="-1">−</button><b>'+g.stress+' / <input type="number" data-f="ctl" value="'+g.ctl+'"></b><button data-s="stress" data-v="1">+</button></div>'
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
      if(b.dataset.s){const g=G[i],k=b.dataset.s,v=+b.dataset.v;const lim={hp:[0,g.max],stress:[0,99],en:[0,5],ar:[0,3]}[k];g[k]=Math.max(lim[0],Math.min(lim[1],g[k]+v));if(k==='stress'&&g.stress>=g.ctl){alert(g.name+' llega a su límite: Colapso. El Estrés vuelve a 0.');g.stress=0}gsave();BUILD.grupo();return}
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
  window.LO_ENC={amen};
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
.lo-car{font-size:12px;opacity:.8}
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
.cal-hoy{background:var(--lamp);color:#120e0c;font-size:12px;padding:1px 5px;font-family:var(--cond);text-transform:uppercase}
.cal-ok{margin-left:auto;font-size:12px;color:var(--muted);display:flex;gap:4px;align-items:center}
.cal-t{display:inline-block;align-self:flex-start;font-size:12px;padding:1px 6px;margin-right:4px;font-family:var(--cond);text-transform:uppercase;letter-spacing:.06em;border:1px solid}
.cal-t.hab{color:#a9c95e;border-color:#a9c95e}.cal-t.ult{color:#e0574f;border-color:#e0574f}.cal-t.luz{color:#9fb0ff;border-color:#9fb0ff}.cal-t.fin{color:var(--lamp);border-color:var(--lamp)}.cal-t.fijo{color:#e8a0ff;border-color:#e8a0ff}.hj-op{display:inline-flex;gap:6px;align-items:center;margin-right:10px}
.cal-d textarea{min-height:110px;font-size:13px}
.g-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:10px}
.g-c{background:#1a1614;border:1px solid #3d322b;border-top:3px solid #a9c95e;padding:12px;box-shadow:3px 3px 0 #000;display:flex;flex-direction:column;gap:7px}
.g-c.caido{border-top-color:#e0574f;opacity:.85}
.g-h{display:flex;gap:6px}.g-h input{background:#0a0807;border:1px solid #3d322b;color:var(--text);padding:6px;font:inherit;min-width:0}.g-n{flex:1.4;font-family:var(--cond)!important;color:var(--lamp)!important}.g-cls{flex:1}
.g-x{background:none;border:1px solid #3d322b;color:var(--muted);cursor:var(--lo-ptr);width:32px}
.g-r{display:grid;grid-template-columns:72px 30px 1fr 30px;align-items:center;gap:6px;font-size:13px}.g-r span{color:var(--muted);text-transform:uppercase;font-size:12px;letter-spacing:.08em}
.g-r button{background:#0a0807;border:1px solid #3d322b;color:var(--text);height:28px;cursor:var(--lo-ptr);font-size:15px}.g-r b{text-align:center;font-family:var(--cond)}.g-r b input{width:42px;background:#0a0807;border:1px solid #3d322b;color:var(--text);font:inherit;text-align:center}
.g-en{color:var(--lamp)}.g-en i{color:#5a4c40;font-style:normal}
.g-bar{height:6px;background:#0a0807;border:1px solid #2a211b}.g-bar i{display:block;height:100%;background:#c0392b}
.g-st{display:flex;flex-wrap:wrap;gap:4px}.g-sb{background:#0a0807;border:1px solid #2a211b;width:32px;height:32px;padding:3px;cursor:var(--lo-ptr);opacity:.35;position:relative}.g-sb.on{opacity:1;border-color:var(--lamp)}.g-sb .st-ic{width:100%;height:100%;margin:0}.g-sb sup{position:absolute;right:1px;top:-3px;font-size:12px;color:#fff}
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
    const id='f'+Date.now();d.fid=id;L.unshift({id,name:d.name||'Sin nombre',cls:d.cls||'',fecha:new Date().toLocaleDateString('es-ES'),data:d});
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

  // la ficha que haya abierta no se pierde: pasa a «Personajes»
  function archivaActual(){const a=LS.get('lookoutside_ficha_v1',null);if(!a||!(a.name||a.cls))return true;const L=lista(),i=L.findIndex(e=>e.id===a.fid);if(i>=0){L[i]={...L[i],name:a.name||'Sin nombre',cls:a.cls||'',data:a};return LS.set(KEY,L)}const id='f'+Date.now()+'a';L.unshift({id,name:a.name||'Sin nombre',cls:a.cls||'',fecha:new Date().toLocaleDateString('es-ES'),data:{...a,fid:id}});return LS.set(KEY,L)}
  function abreFichaCon(data){if(!archivaActual()){alert('No queda sitio para guardar tu personaje actual. Expórtalo o borra alguno antes.');return}try{localStorage.setItem('lookoutside_ficha_v1',JSON.stringify(data))}catch(e){alert('No se pudo guardar en la ficha.');return}
    const ifr=document.querySelector('.lo-ficha iframe');if(ifr){try{ifr.contentWindow.location.reload()}catch(e){}}
    if(window.LO&&LO.abreFicha)LO.abreFicha();}

  let actual=null;
  function vista(clsName){const P=window.LO_PANEL.panel('fej','Ficha de ejemplo');actual=generar(clsName);
    P.body.innerHTML=resumen(actual)+'<div class="herr"><button class="sbtn" data-fe="otra">Otra al azar</button><button class="sbtn pri" data-fe="guardar">Guardar en fichas guardadas</button><button class="sbtn" data-fe="abrir">Abrir en mi ficha</button></div><p class="hint" id="fe-msg">Todo es aleatorio pero válido: siempre lleva un arma, sus puntos suman 5 y sus habilidades son de la clase.</p>';
    P.body.onclick=e=>{const b=e.target.closest('[data-fe]');if(!b)return;const k=b.dataset.fe;
      if(k==='otra'){vista(clsName);return}
      if(k==='guardar'){const n=guardar(actual);$('#fe-msg',P.body).textContent='Guardada. Tienes '+n+' ficha(s) guardada(s). Las encontrarás al importar en la ficha, en el simulador y en la hoja de grupo.';return}
      if(k==='abrir'){if(confirm('¿Abrir esta ficha en tu ficha del jugador? La que tengas ahora se queda guardada en «Personajes».')){window.LO_PANEL.cierra('fej');abreFichaCon(actual)}}};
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
.lo-fg-del{margin-top:4px;background:none;border:1px solid #3d322b;color:var(--muted,#a89c88);font-size:12px;padding:2px 8px;cursor:var(--lo-ptr)}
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
.ec-grupo-l{font-family:var(--cond);font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#a89c88);margin-right:4px}
.ec-hermano{background:#0f0c0a;border:1px solid #3d322b;color:var(--text,#e6dcc6);font-family:var(--cond);font-size:12px;padding:4px 8px;cursor:var(--lo-ptr)}
.ec-hermano:hover,.ec-hermano:focus-visible{border-color:var(--hz,var(--lamp));color:var(--lamp);outline:none}
.ec-dt{display:block;margin-top:3px}.ec-dt .tag{font-size:12px}
#enemigos .enemy-card.ec-flash{animation:ecFl 1.2s steps(6)}@keyframes ecFl{0%,50%{box-shadow:0 0 0 3px var(--lamp,#f2c14e)}100%{box-shadow:none}}
.ec-tog{display:inline-block;margin-top:8px;background:#0f0c0a;border:1px solid var(--hz,#3d322b);color:var(--text,#e6dcc6);font-family:var(--cond);font-size:12px;letter-spacing:.08em;text-transform:uppercase;padding:5px 9px;cursor:var(--lo-ptr);white-space:nowrap}
.ec-tog:hover{color:var(--lamp);border-color:var(--lamp)}
.ec-bar{display:flex;gap:8px;justify-content:flex-end;margin:10px 0 4px}.ec-bar button{background:#1a1614;border:1px solid #3d322b;color:var(--muted,#a89c88);font-family:var(--cond);font-size:12px;letter-spacing:.08em;text-transform:uppercase;padding:5px 10px;cursor:var(--lo-ptr)}.ec-bar button:hover{color:var(--lamp);border-color:var(--lamp)}
.hz-sep{display:flex;align-items:center;gap:10px;margin:0 0 14px}
.hz-px{flex:1;height:8px;background:repeating-linear-gradient(90deg,var(--hz) 0 8px,transparent 8px 12px,var(--hz) 12px 14px,transparent 14px 20px);opacity:.85;image-rendering:pixelated;box-shadow:0 2px 0 #000}
.hz-l{font-family:var(--cond);font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--hz);text-shadow:1px 1px 0 #000;white-space:nowrap}
.zonas-mapa{display:flex;flex-direction:column;gap:18px;margin-top:14px}
.zm-h{display:flex;align-items:baseline;gap:10px;border-bottom:1px dashed #3d322b;padding-bottom:6px;margin-bottom:10px}.zm-h b{font-family:var(--cond);color:var(--lamp);font-size:16px;letter-spacing:.08em;text-transform:uppercase}.zm-h span{color:var(--muted,#a89c88);font-size:13px}
.zm-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.zm-z{display:grid;grid-template-columns:64px 1fr;gap:12px;text-align:left;background:#1a1614;border:1px solid #3d322b;border-left:4px solid var(--hz);padding:10px;cursor:var(--lo-ptr);color:var(--text,#e6dcc6);font:inherit;box-shadow:3px 3px 0 #000}
.zm-z:hover,.zm-z:focus-visible{border-color:var(--hz);outline:none;transform:translate(-1px,-1px);box-shadow:4px 4px 0 #000}
.zm-im{width:64px;height:64px;background:#0a0807;border:1px solid #2a211b;display:flex;align-items:center;justify-content:center;overflow:hidden}.zm-im img{max-width:100%;max-height:100%;image-rendering:pixelated}
.zm-t b{display:block;font-family:var(--cond);font-size:14px;color:var(--bright,#f6eedb)}.zm-t small{display:block;color:var(--hz);font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin:2px 0 4px}.zm-t em{font-style:normal;font-size:13px;color:var(--muted,#a89c88);line-height:1.4}
@media(max-width:700px){.zm-g{grid-template-columns:1fr}}
`;document.head.appendChild(css);
})();

/* ===== Easter eggs ===== */
(function(){
  const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OJOS=['img/m/998dd25d02.png','img/m/05901c2215.png','img/m/772c277c2f.png'];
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
    if(g==='inicio')g=null;if(g&&document.body.classList.contains('modo-jugador')){const q=G.find(z=>z.id===g);if(q&&q.L.every(x=>{const s=document.getElementById(x);return s&&s.hidden}))g=null}actual=g;document.body.dataset.vista=g||'inicio';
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
.v4-t em{font-style:normal;font-family:var(--cond);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted,#a89c88)}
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
      if(E.img&&!/^(data:image\/|img\/[\w\/.-]+$)/.test(E.img))E.img='';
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
.p3-ex{position:absolute;transform:translate(-50%,-50%);font-family:var(--cond);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#a89c88;background:rgba(5,4,3,.75);padding:1px 5px;pointer-events:none}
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
.ex-tag{font-family:var(--cond);font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#9fd3ff;border:1px solid #4f8fe0;padding:1px 6px}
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
.ex-loot .log-item-category{font-family:var(--cond);font-size:12px;border:1px solid #5a4c40;padding:1px 6px;color:var(--muted,#a89c88);white-space:nowrap}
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
  .ex-pb{flex:0 0 auto;flex-direction:column;gap:3px;min-width:62px;padding:6px 4px;text-align:center;font-size:12px}
  .ex-pb-n{white-space:nowrap}.ex-yo{right:4px;top:8px;margin:0}
  .ex-puertas{grid-template-columns:1fr}
  .ex-door i{width:26px;height:26px}.ex-door span{font-size:12px;max-width:110px}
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

