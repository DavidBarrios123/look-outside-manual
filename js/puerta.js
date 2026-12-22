/* ===== La puerta: al cambiar de apartado, el pomo gira, la puerta cede y entras ===== */
(function(){
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const caja=document.createElement('div');caja.className='lo-pasillo';caja.setAttribute('aria-hidden','true');
  const C=document.createElement('canvas');caja.appendChild(C);document.body.appendChild(caja);const x=C.getContext('2d');
  const ALTO=200,PW=176,HOJA0=4,HOJA1=162; // la hoja ocupa esas columnas del dibujo; el resto es la jamba
  const puerta=document.createElement('canvas');puerta.width=PW;puerta.height=ALTO;let lista=false;
  const im=new Image();im.onload=()=>{const p=puerta.getContext('2d');p.imageSmoothingEnabled=false;p.drawImage(im,0,0,PW,ALTO);lista=true};im.src='partida/puerta/picturedoor.png';
  const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let raf=0,fin=0;
  function acaba(){cancelAnimationFrame(raf);clearTimeout(fin);caja.classList.remove('on')}
  ['pointerdown','keydown','wheel'].forEach(e=>addEventListener(e,()=>{if(caja.classList.contains('on'))acaba()},{capture:true,passive:true}));

  // Placa de latón con el número del apartado
  function placa(n){const c=document.createElement('canvas');c.width=30;c.height=17;const p=c.getContext('2d');
    p.fillStyle='#000';p.fillRect(0,0,30,17);p.fillStyle='#8a6424';p.fillRect(1,1,28,15);p.fillStyle='#c9962f';p.fillRect(2,2,26,13);p.fillStyle='#f0cd78';p.fillRect(2,2,26,1);
    p.fillStyle='#3a2408';p.fillRect(3,8,1,1);p.fillRect(26,8,1,1);
    const t=document.createElement('canvas');t.width=30;t.height=17;const q=t.getContext('2d',{willReadFrequently:true});q.font='13px "Pixel LO",monospace';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#000';q.fillText(n,15,9);
    const d=q.getImageData(0,0,30,17).data;p.fillStyle='#1c1005';for(let i=0;i<510;i++)if(d[i*4+3]>110)p.fillRect(i%30,i/30|0,1,1);return c}
  function pared(w,x0){ // papel pintado viejo a los lados
    x.fillStyle='#150d12';x.fillRect(0,0,w,ALTO);
    for(let i=0;i<w;i+=14){x.fillStyle='#1f121a';x.fillRect(i,0,7,ALTO);x.fillStyle='#2b1720';for(let y=(i/14%2)*9+4;y<ALTO;y+=18){x.fillRect(i+3,y,1,5);x.fillRect(i+2,y+1,3,2)}}
    x.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<ALTO;y+=2)x.fillRect(0,y,w,1);
    x.fillStyle='#000';x.fillRect(x0-14,0,PW+26,ALTO);x.fillStyle='#2b1c22';x.fillRect(x0-12,0,9,ALTO);x.fillRect(x0+PW+1,0,9,ALTO);x.fillStyle='#4a2c38';x.fillRect(x0-12,0,2,ALTO);x.fillRect(x0+PW+1,0,2,ALTO)}

  window.LO_PUERTA=function(id){
    if(!lista||reduce.matches)return;acaba();
    const W=Math.max(PW+30,Math.round(ALTO*innerWidth/innerHeight));C.width=W;C.height=ALTO;x.imageSmoothingEnabled=false;
    const x0=Math.round((W-PW)/2),G=(window.LO_GRUPOS||[]).find(g=>g.L.includes(id)),num=G?G.L.indexOf(id)+1:0;
    const piso=G?{manual:3,edificio:2,herramientas:1,partida:0}[G.id]:0,pl=placa(String(piso)+String(num).padStart(2,'0'));
    const ic=document.querySelector('#navpanel a[href="#'+id+'"] img');
    const hoja=document.createElement('canvas');hoja.width=PW;hoja.height=ALTO;const hx=hoja.getContext('2d');hx.drawImage(puerta,0,0);hx.drawImage(pl,66,84);
    const T={gira:200,abre:620,entra:560,disuelve:260},total=T.gira+T.abre*.75+T.entra+T.disuelve;
    let t0=0,ult=-1;
    function cuadro(ms){
      const abre=Math.max(0,Math.min(1,(ms-T.gira)/T.abre)),ang=(1-Math.pow(1-abre,2.2))*1.42,i0=T.gira+T.abre*.75;
      const entra=Math.max(0,Math.min(1,(ms-i0)/T.entra)),zoom=1+entra*entra*2.6;
      x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,W,ALTO);
      const cx=x0+(HOJA0+HOJA1)/2,cy=ALTO*.48;x.setTransform(zoom,0,0,zoom,cx-cx*zoom,cy-cy*zoom);
      pared(W,x0);
      // la habitación de detrás
      const hw=HOJA1-HOJA0;x.fillStyle='#050304';x.fillRect(x0+HOJA0,0,hw,ALTO);
      if(ic&&ic.complete&&ic.naturalWidth&&abre>0){const l=128;x.globalAlpha=Math.min(1,abre*.75+entra*.4);x.drawImage(ic,Math.round(cx-l/2),Math.round(cy-l/2),l,l);x.globalAlpha=1;
        const g=x.createRadialGradient(cx,cy,14+entra*50,cx,cy,72+entra*30);g.addColorStop(0,'rgba(5,3,4,0)');g.addColorStop(1,'rgba(5,3,4,1)');x.fillStyle=g;x.fillRect(x0+HOJA0,0,hw,ALTO)}
      // jamba derecha y luz que se cuela
      x.drawImage(puerta,HOJA1,0,PW-HOJA1,ALTO,x0+HOJA1,0,PW-HOJA1,ALTO);
      if(abre<.5){x.fillStyle='rgba(242,193,78,'+(ms<T.gira?ms/T.gira*.5:.5-abre)+')';x.fillRect(x0+HOJA1-1,0,2,ALTO)}
      // la hoja, columna a columna, abriéndose hacia dentro
      const F=300,cs=Math.cos(ang),sn=Math.sin(ang);
      const tiembla=ms<T.gira&&((ms/50|0)%2)?1:0;
      for(let u=hw-1;u>=0;u--){const s=F/(F+u*sn),px=u*cs*s,al=ALTO*1.04*s;x.drawImage(hoja,HOJA0+u,0,1,ALTO,x0+HOJA0+px+tiembla,cy-al*.48,Math.max(1.2,cs*s+.4),al)}
      if(ang>0){x.fillStyle='rgba(0,0,0,'+(sn*.6)+')';const s=F/(F+hw*sn);x.beginPath();x.moveTo(x0+HOJA0,0);x.lineTo(x0+HOJA0+hw*cs*s,cy-ALTO*.5*s);x.lineTo(x0+HOJA0+hw*cs*s,cy+ALTO*.55*s);x.lineTo(x0+HOJA0,ALTO);x.fill()}
      x.setTransform(1,0,0,1,0,0);
      if(entra>.35){x.fillStyle='rgba(5,3,4,'+Math.min(1,(entra-.35)*1.7)+')';x.fillRect(0,0,W,ALTO)}
      // la página aparece en trama de píxeles
      const di=(ms-(total-T.disuelve))/T.disuelve;if(di>0){const q=5;for(let y=0;y*q<ALTO;y++)for(let k=0;k*q<W;k++)if(BAYER[(y%4)*4+k%4]/16<di)x.clearRect(k*q,y*q,q,q)}
    }
    const paso=now=>{if(!t0)t0=now;const ms=now-t0;if(ms>=total){acaba();return}const f=ms/33|0;if(f!==ult){ult=f;cuadro(ms)}raf=requestAnimationFrame(paso)};
    cuadro(0);caja.classList.add('on');raf=requestAnimationFrame(paso);fin=setTimeout(acaba,total+1500);
    LO_PUERTA.cuadro=cuadro;
  };
})();
