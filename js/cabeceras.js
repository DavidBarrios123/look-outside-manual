/* Cabeceras de sección: cada una es una «pantalla de combate» del juego.
   s: [habitación, color de la luz, criaturas de delante a atrás]
   criatura: [imagen, separación desde la derecha (px), altura visible (px), cuánto se hunde bajo el marco (px)] */
(function(){
  var E='img/e/',N='img/n/s_';
  var ESCENAS={
    resumen:['BlueRoom','#7a8cff',[[E+'d3facf360f',165,208,30]]],
    libro:['NormCorridor','#c26bd6',[[E+'41b0fa0210',170,230,70]]],
    ficha:['NormRoom','#d98a5a',[[N+'Leigh_full_body',205,205,60],[N+'JeanPierre_Stand',100,212,50],[N+'JasperLookOutside',290,205,50]]],
    tiradas:['RedDiamondRoom','#e2574c',[[N+'Carlos_full',170,186,14]]],
    combate:['StripeYellowRoom','#f2c14e',[[E+'ea8fa21714',140,215,45]]],
    estados:['BathroomRoom','#a9d6e5',[[E+'d5acc0a3ba',160,230,55]]],
    estres:['DarkCorridor','#a99ad6',[[N+'DoorEnc_Creep_FarShow',140,205,30]]],
    energia:['Glitchworld','#6fb7ff',[[E+'8842e1dcb0',150,205,20]]],
    clases:['NormRoom','#e08a4a',[[N+'Clara_Stand',140,220,45],[N+'DoorEnc_ToughGuy_Close',255,225,50],[N+'Sapper',345,205,40]]],
    progresion:['IceRoom','#8fe0ff',[[E+'d16b0323dd',160,225,45]]],
    armas:['BrownCorridor','#df8a3a',[[E+'95743fa166',150,215,35]]],
    objetos:['NormCorridor','#f2c14e',[[N+'DoorEnc_CurioSeller_Opencoat',150,225,45]]],
    crafteo:['BasementRoom','#e2703a',[[E+'954d159110',140,210,35]]],
    armaduras:['TaxidermyA','#e2574c',[[E+'d6b9a360ea',140,215,35]]],
    inventario:['BasementRoom','#b9a27a',[[N+'DoorEnc_Scavenger_Close',160,225,50]]],
    fallout:['SkinCorridor','#9be36a',[[E+'225b848a3a',160,225,40]]],
    tiempo:['BlueRoom','#ff4a3a',[[N+'Mothman_Stand',160,215,35]]],
    glosario:['StripeYellowRoom','#f2c14e',[[E+'b4cc1b181f',160,215,40]]],
    reglas:['Restroom','#8f9cff',[[E+'ed34599c0a',130,205,25]]],
    historia:['Glitchworld','#b58cff',[[E+'9688cf98e4',140,215,25]]],
    finales:['DarkCorridor','#8fc4ff',[[E+'ce3bce3cc1',140,205,25]]],
    zonas:['FloodedRoom','#6fb7ff',[[E+'8b9d5abd9f',130,205,15]]],
    enemigos:['RedDiamondRoom','#ff5a4a',[[E+'0762767a4a',140,205,30],[E+'48e657755a',300,190,35]]],
    npcs:['NormCorridor','#f2c14e',[[N+'Robert',135,205,30],[N+'DoorEnc_Humphrey_Close',290,220,50],[N+'NPC_CultistBlue',365,215,50]]],
    misiones:['BrownCorridor','#f2c14e',[[N+'Scout',160,215,40]]],
    eventos:['BrownCorridor','#ff9a3a',[[E+'50157724a6',140,210,30]]],
    vecinos:['NormCorridor','#c98bff',[[N+'Stuart_Normal',140,215,35],[N+'Sybil_Normal',285,215,45]]],
    simulador:['PoliceVan','#6fa0ff',[[E+'68ded1dc4f',140,200,15]]],
    loot:['BasementRoom','#d95763',[[E+'00415a3219',160,215,40]]],
    encuentros:['DarkCorridor','#ff5a4a',[[E+'28204140ce',150,220,40]]],
    creador:['BasementRoom','#5fa8ff',[[E+'a22aaaf774',150,220,40]]],
    tokens:['StripeYellowRoom','#ff6a8a',[[N+'Pierre_normal',170,220,40]]]
  };
  Object.keys(ESCENAS).forEach(function(id){
    var h=document.querySelector('#'+id+' .sec-head');if(!h)return;
    var e=ESCENAS[id],c=document.createElement('div');c.className='cab';c.setAttribute('aria-hidden','true');
    h.style.setProperty('--luz',e[1]);
    c.innerHTML='<div class="cab-sala" style="background-image:url(partida/bg/Back2_'+e[0]+'.png)"></div><div class="cab-luz"></div>'
      +e[2].map(function(b,i){return '<img class="cab-bicho'+(i?' atras':'')+'" src="'+b[0]+'.png" alt="" loading="lazy" decoding="async" style="--x:'+b[1]+'px;--h:'+b[2]+'px;--b:-'+b[3]+'px;--i:'+i+'">';}).reverse().join('')
      +'<div class="cab-sombra"></div>';
    h.insertBefore(c,h.firstChild);h.classList.add('con-escena');
  });
  // las criaturas se ladean hacia el ratón, a saltos de píxel
  if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var pend=false,x=0;
    document.addEventListener('mousemove',function(e){x=e.clientX;if(pend)return;pend=true;requestAnimationFrame(function(){pend=false;
      document.documentElement.style.setProperty('--mx',Math.round((x/innerWidth*2-1)*4)/4);});},{passive:true});
  }
})();
