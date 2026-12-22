export default {
 id:'voyages-collection',name:'Voyages Collection',
 register(ctx){
  const html=document.documentElement,style=document.createElement('style'),mounted=new Map()
  const storage=ctx.storage
  let active=-1,task=0,prefs
  style.textContent=phCSS
  function sync(){
   task=0
   for(const [el,v]of mounted)if(!el.isConnected||!el.matches('[data-chat-surface]')){v.dispose();mounted.delete(el)}
   if(active!==-1)for(const el of document.querySelectorAll('[data-chat-surface]'))if(!mounted.has(el))mounted.set(el,voyageMount(el,active,prefs))
  }
  const observer=new MutationObserver(records=>{
   // Desktop keeps inactive tabs mounted. Stop drawing while a scene is behind one.
   if(records.some(r=>r.attributeName==='data-pane-hidden'))for(const m of mounted.values())m.refresh()
   if(!task&&records.some(r=>r.attributeName==='data-chat-surface'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches('[data-chat-surface]')||n.querySelector('[data-chat-surface]')))))task=requestAnimationFrame(sync)
  })
  function clear(){observer.disconnect();cancelAnimationFrame(task);task=0;for(const v of mounted.values())v.dispose();mounted.clear();style.remove()}
  function choose(){
   const s=html.dataset.hermesTheme||'',i=voyageRows.findIndex(row=>s==='hw-voyages-'+row.id||s.startsWith('hw-voyages-'+row.id+'-accent-'))
   if(active===i)return
   clear();active=i
   if(i<0)return
   const dest='world-'+voyageRows[i].id
   prefs={level:storage.get('level','alive'),paused:storage.get('paused',false)===true,hud:storage.get('hud',true)!==false,world:storage.get(dest,0)===1?1:0,save:(k,v)=>storage.set(k==='world'?dest:k,v)}
   document.head.append(style);observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-chat-surface','data-pane-hidden']});sync()
  }
  function command(id,label,run,detail){ctx.register({area:PALETTE_AREA,id,data:{id:'voyages-collection.'+id,label:'Voyages · '+label,keywords:['voyages','theme',label],run,detail}})}
  voyageRows.forEach((row,i)=>{
   const [bg,card,light,dim]=row.tones,fg='#fafcff',border=dim+'4d',name='hw-voyages-'+row.id
   const colors={background:bg,foreground:fg,sidebarBackground:bg,sidebarBorder:border,card,cardForeground:fg,muted:card,mutedForeground:dim,popover:card,popoverForeground:fg,primary:light,primaryForeground:bg,secondary:card,secondaryForeground:fg,accent:card,accentForeground:fg,border,input:border,ring:light,midground:light,composerRing:light,destructive:'#ff8998',destructiveForeground:bg,userBubble:card,userBubbleBorder:border}
   if(row.id==='perihelion')Object.assign(colors,{sidebarBackground:'#070f1c',sidebarBorder:'#294461',border:'#294461',input:'#294461',userBubbleBorder:'#294461',muted:'#183552',secondary:'#183552',accent:'#183552',userBubble:'#183552',foreground:'#edf7ff'})
   ctx.register({area:THEMES_AREA,id:name,data:{name,label:'Voyages · '+row.name,description:row.tip,colors,darkColors:{...colors}}})
   command('show-'+row.id,row.name,()=>requestTheme(name),()=>active===i?'Active':'Theme')
  })
  function save(k,v){storage.set(k,v);if(active>=0){prefs[k]=v;for(const m of mounted.values())m.refresh()}}
  for(const [k,label]of [['paused','Toggle motion'],['hud','Toggle instruments']])command(k,label,()=>save(k,!storage.get(k,k==='hud')),()=>storage.get(k,k==='hud')?(k==='hud'?'On':'Paused'):(k==='hud'?'Off':'Running'))
  for(const level of ['Ambient','Interactive','Alive'])command(level.toLowerCase(),level,()=>{save('level',level.toLowerCase());save('paused',false)},()=>storage.get('level','alive')===level.toLowerCase()?'Selected':'Motion mode')
  for(const [key,label]of Object.entries({hero:'Signal companion',prop:'Activate equipment',sky:'Explore sky',land:'Explore landscape',jump:'Change destination'})){
   command('action-'+key,label,()=>{if(active>=0)for(const m of mounted.values())m.action(voyageKey(active,key))},()=>active<0?'Choose a Voyages scene':voyageRows[active].actions[key])
  }
  const gate=new MutationObserver(choose);gate.observe(html,{attributes:true,attributeFilter:['data-hermes-theme']});choose()
  ctx.onDispose(()=>{gate.disconnect();clear();style.remove()})
 }
}
