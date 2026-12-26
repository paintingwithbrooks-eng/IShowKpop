// Original photocard artwork. Coordinates are print pixels at 508 dpi.
function drawFront(ctx, m, theme, img, partner) {
  const c = ctx, W = 1100, H = 1700, ink = '#201724', pink = '#fa408d';
  const paper = /^#[a-f0-9]{6}$/i.test(theme) ? theme : '#ffd1e5';
  const ratio = i => (i.naturalWidth || i.width) / (i.naturalHeight || i.height);
  const r = ratio(img), artist = String(m.artist || 'IShowSpeed');
  const label = artist.toLowerCase() === 'speed' ? 'IShowSpeed' : artist;
  const date = String(m.date || '').replace(/-/g, '.');
  const portrait = r <= .81, double = !portrait && partner && ratio(partner) >= 1.14 && r >= 1.14;
  c.save();
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.lineCap = 'round'; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  function box(x,y,w,h,rad,fill,stroke,lw=2) {
    c.beginPath(); c.roundRect(x,y,w,h,rad);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=lw; c.stroke(); }
  }
  function gradient(x1,y1,x2,y2,colors) {
    const g=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col)); return g;
  }
  function type(str,x,y,size,max,face,color,outline,sw=6,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle);
    const set=s=>{c.font=(face==='Archivo Black'?'400 ':'700 ')+s+'px "'+face+'", sans-serif';};
    set(size); const w=c.measureText(str).width; if(w>max)set(size*max/w);
    if(outline){c.lineWidth=sw;c.strokeStyle=outline;c.strokeText(str,0,0,max);}
    c.fillStyle=color;c.fillText(str,0,0,max);c.restore();
  }
  function sparkle(x,y,s,fill='#fff',a=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s*.74,s);
    c.beginPath();c.moveTo(0,-1);
    c.bezierCurveTo(.12,-.23,.21,-.13,1,0);
    c.bezierCurveTo(.21,.13,.12,.23,0,1);
    c.bezierCurveTo(-.12,.23,-.21,.13,-1,0);
    c.bezierCurveTo(-.21,-.13,-.12,-.23,0,-1);
    c.closePath();c.fillStyle=fill;c.fill();c.restore();
  }
  function heart(x,y,s,stroke,a=-.22){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    c.beginPath();c.moveTo(.05,.95);c.bezierCurveTo(-.13,.57,-1.32,-.22,-.78,-.73);
    c.bezierCurveTo(-.51,-1,-.03,-.55,.01,-.24);
    c.bezierCurveTo(.19,-.95,.96,-1.22,.96,-.49);
    c.bezierCurveTo(.95,.02,.37,.59,.05,.95);
    c.strokeStyle=stroke;c.lineWidth=.155;c.stroke();c.restore();
  }
  function swipe(x,y,w,color){
    c.save();c.translate(x,y);c.scale(w/490,1);c.beginPath();
    c.moveTo(0,17);c.quadraticCurveTo(155,-14,488,-12);c.quadraticCurveTo(511,-10,456,-2);
    c.quadraticCurveTo(138,1,0,17);c.fillStyle=color;c.fill();c.restore();
  }
  function brand(x,y,scale=1){
    c.save();c.translate(x,y);c.rotate(-.055);c.scale(scale,scale);c.transform(1,0,-.13,1,0,0);
    type('IShowKpop',2,6,51,356,'Archivo Black',ink,'#fff',14);
    type('IShowKpop',0,0,51,356,'Archivo Black',pink,ink,4);c.restore();
  }
  function exposure(i,x,y,w,h,radius){
    c.save();box(x,y,w,h,radius,'#fcf8fc');c.clip();
    const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height;
    // Always keep the complete horizontal field for group photos.
    const dh=w*ih/iw;
    c.drawImage(i,x,y+(h-dh)/2,w,dh);c.restore();
    box(x+1,y+1,w-2,h-2,radius,null,'rgba(33,18,51,.22)',2);
  }
  const foil=gradient(0,0,W,H,['#87d6ee','#fde8ff','#bdb4f9','#89e2db','#ffd7f5','#ffb7ce','#fff5c7','#95e3ed','#ece6ff','#eeb2de','#c2a5ed','#fcf6f4','#75dfde']);
  c.fillStyle=foil;c.fillRect(0,0,W,H);
  if(portrait){
    const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
    let z=Math.max(W/iw,H/ih);
    c.drawImage(img,(W-iw*z)/2,(H-ih*z)*.45,iw*z,ih*z);
    c.fillStyle=gradient(0,1250,0,H,['#13082100','#13082112','#1308216f']);c.fillRect(0,1250,W,450);
    box(5,5,W-10,H-10,32,null,foil,10);
    sparkle(89,102,47);sparkle(139,55,19);sparkle(151,145,23);
    heart(1006,1363,42,'#fff',.21); sparkle(925,1407,23);
    c.save();c.shadowColor='#21112780';c.shadowBlur=8;c.shadowOffsetY=4;
    type(label,676,1524,122,697,'Caveat','#fff',null,0,-.07);
    swipe(444,1602,491,'#fff');c.restore();
    sparkle(980,1610,28);sparkle(1017,1578,14);
  }else{
    const tint=gradient(0,30,W,H,[paper,'#fff8ff',paper,'#f6f1ff',paper]);
    box(17,17,1066,1666,27,tint,'#ffffffdc',4);
    box(27,27,1046,1646,21,null,'#44245738',2);
    // Fine diagonal shine marks along the foil, kept off the photographs.
    c.save();c.globalAlpha=.36;
    for(let j=0;j<64;j++){
      const x=27+(j*97%1044),y=35+(j*377%1639);
      if(y>100&&y<1420&&x>63&&x<1037)continue;
      sparkle(x,y,4+j%9,'#fff',.22);
    }c.restore();
    if(double){
      const available=1258,gap=25;
      const ratios=[r,ratio(partner)];
      const heights=ratios.map(v=>976/v);
      const factor=Math.min(1,(available-gap)/(heights[0]+heights[1]));
      const h1=heights[0]*factor,h2=heights[1]*factor;
      const top=131+(available-h1-h2-gap)*.36;
      brand(232,top*.52,.91);
      type(date,855,top*.55,35,302,'DM Sans',ink);
      sparkle(454,top*.53,23,pink,.13);sparkle(496,top*.42,11,ink);
      const frames=[[img,top,h1],[partner,top+h1+gap,h2]];
      frames.forEach(([i,y,h])=>{
        box(53,y-9,994,h+18,22,'#fff','#efe7f0',2);
        exposure(i,62,y,976,h,14);
      });
      const end=top+h1+gap+h2,cy=(end+H)/2;
      sparkle(103,top+h1+gap/2,50);sparkle(149,top+h1-21,18);
      heart(975,end-10,41,'#fff',.22);
      type(label,549,cy-40,152,702,'Caveat',ink,null,0,-.053);
      swipe(286,cy+49,542,pink);
      heart(132,cy-21,47,pink,-.22);sparkle(955,cy-41,49,pink,.19);sparkle(990,cy-88,17,ink);
      if(m.title && String(m.title).toLowerCase()!==label.toLowerCase())
        type(m.title,550,cy+108,35,862,'DM Sans',ink);
    }else{
      const h=976/r,top=(H-h)/2-19,end=top+h;
      const head=top/2,foot=(end+H)/2;
      brand(550,head,Math.min(1.55,top/185));
      sparkle(197,head+10,48,pink,.08);sparkle(246,head-34,19,ink,-.08);
      sparkle(893,head-10,38,pink,.13);sparkle(933,head+32,18,ink,.14);
      box(51,top-11,998,h+22,25,'#fff','#efe7f0',2);
      exposure(img,62,top,976,h,16);
      heart(961,end,42,'#fff',.21);
      type(label,550,foot-49,152,708,'Caveat',ink,null,0,-.048);
      swipe(315,foot+29,477,pink);
      type(date,549,foot+92,32,650,'DM Sans',ink);
      heart(130,foot-17,41,pink);sparkle(950,foot-25,42,pink,.14);
    }
  }
  c.restore();
}
