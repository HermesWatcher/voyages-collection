// Voyages. Only the active scene decodes its artwork.
function voyageMount(host,index,prefs){
 const m=voyageRows[index]
 if(m.id==='perihelion')return phMount(host,prefs)
 const draw=voyageFactories[index](),root=document.createElement('div'),canvas=document.createElement('canvas')
 root.className='ph-stage voyage';root.setAttribute('aria-hidden','true')
 host.setAttribute('data-voyages-host','')
 const images={}
 for(const [k,url]of Object.entries(voyageArt[index])){const im=new Image();im.src=url;im.alt='';images[k]=im}
 root.append(prefs.world?images.b:images.a,canvas);host.prepend(root)
 const g=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const {min,max,abs,hypot,PI}=Math
 const keys=['hero','second','prop','land','sky','typing','sweep','jump','drag']
 const s={images,state:{},points:{},world:prefs.world||0,t:0,dt:0,over:false,mx:0,my:0,hover:'',drag:null,rail:Array(16).fill(0),age:{},last:{}}
 for(const k of keys){s.age[k]=999;s.last[k]=[0,0]}
 const parked=()=>!!host.closest('[data-pane-hidden]')
 let open=false,visible=true,ready=false,alive=true,raf=0,pending=0,previous=0,box,input,press=null,second=false,hovered=0
 const hits=new Set(),cells=Array(16).fill(-10)
 function layout(){
  pending=0;if(!alive)return
  if(!host.contains(root))host.prepend(root)
  const thread=host.querySelector('[data-slot="aui_thread-content"]')
  const empty=thread&&!thread.querySelector(':scope > :not([data-approval-stack],[aria-hidden="true"],.grid.flex-1:empty,.grid.flex-1:has(> [data-chat-empty-host])),[data-stack-count]:not([data-stack-count="0"])')
  const el=host.querySelector('[data-slot="composer-root"]:not([data-popped-out])')
  if(input!==el){if(input)resize.unobserve(input);input=el;if(input)resize.observe(input)}
  const r=input?.getBoundingClientRect()
  open=!!(r?.width&&r?.height&&!host.hasAttribute('data-chat-empty-owned')&&(host.dataset.chatLanding==='true'||empty))
  host.toggleAttribute('data-voyages-open',open)
  if(open){
   box=root.getBoundingClientRect()
   const W=box.width,H=box.height,D=min(devicePixelRatio||1,1.6,Math.sqrt(4200000/max(1,W*H)))
   if(s.still&&(s.W!==W||s.H!==H||s.S!==r.top-box.top||s.C!==r.width||s.L!==r.left-box.left))s.state={}
   Object.assign(s,{W,H,S:r.top-box.top,L:r.left-box.left,C:r.width,U:max(.65,min(1.5,W/1200,H/720))})
   if(canvas.width!==Math.round(W*D)||canvas.height!==Math.round(H*D)){canvas.width=Math.round(W*D);canvas.height=Math.round(H*D)}
   g?.setTransform(D,0,0,D,0,0)
   if(!s.over){s.mx=W/2;s.my=H*.25}
  }
  refresh()
 }
 function schedule(){if(alive&&!pending)pending=requestAnimationFrame(layout)}
 function refresh(){
  cancelAnimationFrame(raf);raf=0
  s.still=!!(prefs.paused||reduced.matches||!visible||!open||document.hidden||parked())
  s.hud=prefs.hud;s.alive=prefs.level==='alive'
  root.classList.toggle('ph-still',s.still)
  if(s.still||prefs.level==='ambient')leave()
  if((prefs.paused||reduced.matches)&&s.age.jump<3.5){if(s.age.jump<1.75)swap();s.age.jump=999}
  if(ready&&open&&visible&&g&&!document.hidden&&!parked()&&s.W&&s.H&&s.S>0)raf=requestAnimationFrame(frame)
 }
 function swap(){s.world=1-s.world;prefs.world=s.world;prefs.save('world',s.world)}
 function hit(x,y){
  const p=s.points
  if(p.jump&&abs(x-p.jump[0])<=p.jump[2]&&abs(y-p.jump[1])<=24*max(1,s.U))return 'jump'
  if(abs(y-s.S+7)<15&&x>=s.L&&x<=s.L+s.C)return 'sweep'
  for(const k of ['hero','prop','land','sky'])if(p[k]&&hypot(x-p[k][0],y-p[k][1])<=p[k][2])return k
  return y>s.H*.65?'land':'sky'
 }
 function can(e){return !e.target.closest('button,a,input,select,textarea,[role="button"],[role="menu"],[data-slot="composer-root"],[contenteditable]')}
 function trigger(k,x,y){
  if(!open||!ready)return
  if(k==='jump'&&(prefs.paused||reduced.matches)){s.age.jump=999;swap();refresh();return}
  if(s.still||s.age.jump<3.5||prefs.level==='ambient'&&k!=='jump')return
  if(k==='hero'){
   if(second)k='second'
   second=!second;s.age.hero=s.age.second=999
  }
  if(k==='jump'){press=s.drag=null;hits.clear()}
  const p=s.points[k==='second'?'hero':k]||[s.W*.5,s.S-8]
  s.last[k]=[x??p[0],y??p[1]];s.age[k]=0
  root.dataset.activity=k
 }
 function move(e){
  if(!open||!box||s.still||prefs.level==='ambient')return
  const x=s.mx=e.clientX-box.left,y=s.my=e.clientY-box.top;s.over=true
  if(press&&e.pointerId===press.id&&hypot(x-press.x,y-press.y)>6){
   s.drag=[max(0,min(s.W,x)),max(0,min(s.H,y))]
   s.age.drag=0;s.last.drag=s.drag;root.dataset.activity='drag';return
  }
  const k=can(e)?hit(x,y):''
  if(s.hover!==k){hovered=s.t;s.hover=k;host.toggleAttribute('data-voyages-hover',!!k&&k!=='sky')}
  if(abs(y-s.S+7)<24&&x>=s.L-6&&x<=s.L+s.C+6){
   if(s.t-max(...cells)>1.8)hits.clear()
   for(let i=0;i<16;i++)if(abs(x-s.L-s.C*(.06+i*.88/15))<=max(15,s.C*.06)){cells[i]=s.t;hits.add(i)}
   if(hits.size>=12&&s.age.sweep>2){trigger('sweep',x,y);hits.clear()}
  }
 }
 function down(e){
  if(!open||!box||e.button!==0||!can(e))return
  const x=e.clientX-box.left,y=e.clientY-box.top,k=hit(x,y)
  if(k==='hero'&&!s.still&&prefs.level!=='ambient'&&e.pointerType!=='touch'){press={x,y,id:e.pointerId};return}
  if(k!=='sweep')trigger(k,x,y)
 }
 function up(e){
  if(press?.id!==e.pointerId)return
  if(!s.drag&&e.type==='pointerup')trigger('hero',press.x,press.y)
  press=s.drag=null
 }
 function leave(){press=s.drag=null;s.over=false;s.hover='';host.removeAttribute('data-voyages-hover')}
 function typing(e){if(input?.contains(e.target))trigger('typing')}
 function frame(now){
  raf=0;if(!alive||!open||!visible||document.hidden)return
  if(!s.still&&now-previous<(prefs.level==='ambient'?65:30)){raf=requestAnimationFrame(frame);return}
  s.dt=s.still?0:min(.075,(now-previous)/1000);previous=now;s.t+=s.dt
  const was=s.age.jump
  for(const k of keys)s.age[k]+=s.dt
  if(was<1.75&&s.age.jump>=1.75)swap()
  s.jump=max(0,1-abs(s.age.jump-1.75)/1.75)
  for(let i=0;i<16;i++)s.rail[i]=max(0,1-(s.t-cells[i])/1.25)
  const {W,H,S,U}=s
  const bg=s.world?images.b:images.a,ratio=max(W/bg.naturalWidth,H/bg.naturalHeight)
  const w=bg.naturalWidth*ratio,h=bg.naturalHeight*ratio,[u,v]=m.align||[.5,.75]
  g.save();g.drawImage(bg,(W-w)*u,(H-h)*v,w,h)
  g.save();draw(g,s);g.restore()
  const f=max(.91,U),jw=min(78*f,W*.245),jx=W-jw-18*U,jy=S>H*.69?S-43*f:H-42*f
  s.points.jump=[jx,jy,jw];s.points.rail=[s.L,S-7,s.C]
  const [base,card,accent,dim]=m.tones
  if(s.jump>0){
   const alpha=min(1,Math.pow(s.jump,3)*1.45)
   const fade=g.createRadialGradient(W*.5,H*.45,0,W*.5,H*.45,W*.72)
   fade.addColorStop(0,card);fade.addColorStop(1,base)
   g.globalAlpha=alpha;g.fillStyle=fade;g.fillRect(0,0,W,H);g.globalAlpha=1
  }
  g.textBaseline='middle';g.textAlign='center'
  function panel(x,y,r,h){
   g.beginPath();g.roundRect(x-r,y-h,r*2,h*2,8*f);g.fillStyle=base+'e6';g.fill()
  }
  panel(jx,jy,jw,18*f);g.strokeStyle=s.hover==='jump'?'white':accent;g.stroke()
  g.font='600 '+12*f+'px "Segoe UI",sans-serif';g.fillStyle='#ffffff'
  g.fillText('››   '+m.worlds[1-s.world].toUpperCase(),jx,jy,jw*1.78)
  if(s.hud&&S<H*.69){
   const x=22*U
   g.textAlign='left';g.shadowColor='#000';g.shadowBlur=5;g.fillStyle='white'
   g.font='600 '+16*f+'px "Segoe UI",sans-serif'
   g.fillText(m.name,x,jy-8*f,W*.42)
   g.font='bold '+11*f+'px Consolas,monospace'
   g.fillStyle=dim;g.fillText('0'+(s.world+1)+'  /  '+m.worlds[s.world].toUpperCase(),x,jy+10*f,W*.42)
   if(s.hover&&s.t-hovered>.3&&W>690){
    const text=m.actions[s.hover==='hero'&&second?'second':s.hover]
    g.font='600 '+13*f+'px "Segoe UI",sans-serif';g.textAlign='center'
    if(text){panel(W/2,jy,min(W*.22,g.measureText(text).width*.5+15),15*f);g.fillStyle='white';g.fillText(text,W/2,jy,W*.42-10)}
   }
  }
  g.restore()
  root.dataset.world=s.world;root.dataset.points=JSON.stringify(s.points,(k,v)=>typeof v==='number'?Math.round(v):v)
  if(!s.still)raf=requestAnimationFrame(frame)
 }
 const resize=new ResizeObserver(schedule);resize.observe(host)
 const obs=new MutationObserver(schedule);obs.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-chat-landing','data-chat-empty-owned','data-stack-count','data-popped-out']})
 const vis=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()});vis.observe(host)
 const listeners=[[host,'pointermove',move],[host,'pointerdown',down],[host,'pointerleave',leave],[window,'pointerup',up],[window,'pointercancel',up],[host,'input',typing],[window,'resize',schedule],[document,'visibilitychange',schedule],[reduced,'change',schedule],[host,'transitionend',schedule]]
 for(const [el,k,fn] of listeners)el.addEventListener(k,fn,{passive:true})
 layout()
 Promise.all(Object.values(images).map(im=>im.decode())).then(()=>{if(alive){ready=true;layout()}}).catch(()=>{root.dataset.error='art'})
 return {refresh,action:trigger,dispose(){
  alive=false;cancelAnimationFrame(raf);cancelAnimationFrame(pending);obs.disconnect();resize.disconnect();vis.disconnect()
  for(const [el,k,fn] of listeners)el.removeEventListener(k,fn)
  leave();root.remove();host.removeAttribute('data-voyages-host');host.removeAttribute('data-voyages-open')
 }}
}
