function draw(g,s){
 const {W,H,S,L,C,U,t,dt,age:a,images:im,world:b,rail,points:p,state:d,alive,still}=s
 const {PI,sin,cos,pow,abs,sqrt,min,max,exp}=Math,T=2*PI
 const sat=v=>min(1,max(0,v)),mix=(u,v,q)=>u+(v-u)*q,ease=v=>sat(v)**2*(3-2*sat(v))
 const env=(age,life,inTime=.24,outTime=.44)=>ease(age/inTime)*ease((life-age)/outTime)
 const rnd=n=>{const v=sin(n*78.567+1.43)*9327.1;return v-Math.floor(v)}
 const time=min(.048,dt||0),top=min(S,H*.59),K=min(top*.77,W*.35,245),floor=S-8*U
 const last=(k,x,y)=>a[k]<8&&Array.isArray(s.last[k])?s.last[k]:[x,y]
 function steer(cx,cy,left,right,up,down){
  if(!Number.isFinite(d.x)){d.x=cx;d.y=cy;d.vx=d.vy=0}
  const goal=s.drag||[cx,cy],spring=s.drag?134:25,damp=s.drag?20:7.2
  d.vx+=((goal[0]-d.x)*spring-d.vx*damp)*time;d.vy+=((goal[1]-d.y)*spring-d.vy*damp)*time
  d.x=min(right,max(left,d.x+d.vx*time));d.y=min(down,max(up,d.y+d.vy*time))
  return [d.x,d.y]
 }
 function oval(x,y,r,col,alpha=1,ry=r,tilt=0,line=0){
  if(r<=0||ry<=0||alpha<=0)return
  g.globalAlpha=sat(alpha);g.beginPath();g.ellipse(x,y,r,ry,tilt,0,T)
  if(line){g.lineWidth=line;g.strokeStyle=col;g.stroke()}else{g.fillStyle=col;g.fill()}
 }
 function ray(x,y,X,Y,col,alpha=1,l=1){
  g.globalAlpha=sat(alpha);g.lineWidth=l;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function glow(x,y,r,c,k){
  if(k<=0||r<=0)return
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(1,c+'00');oval(x,y,r,grad,k)
 }
 function plate(img,i,x,y,w,h,angle=0,alpha=1){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(1-.25*dive,1-.25*dive);g.globalAlpha=sat(alpha)
  const cw=img.naturalWidth/2,ch=img.naturalHeight/2
  g.drawImage(img,(i%2)*cw+1,(i>>1)*ch+1,cw-2,ch-2,-w/2,-h/2,w,h);g.restore()
 }
 function spark(x,y,r,c,k){
  glow(x,y,4*r,c,k*.44);ray(x-r,y,x+r,y,c,k);ray(x,y-r,x,y+r,c,k);oval(x,y,r*.41,'#fffdec',k)
 }
 function spot(x,y,r){
  return [max(r,min(W-r,x)),min(H-72,max(44,y)),r]
 }
 g.save();g.lineCap='round';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 const shade=g.createLinearGradient(0,0,0,H)
 shade.addColorStop(0,'#060c2122');shade.addColorStop(.66,'#08081408');shade.addColorStop(1,'#04051488')
 g.globalAlpha=1;g.fillStyle=shade;g.fillRect(0,0,W,H)
 const glowGold='#ffad43',sun='#fff4bc',mint='#7cfbe7',violet='#bca4ff'
 const breath=env(a.hero,3.6),dive=env(a.second,4),hatch=env(a.prop,6,.42,1),cast=env(a.typing+.16,2.9),comet=env(a.sky,3.9),eruption=env(a.land,4.5),phoenix=env(a.sweep,4.8)
 const [sx,sy]=last('sky',W*.37,top*.32),[lx,ly]=last('land',W*.53,H*.754)
 const R=min(top*.81,W*.49,342),nest=min(C*.24,K*.66),cx=L+C*.157,cy=floor-nest*.37
 const arc=sat(a.second/4),roll=T*arc
 const startX= W*.65+sin(t*.87)*W*.024,startY=top*.535+cos(t*1.43)*top*.033
 const [x,y]=steer(startX-W*.23*sin(arc*PI)**2,startY-sin(roll)*top*.082,R*.5,W-R*.5,R*.355,top-R*.332)
 p.hero=[x,y,R*.299];p.prop=[cx,cy,nest*.49];p.sky=spot(W*.36,top*.26,28*U);p.land=spot(W*.49,H*.753,34*U)
 const shade2=g.createLinearGradient(0,0,0,top)
 shade2.addColorStop(0,b?'#19082b00':'#44244542');shade2.addColorStop(1,'#15083e08')
 g.fillStyle=shade2;g.fillRect(0,0,W,top)
 // Distant swifts beat their wings on separate clocks.
 if(alive)for(let i=0;i<8;i++){
  const z=(t*.047+i*.032+.02)%1,u=W*z,v=H*(.652+i*.011+.021*sin(i+z*13)),h=sin(t*6.3+i*7.4)*U*3.9
  for(const sign of [-1,1]){
   ray(u,v,u+sign*3.5*U,v-h,b?glowGold:'#61364c',.82,1.7*U)
   ray(u+sign*3.5*U,v-h,u+sign*7*U,v-h*.8,b?sun:'#4c2544',.92,U)
  }
 }
 // Rising ash or drifting cherry blossoms.
 for(let i=0;i<68;i++){
  const u=(rnd(i)+t*(.045+.048*rnd(i+173)))%1,j=rnd(i+85),xx=(W*rnd(i+204)+W+t*9+j*21*sin(i+t))%W,yy=H*(b?1-u:u)
  if(b)spark(xx,yy,U*(1+j*2.3),glowGold,sin(u*PI)*.8)
  else oval(xx,yy,(1.8+3.2*j)*U,i%2?'#ffb9b2':'#ffece2',.74,(1+.78*cos(t*4+i))*U,t*.97+i)
 }
 if(comet)for(let j=0;j<12;j++){
  const u=sat((a.sky-j*.136)/1.91),xx=sx+W*(.16+rnd(j+7)*.42)*(1-u)+(j-6)*U*9,yy=sy*u-H*.17*(1-u)+U*27*sin(j)
  const k=sin(u*PI)*comet
  const grad=g.createLinearGradient(xx,yy,xx+U*72,yy-U*50)
  grad.addColorStop(0,sun);grad.addColorStop(1,'#ff642800')
  ray(xx,yy,xx+U*72,yy-U*50,grad,k,2.5*U);spark(xx,yy,4*U,glowGold,k)
 }
 if(eruption){
  glow(lx,ly,W*.122,glowGold,eruption*.62)
  for(let i=0;i<76;i++){
   const z=(a.land*.67+rnd(i+88))%1,q=rnd(10+i),vx=(q-.5)*W*.36,vy=H*(.171+rnd(i+120)*.4)
   const xx=lx+vx*z,yy=ly-vy*4*z*(1-z)*.425
   const col=i%2?'#ff7125':sun
   ray(xx,yy,xx-vx*.024,yy+vy*.04*(1-2*z),col,eruption*(1-z),U*(.6+2*q))
   glow(xx,yy,U*(3+6*q),glowGold,eruption*(1-z))
  }
 }
 // Gems absorb heat along the prompt, releasing a flight of sparks.
 for(let i=0;i<16;i++){
  const power=rail[i],u=L+C*(.06+i*.88/15),v=S-U*7-power*U*34,k=min(C*.024,U*10)
  g.save();g.translate(u,v);g.rotate(power*PI)
  for(let j=0;j<4;j++){
   g.globalAlpha=1;g.fillStyle=(i%3?['#fcc975','#8e4c33','#532b31','#b76c38']:['#ceffea','#2bada4','#155758','#36948c'])[j]
   g.beginPath();g.moveTo(0,0);g.lineTo(-k,0);g.lineTo(0,-k*.63);g.fill();g.rotate(PI*.5)
  }
  glow(0,0,2*k,sun,power);g.restore()
 }
 if(phoenix){
  const u=sat(a.sweep/4.8),px=W*(.12+u*.83),py=S-(sin(PI*u)*.58+.15)*top
  for(let j=0;j<90;j++){
   const z=j/90,tx=px-U*z*86,ty=py+sin(z*4-t*9)*U*z*20
   glow(tx,ty,U*(1-z)*9,glowGold,phoenix*.72)
   for(const sign of [-1,1])spark(tx,ty+sign*U*22*sin(z*PI)*sin(t*6-z*1.7),1.3*U,sun,phoenix*(1-z))
  }
 }
 // The nest warms, cracks and releases a gliding hatchling.
 oval(cx,floor,nest*.46,'#221323',.8,nest*.045)
 glow(cx,cy,nest*.87,glowGold,.23+.52*hatch)
 g.globalAlpha=1;g.drawImage(im.egg,cx-nest*.5,cy-nest*.5,nest,nest)
 if(hatch){
  const k=sat(a.prop/6),u=sin(k*PI)
  const tx=cx+u*W*.35,ty=cy-u*top*.5+U*11*sin(t*6)
  glow(cx,cy,nest*.41,sun,hatch*.85)
  g.save();g.translate(tx,ty);g.scale(k<.5?-1:1,1)
  plate(im.cast,[0,1,2,1][Math.floor(10*t)%4],0,0,R*.31*hatch,R*.31*hatch,.09*cos(t*6),hatch);g.restore()
  for(let j=0;j<26;j++)spark(cx+(rnd(j+5)-.5)*nest,cy-((t*.75+rnd(j))%1)*nest,2*U,glowGold,hatch)
 }
 // Each pose has its own neck and shoulder anchors. Keep the snout on the flight path.
 const flap=(s.drag||dive||hatch||cast||(alive&&t%9>7.24))
 const frame=breath?3:flap?[1,0,0,1,2,2][Math.floor(t*8)%6]:1
 const angle=dive?-roll:sin(t*.95)*.038+min(.115,max(-.115,d.vy*.00041))
 const noseX=[-.466,-.463,-.465,-.427][frame],noseY=[-.076,.012,-.135,-.057][frame]
 const nose=-R*.385
 const across=R*.917
 g.save();g.translate(x,y);g.rotate(angle);g.scale(1-.25*dive,1-.25*dive);
 glow(0,0,R*.49,b?'#7e3e83':'#472e52',.13)
 plate(im.cast,frame,nose-noseX*across,-noseY*across,across,across)
 if(breath){
  const len=max(26,min(R*1.2,x-R*.408)),gap=R*.368
  g.globalCompositeOperation='lighter'
  for(let i=0;i<104;i++){
   const u=(t*1.64+i/104)%1,xx=-gap-len*u,yy=R*(.016+u*(.045+.09*sin(t*4))+.24*u*(rnd(i+108)-.5))
   const r=R*(.019+.061*u)*breath
   glow(xx,yy,r,i%4?'#ff4406':'#ffc135',breath*(1-u)*.88)
   if(i%5===0)ray(xx,yy,xx+R*.04,yy+U*2,sun,breath*(1-u),1.7*U)
  }
  glow(nose,0,R*.168,glowGold,breath*.5)
 }
 g.restore()
 if(cast){
  // A rotating arcane seal forms under the dragon as keys are pressed.
  const xx=W*.359,yy=top*.39,r=min(R*.208,W*.112)
  glow(xx,yy,1.4*r,mint,cast*.43)
  for(let i=0;i<3;i++)oval(xx,yy,r*(1-i*.17),i===1?mint:'#fffbe2',cast,undefined,0,U)
  for(let i=0;i<12;i++){
   const v=i*T/12+t*.9
   ray(xx+r*.75*cos(v),yy+r*.75*sin(v),xx+r*.75*cos(v+T/3),yy+r*.75*sin(v+T/3),mint,cast*.87,U*1.16)
   spark(xx+r*cos(v),yy+r*sin(v),U*3.4,sun,cast)
  }
 }
 g.restore()
}
