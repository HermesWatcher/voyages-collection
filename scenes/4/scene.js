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

 const col=w?'#f893ff':'#7bfbff',surface=w?'#8571d3':'#82e6ff'
 const dive=limit(a.second/4.85),depth=sin(PI*dive),call=pulse(a.hero,3.6),signal=pulse(a.typing+.23,1.9,.25)
 const v=limit(a.prop/4),arc=sin(v*PI)
 const ratio=min(W*.49,roof*.94,513),m=k=>ratio*k
 const bend=sin(PI*depth)**2
 const x=lerp(W*.375+m(.051)*sin(t*.87)+W*.18*depth-bend*W*.255,dx,drag)
 const y=lerp(roof*.47+m(.049)*cos(t*1.42)+depth*(floor-roof*.47),dy,drag)
 const angle=.095*sin(t*1.5)+sin(dive*tau)*.72
 const T=min(W*.238,roof*.46,238),tx=W*(.766-.47*arc)+.05*T*sin(t),ty=roof*(.557+.147*sin(t*.88))+.34*H*arc
 p.hero=[x,y,max(25,m(.245))]
 p.prop=[tx,ty,max(25,T*.36)]
 p.sky=[W*.84,max(58,roof*.21),max(20,W*.043)]
 p.land=[W*.35,floor,max(26,W*.12)]
 const ve=g.createLinearGradient(0,0,0,H)
 ve.addColorStop(0,'#02061018');ve.addColorStop(.5,'#00193922');ve.addColorStop(1,'#00061593')
 g.fillStyle=ve;g.fillRect(0,0,W,H)
 // Shifting shafts are anchored at the surface.
 g.save();g.globalCompositeOperation='screen'
 for(let j=0;j<10;j++){
  const a=W*(.54+.042*j+.04*sin(j*37+t*.27)),length=H*(.51+.28*cos(j))
  const ray=g.createLinearGradient(0,0,0,length)
  ray.addColorStop(0,'#a9eeff50');ray.addColorStop(1,'#87baff00')
  g.globalAlpha=.22+.2*sin(t*.6+j);g.fillStyle=ray;g.beginPath()
  g.moveTo(a,0);g.lineTo(a+W*.04,0);g.lineTo(a-length*.29,length);g.lineTo(a-length*.61,length);g.fill()
 }
 g.restore()
 // A plankton bloom responds to the stylus and glows below the thermocline.
 for(let i=0;i<105;i++){
  const xx=(i*.618%1)*W+11*U*sin(i+t*.86),yy=H*(1-(i*.281+t*.027)%1)
  const near=s.over?exp(-((s.mx-xx)**2+(s.my-yy)**2)/5000):0
  dot(xx,yy,(.88+near*2+.54*sin(i*4))*U,col,.38+.21*sin(i+t)+near)
  if(w||near>.4)light(xx,yy,7*U,col,.17+near*.46)
 }
 const cloud=limit(a.sky/5),school=pulse(a.sweep,5,.7)
 for(let i=0;i<7;i++){
  if(i>1&&cloud===1)break
  const k=i<2?1:pulse(a.sky,5)
  const xx=i<2?W*(.873+.05*i+.031*sin(t+i*7)):s.last.sky[0]+sin(i*17+cloud*3)*W*cloud*.43
  const yy=i<2?H*(.24+.49*i+.053*cos(t*.69+i)):s.last.sky[1]+H*.49*cloud*sin(i*7-.3)
  const z=U*(.175+.045*cos(i))*(i<2?.77:1)
  light(xx,yy-z*170,z*350,'#ed8aff',k*.55)
  sprite(im.items,[63,34,474,579],xx,yy,z,.19*sin(2*t+i),k*(i<2?.71:.93))
 }
 // Shoal follows a curved route through open water.
 if(school||s.alive)for(let i=0;i<(school?29:8);i++){
  const u=school?limit((a.sweep-i*.033)/4.0):(t*.061+i*.018)%1
  const xx=W*(1.17-u*1.38)+36*U*sin(i*8)
  const yy=H*(.655+.047*cos(i*11)+.07*sin(u*6)+.028*sin(t*3+i))
  sprite(im.items,i%3?[656,155,556,307]:[725,655,430,532],xx,yy,(school?.096:.057)*U*(.8+.22*cos(i)),.17*cos(t*3+i),school||.57)
 }
 for(let j=0;j<58;j++){
  const u=(a.land-j*.013)/3.9
  if(u<=0||u>=1)continue
  const xx=s.last.land[0]+U*(sin(j*55)*59+sin(6*u+j)*34),yy=s.last.land[1]-H*u*(.75+.21*cos(j))
  const r=(3+6*(1+cos(j*16)))*U*(1+.5*u)
  dot(xx,yy,r,surface,.8*(1-u),r,.03,1.3)
  dot(xx-r*.33,yy-r*.55,r*.25,'#ffffff',1-u,r*.109,-.5)
 }
 // The turtle dives through a corkscrew current before surfacing.
 const shellK=T/615
 g.save();g.translate(tx,ty);g.rotate(.095*cos(t)+sin(tau*v)*.69)
 sprite(im.animal,[632,793,620,317],0,0,shellK)
 g.restore()
 if(arc>.01)for(let j=0;j<10;j++){
  const u=(a.prop+j*.11)%1
  dot(tx+T*.43+U*8*sin(j),ty-u*T*.42,4*U*u,col,arc*(1-u),4*U*u,0,1)
 }
 // Three illustrated poses define the banking sequence. On glide,
 // rigid fin tips rotate about their joints independently of the torso.
 g.save();g.translate(x,y);g.rotate(angle);g.scale(ratio/630*(1-.27*bend),ratio/630*(1-.27*bend))
 const pose=dive>.12&&dive<.46?2:dive>.51&&dive<.85?0:1
 const bounds=[[12,38,608,494],[622,201,632,283],[19,757,582,425]][pose]
 const flex=.11*sin(t*2.15)
 if(pose===1){
  sprite(im.animal,[798,201,282,283],0,0,1)
  for(const sign of [-1,1]){
   g.save();g.translate(sign*139,28);g.rotate(flex*sign)
   sprite(im.animal,[sign<0?622:1073,201,sign<0?181:181,283],sign*85,-28,1)
   g.restore()
  }
 }else sprite(im.animal,bounds,0,0,1)
 light(0,70,140,col,.25+.65*signal)
 for(const d of [-1,1])for(let i=0;i<7;i++){
  const k=signal*(.56+.44*cos(t*9-i))+.14
  light(d*(55+i*18),-16+i*1.2,24,col,k)
  dot(d*(55+i*18),-16+i*1.2,2.7,'#e4ffff',k)
 }
 g.restore()
 if(signal)for(let i=0;i<22;i++){
  const u=(i*.071+t*.81)%1
  const xx=x+ratio*(i%2?1:-1)*(.04+.17*u),yy=y+ratio*(.09+.26*u)
  light(xx,yy,U*9,col,signal*(1-u))
  dot(xx,yy,U*2.3,col,signal*(1-u))
 }
 if(call)for(let i=0;i<5;i++){
  const u=(a.hero-.3*i)/2.5
  if(u<0||u>1)continue
  const r=ratio*(.23+u*.64)
  dot(x,y,r,col,call*(1-u),r*.63,angle,1.7)
  for(let j=0;j<42;j++)dot(x+cos(j*tau/42)*r,y+sin(j*tau/42)*r*.63,1.7*U,col,call*(1-u))
 }
 for(let i=0;i<16;i++){
  const k=s.rail[i],u=limit((a.sweep-i*.024)/1.8),wave=sin(PI*u)
  const xx=L+C*(.06+.88*i/15)+11*U*wave*sin(i)
  const yy=S-7-U*(2+sin(t*2+i)+31*k+71*wave)
  const r=U*(4+1.5*cos(i))+2*k
  light(xx,yy,16*U,col,.36+.52*k+wave)
  dot(xx,yy,r,col,.89,r,0,1)
  dot(xx-1,yy-r*.44,r*.35,'#fff',.96,r*.18,-.55)
 }
 g.restore()
}

