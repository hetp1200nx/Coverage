(()=>{
const stop=m=>{const d=document.createElement('div');d.setAttribute('role','alert');d.style.cssText='position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:24px;background:#0b1315;color:#fff;font:16px system-ui;text-align:center';d.textContent=m;document.body.append(d)};
if(!window.maplibregl||!window.turf||!window.XLSX||!window.SEED||!window.AREAS)return stop('Some files of this page did not load. Keep index.html, app.js, data.js, areas.js and the vendor folder together, then reload.');
const KEY='mechvac-coverage-v2', $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const phone=()=>matchMedia('(max-width:860px),(max-height:500px)').matches;
let D=JSON.parse(JSON.stringify(SEED));
try{const s=localStorage.getItem(KEY);const b=s&&JSON.parse(s);if(Array.isArray(b)&&b.length&&b.every(x=>x&&x.brand&&Array.isArray(x.service_centres)))D.brands=b}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D.brands))}catch(e){alert('This browser blocked saving. Export CSV to keep your changes.')}};
const COLORS=['#0891b2','#8b5cf6','#059669','#db2777','#b7791f','#2563eb','#dc2626','#4d7c0f'];
let sel=['Busch'], mode='cover', counter=['Busch','Leybold','Edwards','Atlas Copco'], anyMissing=false, potential='', picked=new Set(), popup=null, ready=false, tab='list', track={};
const STATUSES=['To visit','Visited','Quote sent','Dropped'];
try{track=JSON.parse(localStorage.getItem('mechvac-track')||'{}')}catch(e){}
const saveTrack=()=>{try{localStorage.setItem('mechvac-track',JSON.stringify(track))}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{picked=new Set(JSON.parse(localStorage.getItem('mechvac-approach')||'[]'))}catch(e){}
const HOME=[73.18,22.31];
// keep fitted areas clear of the floating panels
const pad=()=>{if(phone())return{top:60,bottom:40,left:30,right:30};
 const v=e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).visibility!=='hidden'?r:null};const l=v($('left')),p=v($('panel'));
 return{top:140,bottom:120,left:l?l.right+24:40,right:p?innerWidth-p.left+24:40}};
const shift=()=>{const p=pad();return[(p.left-p.right)/2,(p.top-p.bottom)/2]};
const INDIA=[[68,7.5],[97.5,35.5]];
const num=v=>v!==null&&v!==''&&v!==undefined&&isFinite(+v);
const has=r=>r&&num(r.latitude)&&num(r.longitude)&&Math.abs(+r.latitude)<=90&&Math.abs(+r.longitude)<=180;
const brand=n=>D.brands.find(b=>b.brand===n);
const radius=()=>+$('radius').value;
const serves=r=>r.role!=='Sales only'&&r.role!=='Production site';
const counted=r=>has(r)&&serves(r)&&(r.verification_status==='Verified'||($('pending').checked&&r.verification_status==='Pending Verification'));
const typed=b=>b.service_centres.filter(r=>!$('fType').value||r.type===$('fType').value);
const shown=b=>typed(b).filter(r=>(!$('fState').value||r.state===$('fState').value)&&(!$('fCity').value||r.city.includes($('fCity').value)));
const nearest=(c,list)=>list.reduce((m,r)=>{const d=turf.distance([+r.longitude,+r.latitude],[c.longitude,c.latitude]);return d<m.d?{d,r}:m},{d:Infinity,r:null});
const inside=(c,b)=>nearest(c,typed(b).filter(counted)).d<=radius();
const cityList=()=>D.cities.filter(c=>!$('fState').value||c.state===$('fState').value);
const colour=n=>sel.length>1?COLORS[sel.indexOf(n)%COLORS.length]:'#22d3ee';
const circle=(r,props)=>turf.circle([+r.longitude,+r.latitude],radius(),{steps:96,units:'kilometers',properties:props});
const FC=f=>({type:'FeatureCollection',features:f});

let map;try{map=new maplibregl.Map({container:'map',attributionControl:false,bounds:INDIA,fitBoundsOptions:{padding:pad()},style:{version:8,
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sources:{sat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18,attribution:'Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community'},
  ofm:{type:'vector',url:'https://tiles.openfreemap.org/planet',attribution:'Labels © <a href="https://openfreemap.org">OpenFreeMap</a> © OpenMapTiles © OpenStreetMap contributors'}},
 layers:[{id:'sat',type:'raster',source:'sat',paint:{'raster-saturation':-0.1,'raster-brightness-max':0.85}},
  {id:'roads',type:'line',source:'ofm','source-layer':'transportation',minzoom:8,filter:['in',['get','class'],['literal',['motorway','trunk','primary']]],paint:{'line-color':'#fde68a','line-opacity':.55,'line-width':1.2}},
  {id:'places',type:'symbol',source:'ofm','source-layer':'place',filter:['in',['get','class'],['literal',['state','city','town']]],layout:{'text-field':['coalesce',['get','name_en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':12},paint:{'text-color':'#fff','text-halo-color':'#000','text-halo-width':1.4}}]}})}catch(e){return stop('The map could not start. Turn on graphics (hardware) acceleration in the browser settings, or open this page in Chrome or Edge.')}
map.addControl(new maplibregl.NavigationControl(),'top-right');
map.addControl(new maplibregl.ScaleControl(),'bottom-left');
map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-left');
map.on('error',e=>{if(e.sourceId||/fetch|tile|load/i.test(e.error?.message||''))$('err').style.display='block'});
map.on('idle',()=>{if(map.areTilesLoaded())$('err').style.display='none'});

map.once('style.load',()=>{
 setTimeout(()=>document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'),phone()?1500:6000);
 for(const s of ['veil','cov','pts','city','spot','route','stops','co'])map.addSource(s,{type:'geojson',data:FC([])});
 map.addLayer({id:'veil',type:'fill',source:'veil',paint:{'fill-color':'#ef4444','fill-opacity':.22}},'places');
 map.addLayer({id:'cov-fill',type:'fill',source:'cov',paint:{'fill-color':['get','fill'],'fill-opacity':0}},'places');
 map.addLayer({id:'cov-line',type:'line',source:'cov',paint:{'line-color':['get','color'],'line-width':2,'line-dasharray':[2,2]}},'places');
 map.addLayer({id:'glow',type:'circle',source:'pts',paint:{'circle-radius':16,'circle-color':['get','color'],'circle-blur':1,'circle-opacity':.85}});
 map.addLayer({id:'pts',type:'circle',source:'pts',paint:{'circle-radius':['case',['get','hq'],8,6],'circle-color':['get','color'],'circle-stroke-color':['get','stroke'],'circle-stroke-width':2.5}});
 map.addLayer({id:'city',type:'circle',source:'city',paint:{'circle-radius':9,'circle-color':['get','color'],'circle-stroke-color':'#fff','circle-stroke-width':3}});
 map.addLayer({id:'spot-pulse',type:'circle',source:'spot',paint:{'circle-radius':10,'circle-color':['get','color'],'circle-opacity':.4}});
 map.addLayer({id:'spot-glow',type:'circle',source:'spot',paint:{'circle-radius':20,'circle-color':['get','color'],'circle-blur':1}});
 map.addLayer({id:'spot',type:'circle',source:'spot',paint:{'circle-radius':['get','r'],'circle-color':['get','color'],'circle-stroke-color':'#fff','circle-stroke-width':2}});
 map.addLayer({id:'co-dot',type:'circle',source:'co',paint:{'circle-radius':7,'circle-color':['case',['==',['get','mine'],1],'#f5a524','#1fb89a'],'circle-stroke-color':'#fff','circle-stroke-width':2}});
 map.addLayer({id:'co-lbl',type:'symbol',source:'co',minzoom:9.5,layout:{'text-field':['get','n'],'text-font':['Noto Sans Regular'],'text-size':11,'text-offset':[0,1.2],'text-anchor':'top','text-optional':true},paint:{'text-color':'#fff','text-halo-color':'#000','text-halo-width':1.4}});
 map.on('click','co-dot',e=>{const f=e.features[0].properties;popup?.remove();popup=new maplibregl.Popup().setLngLat(e.lngLat).setHTML(`<b>${esc(f.n)}</b><br>${esc(f.t||'')}<br><a target="_blank" rel="noopener" href="${f.g}">Open in Google Maps ↗</a>`).addTo(map)});
 map.addLayer({id:'route-line',type:'line',source:'route',layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#f5a524','line-width':3.5,'line-dasharray':[2,2]}});
 map.addLayer({id:'route-dot',type:'circle',source:'stops',paint:{'circle-radius':12,'circle-color':'#0b7f96','circle-stroke-color':'#fff','circle-stroke-width':2.5}});
 map.addLayer({id:'route-num',type:'symbol',source:'stops',layout:{'text-field':['get','n'],'text-font':['Noto Sans Regular'],'text-size':12,'text-allow-overlap':true},paint:{'text-color':'#fff'}});
 map.on('click','spot',e=>openSpot(e.features[0].properties.name));
 map.on('mouseenter','spot',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','spot',()=>map.getCanvas().style.cursor='');
 map.on('click','pts',e=>{const p=e.features[0].properties;openRec(p.brand,+p.i)});
 map.on('mouseenter','pts',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','pts',()=>map.getCanvas().style.cursor='');
 const dash=[[0,4,3],[1,4,2],[2,4,1],[3,4,0],[0,1,3,3],[0,2,3,2],[0,3,3,1]];let step=0;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{step=(step+1)%dash.length;map.setPaintProperty('cov-line','line-dasharray',dash[step]);map.setPaintProperty('route-line','line-dasharray',dash[step])},110);
 let last=0;const pulse=t=>{if(ready&&mode!=='cover'&&t-last>40){last=t;const k=(t%1800)/1800;map.setPaintProperty('spot-pulse','circle-radius',10+24*k);map.setPaintProperty('spot-pulse','circle-opacity',.5*(1-k))}requestAnimationFrame(pulse)};
 if(!reduce)requestAnimationFrame(pulse);
 ready=true;render(true);setTimeout(()=>$('radar')?.remove(),2200);
});

function rec(n,i){const b=brand(n);return i<0?b.india_headquarters:b.service_centres[i]}
function openRec(n,i){
 const r=rec(n,i);if(!r||!has(r))return;
 setView('map');popup?.remove();
 const sup=D.brands.filter(b=>b.service_centres.some(x=>x.address===r.address)).map(b=>b.brand);
 const web=/^https?:\/\//.test(r.website)?`<a href="${esc(r.website)}" target="_blank" rel="noopener">Source / website ↗</a>`:'';
 popup=new maplibregl.Popup({maxWidth:'300px'}).setLngLat([+r.longitude,+r.latitude]).setHTML(
  `<b>${i<0?'<span class="o">India HQ · </span>':''}${esc(n)}</b><br><b>${esc(r.name)}</b><br>${esc(r.address)}<br>${esc(r.city)}, ${esc(r.state)}<br>${esc(r.type)} · ${esc(r.role)}<br>Status: ${esc(r.verification_status)}<br>Brands at this address: ${esc(sup.join(', ')||n)}${r.phone?'<br>☎ '+esc(r.phone):''}${r.email?'<br>✉ '+esc(r.email):''}${r.note?'<br><i>'+esc(r.note)+'</i>':''}<br><small>Pin position is approximate.</small><br>${web} · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name+' '+r.address)}">Check in Google Maps ↗</a>`).addTo(map);
 map.flyTo({center:[+r.longitude,+r.latitude],zoom:Math.max(map.getZoom(),9.5),duration:1400,offset:shift()});
}

const activeNames=()=>(mode==='empty'?D.brands.map(b=>b.brand):counter).filter(brand);
const brandRecs=n=>typed(brand(n)).filter(counted);
function spots(){
 const names=activeNames(), per=names.map(n=>[n,brandRecs(n)]);
 if(!names.length)return{names,list:[],total:0};
 const scope=AREAS.filter(a=>(!$('region').value||a.region===$('region').value)&&(!$('fState').value||a.state===$('fState').value)&&(!potential||a.potential===potential));
 const list=scope.map(a=>{let best={d:Infinity,r:null,n:''};const missing=[];
  for(const [n,l] of per){const m=nearest(a,l);if(m.d>radius())missing.push(n);if(m.d<best.d)best={...m,n}}
  const home=turf.distance(HOME,[a.longitude,a.latitude]);
  const score=Math.round((a.potential==='High'?35:18)+Math.min(isFinite(best.d)?best.d:300,300)/300*30+Math.min(a.sectors.length,4)*5+Math.max(0,1-home/1500)*15);
  return{a,best,missing,home,score}})
  .filter(x=>mode==='counter'&&anyMissing?x.missing.length:x.missing.length===names.length)
  .sort((x,y)=>y.score-x.score||x.home-y.home);
 return{names,list,total:scope.length};
}
let anim;
function grow(){cancelAnimationFrame(anim);const t0=performance.now();
 const f=t=>{const k=Math.max(0,Math.min((t-t0)/700,1));map.setPaintProperty('cov-fill','fill-opacity',(mode==='cover'?.24:.2)*k);map.setPaintProperty('cov-line','line-opacity',k);if(k<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
function drawSpots(fit){
 const {names,list}=spots(),pts=[],circles=[];
 for(const n of names)brand(n).service_centres.forEach((r,i)=>{if(!typed(brand(n)).includes(r)||!counted(r))return;
  pts.push(turf.point([+r.longitude,+r.latitude],{brand:n,i,hq:false,color:'#60a5fa',stroke:'#fff'}));circles.push(circle(r,{}))});
 const u=circles.length>1?turf.union(FC(circles)):circles[0];
 map.getSource('cov').setData(FC(u?[{...u,properties:{color:'#60a5fa',fill:'#3b82f6'}}]:[]));
 map.getSource('pts').setData(FC(pts));map.getSource('veil').setData(FC([]));
 const sp=list.map(x=>turf.point([x.a.longitude,x.a.latitude],{name:x.a.name,color:x.a.potential==='High'?'#ef4444':'#fbbf24',r:x.a.potential==='High'?9:7}));
 map.getSource('spot').setData(FC(sp));grow();
 if(fit)map.fitBounds(sp.length?turf.bbox(FC(sp)):INDIA,{padding:pad(),maxZoom:8,duration:1200});
}
function draw(fit){
 if(!ready)return;
 if(mode!=='cover')return drawSpots(fit);
 map.getSource('spot').setData(FC([]));
 const cov=[],pts=[],all=[];
 for(const n of sel){const b=brand(n),c=colour(n);
  b.service_centres.forEach((r,i)=>{if(!has(r)||!shown(b).includes(r))return;const ok=counted(r);
   pts.push(turf.point([+r.longitude,+r.latitude],{brand:n,i,hq:false,color:ok?c:'#94a3b8',stroke:r.verification_status==='Verified'?'#fff':'#fbbf24'}));
   if(ok){const f=circle(r,{color:c,fill:sel.length>1?c:'#3b82f6'});cov.push(f);all.push(f)}else all.push(turf.point([+r.longitude,+r.latitude]))});
  const h=b.india_headquarters;
  if($('hq').checked&&has(h)&&(!$('fState').value||h.state===$('fState').value)){
   const f=circle(h,{color:'#fb923c',fill:'#fb923c'});cov.push(f);all.push(f);
   pts.push(turf.point([+h.longitude,+h.latitude],{brand:n,i:-1,hq:true,color:'#fb923c',stroke:'#fff'}))}
 }
 map.getSource('cov').setData(FC(cov));map.getSource('pts').setData(FC(pts));
 // gap veil: a box around India minus the union of counted service circles (HQ circles excluded)
 let veil=[];
 if($('veil').checked){const box=turf.bboxPolygon([66,5,99,37.5]);
  const c=sel.flatMap(n=>typed(brand(n)).filter(counted).map(r=>circle(r,{})));
  veil=[c.length?turf.difference(FC([box,c.length>1?turf.union(FC(c)):c[0]])):box]}
 map.getSource('veil').setData(FC(veil.filter(Boolean)));
 grow();
 if(fit)map.fitBounds(all.length?turf.bbox(FC(all)):INDIA,{padding:pad(),maxZoom:9.5,duration:1300});
}

function count(el,v){const a=+el.textContent||0,t0=performance.now();const f=t=>{const k=Math.min((t-t0)/500,1);el.textContent=Math.round(a+(v-a)*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>el.textContent=v,600)}

function list(){
 const q=$('search').value.toLowerCase(), multi=mode==='cover'?$('multi')?.checked:mode==='counter';
 const active=mode==='cover'?sel:activeNames();
 const tools=mode==='cover'?`<label><input type="checkbox" id="multi" ${multi?'checked':''}> Compare several brands</label>`
  :mode==='counter'?`<div class="row"><button data-all="1">Select all</button><button data-all="0">Clear</button><span>${counter.length} selected</span></div>`
  :'Empty spots checks all brands together.';
 $('brandTools').innerHTML=tools;
 $('brands').innerHTML=D.brands.filter(b=>b.brand.toLowerCase().includes(q)).map((b,i)=>{const on=active.includes(b.brand),n=b.service_centres.filter(r=>has(r)&&serves(r)).length;
  return `<div class="brand ${on&&mode!=='empty'?'on':''}" style="--i:${i}" data-b="${esc(b.brand)}" tabindex="0" role="button" aria-pressed="${on}"><span>${multi?`<input type="checkbox" ${on?'checked':''} tabindex="-1">`:''}</span><span class="ini" ${mode==='cover'&&on&&sel.length>1?`style="background:${colour(b.brand)};color:#fff"`:''}>${esc(b.brand.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span><span>${esc(b.brand)}<small>${esc(b.india_headquarters?.city||'No India HQ found')}</small></span><span class="num">${n}<small>mapped</small></span></div>`}).join('');
}
const kpi=a=>a.forEach(([v,l],i)=>{count($('k'+(i+1)),v);$('l'+(i+1)).textContent=l});
const gsearch=q=>'https://www.google.com/maps/search/'+encodeURIComponent(q);
function spotPanel(){
 const {names,list,total}=spots(),km=radius();
 kpi([[names.length,'Brands checked'],[total,'Industrial areas checked'],[list.filter(x=>x.a.potential==='High').length,'High-potential spots'],[list.length,mode==='empty'?'Empty spots':'Counter spots']]);
 let h=mode==='empty'?`<h2>Empty spots</h2><div class="mu">Industrial areas with no mapped service location of any brand within ${km} km (straight line).</div>`
  :`<h2>Counter spots</h2><div class="mu">Areas where ${anyMissing?'at least one selected brand has no':'none of the selected brands has a'} mapped service location within ${km} km.</div><label class="row" style="margin-top:8px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="anyMissing" ${anyMissing?'checked':''}> Also show areas missing only some selected brands</label>`;
 h+=`<div class="row" style="margin-top:10px"><select id="potential"><option value="">High + medium</option><option ${potential==='High'?'selected':''}>High</option><option ${potential==='Medium'?'selected':''}>Medium</option></select><button class="primary" id="exSpots">Export ${list.some(x=>picked.has(x.a.name))?'shortlist':'list'} (CSV)</button></div><div class="mu" style="margin-top:6px">Sorted by priority score (potential, size of the gap, industries, distance from Vadodara). Potential and applications are indicative: confirm on visit.</div>`;
 if(!names.length)h+='<div class="card a">Select at least one brand.</div>';
 else if(!list.length)h+=`<div class="card">No spots at ${km} km with these filters. Try a smaller radius.</div>`;
 h+='<div style="margin-top:10px">'+list.map(({a,best,missing,home,score},ix)=>{const sec=a.sectors.map(k=>SECTORS[k]);return `<div class="card" style="--i:${ix}" data-s="${esc(a.name)}"><span class="score" style="--v:${score}" title="Priority score out of 100">${score}</span><b>${esc(a.name)}</b><small>${esc(a.state)} · ${Math.round(home)} km from Vadodara</small>
  <span class="tag ${a.potential==='High'?'r':'a'}">${a.potential} potential</span>${sec.map(s=>`<span class="tag c">${esc(s.name)}</span>`).join('')}
  <small style="margin-top:6px">${best.r?`Nearest: ${esc(best.n)}, ${esc(best.r.city)} (${Math.round(best.d)} km)`:'No mapped location for these brands'}</small>
  ${mode==='counter'?`<small>Not available: ${esc(missing.join(', '))}</small>`:''}
  <small>Probable use: ${esc(sec.slice(0,2).map(s=>s.apps).join('; '))}</small><small>Offer: ${esc([...new Set(sec.slice(0,2).map(s=>s.pumps))].join('; '))}</small>
  <div class="row"><button data-co="${esc(a.name)}">Companies ▸</button><label class="btn"><input type="checkbox" data-pick="${esc(a.name)}" ${picked.has(a.name)?'checked':''}> Shortlist</label>${picked.has(a.name)?statusSel(a.name):''}</div></div>`}).join('')+'</div>';
 const st=$('pbody').scrollTop;$('pbody').innerHTML=h;$('pbody').scrollTop=st;
 $('legend').innerHTML=`<div><i style="background:#ef4444"></i>High-potential spot</div><div><i style="background:#fbbf24"></i>Medium-potential spot</div><div><i style="background:#60a5fa"></i>Brand location and ${km} km area</div>`;
}
function exportSpots(){
 const {list}=spots(), chosen=list.some(x=>picked.has(x.a.name))?list.filter(x=>picked.has(x.a.name)):list;
 if(!chosen.length)return;
 const rows=chosen.map(({a,best,missing,home,score},i)=>{const s=a.sectors.map(k=>SECTORS[k]);return{'Sr.':i+1,Area:a.name,State:a.state,Potential:a.potential,Industries:s.map(x=>x.name).join(', '),'Probable applications':s.map(x=>x.apps).join('; '),'Pumps to offer':[...new Set(s.map(x=>x.pumps))].join('; '),'Nearest brand location':best.r?`${best.n}, ${best.r.city}`:'','Distance km':best.r?Math.round(best.d):'','Brands not available':missing.join(', '),'Km from Vadodara':Math.round(home),Score:score,Status:(track[a.name]||{}).s||'',Note:(track[a.name]||{}).n||''}});
 const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(safe(rows)),'spots');XLSX.writeFile(w,`${mode}-spots-${radius()}km.csv`,{bookType:'csv'});
}
function panel(){
 tabs();
 if(tab==='co'&&coArea)return coPanel();
 if(tab==='trip')return tripPanel();
 if(tab==='insights'&&mode!=='cover')return insightPanel();
 if(mode!=='cover')return spotPanel();
 const bs=sel.map(brand),recs=bs.flatMap(b=>typed(b));
 const cities=cityList(), gap=cities.filter(c=>bs.every(b=>!inside(c,b)));
  const uniq=a=>new Set(a).size;
 kpi([[D.brands.length,'Brands'],[recs.filter(r=>r.verification_status==='Verified').length,'Verified locations'],[recs.filter(r=>r.verification_status==='Pending Verification').length,'Pending'],[gap.length,'Uncovered cities']]);
 const mapped=recs.filter(counted), states={};
 mapped.forEach(r=>states[r.state]=(states[r.state]||0)+1);
 const max=Math.max(1,...Object.values(states));
 let h=`<h3>${sel.length>1?'Comparison':esc(sel[0])}</h3>`;
 bs.forEach(b=>{h+=`<div>${sel.length>1?`<label><input type="checkbox" checked data-hide="${esc(b.brand)}"> <b style="color:${colour(b.brand)}">${esc(b.brand)}</b></label> · ${typed(b).filter(counted).length} counted · ${cities.filter(c=>inside(c,b)).length}/${cities.length} cities`:''}
  ${b.note?`<div class="a">${esc(b.note)}</div>`:''}
  <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/${encodeURIComponent(b.brand+' vacuum pump service '+($('fCity').value||$('fState').value||'India'))}">Search ${esc(b.brand)} service in Google Maps ↗</a></div>`});
 h+=`<div style="margin-top:6px">HQ: ${bs.map(b=>esc(b.india_headquarters?.city||'not found')).join(', ')}<br>${uniq(mapped.map(r=>r.state))} states · ${uniq(mapped.map(r=>r.city))} cities with counted centres</div>`;
 if(sel.length>1){const over=cities.filter(c=>bs.filter(b=>inside(c,b)).length>1);
  h+=`<h3>Overlap: 2+ brands present (${over.length})</h3><div>${over.map(c=>`${esc(c.city)} <span class="c">×${bs.filter(b=>inside(c,b)).length}</span>`).join(' · ')||'None'}</div>`}
 h+=`<h3 class="r">${sel.length>1?'No selected brand covers':'Potential opportunities'} (${gap.length})</h3><small style="color:var(--mu)">Outside mapped ${radius()} km service-centre radius – potential opportunity</small>`;
 h+=gap.map(c=>{const n=nearest(c,recs.filter(counted));return `<div class="card" data-c="${esc(c.city)}"><b class="r">●</b> <b>${esc(c.city)}</b><small>${esc(c.district)} district, ${esc(c.state)}</small><small>${n.r?`Nearest mapped: ${Math.round(n.d)} km (${esc(n.r.city)})`:'No mapped centre'}</small></div>`}).join('');
 const districts=[...new Set(gap.map(c=>c.district+' ('+c.state+')'))];
 h+=`<h3>Districts of uncovered cities (${districts.length})</h3><div style="color:var(--mu)">${districts.map(esc).join(' · ')}</div>`;
 const inn=cities.filter(c=>!gap.includes(c));
 h+=`<h3 class="g">Inside radius (${inn.length})</h3>`+inn.map(c=>`<div class="card" data-c="${esc(c.city)}"><b class="g">●</b> ${esc(c.city)}</div>`).join('');
 h+=`<h3>State-wise coverage</h3><div class="tw"><table><tr><th>State</th><th>Centres</th><th style="width:35%">Density</th><th>Cities covered</th></tr>${[...new Set([...D.cities.map(c=>c.state),...Object.keys(states)])].filter(s=>!$('fState').value||s===$('fState').value).map(s=>{const cs=D.cities.filter(c=>c.state===s);return `<tr><td>${esc(s)}</td><td>${states[s]||0}</td><td><div class="bar" style="width:${(states[s]||0)/max*100}%"></div></td><td>${cs.length?cs.filter(c=>bs.some(b=>inside(c,b))).length+'/'+cs.length:'–'}</td></tr>`}).join('')}</table></div>`;
 h+=`<h3>Locations</h3>`;
 bs.forEach(b=>{const l=shown(b);h+=l.map(r=>{const i=b.service_centres.indexOf(r);return `<div class="card" data-r="${esc(b.brand)}|${i}"><b>${esc(r.name)}</b><small>${esc(r.city||r.address)}${has(r)?'':' · not on map (no address)'}</small><span class="tag ${r.verification_status==='Verified'?'g':'a'}">${esc(r.verification_status)}</span><span class="tag c">${esc(r.type)}</span><span class="tag ${serves(r)?'c':'r'}">${esc(r.role)}</span></div>`}).join('')||`<div class="a">No ${esc(b.brand)} location found. Add one under Manage data.</div>`});
 $('pbody').innerHTML=h;
 $('legend').innerHTML=(sel.length>1?sel.map(n=>`<div><i style="background:${colour(n)}"></i>${esc(n)}</div>`).join(''):`<div><i style="background:#22d3ee"></i>Service centre / office, ${radius()} km</div>`)+`<div><i style="background:#fb923c"></i>India HQ, ${radius()} km</div><div><i style="background:#94a3b8"></i>Not counted (sales only, unconfirmed)</div><div><i style="border:2px solid #fbbf24"></i>Yellow ring: pending verification</div>`;
}
function filters(){
 for(const [id,k,label] of [['fState','state','All states'],['fCity','city','All cities']]){const el=$(id),v=el.value;
  const vals=[...new Set([...D.cities.map(c=>c[k]),...D.brands.flatMap(b=>b.service_centres.map(r=>r[k]))].filter(Boolean))].sort();
  el.innerHTML=`<option value="">${label}</option>`+vals.map(x=>`<option>${esc(x)}</option>`).join('');el.value=vals.includes(v)?v:''}
}
function render(fit){popup?.remove();map.getSource('city')?.setData(FC([]));list();panel();draw(fit);drawRoute(false)}
function choose(n){
 if(mode==='empty')return;
 if(mode==='counter'){counter=counter.includes(n)?counter.filter(x=>x!==n):[...counter,n];render(true);return}
 if($('multi').checked){sel=sel.includes(n)?(sel.length>1?sel.filter(x=>x!==n):sel):[...sel,n]}else sel=[n];
 $('load').classList.add('on');setTimeout(()=>{render(true);$('load').classList.remove('on')},250);
}
$('brands').onclick=e=>{const el=e.target.closest('.brand');if(el)choose(el.dataset.b)};
$('brands').onkeydown=e=>{const el=e.target.closest('.brand');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose(el.dataset.b)}};
$('search').oninput=list;
$('brandTools').onchange=e=>{if(e.target.id!=='multi')return;if(!e.target.checked)sel=[sel[0]];else for(const n of ['Busch','Leybold','Edwards','Atlas Copco'])if(!sel.includes(n)&&brand(n))sel.push(n);render(true)};
$('brandTools').onclick=e=>{const a=e.target.dataset.all;if(a===undefined)return;counter=a==='1'?D.brands.map(b=>b.brand):[];render(true)};
function setView(v){document.body.dataset.view=v;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.view===v));if(v==='map')map.resize()}
document.querySelector('nav').onclick=e=>{const v=e.target.dataset.view;if(v)setView(v)};
document.querySelector('.modes').onclick=e=>{const m=e.target.dataset.mode;if(!m||m===mode)return;mode=m;tab='list';setTimeout(movePill,0);const pb=$('pbody');pb.classList.remove('swap');void pb.offsetWidth;pb.classList.add('swap');
 document.querySelectorAll('.modes button').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));
 $('radius').value=m==='cover'?'20':'100';$('fCity').value='';$('pbody').scrollTop=0;
 $('fCity').style.display=m==='cover'?'':'none';document.querySelectorAll('.cov').forEach(el=>el.style.display=m==='cover'?'':'none');
 render(true)};
$('fbtn').onclick=()=>$('fbtn').setAttribute('aria-expanded',$('tools').classList.toggle('open'));
// the key sits just above the filters, however many lines they need
new ResizeObserver(()=>{const s=document.body.style;s.setProperty('--th',$('tools').offsetHeight+'px');s.setProperty('--kh',document.querySelector('.kpis').offsetHeight+'px')}).observe($('tools'));
$('region').onchange=()=>render(true);
new ResizeObserver(()=>map.resize()).observe($('mapwrap'));
function openSpot(name){
 const x=spots().list.find(y=>y.a.name===name);if(!x)return;const a=x.a;
 setView('map');popup?.remove();popup=new maplibregl.Popup().setLngLat([a.longitude,a.latitude]).setHTML(`<b>${esc(a.name)}</b><br>${a.potential} potential<br>${esc(a.sectors.map(k=>SECTORS[k].name).join(', '))}<br>${x.best.r?`Nearest: ${esc(x.best.n)}, ${Math.round(x.best.d)} km`:'No mapped location'}<br><a href="#" data-co="${esc(a.name)}"><b>Companies by industry ▸</b></a><br><a target="_blank" rel="noopener" href="${gsearch('industrial area '+a.name+' '+a.state)}">Open in Google Maps ↗</a>`).addTo(map);
 map.flyTo({center:[a.longitude,a.latitude],zoom:8.5,duration:1300,offset:shift()});
}
$('panel').onchange=e=>{const t=e.target;
 if(t.id==='anyMissing'){anyMissing=t.checked;render(true)}
 if(t.id==='potential'){potential=t.value;render(true)}
 if(t.dataset.pick){if(t.checked){picked.add(t.dataset.pick);track[t.dataset.pick]=track[t.dataset.pick]||{s:'To visit',n:''};saveTrack()}else picked.delete(t.dataset.pick);persistPicked();panel()}
 if(t.dataset.st){track[t.dataset.st]={...(track[t.dataset.st]||{n:''}),s:t.value};saveTrack()}};
$('panel').oninput=e=>{const n=e.target.dataset.note;if(n){track[n]={...(track[n]||{s:'To visit'}),n:e.target.value};saveTrack()}};
for(const id of ['radius','pending','hq','veil','fType'])$(id).onchange=()=>render(false);
$('fState').onchange=()=>{$('fCity').value='';render(true)};$('fCity').onchange=()=>render(true);
$('india').onclick=()=>map.fitBounds(INDIA,{padding:pad()});
$('panel').onclick=e=>{
 if(e.target.id==='exSpots')return exportSpots();
 if(e.target.id==='tripCopy')return tripCopy(e.target);
 if(e.target.id==='tripCsv')return tripCsv();
 if(e.target.id==='tripClear'){if(!confirm('Remove all areas from the trip? Your visit status and notes are kept.'))return;picked.clear();persistPicked();panel();drawRoute(true);return}
 const tp=e.target.closest('[data-t]');if(tp){if(!e.target.closest('select,input,button,a'))flyArea(tp.dataset.t);return}
 const spot=e.target.closest('[data-s]');if(spot){if(!e.target.closest('.row'))openSpot(spot.dataset.s);return}
 if(e.target.dataset.hide){sel=sel.filter(x=>x!==e.target.dataset.hide);render(false);return}
 const c=e.target.closest('[data-c]'),r=e.target.closest('[data-r]');
 if(r||c)setView('map');
 if(r){const [n,i]=r.dataset.r.split('|');openRec(n,+i)}
 if(c){const x=D.cities.find(y=>y.city===c.dataset.c),ok=sel.some(n=>inside(x,brand(n)));
  map.getSource('city')?.setData(FC([turf.point([x.longitude,x.latitude],{color:ok?'#34d399':'#ef4444'})]));
  popup?.remove();popup=new maplibregl.Popup().setLngLat([x.longitude,x.latitude]).setHTML(`<b>${esc(x.city)}</b><br>${ok?`<span class="g">Inside a mapped ${radius()} km circle</span>`:`<span class="r">Outside mapped ${radius()} km service-centre radius – potential opportunity</span>`}`).addTo(map);
  map.flyTo({center:[x.longitude,x.latitude],zoom:10,duration:1500,offset:shift()})}
};

/* ---------- data management ---------- */
const FIELDS=['name','city','state','address','latitude','longitude','type','role','verification_status','phone','email','website','note'];
const OPTS={type:['OEM-owned','Authorized dealer','Independent service partner'],role:['Service listed','Office - service not stated','Sales only','Production site'],verification_status:['Verified','Pending Verification','Unverified','Inactive']};
const blank=()=>Object.fromEntries(FIELDS.map(f=>[f,OPTS[f]?OPTS[f][f==='verification_status'?1:0]:(f==='latitude'||f==='longitude'?null:'')]));
function admin(){
 const v=$('eBrand').value||sel[0];$('eBrand').innerHTML=D.brands.map(b=>`<option>${esc(b.brand)}</option>`).join('');$('eBrand').value=brand(v)?v:D.brands[0].brand;
 const b=brand($('eBrand').value);
 $('rows').innerHTML=`<table><tr><th>Name</th><th>City</th><th>Status</th><th>Role</th><th></th></tr>${[b.india_headquarters?[b.india_headquarters,-1]:null,...b.service_centres.map((r,i)=>[r,i])].filter(Boolean).map(([r,i])=>`<tr><td>${i<0?'<b class="o">HQ</b> ':''}${esc(r.name)}</td><td>${esc(r.city)}</td><td>${esc(r.verification_status)}</td><td>${esc(r.role)}</td><td class="row"><button data-e="${i}">Edit</button><button data-d="${i}">Delete</button></td></tr>`).join('')}</table>`;
}
function edit(i,r){
 const b=brand($('eBrand').value);
 $('editor').innerHTML=`<div class="form">${FIELDS.map(f=>`<label>${f.replace('_',' ')}${OPTS[f]?`<select name="${f}">${OPTS[f].map(o=>`<option ${o===r[f]?'selected':''}>${o}</option>`).join('')}</select>`:`<input name="${f}" value="${esc(r[f]??'')}">`}</label>`).join('')}</div><div class="row"><button id="ok">Save record</button><span style="color:var(--mu)">Tip: in Google Maps, right-click a place and click the numbers to copy latitude, longitude. Paste the pair into latitude.</span></div>`;
 const q=n=>$('editor').querySelector(`[name=${n}]`);
 q('latitude').oninput=()=>{const p=q('latitude').value.split(',');if(p.length===2){q('latitude').value=p[0].trim();q('longitude').value=p[1].trim()}};
 $('ok').onclick=()=>{const o={...r};FIELDS.forEach(f=>o[f]=q(f).value.trim());
  for(const k of ['latitude','longitude'])o[k]=o[k]!==''&&isFinite(+o[k])?+o[k]:null;
  if(!o.name)return alert('Name is required.');
  if(i===-1)b.india_headquarters=o;else if(i===null)b.service_centres.push(o);else b.service_centres[i]=o;
  $('editor').innerHTML='';save();admin();filters();render(false)};
}
$('adminBtn').onclick=()=>{$('eBrand').value=sel[0];$('editor').innerHTML='';admin();$('eBrand').value=sel[0];admin();$('dlg').showModal()};
$('close').onclick=()=>$('dlg').close();
$('eBrand').onchange=()=>{$('editor').innerHTML='';admin()};
$('addBrand').onclick=()=>{const n=prompt('Brand name')?.trim();if(!n||brand(n))return;D.brands.push({brand:n,note:'',india_headquarters:null,service_centres:[]});save();admin();$('eBrand').value=n;admin();list()};
$('delBrand').onclick=()=>{const b=brand($('eBrand').value);if(D.brands.length<2)return alert('Keep at least one brand.');if(!confirm(`Delete ${b.brand} and its ${b.service_centres.length} locations?`))return;
 D.brands=D.brands.filter(x=>x!==b);sel=sel.filter(brand);if(!sel.length)sel=[D.brands[0].brand];counter=counter.filter(brand);save();$('editor').innerHTML='';admin();filters();render(true)};
$('addRec').onclick=()=>edit(null,blank());
$('addHq').onclick=()=>edit(-1,brand($('eBrand').value).india_headquarters||blank());
$('rows').onclick=e=>{const b=brand($('eBrand').value),d=e.target.dataset;
 if(d.e!==undefined)edit(+d.e,rec(b.brand,+d.e));
 if(d.d!==undefined&&confirm('Delete this record?')){if(+d.d<0)b.india_headquarters=null;else b.service_centres.splice(+d.d,1);save();admin();filters();render(false)}};
const flat=()=>D.brands.flatMap(b=>[...(b.india_headquarters?[['hq',b.india_headquarters]]:[]),...b.service_centres.map(r=>['service',r])].map(([k,r])=>({brand:b.brand,record:k,...Object.fromEntries(FIELDS.map(f=>[f,r[f]??'']))})));
// cells that start with = + - @ could run as formulas in Excel, so they are prefixed
const safe=rows=>rows.map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==='string'&&/^[=+\-@]/.test(v)?"'"+v:v])));
const book=()=>{const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(safe(flat())),'locations');return w};
$('exXls').onclick=()=>XLSX.writeFile(book(),'service-locations.xlsx');
$('exCsv').onclick=()=>XLSX.writeFile(book(),'service-locations.csv',{bookType:'csv'});
$('imp').onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{const csv=/\.csv$/i.test(f.name);const w=XLSX.read(csv?await f.text():await f.arrayBuffer(),{type:csv?'string':'array',raw:csv});
  const rows=XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{defval:''});let added=0,updated=0,skipped=0;
  for(const row of rows){const n=String(row.brand||'').trim();if(!n||!row.name){skipped++;continue}
   let b=brand(n);if(!b){b={brand:n,note:'',india_headquarters:null,service_centres:[]};D.brands.push(b)}
   const o=blank();FIELDS.forEach(k=>{if(row[k]!==undefined&&row[k]!=='')o[k]=String(row[k]).replace(/^'(?=[=+\-@])/,'')});
   for(const k of ['latitude','longitude'])o[k]=o[k]!==null&&isFinite(+o[k])?+o[k]:null;
   for(const k in OPTS)if(!OPTS[k].includes(o[k]))o[k]=blank()[k];
   if(row.record==='hq'){b.india_headquarters=o;updated++;continue}
   const i=b.service_centres.findIndex(r=>r.name===o.name&&r.city===o.city);
   if(i<0){b.service_centres.push(o);added++}else{b.service_centres[i]={...b.service_centres[i],...o};updated++}}
  save();admin();filters();render(false);alert(`Imported: ${added} added, ${updated} updated, ${skipped} skipped.`);
 }catch(err){alert('Could not read that file: '+err.message)}e.target.value=''};
$('reset').onclick=()=>{if(confirm('Discard your edits and restore the researched data? A backup file of your current data is downloaded first.')){backup();try{localStorage.removeItem(KEY)}catch(e){}D=JSON.parse(JSON.stringify(SEED));sel=['Busch'];counter=counter.filter(brand);admin();filters();render(true)}};
/* backup of everything kept in this browser: brand data, shortlist, visit status and notes, added companies */
function backup(){const a=document.createElement('a'),t=new Date(),day=new Date(t-t.getTimezoneOffset()*6e4).toISOString().slice(0,10);
 a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'mechvac-coverage',version:1,at:t.toISOString(),brands:D.brands,shortlist:[...picked],track,companies:myCo})],{type:'application/json'}));a.download=`coverage-backup-${day}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('bkSave').onclick=backup;
$('bkLoad').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let j;try{j=JSON.parse(await f.text())}catch(x){}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(j?.app!=='mechvac-coverage'||!Array.isArray(j.brands)||!j.brands.length||!j.brands.every(b=>obj(b)&&typeof b.brand==='string'&&Array.isArray(b.service_centres)&&b.service_centres.every(obj)))return alert('This is not a Coverage backup file.');
 if(!confirm(`Restore the backup of ${String(j.at||'').slice(0,10)}? Brand data is replaced by the file. Shortlist, notes and companies are combined with yours. A backup of the current state is downloaded first.`))return;
 backup();D.brands=j.brands;(Array.isArray(j.shortlist)?j.shortlist:[]).forEach(n=>picked.add(n));
 if(obj(j.track))for(const [k,v] of Object.entries(j.track))if(!track[k]&&obj(v))track[k]=v;
 if(obj(j.companies))for(const [k,l] of Object.entries(j.companies))if(Array.isArray(l)){const have=new Set((myCo[k]||[]).map(c=>c.n+'|'+c.s));myCo[k]=[...(myCo[k]||[]),...l.filter(c=>obj(c)&&c.n&&!have.has(c.n+'|'+c.s))]}
 save();persistPicked();saveTrack();saveCo();sel=sel.filter(brand);if(!sel.length)sel=[D.brands[0].brand];counter=counter.filter(brand);admin();filters();render(true);alert('Backup restored.')};
/* ---------- v5 features ---------- */
const persistPicked=()=>{try{localStorage.setItem('mechvac-approach',JSON.stringify([...picked]))}catch(e){}};
const statusSel=n=>`<select data-st="${esc(n)}" aria-label="Visit status">${STATUSES.map(x=>`<option ${((track[n]||{}).s||'To visit')===x?'selected':''}>${x}</option>`).join('')}</select>`;
function movePill(){const b=document.querySelector('.modes button.on'),p=document.querySelector('.modes .pill');if(!b)return;p.style.width=b.offsetWidth+'px';p.style.transform=`translateX(${b.offsetLeft}px)`}
function tabs(){const t=mode==='cover'?[['list','Results'],['trip','Trip']]:[['list','Results'],['insights','Insights'],['trip','Trip']];
 if(coArea)t.push(['co','Companies']);
 if(!t.some(x=>x[0]===tab))tab='list';
 $('ptabs').innerHTML=t.map(([k,l])=>`<button role="tab" data-tab="${k}" class="${tab===k?'on':''}">${l}${k==='trip'&&picked.size?`<i>${picked.size}</i>`:''}</button>`).join('')}
$('ptabs').onclick=e=>{const k=e.target.closest('[data-tab]')?.dataset.tab;if(!k||k===tab)return;tab=k;const pb=$('pbody');pb.classList.remove('swap');void pb.offsetWidth;pb.classList.add('swap');pb.scrollTop=0;
 if(k==='list'){render(false)}else{panel();drawRoute(k==='trip')}
 if(k!=='co')map.getSource('co')?.setData(FC([]));else drawCo()};
function tripOrder(){let cur=HOME;const left=[...picked].map(n=>AREAS.find(a=>a.name===n)).filter(Boolean),out=[];
 while(left.length){let bi=0,bd=Infinity;left.forEach((a,i)=>{const d=turf.distance(cur,[a.longitude,a.latitude]);if(d<bd){bd=d;bi=i}});const a=left.splice(bi,1)[0];out.push({a,leg:bd,road:Math.round(bd*1.3)});cur=[a.longitude,a.latitude]}return out}
function tripStats(o){const road=o.reduce((x,y)=>x+y.road,0),hrs=road/45;return{road,hrs,days:Math.max(1,Math.ceil(hrs/8+o.length*.5))}}
function drawRoute(fit){if(!ready)return;const src=map.getSource('route');if(!src)return;
 const o=tab==='trip'?tripOrder():[];
 src.setData(FC(o.length?[turf.lineString([HOME,...o.map(x=>[x.a.longitude,x.a.latitude])])]:[]));
 map.getSource('stops').setData(FC(o.length?[turf.point(HOME,{n:'H'}),...o.map((x,i)=>turf.point([x.a.longitude,x.a.latitude],{n:String(i+1)}))]:[]));
 if(fit&&o.length)map.fitBounds(turf.bbox(FC([turf.point(HOME),...o.map(x=>turf.point([x.a.longitude,x.a.latitude]))])),{padding:pad(),maxZoom:8,duration:1200})}
function tripPanel(){const o=tripOrder(),st=tripStats(o);
 let h=`<h2>Trip planner</h2><div class="mu">Starts at Vadodara and visits your shortlisted areas nearest-first. Road distance is straight line × 1.3 and a rough guide only.</div>`;
 if(!o.length)h+=`<div class="card" style="padding-right:12px">No areas shortlisted yet. Open Results and tick <b>Shortlist</b> on the areas you want to visit.</div>`;
 else{h+=`<div class="stat"><div><b>${o.length}</b><span>stops</span></div><div><b>${st.road}</b><span>road km</span></div><div><b>${st.hrs.toFixed(1)}</b><span>drive h</span></div><div><b>${st.days}</b><span>days</span></div></div>
 <div class="row"><button class="primary" id="tripCopy">Copy plan</button><button id="tripCsv">Export CSV</button><button id="tripClear">Clear all</button></div><div class="mu" style="margin-top:6px">Days = 8 h of driving a day plus half a day per visit.</div><div style="margin-top:12px">`;
 h+=o.map(({a,road},i)=>`<div class="card" style="--i:${i}" data-t="${esc(a.name)}"><span class="num2">${i+1}</span><b>${esc(a.name)}</b><small>${esc(a.state)} · ${road} km from ${i?'previous stop':'Vadodara'}</small><span class="tag ${a.potential==='High'?'r':'a'}">${a.potential}</span>${a.sectors.slice(0,3).map(k=>`<span class="tag c">${esc(SECTORS[k].name)}</span>`).join('')}
  <div class="row">${statusSel(a.name)}<input data-note="${esc(a.name)}" placeholder="Note / contact" value="${esc((track[a.name]||{}).n||'')}" style="flex:1;min-width:120px"></div></div>`).join('')+'</div>'}
 $('pbody').innerHTML=h;$('legend').innerHTML=`<div><i style="background:#0b7f96"></i>Numbered stop</div><div><i style="background:#f5a524"></i>Route from Vadodara (H)</div>`}
function tripRows(){const o=tripOrder();return o.map(({a,leg,road},i)=>({Order:i+1,Area:a.name,State:a.state,Potential:a.potential,'Leg road km (est.)':road,Status:(track[a.name]||{}).s||'To visit',Note:(track[a.name]||{}).n||'',Industries:a.sectors.map(k=>SECTORS[k].name).join(', '),'Pumps to offer':[...new Set(a.sectors.map(k=>SECTORS[k].pumps))].join('; ')}))}
function tripCsv(){const r=tripRows();if(!r.length)return;const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(safe(r)),'trip');XLSX.writeFile(w,'trip-plan.csv',{bookType:'csv'})}
function tripCopy(btn){const o=tripOrder(),st=tripStats(o);
 const t=`Mechvac approach plan (from Vadodara)\n${o.length} stops · about ${st.road} km by road · about ${st.days} days\n\n`+o.map(({a,road},i)=>`${i+1}. ${a.name}, ${a.state} (${a.potential}) - ${road} km - ${(track[a.name]||{}).s||'To visit'}${(track[a.name]||{}).n?' - '+track[a.name].n:''}`).join('\n');
 const done=()=>{btn.textContent='Copied';setTimeout(()=>btn.textContent='Copy plan',1500)};
 (navigator.clipboard?.writeText(t)||Promise.reject()).then(done).catch(()=>prompt('Copy this plan:',t))}
function insightPanel(){const {list,total}=spots(),by={},sec={};
 list.forEach(x=>{by[x.a.state]=(by[x.a.state]||0)+1;x.a.sectors.forEach(k=>sec[k]=(sec[k]||0)+1)});
 const bars=o=>{const e=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,10),m=Math.max(1,...e.map(x=>x[1]));return e.map(([k,v])=>`<div class="brow"><span>${esc(SECTORS[k]?.name||k)}</span><div class="bar" style="width:${v/m*100}%"></div><b>${v}</b></div>`).join('')||'<div class="mu">Nothing to show.</div>'};
 const avg=list.length?Math.round(list.reduce((x,y)=>x+y.score,0)/list.length):0;
 $('pbody').innerHTML=`<h2>Insights</h2><div class="mu">Based on the ${mode==='empty'?'empty':'counter'} spots at ${radius()} km.</div>
 <div class="stat"><div><b>${list.length}</b><span>spots</span></div><div><b>${total?Math.round(list.length/total*100):0}%</b><span>of areas</span></div><div><b>${list.filter(x=>x.a.potential==='High').length}</b><span>high</span></div><div><b>${avg}</b><span>avg score</span></div></div>
 <h3>Spots by state</h3>${bars(by)}<h3>Industries in these spots</h3>${bars(sec)}
 <h3>Top 5 by priority score</h3>${list.slice(0,5).map((x,i)=>`<div class="card" style="--i:${i}" data-s="${esc(x.a.name)}"><span class="score" style="--v:${x.score}">${x.score}</span><b>${esc(x.a.name)}</b><small>${esc(x.a.state)} · ${Math.round(x.home)} km from Vadodara</small></div>`).join('')||'<div class="mu">None.</div>'}`}
function flyPoint(lng,lat,html,z=9){setView('map');popup?.remove();popup=new maplibregl.Popup().setLngLat([lng,lat]).setHTML(html).addTo(map);map.flyTo({center:[lng,lat],zoom:z,duration:1500,offset:shift()})}
function flyArea(n){const a=AREAS.find(x=>x.name===n);if(!a)return;flyPoint(a.longitude,a.latitude,`<b>${esc(a.name)}</b><br>${a.potential} potential · ${esc(a.state)}<br>${esc(a.sectors.map(k=>SECTORS[k].name).join(', '))}<br><a href="#" data-co="${esc(a.name)}"><b>Companies by industry ▸</b></a><br><a target="_blank" rel="noopener" href="${gsearch('industrial area '+a.name+' '+a.state)}">Open in Google Maps ↗</a>`,8.5)}

/* ---------- companies by industry ---------- */
const SECRE={P:'pharma|pharmaceut|drug|biotech|remed|laborator|lifescien|formulation|medicare|healthcare',C:'chem|solvent|dye|pigment|resin|agro|pesticide|fertili|intermediate|organic|paint|coat',PC:'petro|refiner|lubric|polymer|oil',F:'food|dairy|milk|beverage|biscuit|snack|ice cream|flour|spice|sugar|edible|bakery',K:'pack|container|carton|bottle|label|laminat|film',PL:'plastic|polymer|polyplast|extru|mould|mold|pvc|pipe',R:'rubber|tyre|tire|elastomer',A:'auto|motor|engine|forging|casting|gear|brake|axle|wheel|component',T:'transformer|electric|switchgear|power|cable|conductor|insulat',S:'solar|photovoltaic|renewable',B:'batter|lithium|energy storage|accumulator',M:'medical|surgical|syringe|healthcare|implant|disposable',X:'textile|mill|fabric|yarn|spinning|weaving|denim|dyeing|processor',G:'ceramic|tiles|sanitary|vitrified|porcelain|glass|refractor',ST:'steel|metal|alloy|foundr|iron|wire|tube|aluminium|copper|forge',E:'engineer|machine|fabricat|tools|pump|equipment|process|industries|works'};
let coArea='',coSector='',coRes=null,coBusy=false,coMsg='',coRad=15,coKey='';
let myCo={};try{myCo=JSON.parse(localStorage.getItem('mechvac-companies')||'{}')}catch(e){}
const saveCo=()=>{try{localStorage.setItem('mechvac-companies',JSON.stringify(myCo))}catch(e){}};
const mapsLink=(n,a)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(n+' '+(a?a.name+' '+a.state:''));
const secTest=k=>k?new RegExp(SECRE[k],'i'):null;
function openCo(name){const a=AREAS.find(x=>x.name===name);if(!a)return;
 if(coArea!==name){coArea=name;coSector=a.sectors[0]||'';coRes=null;coMsg=''}
 popup?.remove();document.body.classList.remove('full');tab='co';setView(phone()?'list':'map');
 const pb=$('pbody');pb.classList.remove('swap');void pb.offsetWidth;pb.classList.add('swap');pb.scrollTop=0;
 panel();map.flyTo({center:[a.longitude,a.latitude],zoom:9,duration:1300,offset:shift()});drawCo()}
const coList=()=>{const a=AREAS.find(x=>x.name===coArea),re=secTest(coSector);
 const mine=(myCo[coArea]||[]).map((c,i)=>({...c,mine:1,i})).filter(c=>!coSector||c.s===coSector||!c.s);
 const osm=(coRes||[]).filter(c=>!re||re.test(c.n+' '+c.tags)).map(c=>({...c}));
 return{a,mine,osm}};
function coPanel(){const {a,mine,osm}=coList();if(!a)return;
 const chips=[...a.sectors,...Object.keys(SECTORS).filter(k=>!a.sectors.includes(k))];
 const secName=coSector?SECTORS[coSector].name:'All industries';
 const q=(coSector?SECTORS[coSector].name+' companies':'industrial companies')+' in '+a.name+' '+a.state;
 let h=`<button id="coBack" style="margin-bottom:8px">← Back to results</button><h2>${esc(a.name)}</h2><div class="mu">${esc(a.state)} · pick an industry, then open Google Maps or load a company list.</div>
 <h3>Industry</h3><div class="row"><button data-cs="" class="${coSector?'':'primary'}">All</button>${chips.map(k=>`<button data-cs="${k}" class="${coSector===k?'primary':''}">${esc(SECTORS[k].name)}${a.sectors.includes(k)?' ★':''}</button>`).join('')}</div>
 <div class="mu" style="margin-top:6px">★ = industries I expect in this area (desk judgement).</div>
 <h3>${esc(secName)} on Google Maps</h3><div class="row"><a class="btn primary" target="_blank" rel="noopener" href="${gsearch(q)}">Open Google Maps ↗</a><a class="btn" target="_blank" rel="noopener" href="${gsearch(secName+' manufacturers near '+a.name)}">Manufacturers ↗</a></div>
 <h3>Company list on this platform</h3><div class="row"><select id="coR"><option value="10">10 km</option><option value="15">15 km</option><option value="25">25 km</option></select><button class="primary" id="coLoad">${coBusy?'Loading…':coRes?'Reload':'Load companies'}</button>${(mine.length||osm.length)?'<button id="coCsv">Export CSV</button>':''}</div>
 <div class="mu" style="margin-top:6px">${esc(coMsg)||'Loads companies from OpenStreetMap around this area. It is community data: names and places are real, but many Indian plants are missing and industry is matched from the name. Treat it as a starting list.'}</div>
 <h3>Add a company you found (saved in this browser)</h3>
 <div class="row"><input id="coN" placeholder="Company name" style="flex:1;min-width:140px"><input id="coP" placeholder="Phone / contact" style="flex:1;min-width:110px"></div><div class="row" style="margin-top:6px"><input id="coNote" placeholder="Note" style="flex:1;min-width:140px"><button id="coAdd">Add</button></div>
 <h3>${mine.length+osm.length} companies · ${esc(secName)}</h3>`;
 const card=(c,i)=>`<div class="card" style="--i:${i}${c.lat?'':';cursor:default'}" ${c.lat?`data-cf="${c.mine?'m':'o'}${c.mine?c.i:i}"`:''}><b>${esc(c.n)}</b>${c.mine?'<span class="tag a">Added by you</span>':''}<small>${esc(c.t||c.note||'')}${c.p?' · '+esc(c.p):''}${c.d!=null?' · '+c.d.toFixed(1)+' km from centre':''}</small>
  <div class="row"><a class="btn" target="_blank" rel="noopener" href="${mapsLink(c.n,a)}">Google Maps ↗</a>${c.mine?`<button data-cdel="${c.i}">Remove</button>`:''}</div></div>`;
 h+=mine.map(card).join('')+osm.map((c,i)=>card(c,i)).join('')||'';
 if(!mine.length&&!osm.length)h+=`<div class="mu">${coRes?'Nothing matched this industry. Try "All", a larger radius, or Google Maps above.':'No list loaded yet.'}</div>`;
 $('pbody').innerHTML=h;$('coR').value=String(coRad)}
function drawCo(){if(!ready)return;const {a,mine,osm}=coList();
 const f=[...osm.filter(c=>c.lat).map(c=>turf.point([c.lon,c.lat],{n:c.n,t:c.t||'',g:mapsLink(c.n,a),mine:0})),...mine.filter(c=>c.lat).map(c=>turf.point([c.lon,c.lat],{n:c.n,t:c.note||'',g:mapsLink(c.n,a),mine:1}))];
 map.getSource('co')?.setData(FC(f))}
async function coLoad(){const a=AREAS.find(x=>x.name===coArea);if(!a||coBusy)return;const here=()=>{if(tab==='co')coPanel()};coBusy=true;coMsg='Contacting OpenStreetMap…';coPanel();
 const R=coRad*1000,all=Object.values(SECRE).join('|'),aro=`(around:${R},${a.latitude},${a.longitude})`;
 const q=`[out:json][timeout:25];(`+['"man_made"="works"','"industrial"','"office"="company"','"building"="industrial"','"landuse"="industrial"','"craft"','"factory"'].map(t=>`nwr${aro}["name"][${t}];`).join('')+`nwr${aro}["name"~"${all}",i]["shop"!~"."]["highway"!~"."]["amenity"!~"."];);out center tags 600;`;
 let data=null,err='';
 for(const url of ['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter']){
  try{const r=await fetch(url,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});if(!r.ok)throw new Error('HTTP '+r.status);data=await r.json();break}catch(e){err=e.message}}
 coBusy=false;
 if(coArea!==a.name){coMsg='';return here()} // another area was opened while this one was loading
 if(!data){coMsg='Could not reach OpenStreetMap ('+err+'). Check the internet or office firewall, or use the Google Maps button.';here();return}
 const seen=new Set(),out=[];
 for(const e of data.elements){const t=e.tags||{},n=(t.name||t['name:en']||'').trim(),lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(!n||lat==null)continue;const key=n.toLowerCase();if(seen.has(key))continue;seen.add(key);
  const kind=t.man_made==='works'||t.factory?'Factory / works':t.office?'Company office':t.landuse==='industrial'?'Industrial area':t.craft?('Workshop: '+t.craft):t.industrial?('Industrial: '+t.industrial):'Business';
  out.push({n,lat,lon,t:kind+(t['addr:city']?' · '+t['addr:city']:''),tags:Object.entries(t).filter(([k])=>/^(industrial|product|craft|factory|description|operator)$/.test(k)).map(x=>x[1]).join(' '),d:turf.distance([a.longitude,a.latitude],[lon,lat])})}
 out.sort((x,y)=>x.d-y.d);coRes=out;coMsg=`${out.length} named places found within ${coRad} km (OpenStreetMap, loaded just now).`;here();if(tab!=='co')return;drawCo();
 if(out.length)map.flyTo({center:[a.longitude,a.latitude],zoom:coRad>15?9:10,duration:900,offset:shift()})}
function coCsv(){const {a,mine,osm}=coList(),nm=coSector?SECTORS[coSector].name:'All';
 const rows=[...mine.map(c=>({Area:a.name,State:a.state,Industry:nm,Company:c.n,Source:'Added by me',Contact:c.p||'',Note:c.note||'','Km from centre':'','Google Maps':mapsLink(c.n,a)})),...osm.map(c=>({Area:a.name,State:a.state,Industry:nm,Company:c.n,Source:'OpenStreetMap',Contact:'',Note:c.t,'Km from centre':c.d.toFixed(1),'Google Maps':mapsLink(c.n,a)}))];
 const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(safe(rows)),'companies');XLSX.writeFile(w,`companies-${a.name.replace(/[^\w]+/g,'-')}.csv`,{bookType:'csv'})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-co]');if(!b)return;e.preventDefault();e.stopPropagation();openCo(b.dataset.co)},true);
$('pbody').addEventListener('click',e=>{if(tab!=='co')return;const t=e.target;
 const cs=t.closest('[data-cs]');if(cs){coSector=cs.dataset.cs;panel();drawCo();return}
 if(t.id==='coBack'){tab='list';render(false);map.getSource('co')?.setData(FC([]));return}
 if(t.id==='coLoad')return coLoad();if(t.id==='coCsv')return coCsv();
 if(t.id==='coAdd'){const n=$('coN').value.trim();if(!n)return;(myCo[coArea]=myCo[coArea]||[]).push({n,p:$('coP').value.trim(),note:$('coNote').value.trim(),s:coSector});saveCo();panel();drawCo();return}
 const d=t.closest('[data-cdel]');if(d){const i=+d.dataset.cdel;if(!confirm(`Remove ${myCo[coArea][i].n}?`))return;myCo[coArea].splice(i,1);saveCo();panel();drawCo();return}
 const f=t.closest('[data-cf]');if(f&&!t.closest('a,button')){const {mine,osm}=coList(),v=f.dataset.cf,c=v[0]==='m'?mine.find(x=>x.i===+v.slice(1)):osm[+v.slice(1)];if(c&&c.lat){if(phone())setView('map');map.flyTo({center:[c.lon,c.lat],zoom:14,duration:1200,offset:shift()})}}});
$('pbody').addEventListener('change',e=>{if(e.target.id==='coR')coRad=+e.target.value});
/* global search */
let gHits=[];
function gFind(q){q=q.trim().toLowerCase();if(!q)return[];const out=[];
 AREAS.filter(a=>a.name.toLowerCase().includes(q)).slice(0,4).forEach(a=>out.push({k:'Area',l:a.name,s:a.state,go:()=>flyArea(a.name)}));
 D.cities.filter(c=>c.city.toLowerCase().includes(q)).slice(0,3).forEach(c=>out.push({k:'City',l:c.city,s:c.state,go:()=>flyPoint(c.longitude,c.latitude,`<b>${esc(c.city)}</b><br>${esc(c.district)}, ${esc(c.state)}`,10)}));
 D.brands.filter(b=>b.brand.toLowerCase().includes(q)).slice(0,3).forEach(b=>out.push({k:'Brand',l:b.brand,s:b.india_headquarters?.city||'',go:()=>{document.querySelector('[data-mode=cover]').click();sel=[b.brand];render(true)}}));
 D.brands.forEach(b=>b.service_centres.forEach((r,i)=>{if(out.length<12&&has(r)&&(r.name+' '+r.city).toLowerCase().includes(q)&&out.filter(x=>x.k==='Location').length<3)out.push({k:'Location',l:r.name,s:b.brand,go:()=>openRec(b.brand,i)})}));
 return out}
const gres=$('gres');
$('gsearch').oninput=e=>{gHits=gFind(e.target.value);gres.innerHTML=gHits.map((h,i)=>`<div data-i="${i}"><em>${h.k}</em>${esc(h.l)}<small>${esc(h.s)}</small></div>`).join('')||'<div><small>No match</small></div>';gres.classList.toggle('open',!!e.target.value.trim())};
gres.onmousedown=e=>{const d=e.target.closest('[data-i]');if(d){e.preventDefault();gHits[+d.dataset.i].go();gres.classList.remove('open');$('gsearch').blur()}};
$('gsearch').onkeydown=e=>{if(e.key==='Enter'&&gHits[0]){gHits[0].go();gres.classList.remove('open');$('gsearch').blur()}if(e.key==='Escape'){gres.classList.remove('open');$('gsearch').blur()}};
$('gsearch').onblur=()=>setTimeout(()=>gres.classList.remove('open'),150);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$('gsearch').focus()}});
/* base map style */
$('base').onchange=()=>{const v=$('base').value,lab=v==='sat'?'none':'visible';
 map.setPaintProperty('sat','raster-brightness-max',v==='dark'?.38:v==='sat'?1:.85);
 for(const l of ['places','roads'])map.setLayoutProperty(l,'visibility',lab)};
$('lcol').onclick=()=>{const on=document.body.classList.toggle('lclosed');$('lcol').textContent=on?'Show brands':'Hide brands';$('lcol').setAttribute('aria-pressed',on);setTimeout(()=>draw(true),420)};
addEventListener('resize',movePill);document.fonts?.ready.then(movePill);
const themeLabel=()=>{const v=themeMode();$('theme').textContent='Colours: '+v[0].toUpperCase()+v.slice(1)};themeLabel();
$('theme').onclick=()=>{nextTheme();themeLabel();movePill()};
$('wide').onclick=()=>{const on=document.body.classList.toggle('full');$('wide').textContent=on?'Show panels':'Full map';$('wide').setAttribute('aria-pressed',on);setTimeout(()=>draw(true),420)};
filters();list();panel();movePill();
if(innerWidth<=1100&&!phone()){document.body.classList.add('lclosed');$('lcol').textContent='Show brands'}
})();
