(()=>{
const KEY='mechvac-coverage-v2', $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=JSON.parse(JSON.stringify(SEED));
try{const s=localStorage.getItem(KEY);if(s)D.brands=JSON.parse(s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D.brands))}catch(e){alert('This browser blocked saving. Export CSV to keep your changes.')}};
const COLORS=['#22d3ee','#a78bfa','#34d399','#f472b6','#facc15','#60a5fa','#f87171','#a3e635'];
let sel=['Busch'], mode='cover', counter=['Busch','Leybold','Edwards','Atlas Copco'], anyMissing=false, potential='', picked=new Set(), popup=null, ready=false;
try{picked=new Set(JSON.parse(localStorage.getItem('mechvac-approach')||'[]'))}catch(e){}
const HOME=[73.18,22.31];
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

const map=new maplibregl.Map({container:'map',attributionControl:false,bounds:INDIA,fitBoundsOptions:{padding:20},style:{version:8,
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sources:{sat:{type:'raster',tiles:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],tileSize:256,maxzoom:18,attribution:'Imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community'},
  ofm:{type:'vector',url:'https://tiles.openfreemap.org/planet',attribution:'Labels © <a href="https://openfreemap.org">OpenFreeMap</a> © OpenMapTiles © OpenStreetMap contributors'}},
 layers:[{id:'sat',type:'raster',source:'sat',paint:{'raster-saturation':-0.1,'raster-brightness-max':0.85}},
  {id:'roads',type:'line',source:'ofm','source-layer':'transportation',minzoom:8,filter:['in',['get','class'],['literal',['motorway','trunk','primary']]],paint:{'line-color':'#fde68a','line-opacity':.55,'line-width':1.2}},
  {id:'places',type:'symbol',source:'ofm','source-layer':'place',filter:['in',['get','class'],['literal',['state','city','town']]],layout:{'text-field':['coalesce',['get','name_en'],['get','name']],'text-font':['Noto Sans Regular'],'text-size':12},paint:{'text-color':'#fff','text-halo-color':'#000','text-halo-width':1.4}}]}});
map.addControl(new maplibregl.NavigationControl(),'top-right');
map.addControl(new maplibregl.ScaleControl(),'bottom-right');
map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
map.on('error',e=>{if(e.sourceId||/fetch|tile|load/i.test(e.error?.message||''))$('err').style.display='block'});

map.once('style.load',()=>{
 setTimeout(()=>{if(innerWidth<=860)document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')},1500);
 for(const s of ['veil','cov','pts','city','spot'])map.addSource(s,{type:'geojson',data:FC([])});
 map.addLayer({id:'veil',type:'fill',source:'veil',paint:{'fill-color':'#ef4444','fill-opacity':.22}},'places');
 map.addLayer({id:'cov-fill',type:'fill',source:'cov',paint:{'fill-color':['get','fill'],'fill-opacity':0}},'places');
 map.addLayer({id:'cov-line',type:'line',source:'cov',paint:{'line-color':['get','color'],'line-width':2,'line-dasharray':[2,2]}},'places');
 map.addLayer({id:'glow',type:'circle',source:'pts',paint:{'circle-radius':16,'circle-color':['get','color'],'circle-blur':1,'circle-opacity':.85}});
 map.addLayer({id:'pts',type:'circle',source:'pts',paint:{'circle-radius':['case',['get','hq'],8,6],'circle-color':['get','color'],'circle-stroke-color':['get','stroke'],'circle-stroke-width':2.5}});
 map.addLayer({id:'city',type:'circle',source:'city',paint:{'circle-radius':9,'circle-color':['get','color'],'circle-stroke-color':'#fff','circle-stroke-width':3}});
 map.addLayer({id:'spot-glow',type:'circle',source:'spot',paint:{'circle-radius':20,'circle-color':['get','color'],'circle-blur':1}});
 map.addLayer({id:'spot',type:'circle',source:'spot',paint:{'circle-radius':['get','r'],'circle-color':['get','color'],'circle-stroke-color':'#fff','circle-stroke-width':2}});
 map.on('click','spot',e=>openSpot(e.features[0].properties.name));
 map.on('mouseenter','spot',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','spot',()=>map.getCanvas().style.cursor='');
 map.on('click','pts',e=>{const p=e.features[0].properties;openRec(p.brand,+p.i)});
 map.on('mouseenter','pts',()=>map.getCanvas().style.cursor='pointer');map.on('mouseleave','pts',()=>map.getCanvas().style.cursor='');
 const dash=[[0,4,3],[1,4,2],[2,4,1],[3,4,0],[0,1,3,3],[0,2,3,2],[0,3,3,1]];let step=0;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{step=(step+1)%dash.length;map.setPaintProperty('cov-line','line-dasharray',dash[step])},110);
 ready=true;render(true);
});

function rec(n,i){const b=brand(n);return i<0?b.india_headquarters:b.service_centres[i]}
function openRec(n,i){
 const r=rec(n,i);if(!r||!has(r))return;
 popup?.remove();
 const sup=D.brands.filter(b=>b.service_centres.some(x=>x.address===r.address)).map(b=>b.brand);
 const web=/^https?:\/\//.test(r.website)?`<a href="${esc(r.website)}" target="_blank" rel="noopener">Source / website ↗</a>`:'';
 popup=new maplibregl.Popup({maxWidth:'300px'}).setLngLat([+r.longitude,+r.latitude]).setHTML(
  `<b>${i<0?'<span class="o">India HQ · </span>':''}${esc(n)}</b><br><b>${esc(r.name)}</b><br>${esc(r.address)}<br>${esc(r.city)}, ${esc(r.state)}<br>${esc(r.type)} · ${esc(r.role)}<br>Status: ${esc(r.verification_status)}<br>Brands at this address: ${esc(sup.join(', ')||n)}${r.phone?'<br>☎ '+esc(r.phone):''}${r.email?'<br>✉ '+esc(r.email):''}${r.note?'<br><i>'+esc(r.note)+'</i>':''}<br><small>Pin position is approximate.</small><br>${web} · <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name+' '+r.address)}">Check in Google Maps ↗</a>`).addTo(map);
 map.flyTo({center:[+r.longitude,+r.latitude],zoom:Math.max(map.getZoom(),9.5),duration:1400});
}

const activeNames=()=>(mode==='empty'?D.brands.map(b=>b.brand):counter).filter(brand);
const brandRecs=n=>typed(brand(n)).filter(counted);
function spots(){
 const names=activeNames(), per=names.map(n=>[n,brandRecs(n)]);
 if(!names.length)return{names,list:[],total:0};
 const scope=AREAS.filter(a=>(!$('region').value||a.region===$('region').value)&&(!$('fState').value||a.state===$('fState').value)&&(!potential||a.potential===potential));
 const list=scope.map(a=>{let best={d:Infinity,r:null,n:''};const missing=[];
  for(const [n,l] of per){const m=nearest(a,l);if(m.d>radius())missing.push(n);if(m.d<best.d)best={...m,n}}
  return{a,best,missing,home:turf.distance(HOME,[a.longitude,a.latitude])}})
  .filter(x=>mode==='counter'&&anyMissing?x.missing.length:x.missing.length===names.length)
  .sort((x,y)=>(y.a.potential==='High')-(x.a.potential==='High')||x.home-y.home);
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
 if(fit)map.fitBounds(sp.length?turf.bbox(FC(sp)):INDIA,{padding:45,maxZoom:8,duration:1200});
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
 if(fit)map.fitBounds(all.length?turf.bbox(FC(all)):INDIA,{padding:{top:90,bottom:50,left:50,right:50},maxZoom:9.5,duration:1300});
}

function count(el,v){const a=+el.textContent||0,t0=performance.now();const f=t=>{const k=Math.min((t-t0)/500,1);el.textContent=Math.round(a+(v-a)*k);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>el.textContent=v,600)}

function list(){
 const q=$('search').value.toLowerCase(), multi=mode==='cover'?$('multi')?.checked:mode==='counter';
 const active=mode==='cover'?sel:activeNames();
 const tools=mode==='cover'?`<label><input type="checkbox" id="multi" ${multi?'checked':''}> Compare several brands</label>`
  :mode==='counter'?`<div class="row"><button data-all="1">Select all</button><button data-all="0">Clear</button><span>${counter.length} selected</span></div>`
  :'Empty spots checks all brands together.';
 $('brandTools').innerHTML=tools;
 $('brands').innerHTML=D.brands.filter(b=>b.brand.toLowerCase().includes(q)).map(b=>{const on=active.includes(b.brand),n=b.service_centres.filter(r=>has(r)&&serves(r)).length;
  return `<div class="brand ${on&&mode!=='empty'?'on':''}" data-b="${esc(b.brand)}" tabindex="0" role="button" aria-pressed="${on}"><span>${multi?`<input type="checkbox" ${on?'checked':''} tabindex="-1">`:''}</span><span class="ini" ${mode==='cover'&&on&&sel.length>1?`style="background:${colour(b.brand)};color:#000"`:''}>${esc(b.brand.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span><span>${esc(b.brand)}<small>${esc(b.india_headquarters?.city||'No India HQ found')}</small></span><span class="num">${n}<small>mapped</small></span></div>`}).join('');
}
const kpi=a=>a.forEach(([v,l],i)=>{count($('k'+(i+1)),v);$('l'+(i+1)).textContent=l});
const gsearch=q=>'https://www.google.com/maps/search/'+encodeURIComponent(q);
function spotPanel(){
 const {names,list,total}=spots(),km=radius();
 kpi([[names.length,'Brands checked'],[total,'Industrial areas checked'],[list.filter(x=>x.a.potential==='High').length,'High-potential spots'],[list.length,mode==='empty'?'Empty spots':'Counter spots']]);
 let h=mode==='empty'?`<h2>Empty spots</h2><div class="mu">Industrial areas with no mapped service location of any brand within ${km} km (straight line).</div>`
  :`<h2>Counter spots</h2><div class="mu">Areas where ${anyMissing?'at least one selected brand has no':'none of the selected brands has a'} mapped service location within ${km} km.</div><label class="row" style="margin-top:8px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="anyMissing" ${anyMissing?'checked':''}> Also show areas missing only some selected brands</label>`;
 h+=`<div class="row" style="margin-top:10px"><select id="potential"><option value="">High + medium</option><option ${potential==='High'?'selected':''}>High</option><option ${potential==='Medium'?'selected':''}>Medium</option></select><button class="primary" id="exSpots">Export ${list.some(x=>picked.has(x.a.name))?'shortlist':'list'} (CSV)</button></div><div class="mu" style="margin-top:6px">Sorted by potential, then distance from Vadodara. Potential and applications are indicative: confirm on visit.</div>`;
 if(!names.length)h+='<div class="card a">Select at least one brand.</div>';
 else if(!list.length)h+=`<div class="card">No spots at ${km} km with these filters. Try a smaller radius.</div>`;
 h+='<div style="margin-top:10px">'+list.map(({a,best,missing,home})=>{const sec=a.sectors.map(k=>SECTORS[k]);return `<div class="card" data-s="${esc(a.name)}"><b>${esc(a.name)}</b><small>${esc(a.state)} · ${Math.round(home)} km from Vadodara</small>
  <span class="tag ${a.potential==='High'?'r':'a'}">${a.potential} potential</span>${sec.map(s=>`<span class="tag c">${esc(s.name)}</span>`).join('')}
  <small style="margin-top:6px">${best.r?`Nearest: ${esc(best.n)}, ${esc(best.r.city)} (${Math.round(best.d)} km)`:'No mapped location for these brands'}</small>
  ${mode==='counter'?`<small>Not available: ${esc(missing.join(', '))}</small>`:''}
  <small>Probable use: ${esc(sec.slice(0,2).map(s=>s.apps).join('; '))}</small><small>Offer: ${esc([...new Set(sec.slice(0,2).map(s=>s.pumps))].join('; '))}</small>
  <div class="row"><a class="btn" target="_blank" rel="noopener" href="${gsearch(sec[0].name+' companies in '+a.name+' '+a.state)}">Find companies ↗</a><label class="btn"><input type="checkbox" data-pick="${esc(a.name)}" ${picked.has(a.name)?'checked':''}> Shortlist</label></div></div>`}).join('')+'</div>';
 const st=$('panel').scrollTop;$('panel').innerHTML=h;$('panel').scrollTop=st;
 $('legend').innerHTML=`<div><i style="background:#ef4444"></i>High-potential spot</div><div><i style="background:#fbbf24"></i>Medium-potential spot</div><div><i style="background:#60a5fa"></i>Brand location and ${km} km area</div>`;
}
function exportSpots(){
 const {list}=spots(), chosen=list.some(x=>picked.has(x.a.name))?list.filter(x=>picked.has(x.a.name)):list;
 if(!chosen.length)return;
 const rows=chosen.map(({a,best,missing,home},i)=>{const s=a.sectors.map(k=>SECTORS[k]);return{'Sr.':i+1,Area:a.name,State:a.state,Potential:a.potential,Industries:s.map(x=>x.name).join(', '),'Probable applications':s.map(x=>x.apps).join('; '),'Pumps to offer':[...new Set(s.map(x=>x.pumps))].join('; '),'Nearest brand location':best.r?`${best.n}, ${best.r.city}`:'','Distance km':best.r?Math.round(best.d):'','Brands not available':missing.join(', '),'Km from Vadodara':Math.round(home),'Next step':''}});
 const w=XLSX.utils.book_new();XLSX.utils.book_append_sheet(w,XLSX.utils.json_to_sheet(safe(rows)),'spots');XLSX.writeFile(w,`${mode}-spots-${radius()}km.csv`,{bookType:'csv'});
}
function panel(){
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
 $('panel').innerHTML=h;
 $('legend').innerHTML=(sel.length>1?sel.map(n=>`<div><i style="background:${colour(n)}"></i>${esc(n)}</div>`).join(''):`<div><i style="background:#22d3ee"></i>Service centre / office, ${radius()} km</div>`)+`<div><i style="background:#fb923c"></i>India HQ, ${radius()} km</div><div><i style="background:#94a3b8"></i>Not counted (sales only, unconfirmed)</div><div><i style="border:2px solid #fbbf24"></i>Yellow ring: pending verification</div>`;
}
function filters(){
 for(const [id,k,label] of [['fState','state','All states'],['fCity','city','All cities']]){const el=$(id),v=el.value;
  const vals=[...new Set([...D.cities.map(c=>c[k]),...D.brands.flatMap(b=>b.service_centres.map(r=>r[k]))].filter(Boolean))].sort();
  el.innerHTML=`<option value="">${label}</option>`+vals.map(x=>`<option>${esc(x)}</option>`).join('');el.value=vals.includes(v)?v:''}
}
function render(fit){popup?.remove();map.getSource('city')?.setData(FC([]));list();panel();draw(fit)}
function choose(n){
 if(mode==='empty')return;
 if(mode==='counter'){counter=counter.includes(n)?counter.filter(x=>x!==n):[...counter,n];render(true);return}
 if($('multi').checked){sel=sel.includes(n)?(sel.length>1?sel.filter(x=>x!==n):sel):[...sel,n]}else sel=[n];
 $('load').classList.add('on');setTimeout(()=>{render(true);$('load').classList.remove('on')},250);
}
$('brands').onclick=e=>{const el=e.target.closest('.brand');if(el)choose(el.dataset.b)};
$('brands').onkeydown=e=>{const el=e.target.closest('.brand');if(el&&e.key==='Enter')choose(el.dataset.b)};
$('search').oninput=list;
$('brandTools').onchange=e=>{if(e.target.id!=='multi')return;if(!e.target.checked)sel=[sel[0]];else for(const n of ['Busch','Leybold','Edwards','Atlas Copco'])if(!sel.includes(n)&&brand(n))sel.push(n);render(true)};
$('brandTools').onclick=e=>{const a=e.target.dataset.all;if(a===undefined)return;counter=a==='1'?D.brands.map(b=>b.brand):[];render(true)};
function setView(v){document.body.dataset.view=v;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.view===v));if(v==='map')map.resize()}
document.querySelector('nav').onclick=e=>{const v=e.target.dataset.view;if(v)setView(v)};
document.querySelector('.modes').onclick=e=>{const m=e.target.dataset.mode;if(!m||m===mode)return;mode=m;
 document.querySelectorAll('.modes button').forEach(b=>b.classList.toggle('on',b.dataset.mode===m));
 $('radius').value=m==='cover'?'20':'100';$('fCity').value='';$('panel').scrollTop=0;
 $('fCity').style.display=m==='cover'?'':'none';document.querySelectorAll('.cov').forEach(el=>el.style.display=m==='cover'?'':'none');
 render(true)};
$('fbtn').onclick=()=>$('tools').classList.toggle('open');
$('region').onchange=()=>render(true);
new ResizeObserver(()=>map.resize()).observe($('mapwrap'));
function openSpot(name){
 const x=spots().list.find(y=>y.a.name===name);if(!x)return;const a=x.a;
 setView('map');popup?.remove();popup=new maplibregl.Popup().setLngLat([a.longitude,a.latitude]).setHTML(`<b>${esc(a.name)}</b><br>${a.potential} potential<br>${esc(a.sectors.map(k=>SECTORS[k].name).join(', '))}<br>${x.best.r?`Nearest: ${esc(x.best.n)}, ${Math.round(x.best.d)} km`:'No mapped location'}<br><a target="_blank" rel="noopener" href="${gsearch('industrial area '+a.name+' '+a.state)}">Open in Google Maps ↗</a>`).addTo(map);
 map.flyTo({center:[a.longitude,a.latitude],zoom:8.5,duration:1300});
}
$('panel').onchange=e=>{const t=e.target;
 if(t.id==='anyMissing'){anyMissing=t.checked;render(true)}
 if(t.id==='potential'){potential=t.value;render(true)}
 if(t.dataset.pick){t.checked?picked.add(t.dataset.pick):picked.delete(t.dataset.pick);try{localStorage.setItem('mechvac-approach',JSON.stringify([...picked]))}catch(e){}panel()}};
for(const id of ['radius','pending','hq','veil','fType'])$(id).onchange=()=>render(false);
$('fState').onchange=()=>{$('fCity').value='';render(true)};$('fCity').onchange=()=>render(true);
$('india').onclick=()=>map.fitBounds(INDIA,{padding:20});
$('panel').onclick=e=>{
 if(e.target.id==='exSpots')return exportSpots();
 const spot=e.target.closest('[data-s]');if(spot){if(!e.target.closest('.row'))openSpot(spot.dataset.s);return}
 if(e.target.dataset.hide){sel=sel.filter(x=>x!==e.target.dataset.hide);render(false);return}
 const c=e.target.closest('[data-c]'),r=e.target.closest('[data-r]');
 if(r||c)setView('map');
 if(r){const [n,i]=r.dataset.r.split('|');openRec(n,+i)}
 if(c){const x=D.cities.find(y=>y.city===c.dataset.c),ok=sel.some(n=>inside(x,brand(n)));
  map.getSource('city')?.setData(FC([turf.point([x.longitude,x.latitude],{color:ok?'#34d399':'#ef4444'})]));
  popup?.remove();popup=new maplibregl.Popup().setLngLat([x.longitude,x.latitude]).setHTML(`<b>${esc(x.city)}</b><br>${ok?`<span class="g">Inside a mapped ${radius()} km circle</span>`:`<span class="r">Outside mapped ${radius()} km service-centre radius – potential opportunity</span>`}`).addTo(map);
  map.flyTo({center:[x.longitude,x.latitude],zoom:10,duration:1500})}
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
$('reset').onclick=()=>{if(confirm('Discard your edits and restore the researched data?')){try{localStorage.removeItem(KEY)}catch(e){}D=JSON.parse(JSON.stringify(SEED));sel=['Busch'];counter=counter.filter(brand);admin();filters();render(true)}};
filters();list();panel();
})();
