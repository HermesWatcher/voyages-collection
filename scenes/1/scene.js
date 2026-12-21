function draw(g,s){
 const {W,H,S,L,C,t,U,age:a,world:w,images:im,points:p,state:st}=s
 const {PI,sin,cos,min,max,abs,exp,sqrt}=Math, tau=2*PI,limit=x=>max(0,min(1,x)),lerp=(x,y,k)=>x+(y-x)*k
 const smooth=x=>limit(x)**2*(3-2*limit(x)),pulse=(u,d,b=.38)=>smooth(u/b)*smooth((d-u)/b)
 const drag=s.drag?1:1-smooth(a.drag/1.65),[dx,dy]=s.drag||s.last.drag
 const roof=min(H*.57,S),floor=S>H*.68?S*.79:H*.79
 function sprite(img,box,x,y,k,r=0,alpha=1,fx=.5,fy=.5){
  if(!alpha||!k)return
  g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.globalAlpha=limit(alpha)
  const [b,c,d,e]=box
  g.drawImage(img,b,c,d,e,-fx*d,-fy*e,d,e);g.restore()
 }
 function dot(x,y,r,c,alpha=1,h=r,angle=0,line=0){
  if(alpha<=0||r<=0||h<=0)return
  g.globalAlpha=limit(alpha);g.beginPath();g.ellipse(x,y,r,h,angle,0,tau)
  if(line){g.strokeStyle=c;g.lineWidth=line;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function light(x,y,r,c,k){
  if(k<=0||r<1)return
  const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c+'00')
  g.globalAlpha=limit(k);g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function ripple(x,y,u,col='#bfffff',depth=.36){
  for(let n=0;n<4;n++){
   const k=(u-.25*n)/2.1
   if(k>0&&k<1)dot(x,y,sqrt(k)*132*U,col,.91*(1-k)**2,sqrt(k)*132*U*depth,0,1.7*U)
  }
 }
 g.save()
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='high'

 const leaf='#73ae48', moon='#a9fbff', amber='#ffe497'
 const k=min(roof/728,W/1430,.94),twigX=W*.34,twigY=roof*.67+4*U*sin(t*.81)
 const dark=g.createLinearGradient(0,0,0,H)
 dark.addColorStop(0,'#03132147');dark.addColorStop(.32,'#02282711');dark.addColorStop(.5,'#08262344');dark.addColorStop(.74,'#06193700');dark.addColorStop(1,'#02171566')
 g.fillStyle=dark;g.fillRect(0,0,W,H)
 const damp=pulse(a.land,4),rain=w?.28:0
 for(let i=0;i<115;i++){
  const x=W*(i*.43809%1),y=H*((i*.181+t*(.04+.018*sin(i)))%1),b=.55+.45*cos(i*38+t*2)
  if(w||a.sweep<3){
   light(x,y,8*U,amber,b*.32)
   dot(x,y,1.6*U,amber,b)
  }
  if(rain+damp>0)dot(x,H*((i*.24+t*.74)%1),U*.68,moon,.48*(rain+damp),10*U,.19)
  const tx=s.last.land[0]+sin(i*41)*104*U,ty=s.last.land[1]+cos(i*64)*18*U
  const age=(a.land+i*.057)%1
  dot(tx-14*U*age,ty-4*age*(1-age)*U*(20+48*b),U*1.8,'#caefff',damp*(1-age))
 }
 ripple(...s.last.land,a.land)
 const frogAge=pulse(a.prop,3,.36),frogPath=limit(a.prop/3)
 const frogX=L+C*(.81-.49*sin(PI*frogPath)),frogY=S-6-abs(sin(frogPath*PI*4))*roof*.35
 const frogK=min(roof/1430,W/1960,.29)
 for(let i=0;i<16;i++){
  const u=s.rail[i],v=limit((a.sweep-.022*i)/2.2),lift=sin(v*PI)
  const x=L+C*(.06+.88*i/15)+lift*U*43*cos(i),y=S-7-U*(25*u+lift*(43+53*abs(sin(i))))
  const r=U*min(12,C/44),rot=.4*sin(t*1.6+i)+i*.66+lift*4
  dot(x,y,r,i%2?leaf:'#a1cb58',1,r*.39,rot)
  dot(x,y,r*.89,'#dfec96',.78,.5,rot)
  dot(x+r*.35,y-2,1.8,moon,.8)
 }
 sprite(im.items,[659,703,585,518],frogX,frogY,frogK,.08*sin(2*t)+.19*sin(PI*frogPath*8),1,.52,.91)
 p.prop=[frogX,frogY-frogK*245,max(22,frogK*267)]
 const branchK=k*1.53
 g.save();g.globalAlpha=1;g.translate(twigX,twigY);g.rotate(.013*sin(t))
 const x0=-max(twigX+15,branchK*380),x1=branchK*249
 g.beginPath();g.moveTo(x0,-150*branchK);g.lineTo(x1-55*branchK,-150*branchK)
 g.bezierCurveTo(x1+4*branchK,-30*branchK,x1+32*branchK,2*branchK,x1-126*branchK,170*branchK)
 g.lineTo(x0,170*branchK);g.closePath();g.clip()
 g.drawImage(im.items,5,798,616,329,x0,-branchK*150,x1-x0,branchK*329)
 g.restore()
 sprite(im.items,[692,73,520,477],twigX+branchK*213,twigY+25*U,k*.22,.42+.065*sin(t*1.7))
 const fly=a.second<4.9?sin(PI*a.second/4.9):0,trip=smooth(a.second/4.9)
 const perched=fly<.11&&drag<.06
 const chew=perched&&a.typing<2.2&&a.hero>2.1
 const call=perched&&a.hero<2.15&&sin(a.hero*11)>-.55
 const X=lerp(twigX+W*.27*fly,dx,drag),Y=lerp(twigY-fly*roof*.052+fly*roof*.033*sin(trip*13),dy+k*107,drag)
 const bird=perched?chew?[38,727,561,505]:call?[647,24,555,586]:[67,28,505,591]:[630,613,597,632]
 const r=perched?.018*sin(t*2.3):.12*sin(t*7.5)
 const scale=k*(perched?1:.78)
 g.save()
 g.shadowColor='#0525217a';g.shadowBlur=9*U;g.shadowOffsetY=6*U
 if(!perched&&trip<.5&&!drag){g.translate(X,0);g.scale(-1,1);g.translate(-X,0)}
 sprite(im.animal,bird,X,Y,scale,r,1,perched?chew?.40:call?.33:.312:.26,perched?chew?.602:.646:.62)
 g.restore()
 const beakX=X-k*138,beakY=Y-k*(chew?149:306)
 if(chew)sprite(im.items,[692,73,520,477],beakX,beakY+25*k+6*U*sin(t*10),k*.207,.25*sin(t*11))
 p.hero=[X,Y-k*(perched?180:107),max(24,k*140)]
 p.sky=[W*.81,roof*.34,max(28,W*.08)]
 p.land=[W*.55,floor,max(26,W*.07)]
 if(a.hero<3){
  for(let j=0;j<4;j++){
   const u=(a.hero-j*.32)/1.9
   if(u>0&&u<1){
    g.beginPath();g.arc(beakX,beakY,15+u*120*U,PI-.51,PI+.58)
    g.strokeStyle=amber;g.globalAlpha=(1-u)**2;g.lineWidth=2;g.stroke()
   }
  }
 }
 const passage=s.alive&&t%34>23?t%34-23:99, flock=min(a.hero,passage)
 if(flock<6)for(let i=0;i<9;i++){
  const u=limit((flock-.13*i)/4.8)
  const x=W*(1.11-1.25*u),y=H*(.12+.052*(i%4)+.06*sin(4*u+i))
  const beat=sin(t*9+i)
  g.globalAlpha=.82;g.strokeStyle=w?'#adc7e4':'#2d3643';g.lineWidth=2*U
  g.beginPath();g.moveTo(x-11*U,y-8*U*beat);g.quadraticCurveTo(x-4*U,y-4*U,x,y);g.quadraticCurveTo(x+4*U,y-4*U,x+11*U,y-8*U*beat);g.stroke()
 }
 for(let i=0;i<14;i++){
  const u=i<2?t:a.sky-i*.064
  if(i>=2&&(u<0||u>4))continue
  const c=i<2?1:pulse(u,4,.4),travel=i<2?0:smooth(u/3)
  const x=i<2?W*(.69+.09*sin(t*1.31+i*4)):s.last.sky[0]+cos(i*9+u)*W*.28*travel
  const y=i<2?roof*(.34+.14*cos(t*1.8+i*4)):s.last.sky[1]+sin(i*4+u)*roof*.71*travel
  g.save();g.translate(x,y);g.rotate(.48*sin(t+i));g.scale(.15+.85*abs(cos(12*t+i)),1)
  sprite(im.items,[24,97,580,444],0,0,U*(i<2?.082:.056),0,c)
  g.restore()
 }
 g.restore()
}

