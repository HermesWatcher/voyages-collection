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

 const k=min(W*.265,roof*.61,304),night=w?'#ffd398':'#ffccdc'
 const lotusX=W*.716+7*U*sin(t*.86),lotusY=roof*.52+4*U*cos(t*.83)
 const flower=pulse(a.prop,5.4,.9)
 const school=pulse(a.hero,5,1.35),dance=pulse(a.second,6.4,.94)
 const phase=smooth(a.second/6.3)*tau
 const gatherX=W*.39,gatherY=roof*.53
 p.prop=[lotusX,lotusY,max(23,.29*k)]
 p.sky=[W*.18,roof*.24,max(22,k*.28)]
 p.land=[W*.67,floor,max(24,k*.25)]
 const veil=g.createLinearGradient(0,0,0,H)
 veil.addColorStop(0,'#02212226');veil.addColorStop(.6,'#05242f27');veil.addColorStop(1,'#021915aa')
 g.fillStyle=veil;g.fillRect(0,0,W,H)
 // Caustic arcs drift below the fish.
 g.save();g.globalCompositeOperation='screen'
 for(let i=0;i<39;i++){
  const x=W*(i*.618%1)+sin(t*.67+i)*9*U,y=H*(i*.47%1)+cos(t*.48+i)*6*U
  g.beginPath();g.ellipse(x,y,50*U,23*U,sin(i)*PI,0,1.4+sin(i+t))
  g.lineWidth=1.2*U;g.strokeStyle='#86ded2';g.globalAlpha=.058+.037*sin(t*.55+i);g.stroke()
 }
 g.restore()
 const boxes=[[176,8,281,616],[790,7,294,617],[170,631,285,620],[788,631,301,620]]
 // A chain of rigid sections follows a wave from the body to the tail.
 function koi(n,x,y,len,heading,speed){
  const [sx,sy,b,h]=boxes[n],scale=len/h
  g.save();g.translate(x,y);g.rotate(heading);g.scale(scale,scale)
  const beat=t*(2.8+speed)+n*2.79
  dot(18,24,76,'#00131d',.32,234)
  let px=0,py=-h*.5,theta=0
  const count=18,step=h/count
  for(let i=0;i<count;i++){
   const v=i/count
   theta=(.018+.73*v*v)*sin(beat-v*4.9)*(1+speed*.08)
   g.save();g.translate(px,py);g.rotate(theta)
   const row=Math.floor(step*i),end=Math.min(h,Math.ceil(step*(i+1))+4)
   g.globalAlpha=.96
   g.drawImage(im.animal,sx,sy+row,b,end-row,-b*.5,0,b,end-row)
   g.restore()
   px-=sin(theta)*step;py+=cos(theta)*step
  }
  g.restore()
  if(s.alive||speed>.2){
   const u=(t*.75+n*.33)%1
   dot(x+sin(heading)*len*.34,y-cos(heading)*len*.34,(u+.08)*len*.25,'#cffdf2',.44*(1-u),len*(u+.08)*.22,heading,.9)
  }
 }
 const group=[]
 for(let i=0;i<4;i++){
  const u=t*.54+i*2.27,r=[1,.71,.56,.66][i]
  const size=i===0?k:min(r*k,H*.175)
  const X=[W*.374,W*.5,W*.34,W*.58][i],Y=[roof*.495,floor,floor-.027*H,roof*.51][i]
  let x=X+cos(u)*min(W*.055,size*.29),y=Y+sin(u)*size*.119
  let rot=[.68,-1.45,1.26,-.55][i]+.57*sin(u)
  if(i===0){
   const weight=drag||0
   x=lerp(x,dx,weight);y=lerp(y,dy,weight)
   if(weight>.1)rot=lerp(rot,Math.atan2(dx-X,Y-dy),weight)
  }
  const angle=PI*.5*i+.42*min(a.hero,5)
  if(school){
   x=lerp(x,gatherX+cos(angle)*min(W*.2,k*.85),school)
   y=lerp(y,gatherY+sin(angle)*roof*.23,school)
   rot=lerp(rot,angle-PI*.5-(i>1?tau:0),school)
  }
  if(dance){
   const v=PI*.5*i+phase,radX=min(W*.155,k*.73),radY=roof*.236
   x=lerp(x,lotusX+cos(v)*radX,dance);y=lerp(y,lotusY+sin(v)*radY,dance)
   rot=lerp(rot,v-PI-(i===3?tau:0)-(phase>PI?tau:0),dance)
  }
  const length=size*(1-.39*max(school,dance))
  group.push([i,x,y,length,rot,school+dance*2+drag*2])
  if(i===0)p.hero=[x,y,max(23,length*.33)]
 }
 group.reverse().forEach(f=>koi(...f))
 // Lanterns at autumn dusk, origami in spring.
 function boat(x,y,u,r=1,paper=false){
  const alpha=pulse(u,6.5,.56)
  if(!alpha)return
  const k=r*U
  dot(x,y+9*k,43*k,'#031c25',.43*alpha,14*k)
  if(w&&!paper)light(x,y,102*k,'#ff9c32',alpha*.5)
  sprite(im.items,w&&!paper?[50,649,520,538]:[666,176,542,263],x,y,k*.16,.11*sin(t*1.9+u),alpha)
  dot(x,y+14*k,54*k,'#ffe9c4',.43*alpha,15*k,.018,1.1)
 }
 if(a.land<6.5){
  const [x,y]=s.last.land
  boat(x+sin(a.land*.6)*W*.06,y-U*a.land*12,a.land)
  ripple(x,y,a.land,night,.56)
 }
 if(a.sweep<7.5)for(let i=0;i<4;i++){
  const u=a.sweep-i*.28
  if(u>0)boat(L+C*(.185+i*.194)+20*U*sin(t*.83+i),S+Math.min(1,u*.55)*(floor-S+42*U*sin(i*8)) ,u,.79,true)
 }
 if(w&&s.alive)boat(W*.78+20*U*sin(t*.41),floor-U*12,t%11,.8)
 if(flower){
  ripple(lotusX,lotusY,a.prop,night,.71)
  light(lotusX,lotusY,k*.89,night,.54*flower)
  for(let i=0;i<6;i++){
   const b=i*tau/6+t*.28
   sprite(im.items,[40,39,536,536],lotusX+cos(b)*k*.51*flower,lotusY+sin(b)*k*.51*flower,k*.00051*flower,b,flower)
  }
 }
 sprite(im.items,[40,39,536,536],lotusX,lotusY,k*(.00107+.00036*flower),.2*sin(t*.88)+flower*.78)
 if(s.over&&s.hover==='hero')dot(p.hero[0],p.hero[1],p.hero[2]*1.27,night,.24,p.hero[2]*1.27,0,1)
 function petal(x,y,r,angle,b){
  if(w)sprite(im.items,[638,643,579,546],x,y,r*.004,angle,b)
  else{
   dot(x,y,r,'#ffd9eb',b,r*.59,angle)
   dot(x-r*.34*cos(angle),y-r*.34*sin(angle),r*.64,'#ff99bc',b*.67,r*.47,angle)
  }
 }
 for(let i=0;i<16;i++){
  const j=s.rail[i],u=limit((a.sweep-.024*i)/1.79),lift=sin(PI*u)
  const x=L+C*(.06+.88*i/15)+U*(lift*22+j*6)*sin(i),y=S-7-U*(1+27*j+54*lift)
  petal(x,y,min(7*U,C*.017),i+.2*sin(t+i)+4*lift,1)
 }
 for(let i=0;i<50;i++){
  const u=t*.052+i*.712,depth=.56+.35*cos(i*42),angle=sin(t+i*.89)*1.6
  const x=W*((i*.382+.041*sin(u*6+i)+1)%1),y=H*(u%1)
  if(s.alive)petal(x,y,U*(2+depth*5),angle,.79)
  const swirl=(a.sky-.009*i)/4.85
  if(swirl>0&&swirl<1){
   const [cx,cy]=s.last.sky,spin=swirl*5+i*2
   petal(cx+cos(spin)*W*swirl*.61,cy+sin(spin)*H*.46*swirl+H*.21*swirl,9*U,spin+angle,pulse(swirl,1,.12))
  }
  // Every key restarts a.typing, so each petal keeps its own clock and steady typing carries it all the way up.
  const lift=a.typing<2.2?(t/2.2+.02*i)%1:0
  if(lift>0&&lift<1&&i%2===0)petal(L+C*(.5+.39*cos(i*7)*lift),S-8-roof*.73*lift*(.5+.49*depth),7*U,i+t*2,(1-lift)*min(1,(2.2-a.typing)*2))
 }
 g.restore()
}
