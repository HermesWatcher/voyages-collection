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
 const telescope=pulse(a.hero,5,.77),book=max(pulse(a.second,4.6,.6),typing),oracle=pulse(a.prop,5,.65),orrery=max(charge,book,oracle)
 const h=min(A*.789,W*.35,340),w=h*1.5,ow=min(A*.56,W*.245)
 const cx=small?.654*W:L+C*.705,cy=A-h*.5-9*U
 if(q.height!==H||q.width!==W){q.height=H;q.width=W;q.x=cx;q.y=cy;q.vx=q.vy=0}
 const [x,y]=spring(cx,cy,w*.85,h)
 const bx=small?W*.185:max(.17*W,L+C*.115),by=A-.5*ow-8*U
 p.prop=[bx,by,max(22,ow*.32)];p.sky=[W*.386,A*.27,36*U];p.land=[.43*W,H*.765,37*U]
 box(0,0,W,H,shade(0,0,0,H,ink+'55',ink+'00'))
 const v=h/366,uu=ow/240
 // Deep sky with a continuously precessing star atlas.
 const field=H*.64
 for(let j=0;j<138;j++){
  const xx=W*((j*.618+sin(t*.19+j)*.004)%1),yy=field*((j*.3413)%1)
  dot(xx,yy,(.5+(j%4)*.33)*U,white,.45+.42*cos(j+t*1.2))
 }
 if(s.alive||charge)for(let i=0;i<4;i++){
  const z=(t*.12+.273*i)%1,k=pulse(z,1,.19),xx=W*(1-z*.87),yy=H*(.06+.33*z+i*.054)
  line(xx,yy,xx+U*105,yy-U*31,shade(xx,yy,xx+U*105,yy-U*31,i%2?gold:ice,ice+'00'),k*.82,U*1.4)
  glow(xx,yy,8*U,white,k)
 }
 const [tx,ty]=s.last.sky,flare=a.jump<a.sky?0:pulse(a.sky,5.7,.65)
 if(flare){
  const R=min(A*.255,W*.12),xx=cap(tx,R+4,W-R-4),yy=cap(ty,R+5,A-R-8)
  glow(xx,yy,R*2.3,gold,flare*.79)
  for(let i=0;i<57;i++){
   const m=T*i/57,r=R*(1.3+sin(t*2+i*86)*.2)
   line(xx,yy,xx+r*cos(m),yy+r*sin(m),gold,.4*flare,U)
  }
  dot(xx,yy,R,white,flare)
  const z=(a.sky-2.85)/2.85
  dot(xx+z**3*R*2,yy,R*.976,'#050917',flare)
  glow(xx+R*cos(t),yy+R*sin(t),U*17,white,flare)
 }
 if(a.land<5){
  const [mx,my]=s.last.land
  for(let i=0;i<32;i++){
   const z=cap((a.land-(i*.23)%1.4)/3.5),xx=mx+sin(i*41)*U*(15+z*164)+sin(t+i)*14,yy=my-U*(72+87*cos(i*34)**2)*z,k=sin(PI*z)
   glow(xx,yy,U*23,gold,.65*k)
   box(xx-U*4,yy-U*6,8*U,12*U,'#ffc161',k)
   box(xx-4*U,yy+6*U,8*U,2*U,ink,k);dot(xx,yy+U*2,2*U,white,k)
  }
 }
 // The owl guards a brass armillary perch and sends a golden carrier signal.
 line(bx,by,bx,by+.46*ow,gold,.84,6*U)
 place(bx,by,uu)
 g.drawImage(im.pal,-120,-120,240,240)
 const blink=s.alive&&t%4.7<.17
 for(const xx of [-11,12]){
  dot(xx,-96,4,blink?'#cdc8b6':gold,.72,blink?4:3)
  if(!blink)dot(xx,-96,1.95,ink,1,3)
  glow(xx,-96,17,gold,oracle*.89)
 }
 for(let i=0;i<3;i++){
  const z=(t*.79+i/3)%1
  dot(0,-83,46+z*81,gold,oracle*(1-z),46+z*81,2)
 }
 g.restore()
 if(oracle){
  const k=cap(a.prop/2.5),xx=bx+(x-bx)*k,yy=by+(y-by)*k-A*.48*sin(k*PI)
  glow(xx,yy,U*28,gold,.85*oracle);dot(xx,yy,U*4,white,oracle)
 }
 // Mechanical book and visor. Flip a gilt leaf about the central binding.
 const power=max(book,oracle)
 glow(x,y,w*.58,ice,.23)
 place(x,y,v)
 g.translate(-275,-183)
 g.drawImage(im.main,0,0,550,366)
 for(const [xx,yy]of [[255,94],[308,82]]){
  glow(xx,yy,25,ice,.41+.57*power)
  dot(xx+(s.over?cap((s.mx-x)/52,-5,5):sin(t)*2),yy+2,5,white,1,7)
 }
 for(const [xx,yy,r]of [[274,48,16],[159,133,33],[281,166,17]]){
  place(xx,yy,1,t*.47+sin(t*2)*power)
  for(let j=0;j<6;j++){g.rotate(PI/3);line(0,0,r,0,gold,.84,2)}
  dot(0,0,3,white);g.restore()
 }
 if(book){
  const ph=(t*1.26)%1,dx=cos(ph*PI)*102,dy=sin(ph*PI)*79
  g.beginPath();g.moveTo(277,208);g.quadraticCurveTo(276+dx*.46,174-dy,277+dx,176-dy*.35)
  g.lineTo(277+dx,213-dy*.27);g.quadraticCurveTo(277+dx*.42,222-dy,277,236);g.closePath()
  g.fillStyle=shade(277,176,277+dx,187,'#b38040','#fff7d5');g.globalAlpha=book;g.fill()
  for(let i=0;i<21;i++){
   const z=(t*.92+i*.3321)%1,xx=277+sin(i*47)*96,yy=194-z*186
   glow(xx,yy,11,gold,sin(PI*z)*book)
   dot(xx,yy,2,white,sin(PI*z)*book)
  }
 }
 g.restore()
 // Deploying equatorial telescope with nested drawtubes and objective flare.
 if(telescope){
  const sc=h/300
  place(x-w*.195,y+h*.238,sc*telescope)
  for(const r of [-1,1])line(0,-44,47*r,25,gold,1,5)
  dot(0,-44,14,ink);dot(0,-44,12,gold,1,12,3)
  g.translate(0,-44);g.rotate(.32+telescope*(.47+sin(t*1.15)*.11))
  for(let k=0;k<3;k++){
   const len=56+k*42*telescope,rad=8+k*4
   box(-len,-rad,55,rad*2,shade(0,-rad,0,rad,'#fce29a','#775127'));box(-len,-rad,5,2*rad,ink)
   line(-len,-rad+3,-len+48,-rad+3,white,.67,2)
  }
  glow(-140,0,42,ice,.85);dot(-140,0,5,white,1,15)
  line(-140,0,-350,0,shade(-140,0,-350,0,ice,ice+'00'),.68,4)
  g.restore()
 }
 // Draw an expanding constellation between the two characters.
 if(orrery){
  const nodes=[[-.9,-.12],[-.62,-.6],[-.34,-.42],[-.15,.13],[.22,.24],[.64,.1],[.89,-.46]]
  const baseX=(x+bx)*.5,baseY=A*.36,z=(x-bx)*.349
  let prev
  for(let i=0;i<nodes.length;i++){
   const [u,v]=nodes[i],xx=baseX+u*z,yy=baseY+v*A*.35+sin(t*.75+i)*5*U
   if(prev)line(...prev,xx,yy,ice,.86*orrery,1.45*U)
   glow(xx,yy,U*14,ice,orrery);dot(xx,yy,3*U,white,orrery);prev=[xx,yy]
  }
 }
 for(let i=0;i<16;i++){
  const [xx,yy,k]=rail(i),r=U*(2.6+k*1.4),y1=yy-k*U*22
  if(i)line(xx-C*.88/15,yy,xx,yy,gold,.69)
  glow(xx,y1,13*U,gold,k)
  dot(xx,y1,r,i%4?gold:white)
  dot(xx,y1,r*1.85,gold,.65,r*1.85,1)
 }
 tag(typing?'TRANSCRIBING':telescope?'EQUATORIAL MOUNT':'STAR ATLAS',W*.46,A*.73,max(telescope,orrery),gold)

 g.restore()
}

