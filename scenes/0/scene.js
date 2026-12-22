// Ship attachment coordinates use the source plate's 2172 x 724 pixel space.
function drawShip(g,img,s){
 if(!img?.naturalWidth)return
 const {t=0,boost=0,scan=0,typing=0,bay=0,turn=0}=s
 const tau=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=x=>Math.max(0,Math.min(1,x))
 const cyan='#76faff',white='#f5ffff',gold='#ffb550'
 g.save();g.scale(1000/2172,1000/2172);g.translate(-1086,-362)
 const base=g.globalAlpha
 function dot(x,y,r,c,ry=r,outline=0){
  g.beginPath();g.ellipse(x,y,r,ry,0,0,tau)
  if(outline){g.strokeStyle=c;g.lineWidth=outline;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function line(x,y,X,Y,c,w){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function glow(x,y,r,c,a){
  const grad=g.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,c);grad.addColorStop(.26,c+'91');grad.addColorStop(1,c+'00')
  const alpha=g.globalAlpha;g.globalAlpha=alpha*clamp(a)
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=alpha
 }
 function lamp(x,y,r,c,a){
  glow(x,y,r*6,c,a);dot(x,y,r*(.65+.35*a),a>.6?white:c)
 }
 function plume(x,y,phase){
  // Throat, convergent column, expansion fans, particulate exhaust.
  g.save();g.translate(x,y);g.rotate(-.148-turn*.054)
  const v=.48+.52*boost,osc=.6*sin(14*t+phase)+.4*sin(21.1*t+phase)
  const len=390+boost*1260+typing*65+osc*44
  g.globalCompositeOperation='lighter'
  glow(0,0,240,'#008dff',v+.06)
  glow(-44,0,167,'#008aff',v+.2)
  g.save();g.scale(.67,1);glow(0,0,125,cyan,.87);dot(0,0,96,'#23ceff',96,7)
  for(let j=0;j<24;j++){
   const a=t*.45+tau*j/24
   dot(101*cos(a),101*sin(a),4,white)
  }
  g.restore()
  for(let j=0;j<4;j++){
   const r=[87,68,46,23][j]*(.9+boost*.18),l=len*(1-j*.16)
   const fill=g.createLinearGradient(30,0,-l,0)
   fill.addColorStop(0,[cyan,'#00a1ff','#8dfaff',white][j])
   fill.addColorStop(.36,['#115cff2a','#228aff66','#00e5ff70','#f2ffff8a'][j])
   fill.addColorStop(1,'#1946ff00')
   g.beginPath();g.moveTo(0,r)
   for(let n=0;n<=1;n++){
    const sign=n===0?1:-1
    for(let b=0;b<=42;b++){
     let q=n===0?b/42:1-b/42
     const width=r*(1-.66*q+.09*sin(q*26-t*7+phase))*(1-q**4)
     g.lineTo(-l*q,width*sign+q*9*sin(t*9+q*5+phase))
    }
   }
   g.quadraticCurveTo(32,0,0,r);g.closePath();g.fillStyle=fill;g.fill()
  }
  // A narrow hot sheath softens the luminous interface at the nozzle rim.
  g.save()
  g.scale(.74,1)
  glow(0,0,92,'#13d6ff',.95);glow(0,0,69,'#a8ffff',.98)
  g.restore()
  if(boost>.03){
   for(let j=1;j<5;j++){
    const q=.14*j
    g.save();g.translate(-len*q,0);g.scale(2.6,.83)
    glow(0,0,54,'#007aff',boost*(1-q));g.restore()
   }
  }
  for(let j=0;j<18;j++){
   const q=(t*(.52+boost*.57)+j*.618)%1,a=-q*len,b=sin(j*7.32)*(52+q*48)
   g.globalAlpha=base*(1-q)**2*.66
   line(a,b,a-16-q*37,b,cyan,1+j%3)
  }
  g.restore()
 }
 g.drawImage(img,0,0,2172,724)
 plume(104,282,0);plume(119,550,1.91)
 // Side hatch with mechanically phased seals and split sliding leaves.
 const open=clamp((bay-.13)/.87),h=clamp(bay*8)
 g.save();g.translate(1308,292);g.rotate(.067);g.scale(.66,1)
 if(bay>.001){
  dot(0,0,73,'#071a25');dot(0,0,62,'#4f7992',62,4)
  g.save();g.beginPath();g.arc(0,0,64,0,tau);g.clip()
  glow(-12,2,68,'#329bda',.95);dot(-14,3,38,'#122b3d')
  for(let j=-1;j<2;j++)line(-39,j*15,21,j*15,'#5bbed6',4)
  g.rotate(h*.48)
  for(const d of [-1,1]){
   const u=d*open*69
   const grad=g.createLinearGradient(-54,-15,54,14)
   grad.addColorStop(0,'#614127');grad.addColorStop(.5,'#d9af7d');grad.addColorStop(1,'#674331')
   g.fillStyle=grad;g.fillRect(u,-64,d*66,128)
   line(u,-61,u,61,cyan,4);line(u+d*12,-62,u+d*12,62,'#331b15',2)
   for(let j=-1;j<=1;j++)line(u+d*13,j*33,u+d*64,j*33,'#372f24',3)
  }
  g.restore()
 }
 for(let j=0;j<8;j++){
  let a=tau*j/8+h*.45
  dot(cos(a)*74,sin(a)*74,4,bay>.05?cyan:gold)
 }
 g.restore()
 // Radar folded along the dorsal spine. Hydraulic arm raises and tracks a return.
 const demand=clamp(Math.max(scan,typing*.64))
 if(demand>.002){
  g.save();g.translate(1155,100)
  const angle=-.06-demand*1.36
  const u=cos(angle)*89,v=sin(angle)*89
  line(0,0,u,v,'#081221',18);line(0,-3,u,v-3,'#99b6c7',7)
  line(35,4,u*.67,v*.67,'#eb9242',5)
  dot(0,0,11,'#132231');dot(0,-2,7,'#adbbbf')
  g.translate(u,v);g.rotate(-.18+.28*sin(t*2.6))
  const r=13+39*demand,depth=9+15*demand
  g.fillStyle='#223346';g.beginPath();g.moveTo(5,-r);g.quadraticCurveTo(-2*depth,0,5,r)
  g.quadraticCurveTo(-depth,0,5,-r);g.fill()
  dot(5,0,depth*.58,'#375370',r);dot(5,0,depth*.58,'#dfcbb1',r,4)
  for(const side of [-1,1])line(5,side*r,28,0,'#aeccdf',3)
  lamp(29,0,6,cyan,demand)
  g.restore()
 }
 // Lights sit on the existing gunwale portholes and bridge panes.
 g.globalCompositeOperation='lighter'
 const windows=[[1093,299],[1107,297],[1127,295],[1144,292],[1154,290],[1388,225],[1400,223],[1413,222],[1427,220],[1503,217],[1514,215],[1528,213]]
 for(let j=0;j<windows.length;j++){
  const [a,b]=windows[j],pulse=(.5+.5*cos(t*9-j*.63))**4*typing
  glow(a,b,27,typing>.05?cyan:gold,.14+pulse)
  if(pulse>.22)dot(a,b,5,white,3.5)
 }
 for(let j=0;j<5;j++){
  const z=typing*(.54+.46*sin(t*8+j*2))
  if(z>.01)glow(1700+j*28,126+j*2,42,cyan,z*.77)
 }
 const flash=(t%2.8),blink=Math.max(0,1-Math.abs(flash-.13)*14,1-Math.abs(flash-.35)*14)
 lamp(200,49,6,'#ff3422',.16+blink*.84);lamp(399,698,7,'#ff5820',.24+.76*blink)
 lamp(1262,21,6,cyan,.45+.45*sin(t*3));lamp(2147,95,7,gold,.5+.46*sin(t*3.2))
 if(scan>.01){
  const k=(t*.85)%1
  glow(1785,124,135,cyan,.6*scan)
  glow(2140,95,118,cyan,scan)
  for(let j=0;j<3;j++){
   const p=(k+j/3)%1;g.globalAlpha=base*scan*(1-p)
   g.beginPath();g.arc(2140,95,27+p*290,-.71,.41);g.strokeStyle=cyan;g.lineWidth=5;g.stroke()
  }
 }
 for(const [a,b,d] of [[1801,236,1],[1009,449,1],[1500,110,-1],[552,113,-1]]){
  const power=clamp(turn*d*(a>1300?1:-1)*1.8)
  if(power<.03)continue
  g.globalAlpha=base*power;glow(a,b,45,cyan,.88)
  let length=d*(48+7*sin(t*19+a))*power
  let grad=g.createLinearGradient(a,b,a,b+length)
  grad.addColorStop(0,white);grad.addColorStop(.36,cyan);grad.addColorStop(1,'#47caff00')
  g.beginPath();g.moveTo(a-6,b);g.lineTo(a+6,b);g.lineTo(a+14,b+length*1.66);g.lineTo(a-18,b+length*1.66);g.fillStyle=grad;g.fill()
 }
 g.restore()
}

// Four photographed-style poses on a transparent 2 x 2 sheet, plus rigid joint passes.
// Coordinates below are in native 627 px cells. Torso and service-line socket align per pose.
function drawEva(g,img,s){
 if(!img||!img.naturalWidth)return
 const {t=0,wave=0,typing=0,weld=0,thrust=0,lookX=0,lookY=0}=s
 const pose=weld>.055?3:wave>.04?1:typing>.06?2:0
 const [ox,oy,vx,vy,bx,by]=[
  [320,302,322,55,202,95],[321,302,322,55,205,95],
  [319,306,351,83,225,83],[335,300,387,89,242,71]
 ][pose]
 const sx=pose%2*627,sy=pose>1?627:0,A=g.globalAlpha,pi=Math.PI
 const draw=()=>g.drawImage(img,sx,sy,627,619,0,0,627,619)
 function lamp(x,y,r,c,a){
  const z=g.createRadialGradient(x,y,0,x,y,r)
  z.addColorStop(0,'#ffffff');z.addColorStop(.14,c);z.addColorStop(1,c+'00')
  g.fillStyle=z;g.globalAlpha=A*a;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=A
 }
 function line(x,y,x2,y2,c,w){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()
 }
 g.save()
 g.imageSmoothingQuality="high";g.scale(.5,.5);g.translate(-ox,-oy)
 // Nitrogen jets on the life-support rig, strongest during EVA transit.
 if(thrust>.015){
  g.save();g.globalCompositeOperation='lighter'
  const x=[186,186,193,192][pose],y=[130,130,141,127][pose]
  for(let k=0;k<2;k++){
   g.save();g.translate(x+18*k,y+86*k);g.rotate(k?-.58:-.15)
   const reach=32+thrust*(116+12*Math.cos(55*t+k))
   const plasma=g.createLinearGradient(0,0,-reach,0)
   plasma.addColorStop(0,'#edffff');plasma.addColorStop(.22,'#54dcffb3');plasma.addColorStop(1,'#0076d500')
   g.fillStyle=plasma;g.globalAlpha=A*thrust
   g.beginPath();g.moveTo(2,-5);g.lineTo(-reach,-22);g.lineTo(-reach,22);g.lineTo(2,5);g.fill()
   lamp(0,0,29,'#53cbff',thrust);g.restore()
  }
  g.restore()
 }
 // Split the waving arm at the mechanical coupler, preserving a dark sealed elbow.
 if(pose===1){
  const arm=new Path2D('M410 0 H627 V235 H433 L409 185 L419 146 L409 110 Z')
  g.save();g.beginPath();g.rect(0,0,627,627);g.clip();const rest=new Path2D(arm);rest.rect(0,0,627,627);g.clip(rest,'evenodd');draw();g.restore()
  const seal=g.createLinearGradient(405,152,429,186);seal.addColorStop(0,'#b5ada9');seal.addColorStop(.33,'#524841');seal.addColorStop(.6,'#302726');seal.addColorStop(1,'#bf7041');g.fillStyle=seal;g.beginPath();g.ellipse(422,170,29,27,0,0,pi*2);g.fill()
  g.save();g.translate(422,170);g.rotate(.236*Math.sin(t*8.6)*Math.min(1,wave*3)+.055*lookX);g.translate(-422,-170)
  g.clip(arm);draw();g.restore()
 }else draw()
 g.globalCompositeOperation='screen'
 // Environment glints move across the spherical visor with the pointer.
 g.save();g.beginPath();g.ellipse(vx,vy,40,34,.35,0,pi*2);g.clip()
 const x=vx+16+9*lookX+6*Math.sin(.94*t),y=vy-10+6*lookY
 lamp(x,y,19,'#ffa755',.74)
 line(x-15,y,x+15,y,'#ffcd8688',1.5)
 if(pose===2||pose===3){
  const q=pose===2?typing:weld
  lamp(vx+8,vy+29,54,'#26cdff',q*(.53+.21*Math.sin(t*(pose===2?6:57))))
  for(let n=0;n<3;n++)line(vx-16,vy+10+n*4,vx-7+6*Math.sin(n+t*4),vy+13+n*4,'#8bdcffab',2)
 }
 g.restore()
 lamp(bx,by,37,'#27dfff',.34+.19*Math.cos(t*3))
 if(pose<2){
  for(let j=0;j<3;j++)lamp(344+6*j,163,5,'#4dfaff',.35+.33*Math.sin(t*5-j*1.4))
 }else if(pose===2){
  // Reader status lights and blue spill onto both gloves.
  lamp(330,156,61,'#2bc9ff',typing*(.53+.25*Math.sin(9*t)))
  for(let j=0;j<4;j++)line(366+j*10,157,372+j*10,157,j<1+Math.floor(t*7)%4?'#a9ffff':'#215a7a',3)
  lamp(365+38*((t*1.4)%1),157,14,'#44e8ff',typing*.83)
 }else{
  const X=543,Y=242
  const power=Math.min(1,weld*3)*(.84+.12*Math.sin(t*54))
  lamp(436,240,122,'#61c6ff',power*.36)
  lamp(X,Y,80,'#47baff',power);lamp(X,Y,27,'#d0ffff',power)
  g.globalAlpha=A*power
  for(let j=0;j<25;j++){
   const age=(t*(1.4+(j%5)*.3)+j*.618034)%1
   const a=1.2+Math.sin(j*377.44)*1.95
   const r=age*(56+57*Math.sin(344.21*j)**2)
   const dx=Math.cos(a),dy=Math.sin(a),len=(1-age)*13
   g.globalAlpha=A*power*(1-age)
   line(X+r*dx,Y+r*dy,X+(r+len)*dx,Y+(r+len)*dy,j%3?'#ffd183':'#fff9ef',1.8+j%3)
  }
 }
 g.restore()
}


const phCSS=`
[data-voyages-host]{isolation:isolate;background:#050b17!important}
[data-voyages-open] [data-slot="composer-bounds"]{background:transparent!important}
[data-voyages-open] [data-slot="composer-dock"]::before{background:none!important}
[data-voyages-open] .discovery-landing-greeting{display:none!important}
[data-voyages-open] [data-slot="composer-root"]:not([data-popped-out]){box-shadow:0 0 0 1px #78dffe8c,0 0 30px #3ebdf425,0 16px 50px #030817a3!important}
.ph-stage{position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none!important;user-select:none;background:#050b17;display:none}
[data-voyages-open] .ph-stage{display:block}
.ph-stage canvas,.ph-stage img{position:absolute;pointer-events:none!important;display:block;width:100%;height:100%;max-width:none;inset:0}
.ph-stage img{object-fit:cover;object-position:76% 80%}
[data-voyages-hover]{cursor:pointer}
`
const phCache={}
function phImage(k){
 if(!phCache[k]){const img=new Image();img.src=phArt[k];phCache[k]=img}
 return phCache[k]
}
function phMount(host,prefs){
 const root=document.createElement('div'),canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 const fallback=new Image();fallback.src=prefs.world?phArt.b:phArt.a;fallback.alt=''
 root.className='ph-stage';root.setAttribute('aria-hidden','true');root.append(fallback,canvas)
 host.setAttribute('data-voyages-host','');host.prepend(root)
 const images=['a','b','ring','fire','ship','eva'].map(phImage)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const {min,max,sin,cos,abs,pow,PI,hypot,exp}=Math,TAU=PI*2
 const sat=v=>min(1,max(0,v)),ease=v=>sat(v)**2*(3-2*sat(v)),lerp=(a,b,k)=>a+(b-a)*k
 const envelope=(age,d,r=.3)=>ease(age/r)*ease((d-age)/r)
 const parked=()=>!!host.closest('[data-pane-hidden]')
 let alive=true,visible=true,open=false,still=false,raf=0,layout=0,last=0,t=0,seed=281,ready=false
 let W,H,D,S,L,C,U,F,input,area,points={},mx=0,my=0,px=0,py=0,hover='',entered=0,over=false
 let drag=null,floatX=0,floatY=0,speedX=0,speedY=0,freed=-50,down=null
 let world=prefs.world||0,jump=-50,changed=true,flight=-50,scan=-50,flare=-50,wave=-50,repair=-50,typing=-50,burst=-50,visits=0,taps=0,lastSweep=-30,hits=[],swarm=[],lastClick=-1
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const stars=Array.from({length:320},()=>[rand(),rand(),rand(),rand()*TAU])
 const cells=Array.from({length:16},()=>({at:-20,dir:1}))
 const white='#f4fcff',ice='#87ebff',amber='#ffc17a'
 function circle(x,y,r,c,a=1,weight=0,ry=r,rotation=0){
  if(r<=0||ry<=0||a<=0)return
  g.globalAlpha=sat(a);g.beginPath();g.ellipse(x,y,r,ry,rotation,0,TAU)
  if(weight){g.strokeStyle=c;g.lineWidth=weight;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function line(x,y,X,Y,c,a=1,d=1){
  g.globalAlpha=sat(a);g.strokeStyle=c;g.lineWidth=d;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
 }
 function glow(x,y,r,c,a){
  if(r<=0||a<=0)return
  const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c+'00')
  g.globalAlpha=sat(a);g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function label(str,x,y,size,color=white,a=1,align='left',font='Consolas,monospace'){
  g.globalAlpha=sat(a);g.fillStyle=color;g.textAlign=align;g.textBaseline='middle'
  g.font='600 '+size+'px '+font;g.fillText(str,x,y)
 }
 function asset(img,x,y,w,h,a=1){
  if(!img.naturalWidth||a<=0)return
  g.globalAlpha=sat(a);g.drawImage(img,x-w/2,y-h/2,w,h)
 }
 function setWorld(value){
  world=value;prefs.world=value;prefs.save?.('world',value)
  fallback.src=world?phArt.b:phArt.a
 }
 function geometry(){
  const tall=W<H*.94
  const roof=min(S,H*.61)
  const shipW=min(W*(tall?.55:.429),roof*1.62,850)
  const shipX=W*(tall?.692:.674)+px*W*.012+sin(t*.36)*U*6
  const shipY=roof*(tall?.385:.45)+py*U*6+sin(t*.69)*U*5
  const planetW=min(W*(tall?.415:.307),roof*1.08,600)
  const planetX=W*(tall?.215:.17)-px*4*U,planetY=roof*(tall?.28:.398)+sin(t*.11)*3
  const A=min(W*.20,roof*.39,204)
  const age=t-repair,approach=ease(age/1.35)*ease((5-age)/1.4)
  let ex=lerp(W*(tall?.293:.35)+U*10*sin(t*.82),shipX+shipW*.102-A*.35,approach)
  let ey=lerp(roof-A*.59-13*U+5*U*sin(t*1.18),shipY-shipW*.033+A*.10,approach)
  ex+=floatX;ey+=floatY
  const travel=ease((t-jump)/1.12)*ease((4.65-(t-jump))/1.1)
  ex=lerp(ex,shipX+shipW*.102,travel);ey=lerp(ey,shipY-shipW*.033,travel)
  const jumpX=W-max(78,104*U),jumpY=S>H*.69?S-max(39,44*U):H-max(32,48*U)
  const sunX=W*(world?.885:.795),sunY=H*(world?.695:.675)
  return {shipX,shipY,shipW,planetX,planetY,planetW,A,ex,ey,approach,travel,jumpX,jumpY,sunX,sunY,tall}
 }
 function hit(x,y){
  const {shipX,shipY,shipW,planetX,planetY,planetW,A,ex,ey,jumpX,jumpY,sunX,sunY}=geometry()
  if(abs(x-jumpX)<max(66,77*U)&&abs(y-jumpY)<max(24,23*U))return 'jump'
  if(t-repair<4.9&&abs(x-shipX)<shipW*.115&&abs(y-shipY)<shipW*.12)return 'ship'
  if(hypot(x-ex,y-ey)<max(24,A*.48))return 'eva'
  if(hypot((x-planetX)*.63,y-planetY)<planetW*.275)return 'planet'
  if(abs(x-shipX)<shipW*.5&&abs(y-shipY+(x-shipX)*.17)<max(22,.145*shipW))return 'ship'
  if(abs(y-S+6)<19&&x>L&&x<L+C)return 'rail'
  if(hypot(x-sunX,y-sunY)<max(38,U*63))return 'sun'
  if(y>H*.65)return 'surface'
  return 'sky'
 }
 function selectable(e){return !e.target.closest('button,a,input,select,textarea,[role="button"],[role="menu"],[data-slot="composer-root"],[contenteditable]')}
 function move(e){
  if(!open||still||prefs.level==='ambient'||!area)return
  const old=mx;mx=e.clientX-area.left;my=e.clientY-area.top;over=true
  if(down&&down.id===e.pointerId&&hypot(mx-down.x,my-down.y)>6){
   if(!drag){repair=wave=-50;drag={}}
   drag.x=mx-down.x+down.ox;drag.y=my-down.y+down.oy
   return
  }
  const h=selectable(e)?hit(mx,my):''
  if(h!==hover){entered=t;hover=h;host.toggleAttribute('data-voyages-hover',!!h&&h!=='sky')}
  if(abs(my-(S-6))<23&&mx>=L-8&&mx<L+C+8){
   if(t-lastSweep>2.4)hits=[]
   lastSweep=t
   cells.forEach((c,n)=>{
    const x=L+C*(.06+.88*n/15)
    if(abs(mx-x)<max(21,C*.055)&&t-c.at>.3){
     c.at=t;c.dir=old>mx?-1:1;if(!hits.includes(n))hits.push(n)
    }
   })
   if(hits.length>=13&&t-burst>3){burst=t;hits=[];flight=t}
  }
 }
 function leave(){if(drag)freed=t;down=drag=null;over=false;hover='';host.removeAttribute('data-voyages-hover')}
 function action(h){
  if(!open||!ready)return
  if(h==='jump'&&(reduced.matches||prefs.paused)){
   jump=-50;changed=true;lastClick=-1;setWorld(1-world);refresh();return
  }
  if(t-jump<4.7||t-lastClick<.12)return
  if(h==='jump'){
   floatX=floatY=speedX=speedY=0;drag=down=null
   jump=t;changed=false;flight=scan=flare=repair=wave=-50;swarm=[];hits=[];leave()
  }else if(!still&&prefs.level!=='ambient'){
   if(h==='eva'){
    if(taps++%2===0){wave=t;repair=-50}else{repair=t;wave=-50}
   }else if(h==='ship')flight=t
   else if(h==='planet')scan=t
   else if(h==='sun')flare=t
   else if(h==='rail')return
   else {swarm.push({x:mx,y:my,b:t,land:h==='surface'});if(swarm.length>6)swarm.shift()}
  }
  lastClick=t
 }
 function endDrag(e){
  if(!down||down.id!==e.pointerId)return
  if(!drag&&e.type==='pointerup'&&t-down.at<1.2)action('eva')
  if(drag)freed=t
  down=drag=null
 }
 function click(e){
  if(e.button!==0||!open||!selectable(e))return
  const x=e.clientX-area.left,y=e.clientY-area.top;move(e)
  const target=hit(x,y)
  if(target==='eva'&&e.pointerType!=='touch'&&!still&&prefs.level!=='ambient'&&t-jump>4.7){
   down={x,y,at:t,id:e.pointerId,ox:floatX,oy:floatY};return
  }
  action(target)
 }
 function type(e){if(open&&!still&&prefs.level!=='ambient'&&input?.contains(e.target)){typing=t;wave=repair=-50}}
 function measure(){
  layout=0;if(!alive)return
  if(root.parentElement!==host)host.prepend(root)
  const thread=host.querySelector('[data-slot="aui_thread-content"]')
  const empty=thread&&!thread.querySelector(':scope > :not([data-approval-stack],[aria-hidden="true"],.grid.flex-1:empty,.grid.flex-1:has(> [data-chat-empty-host])),[data-stack-count]:not([data-stack-count="0"])')
  const next=host.querySelector('[data-slot="composer-root"]:not([data-popped-out])')
  if(input!==next){if(input)resize.unobserve(input);input=next;if(input)resize.observe(input)}
  const r=input?.getBoundingClientRect()
  open=!!(r?.width&&r?.height&&!host.hasAttribute('data-chat-empty-owned')&&(host.dataset.chatLanding==='true'||empty))
  host.toggleAttribute('data-voyages-open',open)
  if(!open){leave();refresh();return}
  area=root.getBoundingClientRect();W=area.width;H=area.height
  S=r.top-area.top;L=r.left-area.left;C=r.width
  D=min(devicePixelRatio||1,1.55,Math.sqrt(4200000/max(1,W*H)))
  U=max(.68,min(W/1152,H/700,1.5));F=max(10,12*U)
  const w=Math.round(W*D),h=Math.round(H*D)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  g?.setTransform(D,0,0,D,0,0);refresh()
 }
 function schedule(){if(alive&&!layout)layout=requestAnimationFrame(measure)}
 function refresh(){
  cancelAnimationFrame(raf);raf=0
  still=prefs.paused||reduced.matches||document.hidden||!visible||!open||parked()
  root.classList.toggle('ph-still',still)
  if(still)leave()
  if((prefs.paused||reduced.matches)&&t-jump<4.7){if(!changed)setWorld(1-world);changed=true;jump=-50}
  if(open&&visible&&!document.hidden&&!parked()&&ready&&g&&W&&H&&S>0)raf=requestAnimationFrame(frame)
 }
 function frame(now){
  raf=0;if(!alive||!open||!visible||document.hidden)return
  if(!still&&now-last<(prefs.level==='ambient'?65:31)){raf=requestAnimationFrame(frame);return}
  const dt=still?0:min(.07,(now-last)/1000);last=now;t+=dt
  px+=((over?mx/W*2-1:0)-px)*(1-exp(-dt*4))
  py+=((over?my/H*2-1:0)-py)*(1-exp(-dt*4))
  if(dt){
   const a=drag?105:18,b=drag?17:6.2
   speedX+=((min(.315*W,max(-.2*W,drag?.x||0))-floatX)*a-speedX*b)*dt
   speedY+=((min(0,max(-min(H*.19,S*.42),drag?.y||0))-floatY)*a-speedY*b)*dt
   floatX+=speedX*dt;floatY+=speedY*dt
  }
  if(!changed&&t-jump>=2.38){changed=true;setWorld(1-world)}
  paint()
  if(!still)raf=requestAnimationFrame(frame)
 }
 function paint(){
 const {shipX:X,shipY:Y,shipW:B,planetX:P,planetY:Q,planetW:R,A,ex,ey,approach,travel,jumpX:jx,jumpY:jy,sunX:sx,sunY:sy,tall}=geometry()
 const age=t-jump,warp=envelope(age-.95,2.85,1.05),boost=envelope(age-.73,3.22,.64)
 const clock=t-scan,query=envelope(clock,4.8,.6),hot=envelope(t-flare,4,.5),work=envelope(t-typing+.17,2.3,.2)
 const power=envelope(t-burst,3,.38),probe=t-flight,release=envelope(probe,6,.54)
 const waveV=envelope(t-wave,2.35),fix=envelope(t-repair-1.25,2.45)
 const illuminated=world?'#ffaf7d':ice,awake=prefs.level==='alive',hud=prefs.hud
 const panX=px*W*.008,panY=py*H*.006
 points={ship:[X,Y],planet:[P,Q],eva:[ex,ey],jump:[jx,jy],sun:[sx,sy],rail:[L,S-7,C]}
 root.dataset.points=JSON.stringify(points,(k,v)=>typeof v==='number'?Math.round(v):v)
 root.dataset.world=String(world);root.dataset.activity=travel?'jump':fix?'repair':waveV?'wave':work?'typing':query?'scan':hot?'flare':power?'charged':release?'probe':'idle'
 g.save();g.globalAlpha=1;g.fillStyle='#030713';g.fillRect(0,0,W,H)
 const bgW=max(W,1.45*H)*1.024,bgH=H*1.024
 const centerX=W*(world?.885:.795)
 asset(images[world],centerX+(0.5-(world?.885:.795))*bgW+panX,H*.5+panY,bgW,bgH)
 const tint=g.createLinearGradient(0,H*.54,0,H)
 tint.addColorStop(0,'#02091400');tint.addColorStop(.6,'#02091412');tint.addColorStop(1,'#000614bf')
 g.fillStyle=tint;g.fillRect(0,H*.54,W,H*.46)
 glow(P,Q,R*.76,world?'#7e406f':'#295ea1',.16)
 glow(X,Y,B*.67,world?'#693f79':'#20538d',.12)
 for(const [a,b,r,p]of stars){
  const x=a*W+px*r*8,y=b*H*.775+py*r*7
  if(y>H*(.685+.135*(1-a)**2))continue
  const k=(.37+.21*sin(p+t*1.4)+r*.27)
  circle(x,y,(.36+r**4*1.18)*U,p>5?amber:white,k)
  if(r>.951){glow(x,y,U*6,ice,.32);line(x-3*U,y,x+3*U,y,ice,.36)}
 }
 // Orbital parallax. The small moon passes behind and then in front of its primary.
 const orbit=t*.14+.55,ox=P+cos(orbit)*R*.445,oy=Q+sin(orbit)*R*.151-cos(orbit)*R*.092
 function moon(){
  const rad=R*(.023+.005*sin(orbit))
  const shade=g.createRadialGradient(ox+rad*.7,oy+rad*.77,0,ox+rad*.28,oy+rad*.26,rad*.94)
  shade.addColorStop(0,'#fff1ca');shade.addColorStop(.5,'#847e82');shade.addColorStop(.84,'#202238');shade.addColorStop(1,'#111527')
  circle(ox,oy,rad,shade);circle(ox,oy,rad,ice,.25,.7)
 }
 if(sin(orbit)<0)moon()
 asset(images[2+world],P,Q,R,R*860/1600)
 if(sin(orbit)>=0)moon()
 if(hot||hover==='sun'){
  glow(sx,sy,W*.28,'#ff8133',hot*.45+.08)
  for(let i=0;i<11;i++){
   const r=(.12+i*.07)*W,u=(t-flare)*.4+i*.07
   glow(sx-r*.6,sy-r*.22,6+21*i%54,'#ffba73',hot*.14)
   if(hot)circle(sx,sy,r*u*.6,amber,hot*.23,1,r*u*.16,-.07)
  }
  const flareBeam=g.createLinearGradient(sx-W*.44,sy,sx+W*.44,sy)
  flareBeam.addColorStop(0,'#ffcc8000');flareBeam.addColorStop(.5,'#fff2b0');flareBeam.addColorStop(1,'#ffcc8000')
  line(sx-W*.44,sy,sx+W*.44,sy,flareBeam,hot*.9,2.8)
 }
 // Aurora ribbons track the horizon when the star is excited.
 if(hot)for(let i=0;i<170;i++){
  const x=W*i/170,z=(x-centerX-panX)/bgW
  const y=H*((world?.692:.667)+z*z*.28)+panY
  const h=(18+58*(.5+.5*sin(i*.084+t*2))**2+8*sin(i*.54+t))*U*hot
  const f=g.createLinearGradient(x,y,x,y-h);f.addColorStop(0,world?'#ff3369':'#48ffcd');f.addColorStop(1,'#268aff00')
  line(x,y,x+sin(t+i*.07)*h*.2,y-h,f,.41*hot,W/165)
 }
 // A captured target has a moving sweep, telemetry and one short return pulse.
 if(query||hover==='planet'&&hud){
  const k=query||ease((t-entered)*3)*.45
  for(let i=0;i<64;i++){
   const a=i/64*TAU,r=R*.251,len=i%4===0?7:3
   line(P+cos(a)*r,Q+sin(a)*r,P+cos(a)*(r+len),Q+sin(a)*(r+len),ice,.75*k,1)
  }
  if(query){
   g.save();g.beginPath();g.arc(P,Q,R*.21,0,TAU);g.clip()
   const y=Q+R*.21*sin(clock*2.4-1.57)
   for(let i=0;i<11;i++)line(P-R*.22,y-i*2,P+R*.22,y-i*2,ice,.32*query*(1-i/11),2)
   g.restore()
  }
  if(hud&&W>520)label(world?'KHEPRI    /   BASALT':'NEREID    /   WATER ICE',P,Q+R*.28+F,F*.9,ice,k,'center')
 }
 // Interactive star and surface events.
 if(awake&&world){
   // Slower ejecta leave parabolic trails in the low gravity of Cinder.
   for(let i=0;i<46;i++){
    const [a,b,r,p]=stars[i],u=(a+t*(.23+r*.14))%1
    const ox=W*(i%2?.13:.65),oy=H*(i%2?.89:.827)
    const x=ox+U*(b-.5)*146*u,y=oy-U*(28+95*r)*4*u*(1-u)
    glow(x,y,5*U,'#ff5b17',sin(u*PI)*.73)
    line(x,y,x-U*(b-.5)*3,y+U*(1-2*u)*8,amber,sin(u*PI),1.4)
   }
  }else if(awake){
   // A tiny orbital tug and its spaced convoy drift over the limb.
   for(let i=0;i<3;i++){
    const u=(t*.023+.21-i*.023)%1,x=u*W,y=H*(.682-.096*sin(u*2.65))+i*U*6
    const trail=g.createLinearGradient(x-42*U,y+4,x,y)
    trail.addColorStop(0,'#4ecaff00');trail.addColorStop(1,ice)
    line(x-42*U,y+4,x,y,trail,.75,1.25*U)
    circle(x,y,i?3*U:5*U,white,.8,0,U,-.09)
    glow(x,y,10*U,ice,.54+.35*cos(t*4+i))
   }
  }
 if(awake&&t>9&&t%18<.09&&t-lastClick>5&&!swarm.length)swarm.push({x:W*.53,y:H*.29,b:t,land:false})
 swarm=swarm.filter(e=>t-e.b<2.65)
 for(const e of swarm){
  const u=(t-e.b)/2.65
  if(e.land){
   for(let k=0;k<4;k++){const v=u-k*.105;if(v>=0)circle(e.x,e.y,v*W*.24,illuminated,(1-v)*.87,1.6,v*W*.046,-.04)}
   line(e.x,e.y,e.x,e.y-U*70*sin(u*PI),white,.7*(1-u))
   glow(e.x,e.y,32*U,ice,1-u)
  }else{
   for(let k=0;k<7;k++){
    const f=sat(u*1.64-k*.06),x=e.x-W*(1-f)**2*.39+k*3,y=e.y-H*(1-f)**2*(.26+.023*k)
    line(x,y,x-50*(1-f),y-27*(1-f),k%2?ice:white,sin(f*PI),1.6)
    glow(x,y,10,white,sin(f*PI))
   }
   if(u>.59)circle(e.x,e.y,(u-.59)*W*.13,ice,(1-u)*1.9,1.5)
  }
 }
 // Route and twin mapping instruments unfold on separate arcs.
 if(release)for(const sign of [-1,1]){
  const k=ease(probe/1.65)*ease((6-probe)/1.3)
  const endX=W*(sign===1?.835:.185),endY=H*(sign===1?.725:.775)
  const x=lerp(X+B*.102,endX,k)+sign*(U*46*sin(probe*1.8)*k+W*.23*sin(PI*k))
  const y=lerp(Y,endY,k*k)+U*14*cos(probe*2.7)*k
  const sc=U*release*(.65+.35*k)
  g.save();g.translate(x,y);g.scale(sc,sc);g.rotate(sign*.22*sin(probe*2.2))
  if(k>.88){
   const w=(probe*1.22)%1
   g.beginPath();g.moveTo(0,0);g.lineTo(-38,45);g.lineTo(38,45);g.closePath()
   g.fillStyle=ice;g.globalAlpha=.08;g.fill()
   circle(0,46,8+w*40,ice,1-w,1,3+w*8)
  }
  line(-21,0,21,0,white,.9,2)
  for(const d of [-1,1])for(let j=0;j<3;j++){
   g.globalAlpha=1;g.fillStyle='#193b70';g.strokeStyle='#84c6de';g.lineWidth=.8
   g.fillRect(d*(6+j*5),-5,d*4.7,10);g.strokeRect(d*(6+j*5),-5,d*4.7,10)
  }
  circle(0,0,6,'#ccd4d4');circle(1,-1,4,'#213755');glow(0,4,9,ice,.96)
  g.restore()
 }
 // Physical service tether, metal insulation and moving signals.
 const tx=X+B*.102,ty=Y-B*.033,dx=ex-A*.13,dy=ey-A*.04
 const cable=(c,l,a)=>{
  g.beginPath();g.moveTo(tx,ty)
  g.bezierCurveTo(tx-B*.06,ty+U*95*(1-travel),dx-U*96*(1-approach),dy+U*(68+sin(t*.95)*13)*(1-travel),dx,dy)
  g.strokeStyle=c;g.lineWidth=l;g.globalAlpha=a;g.stroke()
 }
 cable('#020717',4*U,1-travel);cable('#b9cad2',2*U,.83*(1-travel))
 g.setLineDash([4*U,13*U]);g.lineDashOffset=-t*(work?55:13);cable(work?ice:'#e48439',2.6*U,1-travel);g.setLineDash([])
 g.save();g.translate(X,Y);g.scale(B/1000,B/1000)
 g.globalAlpha=1
 drawShip(g,images[4],{t,boost:max(boost,power*.16),scan:max(query,release,work),typing:work,bay:max(travel,approach,release),turn:px})
 g.restore()
 const size=A*(1-.91*travel)/300
 g.save();g.translate(ex,ey);g.scale(size,size)
 g.rotate((1-approach)*(.06*sin(t*1.15)-.07+px*.06))
 g.globalAlpha=1-travel
 drawEva(g,images[5],{t,wave:waveV,typing:work,weld:fix,thrust:max(4*approach*(1-approach),4*travel*(1-travel),sat(hypot(speedX,speedY)/110),.18),lookX:px,lookY:py})
 g.restore()
 if(hud&&(work||fix||waveV)&&W>560){
  if(fix){
   const yy=ey+A*.59
   label('ARC WELD',ex,yy,F,ice,fix,'center')
  }else{
  const description=fix?'ARC WELD':waveV?'EVA  /  01':'LINK ACTIVE'
  label(description,ex-A*.37,ey-A*.16,F,ice,1,'right')
  line(ex-A*.37,ey-A*.04,ex-A*.23,ey-A*.04,ice,.8)
  }
 }
 if(hud&&W>600&&(hover==='ship'||work||release)){
  const a=work||release||ease((t-entered-.15)*3)
  const dx=X+B*.19,dy=Y-B*.126
  if(dy<76+38*U){
   label(work?'DIAGNOSTICS':release?'PROBES  /  02':'SV–07  /  SURVEY',X+B*.2,Y+B*.12,F,ice,a,'center')
  }else{
  line(dx,dy,dx+B*.054,dy-22*U,ice,a);line(dx+B*.054,dy-22*U,dx+B*.23,dy-22*U,ice,a)
  circle(dx,dy,3*U,white,a)
  label(work?'DIAGNOSTICS':release?'PROBES  /  02':'SV–07  /  SURVEY',dx+B*.054,dy-32*U,F,ice,a)
  }
 }
 // The composer is a charging rail. Each cell is displaced by a sweep.
 for(let i=0;i<cells.length;i++){
  const c=cells[i],x=L+C*(.06+.88*i/15),y=S-6*U,u=t-c.at,v=sat(u/.86),z=sin(PI*v)
  const chase=awake&&!still?.84*exp(-(((t*5.7)%34-i-1)**2)/2.35):0
  const lit=max(chase,1-ease(u/2.5),power,work*(.5+.5*cos(t*11-i*.74)),.15)
  const xx=x+sin(v*TAU)*z*c.dir*15*U,yy=y-z*(17+i%3*6)*U
  g.save();g.translate(xx,yy);g.rotate(z*c.dir*2.1)
  const w=min(C*.037,23*U)
  g.globalAlpha=.8;g.fillStyle='#101a2b';g.fillRect(-w/2,-3*U,w,5*U)
  g.strokeStyle='#6593ab';g.lineWidth=.65;g.strokeRect(-w/2,-3*U,w,5*U)
  line(-w*.37,-U,w*.37,-U,lit>.6?white:illuminated,lit+.24,2*U)
  glow(0,0,w*.93,illuminated,lit*.42);g.restore()
 }
 if(warp){
  const cx=W*.55,cy=H*.42
  g.globalAlpha=warp;g.fillStyle='#020615';g.fillRect(0,0,W,H)
  for(const [a,b,r,p] of stars){
   const f=(t*(1.03+r*.64)+b)%1,d=(.012+f*f*.89)*W,q=d*(1.15+warp*.7)
   const u=cos(a*TAU),v=sin(a*TAU)
   line(cx+d*u,cy+d*v,cx+q*u,cy+q*v,p>4?white:world?'#ff9270':'#55ceff',warp*(1-f*.76),(.5+2*r)*U)
  }
  glow(cx,cy,W*.38,ice,warp*.65)
  glow(cx,cy,W*.15,white,warp)
  g.globalAlpha=exp(-((age-2.38)**2)/.075)*.88;g.fillStyle='#d7f5ff';g.fillRect(0,0,W,H)
 }
 if(hud){
  const xx=max(20,38*U),yy=jy
  // A compact navigation mark and location readout stay off the composer.
  if(W>460&&S<H*.69){
   g.save();g.translate(xx+15*U,yy);g.rotate(-.72)
   circle(0,0,20*U,white,.9,1.3,8*U);circle(0,0,7*U,illuminated,.99);circle(20*U,0,2.6*U,white);g.restore()
   label('PERIHELION',xx+46*U,yy-7*U,F*1.19,white,.98)
   label(world?'02  /  CINDER':'01  /  PELAGOS',xx+46*U,yy+10*U,F*.88,illuminated,.98)
  }
  if(hover&&t-entered>.4&&age>4.7&&W>720&&S<H*.69){
   const tip={rail:'Sweep to charge',planet:'Scan rings',ship:'Deploy probes',eva:taps%2?'Repair hull':'Say hello',sun:'Wake the aurora',surface:'Drop beacon',sky:'Call a meteor',jump:'Change orbit'}[hover]
   label(tip,W*.5,yy,F*1.12,white,ease((t-entered-.4)*4),'center','"Segoe UI",sans-serif')
  }
 }
 {
  g.save();g.translate(jx,jy);const f=max(1,U),w=71*f,h=19*f
  g.beginPath();g.roundRect(-w,-h,2*w,2*h,7*f);g.globalAlpha=.8;g.fillStyle='#040e20';g.fill()
  g.strokeStyle=hover==='jump'?white:illuminated;g.lineWidth=1.1;g.stroke()
  for(let i=0;i<2;i++){const x=-w+14*f+i*6*f;line(x,-5*f,x+5*f,0,illuminated,1,1.6);line(x+5*f,0,x,5*f,illuminated,1,1.6)}
  label(age<4.7?'IN TRANSIT':world?'JUMP · PELAGOS':'JUMP · CINDER',10*f,0,11.5*f,white,1,'center')
  g.restore()
 }
 g.restore()
}

 const resize=new ResizeObserver(schedule);resize.observe(host)
 const attr=new MutationObserver(schedule);attr.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-chat-landing','data-chat-empty-owned','data-stack-count','data-popped-out']})
 const vis=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()});vis.observe(host)
 const listeners=[[window,'pointerup',endDrag],[window,'pointercancel',endDrag],[host,'input',type],[host,'pointermove',move],[host,'pointerdown',click],[host,'pointerleave',leave],[document,'visibilitychange',schedule],[reduced,'change',schedule],[window,'resize',schedule],[host,'transitionend',schedule]]
 for(const [node,k,fn]of listeners)node.addEventListener(k,fn,{passive:true})
 measure()
 Promise.all(images.map(img=>img.decode())).then(()=>{if(alive){ready=true;measure()}}).catch(()=>{root.dataset.error='art'})
 return {action,refresh,dispose(){
  alive=false;cancelAnimationFrame(raf);cancelAnimationFrame(layout);attr.disconnect();resize.disconnect();vis.disconnect()
  for(const [node,k,fn]of listeners)node.removeEventListener(k,fn)
  leave();root.remove();host.removeAttribute('data-voyages-open');host.removeAttribute('data-voyages-host')
 }}
}

