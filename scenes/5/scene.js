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
 const gold='#ffc26d',ice='#c1f6ff',aura=b?'#ff92ec':'#71ffcf'
 const howl=env(a.hero,4.1,.32,.55),hop=env(a.second,2.5),mail=env(a.typing+.21,3.4),light=env(a.prop,5),squall=env(a.sweep,4.6),curtain=env(a.sky,6,.65,1),fracture=env(a.land,4)
 const [sx,sy]=last('sky',W*.45,H*.25),[lx,ly]=last('land',W*.5,H*.8)
 const lantern=K*.48,cx=L+C*.18,cy=floor-lantern*.47
 const [home,foot]=steer(L+C*.68,floor-K*.44,K*.49,W-K*.49,K*.51,floor-K*.44)
 const u=sat(a.second/2.3),leap=sin(PI*u)**2
 const x=home-min(.24*C,.68*K)*leap,y=foot-min(.38*K,foot-K*.46)*leap
 p.hero=[x,y,K*.434];p.prop=[cx,cy,lantern*.42];p.sky=spot(W*.38,top*.215,27*U);p.land=spot(W*.51,H*.787,40*U)
 // An undulating luminous curtain follows the northern wind.
 const sweep=sat(1-abs(.5-t%12/12)*2),offset=(sx-W*.5)*curtain*.32
 g.save();g.globalCompositeOperation='screen'
 for(let i=0;i<160;i++){
  const k=i/160,xx=W*k,yy=H*(.156+.061*sin(k*7+t*.46)+.033*sin(k*12-t*.7))+sy*.34*curtain
  const h=H*(.06+.1*curtain+.06*(1+cos(k*28+t*.55)))
  const f=g.createLinearGradient(xx,yy-h,xx,yy+9)
  f.addColorStop(0,aura+'00');f.addColorStop(.8,aura);f.addColorStop(1,ice+'00')
  ray(xx+offset,yy,xx+offset+sin(2*k+t*.42)*h*.42,yy-h,f,sin(PI*k)*(.12+.55*curtain+.14*howl)*(.55+.45*rnd(i+119)),W/138)
 }
 g.restore()
 if(fracture){
  for(let i=0;i<6;i++){
   const a1=i*T/6+sin(i*7),r=min(W*.24,315*U)*ease(a.land*.83)
   let xx=lx,yy=ly
   for(let j=1;j<=15;j++){
    const nx=lx+cos(a1)*r*j/15+(rnd(i*30+j)-.5)*r*.11,ny=ly+sin(a1)*r*j/32+(rnd(j*17+i)-.5)*r*.054
    ray(xx,yy,nx,ny,aura,fracture*.37,4*U);ray(xx,yy,nx,ny,ice,fracture,1.1*U)
    if(j===15)spark(nx,ny,U*4,aura,fracture)
    xx=nx;yy=ny
   }
  }
  glow(lx,ly,W*.112,ice,fracture*.85)
 }
 const ax=W*(.17+.06*sin(.28*t)),ay=H*(.245+.042*sin(t*.63))
 // A balloon answers calls from the station or crosses the valley on its rounds.
 const summoned=light,flight=summoned?a.prop/5:((t/33+.1)%1)
 if(alive||summoned){
  const airW=min(W*.23,204*U)*(summoned?1:.44)
  const xx=W*(1.09-flight*1.28),yy=H*(summoned?.192:.715)+U*12*sin(t*.93)
  g.globalAlpha=summoned||.78;g.drawImage(im.airship,xx-airW*.5,yy-airW*.5,airW,airW)
  glow(xx-airW*.09,yy+airW*.21,airW*.067,gold,summoned||.68)
  if(light&&a.prop>2.38){
   const f=ease((a.prop-2.38)/1.65),px=mix(W*.48,cx,f),py=mix(yy+airW*.24,cy,f)
   g.save();g.translate(px,py);g.rotate(.3*sin(t*3));g.scale(U,U)
   g.globalAlpha=light;g.fillStyle='#fff2dc';g.fillRect(-16,-10,32,20)
   for(const q of [-1,1])ray(q*16,-10,0,2,'#976450',light)
   oval(0,2,4,'#b72831',light);g.restore()
  }
 }
 
 for(let j=0;j<130;j++){
  const z=rnd(j+73),k=(rnd(j*4+9)+t*(.055+.11*z))%1
  const ox=(W*rnd(j+16)+W+sin(t*.76+j*.37)*16*U+W*(.37*k+squall*.56))%W
  const oy=H*k,r=(.53+1.62*z)*U
  oval(ox,oy,r,ice,.2+.48*z)
  if(squall)ray(ox,oy,ox-15*U*squall,oy-6*U,ice,.53*squall)
 }
 for(let j=0;j<16;j++){
  const xx=L+C*(.06+.88*j/15),w=C*.032,k=rail[j]
  const yy=S-3*U- k*U*(23+27*rnd(j))
  oval(xx,yy,w*1.02,'#689fbe',1,U*6)
  oval(xx,yy-U*2,w,'#e3f9ff',1,U*(4+j%3))
  for(let h=0;h<4;h++)spark(xx+.65*w*sin(h*4),yy-4*U-rnd(j+h)*U*24*k,1.65*U,ice,k)
 }
 glow(cx,cy,lantern*(.74+.74*light),gold,.35+.1*sin(t*7)+.32*light)
 g.globalAlpha=1;g.drawImage(im.lamp,cx-lantern*.5,cy-lantern*.5,lantern,lantern)
 glow(cx,cy+lantern*.08,lantern*.24,gold,.35+.16*sin(t*9)+.5*light)
 // The fox watches the post balloon and leaves a trail of powder after a leap.
 const pose=mail?2:hop?3:howl?1:0
 oval(home,floor,K*.39,'#0e1e3a',.51*(1-leap),K*.03)
 plate(im.cast,pose,x,y+U*.96*sin(2.65*t)+K*(pose===3?.036:.012),K,K,min(.14,max(-.14,d.vx*.00058)))
 if(howl&&!mail){
  const xx=x-K*.164,yy=y-K*.414
  for(let j=0;j<4;j++){
   const z=(a.hero*.75+j*.25)%1
   g.globalAlpha=howl*(1-z);g.lineWidth=1.6*U;g.strokeStyle=ice;g.beginPath()
   g.arc(xx,yy,K*(.1+z*.42),PI*.93,PI*1.45);g.stroke()
  }
  for(let j=0;j<7;j++){
   const X=W*.42+U*(j-3)*18,Y=top*.235+U*sin(j*2.2)*19
   if(j)ray(X-18*U,top*.235+U*sin((j-1)*2.2)*19,X,Y,ice,.62*howl)
   spark(X,Y,4*U,gold,howl)
  }
 }
 if(mail)glow(x-K*.24,y-K*.108,K*.109,gold,mail*(.51+.32*sin(t*5)))
 if(hop)for(let j=0;j<44;j++){
  const z=(a.second+j/44)%1
  oval(x+(rnd(j+121)-.45)*K*.89,floor-K*z*(1-z)*rnd(j)*.64,U*(.74+2*rnd(j+13)),ice,hop*(1-z))
 }
 g.restore()
}
