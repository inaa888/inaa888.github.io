/* Local atlas fallback: keeps the geography and city markers available when third-party map scripts or tiles cannot load. */
function renderVectorMap(){
  const root=document.getElementById('map');
  root.classList.add('vector-map');
  root.setAttribute('role','group');
  const pins=cities.map((c,i)=>{
    const x=Math.max(4,Math.min(95,33+(c.xy[1]-5.5)*5.3));
    const y=Math.max(6,Math.min(91,18+(55.1-c.xy[0])*8.2));
    return `<button class="fallback-pin ${i<12?'major':''}" style="left:${x}%;top:${y}%" data-city="${i}" aria-label="${c.name[L()]}"><i></i><span>${c.name[L()]}</span></button>`;
  }).join('');
  const statePins=states.map((s,i)=>{
    const x=Math.max(4,Math.min(95,33+(s[2]-5.5)*5.3));
    const y=Math.max(6,Math.min(91,18+(55.1-s[1])*8.2));
    return `<button class="fallback-state" style="left:${x}%;top:${y}%" data-state="${i}" aria-label="${s[0]}">·</button>`;
  }).join('');
  root.innerHTML=`<div class="vector-map-label">${lang==='kk'?'Германия · Орталық Еуропа':lang==='ru'?'Германия · Центральная Европа':'Germany · Central Europe'}</div>${pins}${statePins}<div class="vector-map-credit">${lang==='kk'?'Схемалық офлайн карта · егжей-тегжейлі карта интернетпен ашылады':lang==='ru'?'Схематичный офлайн-атлас · подробная карта откроется при подключении к сети':'Schematic offline atlas · detailed map appears when connected'}</div>`;
  root.querySelectorAll('[data-city]').forEach(b=>b.addEventListener('click',()=>showCity(+b.dataset.city)));
  root.querySelectorAll('[data-state]').forEach(b=>b.addEventListener('click',()=>{
    const s=states[+b.dataset.state];
    document.querySelectorAll('.state-chip').forEach(x=>x.classList.toggle('selected',+x.dataset.state===+b.dataset.state));
    document.getElementById('map-city-name').textContent=s[0];
    document.getElementById('map-city-copy').textContent=lang==='kk'?`${t(s[3])} аймағындағы федералдық жер. Нақты картаға көшу үшін интернет қосылымын пайдаланыңыз.`:lang==='ru'?`Федеральная земля в регионе «${t(s[3])}». Для подробной карты подключитесь к интернету.`:`A federal state in ${t(s[3])}. Connect to the internet for the detailed map.`;
    document.getElementById('map-city-meta').textContent=t('states');
    document.getElementById('map-card-image').style.backgroundImage="url('germany-map.svg')";
    document.getElementById('map-card').classList.add('open');
  }));
}
window.initMap=function(){
  if(!window.L||typeof window.L.map!=='function'){map={flyTo(){}};renderVectorMap();return;}
  if(!map||typeof map.flyTo!=='function'){
    map=window.L.map('map',{scrollWheelZoom:false}).setView([51.15,10.35],6);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
    markerLayer=window.L.layerGroup().addTo(map);cityLayer=window.L.layerGroup().addTo(map);
  }
  document.getElementById('map').classList.remove('vector-map');
  markerLayer.clearLayers();cityLayer.clearLayers();
  cities.forEach((c,i)=>window.L.circleMarker(c.xy,{radius:i<12?7:5,color:i<12?'#a83b35':'#d1a846',fillColor:i<12?'#a83b35':'#d1a846',fillOpacity:.95,weight:2}).addTo(i<12?markerLayer:cityLayer).bindTooltip(c.name[L()]).on('click',()=>showCity(i)));
  states.forEach(s=>window.L.circleMarker([s[1],s[2]],{radius:3,color:'#454841',fillColor:'#454841',fillOpacity:.6,weight:1}).addTo(cityLayer).bindTooltip(s[0]));
};
if(!window.L||typeof window.L.map!=='function')renderVectorMap();
const cityTrack=document.getElementById('city-track');
function setCityImageBackups(){cityTrack.querySelectorAll('.city-image').forEach((el,i)=>{if(!el.style.backgroundImage.includes('fallback-'))el.style.backgroundImage+=`,url('${cities[i].region[0]==='south'?'fallback-alpine.svg':'fallback-city.svg'}')`})}
setCityImageBackups();new MutationObserver(setCityImageBackups).observe(cityTrack,{childList:true});
const mapCardImage=document.getElementById('map-card-image');new MutationObserver(()=>{if(mapCardImage.style.backgroundImage&&!mapCardImage.style.backgroundImage.includes('fallback-'))mapCardImage.style.backgroundImage+=",url('fallback-city.svg')"}).observe(mapCardImage,{attributes:true,attributeFilter:['style']});
document.addEventListener('error',e=>{
  const img=e.target;if(!img||img.tagName!=='IMG'||img.dataset.localFallback)return;
  img.dataset.localFallback='1';
  const alt=(img.alt||'').toLowerCase();
  img.src=img.closest('.person')||alt.includes('portrait')||alt.includes('einstein')||alt.includes('goethe')||alt.includes('luther')||alt.includes('sophie')||alt.includes('adenauer')||alt.includes('bismarck')?'fallback-portrait.svg':img.closest('.food-item')||alt.includes('cake')||alt.includes('bread')||alt.includes('pretzel')||alt.includes('food')?'fallback-food.svg':'fallback-city.svg';
},true);

