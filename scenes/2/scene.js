function draw(g,s){
 const {W,H,S,L,C,U,t,dt,world:b,images:im,age:a,state:q,points:p}=s
 const {sin,cos,PI,min,max,abs,exp,sqrt,pow}=Math,T=PI*2,cap=(x,l=0,h=1)=>max(l,min(x,h)),ramp=x=>cap(x)**2*(3-2*cap(x)),pulse=(age,d,f=.33)=>ramp(age/f)*ramp((d-age)/f)
 const ink='#061125',gold='#ffbf69',ice='#74f3ff',white='#fff9ed',pink='#ff4595'
 const A=min(S,H*.62),small=W<600,typing=pulse(a.typing+.16,2.1,.22),charge=pulse(a.sweep,3.1)
 function box(x,y,w,h,c,k=1){g.globalAlpha=cap(k);g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(x,y,r,c,k=1,ry=r,l=0,z=0){
  if(r<=0||ry<=0)return
  g.globalAlpha=cap(k);g.beginPath();g.ellipse(x,y,r,ry,z,0,T)
  if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function line(x,y,X,Y,c,k=1,d=1){g.globalAlpha=cap(k);g.strokeStyle=c;g.lineWidth=d;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function glow(x,y,r,c,k){if(k<=0||r<=0)return;const fill=g.createRadialGradient(x,y,0,x,y,r);fill.addColorStop(0,c);fill.addColorStop(1,c+'00');box(x-r,y-r,2*r,2*r,fill,k)}
 function shade(x,y,X,Y,c,d){const f=g.createLinearGradient(x,y,X,Y);f.addColorStop(0,c);f.addColorStop(1,d);return f}
 function place(x,y,scale,rot=0){g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale);g.globalAlpha=1}
 function spring(x,y,w,h,lock=false){
  q.x??=x;q.y??=y;q.vx??=0;q.vy??=0
  const tx=s.drag?cap(s.drag[0],w/2+4,W-w/2-4):x,ty=s.drag&&!lock?cap(s.drag[1],h/2+6,A-h/2-12):y
  q.vx+=((tx-q.x)*(s.drag?120:24)-q.vx*(s.drag?17:7))*dt
  q.vy+=((ty-q.y)*(s.drag?120:24)-q.vy*(s.drag?17:7))*dt
  q.x=cap(q.x+q.vx*dt,w/2+4,W-w/2-4);q.y=cap(q.y+q.vy*dt,h/2+5,A-h/2-12)
  p.hero=[q.x,q.y,max(26,min(w*.35,h*.48))]
  return [q.x,q.y]
 }
 function rail(i){return [L+C*(.06+.88*i/15),S-7*U,max(s.rail[i],charge,typing*(.6+.4*sin(t*14-i)),s.alive&&!s.still?.65*exp(-(((t*6)%34-i)**2)/2):0)]}
 function tag(text,x,y,k,c=ice){
  if(!s.hud||k<.04||small)return
  const u=max(.83,U)
  g.font='bold '+11*u+'px Consolas,monospace';g.textAlign='center';g.textBaseline='middle'
  const w=g.measureText(text).width+19*u;x=cap(x,w/2+6,W-w/2-6);y=cap(y,24,S-31)
  box(x-w/2,y-10*u,w,20*u,ink,k*.84);line(x-w/2,y-10*u,x-w/2,y+10*u,c,k,2)
  g.fillStyle=c;g.fillText(text,x,y)
 }
 g.save()
 const boost=max(pulse(a.hero,3.6),charge*.56,s.jump),scan=pulse(a.second,4),delivery=pulse(a.prop,5,.94)
 const w=min(W*(small?.54:.39),A*1.39,750),u=w/550
 const [x,y]=spring(W*.666+boost*W*.083+U*10*sin(t*.7),A*.54-boost*U*15+5*U*sin(2*t),w,w*.5)
 const dw=min(.218*W,.56*A),dx=.188*W+sin(.79*t)*U*13+delivery*.09*W,dy=A*.45+U*6*cos(t*2)-delivery*.091*A
 p.prop=[dx,dy,max(23,.347*dw)];p.sky=[.395*W,A*.27,36*U];p.land=[.7*W,.79*H,40*U]
 box(0,0,W,H,shade(0,0,0,H,ink+'77',ink+'00'))
 glow(x,y,w*.88,b?gold:ice,.14)
 const storm=pulse(a.sky,2.4),sky=s.last.sky
 if(storm){
  for(let j=0;j<3;j++){
   let px=sky[0]+(j-1)*W*.13,py=0
   for(let k=1;k<=24;k++){
    const xx=sky[0]+(j-1)*W*.13*(1-k/24)+sin(k*57+j+Math.floor(t*6))*U*12,yy=sky[1]*k/24
    line(px,py,xx,yy,ice,storm*.3,6*U);line(px,py,xx,yy,white,storm,1.3*U);px=xx;py=yy
   }
  }
  glow(sky[0],sky[1],W*.29,ice,storm*.51)
 }
 for(let j=0;j<98;j++){
  const f=(j*.6179)%1,X=W*(1-((t*.07+j*.377+boost*f*.1)%1)),Y=H*((j*.748+t*.64)%1)
  if(!b)line(X,Y,X-U*6,Y+U*17,ice,.08+.19*f)
  if(boost)line(X,H*f,X+W*.18*boost,H*f,shade(X,H*f,X+W*.18*boost,H*f,j%2?ice:pink,ice+'00'),boost*.51,U*1.5)
  if(j<8){
   const v=H*(.58+.052*sin(j*53.47)),d=j%2?-1:1
   const xx=(j%2?1:0)*W+d*W*((j*.34+t*.048*(1+j*.12))%1)
   line(xx,v,xx-d*44*U,v,shade(xx,v,xx-d*44*U,v,j%2?pink:ice,ice+'00'),.83,1.7*U)
   dot(xx,v,1.8*U,white)
  }
 }
 const [gx,gy]=s.last.land
 if(a.land<4.5)for(let j=0;j<7;j++){
  const f=a.land*.53-j*.19,k=pulse(f,1,.2)
  if(!k)continue
  const xx=gx+(f-.55)*W*.46,rr=(24+f*69)*U
  dot(xx,gy,rr*.54,j%2?ice:pink,k,rr,3*U,.24)
  dot(xx,gy,rr*.49,white,k*.68,rr*.94,U,.24)
  glow(xx,gy+rr,24*U,pink,k)
 }
 if(s.alive&&!b)for(let j=0;j<9;j++){const f=(t*.58+j*.543)%1;dot(W*(.03+(j*.178)%1),H*(.79+j*.02),f*26*U,ice,.68*(1-f),f*4*U,1)}
 // Delivery capsule descends on an articulated winch, then returns.
 if(delivery){
  const h=H*.72,ey=dy+(h-dy)*delivery,xx=dx+delivery*sin(t*3)*U*13
  line(dx,dy,xx,ey,white,.75,1.2*U)
  place(xx,ey,dw/240)
  box(-21,-10,42,25,ink);box(-19,-9,38,21,'#df7721');box(-11,-10,4,23,ink);box(8,-10,4,23,ink)
  glow(0,12,14,ice,.99);g.restore()
  dot(xx,h+24*U,48*U*delivery,gold,.86,10*U*delivery,1.5*U)
 }
 place(dx,dy,dw/240,.055*sin(2*t))
 g.drawImage(im.pal,-120,-120,240,240)
 for(const cx of [-63,57]){
  place(cx,-60,1);g.scale(1,.28);g.rotate(t*33)
  for(let j=0;j<3;j++){g.rotate(T/3);dot(25,0,23,ice,.52,4)}
  g.restore()
 }
 glow(-102,13,20,ice,.85);dot(-102,13,3,white)
 if(typing)for(let j=0;j<3;j++)dot(0,0,120+j*17,ice,typing*(.5+.4*sin(t*7-j)),97+j*17,1.8)
 g.restore()
 // Exhaust, wheel-less lift turbines, articulated rudders and visor HUD.
 place(x,y,u,cap(-q.vx*.00021+q.vy*.00034,-.18,.18)-boost*.077)
 g.translate(-275,-137.5)
 for(const [xx,yy]of [[14,151],[22,208]]){
  const reach=49+boost*261+sin(t*32)*7
  for(let k=0;k<5;k++){
   const len=reach*(1-k*.125)
   line(xx,yy,xx-len,yy,shade(xx,yy,xx-len,yy,k>2?white:ice,ice+'00'),.68,32-k*6)
  }
 }
 for(const xx of [266,371])for(let k=0;k<4;k++){
  const yy=241+(t*93+k*19)%75
  dot(xx,yy,23+(yy-241)*.12,ice,(316-yy)*.004,6,1)
 }
 g.globalAlpha=1;g.drawImage(im.main,0,0,550,275)
 for(const [xx,yy]of [[266,236],[371,241]]){
  place(xx,yy,1);g.scale(1,.39);g.rotate(19*t)
  for(let k=0;k<9;k++){g.rotate(T/9);line(4,0,22,3,white,.73,2)}
  g.restore();glow(xx,yy,30,ice,.46)
 }
 glow(19,151,52,ice,.82);glow(24,208,49,ice,.8)
 glow(361,42,28,pink,.41+typing*.52)
 for(let i=0;i<5;i++)box(357+i*3,42,1.7,-(4+sin(i+t*18)*3),ice,typing)
 if(scan||typing){
  const f=max(scan,typing)
  place(460,91,1,-.34*f)
  line(0,0,40,-25,white,f,3);line(40,-25,68,-19,ice,f,3)
  glow(68,-19,21,ice,f);g.restore()
  for(let i=0;i<4;i++){
   const n=(t+i*.25)%1
   g.beginPath();g.arc(526,145,32+n*151,-.76,.69);g.strokeStyle=ice;g.lineWidth=2;g.globalAlpha=f*(1-n);g.stroke()
  }
 }
 g.restore()
 tag(typing?'UPLINK  /  TX':scan?'LIDAR  /  ACTIVE':'AFTERBURNER',dx,dy+dw*.46,max(scan,typing,boost))
 for(let i=0;i<16;i++){
  const [xx,yy,k]=rail(i),z=C*.015
  place(xx,yy-k*10*U,1,-.47);box(-z,-3,z*2,6,ink);box(-z,-2,z*2,4,i%2?pink:ice,.52+k);glow(0,0,z*2,ice,k*.7);g.restore()
 }
 g.restore()
}

