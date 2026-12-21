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
 const gas=max(charge,pulse(a.hero,3.8,.6),s.jump),camp=pulse(a.second,6,.84),burn=pulse(a.prop,5,.82)
 const roadH=max(H,W*941/1672),roadY=H*.87+roadH*(b?.031:.013)
 const ground=S<H*.61&&roadY<H*.97
 const floor=ground?roadY:S-13*U
 const w=min(W*(small?.64:.38),ground?H*.48:A*1.27,610),u=w/550
 const home=W*(.49+.15*gas+.023*sin(t*.5)),v=A*.5
 const [x]=spring(home,v,w,w*.5,true),y=floor-w*.25
 p.hero=[x,y,max(26,w*.258)]
 const bw=min(A*.65,W*.21),bx=W*(.205+.035*sin(t*.32))+.08*W*burn,by=A*(.515-.09*burn)+U*5*cos(t*.73)
 p.prop=[bx,by,max(20,bw*.35)];p.land=ground?[.17*W,.72*H,42*U]:[.13*W,H*.42,30*U];p.sky=[W*.674,A*.34,50*U]
 const speed=gas*3+1
 q.road=(q.road||0)+dt*speed*(s.alive?1:.24)*(1-camp)
 const d=q.road
 box(0,0,W,H,shade(0,0,0,H,ink+'1f',ink+'00'))
 if(!ground)box(0,floor-4*U,W,9*U,shade(0,floor-4*U,0,floor+5*U,gold,ink))
 // Mesas, winding companions and the roadside reflectors have separate depth.
 for(let i=0;i<20;i++){
  const px=W*(1-(d*.078+i*.144)%1),py=A*(.36+.17*sin(i*87)+.04*sin(t*1.25+i))
  if(i<6&&!b)for(const dir of [-1,1]){
   g.globalAlpha=.82;g.beginPath();g.moveTo(px,py)
   g.quadraticCurveTo(px+dir*6*U,py-6*U,px+dir*13*U,py+sin(t*5+i)*6*U)
   g.lineWidth=1.45*U;g.strokeStyle=ink;g.stroke()
  }
  if(b)dot(px,py,1.45*U,white,.66+.31*sin(t*2+i))
  if(i<8){
   const xx=W*(1-((i/8+d*.28)%1))
   line(xx,floor+3*U,xx+W*.052,floor+3*U,gold,.52,2*U)
  }
 }
 if(a.sky<5)for(let j=0;j<4;j++){
  const k=cap((a.sky-j*.39)/3.4),[tx,ty]=s.last.sky
  const xx=tx+W*(k-.6)*.83,yy=ty+H*(k-.6)*.26-j*U*14
  line(xx,yy,xx-W*.19,yy-H*.06,shade(xx,yy,xx-W*.19,yy-H*.06,white,white+'00'),sin(PI*k),2.6*U)
  glow(xx,yy,U*12,gold,sin(PI*k))
 }
 // The balloon gains altitude as its burner fires and smaller craft follow.
 if(burn)for(let i=1;i<=4;i++){
  const h=bw*(.24+i*.054)
  g.globalAlpha=burn*.88;g.drawImage(im.pal,bx+W*.106*i,by+(1-burn)*A*.46+sin(t+i)*U*12,h,h)
 }
 place(bx,by,bw/240,.053*sin(t*.91))
 g.drawImage(im.pal,-120,-120,240,240)
 glow(0,60,63,gold,.18+burn*.78)
 dot(0,68,5*burn,white,1,(16+cos(21*t)*4)*burn)
 g.restore()
 // A moving field of bright route markers sits just above the composer.
 for(let i=0;i<16;i++){
  const [xx,yy,k]=rail(i),z=C*.013
  line(xx-z,yy,xx+z,yy,ink,.75,6*U)
  line(xx-z,yy,xx+z,yy,b?ice:gold,.75+k,2.5*U)
  if(k>.1){line(xx,yy,xx,yy-k*22*U,gold,k,1.5*U);dot(xx,yy-k*22*U,3*U,gold,k);glow(xx,yy-k*22*U,z*2,gold,k*.83)}
 }
 const [ax,ay]=s.last.land
 if(a.land<4.5){
  const f=pulse(a.land,4.5)
  for(let j=0;j<38;j++){
   const h=(a.land*.72+j*.617)%1,xx=ax+sin(j)*U*21*h,yy=ay-h*U*(30+abs(cos(j*54))*62)
   glow(xx,yy,U*(6+12*(1-h)),j%2?gold:'#ff5b17',f*(1-h))
   dot(xx,yy,2*U*(1-h),white,f)
  }
  for(const dir of [-1,1])line(ax+dir*18*U,ay+3*U,ax-dir*18*U,ay-7*U,'#6d3016',f,6*U)
 }
 // Double wishbone bounce, spinning chrome hubcaps, rear dust and headlight cone.
 const bounce=sin(d*8)*1.8+sin(d*14)*.95
 dot(x,floor-1,w*.536,ink,.56,w*.032)
 if(b||typing||gas){
  const xx=x+w*.473,yy=y+w*.067
  g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+w*.7,yy-w*.088);g.lineTo(xx+w*.7,yy+w*.156);g.closePath()
  g.globalAlpha=max(b?.61:0,typing,gas*.65);g.fillStyle=shade(xx,yy,xx+w*.58,yy,gold,gold+'00');g.fill()
 }
 for(let j=0;j<24;j++){
  const f=(2*d+j*.623)%1
  glow(x-w*(.35+f*(.38+gas*.41)),floor-w*(.05+abs(sin(j))*f*.1),w*f*.13,b?'#bbd4ee':'#ffd2a5',(.13+gas*.35)*(1-f))
 }
 place(x,y,u)
 g.translate(-275,-137.5)
 g.drawImage(im.main,0,bounce,550,275)
 for(const xx of [119,420]){
  g.save();g.translate(xx,236)
  g.beginPath();g.arc(0,0,34,0,T);g.clip();g.rotate(d*5)
  g.drawImage(im.main,-xx,-236,550,275);g.restore()
  dot(xx-4,229,12,white,.15,5,0,-.44)
 }
 glow(537,170,42,gold,.35+typing*.65+gas*.35)
 glow(10,208,31,'#ff3820',camp+.17)
 // Cabin readout, roof-mounted aerial, retracting canvas awning and lanterns.
 if(camp||typing){
  const f=max(camp,typing)
  box(223,76,123,48,shade(223,76,223,124,gold+'88',gold+'00'),f)
  glow(285,99,63,gold,f*.6)
  for(let i=0;i<14;i++)box(232+7*i,117,4,-f*(8+23*abs(sin(i+t*6))),ice,f)
  line(31,95,31-22*f,95-118*f,ink,1,2);dot(31-22*f,95-118*f,4,gold)
  for(let i=1;i<4;i++)dot(31-22*f,95-118*f,11+i*9,white,.6*f,11+i*9,2)
 }
 if(camp){
  const yy=58+93*camp
  for(let i=0;i<10;i++){
   box(51+i*30,58,30,yy-58,i%2?'#ded7bc':'#108087')
   dot(66+i*30,yy,15,i%2?'#c9bfa1':'#0a686d',1,9)
  }
  for(let i=0;i<9;i++){
   const xx=65+i*34,v=yy+25+sin(t*2+i)*3
   line(xx,yy,xx,v,ink,1,2);glow(xx,v,25,gold,.88);dot(xx,v,5,white)
  }
 }
 g.restore()
 tag(typing?'FM  /  107.3':gas?'OVERDRIVE':'CAMP MODE',W*.50,A*.80,max(typing,gas,camp),gold)

 g.restore()
}

