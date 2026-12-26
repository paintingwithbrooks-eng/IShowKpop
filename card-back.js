/* IShowKpop 55 × 85 mm reverse artwork. Every mark is drawn at print resolution. */
function drawBack(ctx, m, theme) {
  const c = ctx, ink='#16131d', hot='#ff2783', seed = String(m.id||m.artist||'SP');
  const code = [...seed].reduce((q,x)=>Math.imul(q^x.charCodeAt(0),16777619)>>>0,2166136261);
  const rgb = (/^#[a-f\d]{6}$/i.test(theme) ? theme : '#ffd1e5').slice(1).match(/../g).map(h=>parseInt(h,16));
  function tone(hex, amount) {
    return 'rgb('+rgb.map((n,i)=>Math.round(n+(parseInt(hex.slice(2*i,2*i+2),16)-n)*amount)).join(',')+')';
  }
  const pastel = tone('ffffff',0.08), tint=tone('ffffff',0.72), deep=tone('6b23ba',.35);
  const stops=(g,cs)=>{cs.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(cs.length-1),s));return g;};
  const gradient=(x,y,X,Y,cs)=>stops(c.createLinearGradient(x,y,X,Y),cs);
  const ellipse=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2)};
  function rounded(x,y,w,h,r) {
    c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
  }
  function stroke(p,w){c.strokeStyle=p;c.lineWidth=w;c.stroke()}
  function fill(p){c.fillStyle=p;c.fill()}
  function line(x,y,X,Y,p=ink,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(p,w)}
  function lettering(s,x,y,px,weight=700,align='center',color=ink,space=0,face='DM Sans',max=9999) {
    c.save();c.textBaseline='middle';c.textAlign=align;
    if('letterSpacing' in c)c.letterSpacing=space+'px';
    c.font=weight+' '+px+'px "'+face+'", sans-serif';
    const w=c.measureText(s).width;
    if(w>max)c.font=weight+' '+(px*max/w)+'px "'+face+'", sans-serif';
    c.fillStyle=color;c.fillText(s,x,y,max);c.restore();
  }
  function sparkle(x,y,s,paint='#fff',thin=false) {
    c.save();c.translate(x,y);c.scale(s*(thin?.61:.77),s);
    c.beginPath();c.moveTo(0,-1);
    c.bezierCurveTo(.105,-.22,.21,-.105,1,0);c.bezierCurveTo(.21,.105,.105,.22,0,1);
    c.bezierCurveTo(-.105,.22,-.21,.105,-1,0);c.bezierCurveTo(-.21,-.105,-.105,-.22,0,-1);
    c.closePath();fill(paint);c.restore();
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  c.fillStyle=gradient(40,70,1050,1620,[tint,pastel,tint,pastel,tint]);c.fillRect(0,0,1100,1700);
  // Diffracted light on the foil and a fine, offset security-print pattern.
  c.save();c.globalAlpha=.48;
  const ribbons=['#fdedd7','#fcdfed','#d7bfff','#bbf5fc','#effedb','#ffedbf','#ffbae9','#b6b9ff','#dafff9'];
  c.fillStyle=gradient(-70,960,1150,465,ribbons);c.fillRect(0,0,1100,1700);c.restore();
  c.fillStyle=stops(c.createRadialGradient(540,650,32,540,650,830),['#ffffff95','#ffffff00',pastel]);
  c.save();c.globalAlpha=.46;c.fillRect(0,0,1100,1700);c.restore();
  c.save();rounded(49,49,1002,1602,57);c.clip();
  c.translate(550,662);c.rotate(-.25);
  for(let i=0;i<112;i++){
    const a=i/111;
    c.beginPath();c.ellipse(0,0,260+545*a,210+200*a,(.015+code%8*.0007)*i,0,Math.PI*2);
    stroke(i%5===0?'rgba(255,255,255,.72)':'rgba(255,255,255,.42)',i%5===0?2.4:1.6);
  }
  c.restore();
  rounded(34,34,1032,1632,70);stroke(ink,4);
  rounded(47,47,1006,1606,58);stroke('#ffffffee',3);
  c.save();c.translate(91,129);c.transform(1,0,-.185,1,0,0);
  lettering('IShowKpop',0,0,60,400,'left',ink,-4,'Archivo Black');c.restore();
  lettering('PHOTOCARD',1007,130,25,900,'right',ink,4.8);
  line(91,192,1009,192,ink,2.5);
  // Orbit drawn in two passes so the rim passes both behind and in front of the heart.
  const chrome = (y,h)=>gradient(-46,y,3,y+h,[[0,'#574e85'],[.07,'#fff'],[.16,'#9c9cd0'],[.27,'#fcfcff'],[.375,'#acccf9'],[.47,'#ebe7ff'],[.49,'#fff'],[.51,'#514862'],[.56,'#241935'],[.604,'#be9cca'],[.694,'#fff7fc'],[.76,'#84819f'],[.83,'#f5f4ff'],[.93,'#c4ddf4'],[1,'#534f7d']]);
  function orbit(front) {
    c.save();c.translate(550,674);c.rotate(-.365);c.beginPath();
    const start=front?0:Math.PI,end=start+Math.PI;
    c.ellipse(0,0,467,139,0,start,end);c.ellipse(0,0,433,103,0,end,start,true);c.closePath();
    c.shadowColor='#6c365987';c.shadowBlur=10;c.shadowOffsetY=8;
    stroke('#322239',7);c.shadowColor='transparent';fill(chrome(front?68:-149,89));stroke('#fff',2);
    c.beginPath();c.ellipse(0,0,461,133,0,start,end);stroke('#fff',4);
    c.beginPath();c.ellipse(0,0,442,113,0,start,end);stroke('#676184',2);
    c.restore();
  }
  orbit(false);
  c.save();c.translate(552,663);c.rotate(-.12);
  const heart=()=>{
    c.beginPath();c.moveTo(0,-174);
    c.bezierCurveTo(-108,-339,-338,-264,-318,-57);
    c.bezierCurveTo(-304,88,-141,209,-16,294);
    c.quadraticCurveTo(0,305,16,294);
    c.bezierCurveTo(141,209,304,88,318,-57);
    c.bezierCurveTo(338,-264,108,-339,0,-174);c.closePath();
  };
  c.save();c.shadowColor='#65347870';c.shadowBlur=50;c.shadowOffsetY=26;
  heart();stroke('#322540',10);fill(chrome(-272,575));c.restore();
  heart();stroke('#fff',4);
  c.save();c.scale(.965,.965);heart();stroke(chrome(-243,510),11);c.restore();
  c.save();c.scale(.88,.88);heart();stroke('#3f245a',13);fill('#fcfbff');stroke('#fff',6);c.restore();
  c.save();c.scale(.847,.847);heart();c.clip();
  fill(gradient(60,-300,-45,325,[tint,pastel,tone('ff63bc',.37),tone('ff2783',.61),'#870847']));
  c.fillStyle=stops(c.createRadialGradient(-60,-42,60,-30,-29,342),['#fff3','#ffa2df1a','#ef277f77','#ae0069b0']);c.fillRect(-384,-355,768,730);
  c.beginPath();c.moveTo(-335,-26);c.quadraticCurveTo(-165,76,15,-34);c.quadraticCurveTo(130,-108,355,-75);c.lineTo(365,-340);c.lineTo(-344,-340);c.closePath();
  fill(gradient(0,-231,0,38,['#ffffff09','#ffffff7a']));
  c.save();c.translate(-188,-185);c.rotate(-.55);ellipse(0,0,76,25);fill('#ffffffb5');c.restore();
  c.restore();
  // A polished, hand-cut lightning bolt.
  c.beginPath();c.moveTo(19,-147);c.lineTo(104,-147);c.lineTo(16,-19);c.lineTo(109,-19);
  c.lineTo(-65,161);c.lineTo(-22,31);c.lineTo(-108,31);c.closePath();
  c.shadowColor='#8c1354';c.shadowOffsetY=8;c.shadowBlur=7;stroke('#5e345b',9);c.shadowColor='transparent';fill(chrome(-149,302));stroke('#fff',4);
  c.restore();
  orbit(true);
  for(const [x,y,s] of [[196,377,67],[257,320,24],[868,314,39],[915,888,64],[853,957,25],[248,968,34]]){
    sparkle(x,y,s+5,ink);sparkle(x,y,s*.73,s>48?hot:'#fff');
  }
  sparkle(339,463,70,'#fff',true);sparkle(378,487,20,'#fff',true);
  sparkle(839,737,55,'#fff',true);sparkle(176,858,29,'#fff',true);
  // Type stays horizontal for legibility even when the emblem tilts.
  const artist=String(m.artist||'IShowSpeed');
  lettering('ISHOWSPEED   ×',550,1107,29,900,'center',ink,6.3);
  lettering(artist,550,1212,111,400,'center',ink,-3,'Archivo Black',905);
  const place=String(m.place||'').toUpperCase(),date=String(m.date||'').replace(/-/g,' . ');
  line(91,1316,1009,1316,ink,2.5);
  lettering(place,92,1376,29,900,'left',ink,1.5,'DM Sans',545);
  lettering(date,1007,1376,29,900,'right',ink,1.4,'DM Sans',325);
  line(91,1436,1009,1436,ink,2.5);
  const idLabel=String(m.id||'').replace(/[^a-z0-9]+/gi,' ').trim().toUpperCase();
  c.save();c.translate(94,1514);c.rotate(-.042);
  lettering('With love!',0,3,61,700,'left',hot,0,'Caveat',344);c.restore();
  const key='SP–'+(code%65536).toString(16).padStart(4,'0').toUpperCase();
  lettering(key,1007,1511,34,900,'right',ink,3);
  lettering('UNOFFICIAL FAN EDITION',91,1593,20,700,'left',ink,2.6);
  lettering(idLabel,1007,1593,20,700,'right',ink,2.3,'DM Sans',521);
  c.restore();
}
