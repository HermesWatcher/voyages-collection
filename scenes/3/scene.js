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
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=sat(alpha)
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
 const light='#ffc87a',paper='#fff3c8',wet=env(a.sky,5,.2,1.4),moths=env(a.land,5),brew=env(a.prop,4),flip=env(a.sweep,4)
 const [sx,sy]=last('sky',W*.47,H*.1),[lx,ly]=last('land',W*.5,H*.77)
 const [x,y]=steer(L+C*.66,floor-K*.445,K*.49,W-K*.49,K*.51,floor-K*.445)
 const tea=min(K*.65,C*.25),cx=L+C*.18,cy=floor-tea*.343
 p.hero=[x,y,K*.406];p.prop=[cx,cy,tea*.465];p.sky=spot(W*.43,top*.3,25*U);p.land=spot(W*.48,H*.775,30*U)
 // Wind gusts, distant lightning and window tracks.
 const streak=(v)=>v-Math.floor(v)
 for(let i=0;i<146;i++){
  const z=.23+rnd(i+88)*.63,h=streak(rnd(i+14)+t*z*.97),u=(rnd(i+2201)-.5)*.57+.5-.04*h
  const k=(b?.325:.16)+wet*.46
  if(h<.774)ray(W*u,H*h,W*u-2*U,H*h+U*(9+24*z),'#b7d7fb',k*z,.86)
 }
 if(wet){
  const flash=exp(-(((a.sky-.4)*8)**2))+.66*exp(-(((a.sky-.78)*14)**2))
  glow(sx,sy,W*.48,'#d9daff',flash*.74)
  for(let i=0;i<27;i++){
   const z=i/27,f=j=>sx+U*(20*rnd(j+40)+12*sin(j*.47)-10)
   ray(f(i),sy*z,f(i+1),sy*(z+1/27),paper,flash,.9+U)
  }
 }
 if(!b)glow(W*.082,H*.701,115*U,light,.26+.11*sin(8*t)+.075*sin(t*13))
 // Book spines are individually spring-loaded.
 for(let i=0;i<16;i++){
  const u=rail[i],w=C*.049,xx=L+C*(.06+.88*i/15),hh=U*(9+6*rnd(i+13))
  g.save();g.translate(xx,S-1-u*28*U);g.rotate(u*(i%2?-.5:.55))
  g.globalAlpha=1;g.fillStyle=['#603327','#79392a','#15494a','#332838'][i%4]
  g.fillRect(-w*.5,-hh,w,hh)
  ray(-w*.47,-hh,w*.47,-hh,light,.8)
  for(const sign of [-1,1])ray(sign*w*.33,-hh+2,sign*w*.33,-2,paper,.86)
  glow(0,-hh,w,light,u*.55);g.restore()
 }
 // White porcelain glints, hot tea and a heart in the steam.
 oval(cx,floor,tea*.42,'#130c0b',.8,tea*.061)
 g.globalAlpha=1;g.drawImage(im.cup,cx-tea*.5,cy-tea*.5,tea,tea)
 for(let j=0;j<3;j++)for(let i=0;i<34;i++){
  const k=i/34,v=tea*k*(.41+brew*.6)
  const f=sin(k*7+t*2+j*2),X=cx+tea*(.09*(j-1)+f*.04*k),Y=cy-tea*.21-v
  oval(X,Y,(1.6+5*k)*U,paper,(1-k)*(.14+brew*.15),1.85*U)
 }
 if(brew)for(let i=0;i<46;i++){
  const u=i/46*T,k=tea*.0135
  spark(cx+k*16*sin(u)**3,cy-tea*.73-k*(13*cos(u)-5*cos(2*u)-2*cos(3*u)-cos(4*u)),U*1.55,light,brew*(.74+.26*sin(i+t*3)))
 }
 const nap=env(a.second,5),bat=env(a.hero,3),read=env(a.typing+.16,2.55)
 let pose=read?2:bat?1:nap?3:0
 const sit=floor-y,feet=[.45,.47,.462,.367][pose],off=y+K*(.45-feet)
 oval(x,floor,K*.36,'#24100b',.78*sat(1-(sit-K*.45)/K),K*.043)
 glow(x,off,K*.65,light,.11)
 plate(im.cast,pose,x,off+sin(t*2.4)*U*.9,K,K,min(.18,max(-.18,d.vx*.00063)))
 if(read){
  // Thin ribbon and moving golden reading light.
  const row=t*1.9%1
  glow(x,off+K*.28,K*.26,light,.4*read)
  ray(x-K*.33,off+K*(.16+row*.17),x-K*.06,off+K*(.22+row*.17),paper,read*.9,1.8*U)
  for(let i=0;i<6;i++)spark(x+(rnd(400+i)-.5)*K,off-K*((t*.49+i/6)%1)*.5,2*U,light,read)
 }
 if(nap&&!read)for(let j=0;j<3;j++){
  const u=(t*.44+j/3)%1
  g.globalAlpha=nap*sin(PI*u);g.fillStyle=paper;g.font='italic bold '+(12+9*u)*U+'px Georgia';g.fillText('z',x+K*(.27+.08*sin(u*5)),off-K*(.1+u*.41))
 }
 if(bat&&!read){
  const k=sat((a.hero-.15)/2.63),r=K*.091
  const xx=mix(x-K*.36,cx+tea*.57,ease(k)),yy=mix(off-K*.26,floor-r,ease(k))-(.12+.1*k)*K*abs(sin(k*PI*3))*(1-k)
  g.beginPath();g.moveTo(x-K*.36,off-K*.26);g.quadraticCurveTo((x+xx)*.5,floor+4*U,xx,yy);g.strokeStyle='#f88f75';g.lineWidth=1.4;g.globalAlpha=bat;g.stroke()
  const grad=g.createRadialGradient(xx-r*.3,yy-r*.4,0,xx,yy,r)
  grad.addColorStop(0,'#ffab80');grad.addColorStop(1,'#91282a');oval(xx,yy,r,grad,bat)
  for(let i=0;i<5;i++)oval(xx,yy,r*.92,paper,bat*.41,r*(i+1)*.14,t*4+i*.34,.7)
 }
 // A paper flock emerges from the volumes. Moths circle the reader's chosen light.
 if(flip||moths||alive)for(let i=0;i<18;i++){
  const paperBird=flip&&i<10,phase=(a.sweep*.41+i/12)%1
  const X=paperBird?L+C*((i+.5)/10)+sin(phase*6+i)*U*42:moths?lx+sin(t+i*7)*W*rnd(i+201)*.21:W*(.5+cos(t*.34+i*4)*.38)
  const Y=paperBird?S-phase*top*.76:moths?ly-(.5+.5*sin(i+t))*H*.26:H*(.64+.19*sin(t*.6+i*11))
  if(!paperBird&&!moths&&i>2)continue
  const q=paperBird?flip*sin(PI*phase):moths||.69,z=U*(paperBird?12:5)
  glow(X,Y,z*2.6,light,q*.45)
  for(const side of [-1,1]){
   const h=sin(t*(paperBird?7:20)+i)*z
   g.globalAlpha=q;g.fillStyle=paperBird?paper:light;g.beginPath();g.moveTo(X,Y);g.lineTo(X+side*z,Y+h);g.lineTo(X+side*z*.39,Y+h*.52+z*.32);g.fill()
  }
 }
 g.restore()
}
