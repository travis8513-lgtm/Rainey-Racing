import {API} from './config.js';
import {entries,seed,ordered,finals,today,green,driver,recap,dateText,escapeHTML as e,stats,score,subtotal,names} from './model.js';
const $=s=>document.querySelector(s);
const root=new URL('../',import.meta.url).href;
const hub=root+'race-hub/#';
const link=(href,text)=>'<a class="action" href="'+e(href)+'">'+e(text)+'</a>';
const img=(file,alt,dir='race')=>'<img src="'+root+'images/'+dir+'/'+encodeURIComponent(file)+'" alt="'+e(alt)+'">';
let d=seed,revision=-1,offset=0;
// Static hosting shares final results with the existing season tracker.
if(!API && globalThis.RACES_2027?.length){
 const races=seed.races.slice();
 for(const [i,r] of globalThis.RACES_2027.entries()){
  const track=r.track||'Camden Speedway';
  const idx=races.findIndex(x=>x.status==='Tentative'&&x.date===r.date&&
   x.track.trim().toLowerCase()===track.trim().toLowerCase());
  const final={...(idx>=0?races[idx]:{time:'',address:''}),...r,track,
   id:'static-'+i,status:'Final',results:r.results||[]};
  if(idx>=0)races[idx]=final;else races.push(final);
 }
 d={...seed,races};
}
const view=$('#view'),home=$('#rr-home'),tracker=$('#tkGrid');
const routes={race:'Race center',calendar:'Schedule',garage:'Garage',drivers:'Drivers',trophies:'Trophy room',partners:'Sponsors'};
const route=()=>location.hash.slice(1).split('/');
const title=(tag,name)=>'<small>'+e(tag)+'</small><h1>'+e(name)+'</h1>';
const metrics=values=>'<div class="metrics">'+values.map(([label,n])=>'<div><b>'+n+'</b>'+label+'</div>').join('')+'</div>';
function numbers(filter){
 const [a,b,c]=stats(d,filter);
 return metrics([['Feature wins',a],['Podiums',b],['Heat wins',c]]);
}
const live=()=>d.races.find(r=>r.status==='Live');
const next=()=>ordered(d).find(r=>r.status==='Confirmed'&&r.date>=today());
const newest=()=>finals(d).at(-1);
function timing(r){
 if(!r)return 'Awaiting team confirmation';
 // A finished race needs no start time, so don't nag about a missing one.
 return dateText(r.date)+(r.time?' · '+e(r.time)+' CT':r.status==='Final'?'':' · Time pending');
}
function countdown(){
 const el=$('#green-clock'),r=next();if(!el||!r||live())return;
 const delta=green(r)-Date.now();
 el.textContent=r.time&&delta>0?Math.floor(delta/86400000)+'d '+Math.floor(delta/3600000%24)+'h '+Math.floor(delta/60000%60)+'m to green':r.date===today()?'Race day':'';
}
function row(x){
 return '<article class="result"><b>#'+e(x.kart)+'</b><div>'+driver(x.kart)+' · '+e(x.cls)+'<br>Heat '+(x.heatStart?e(score(x.heatStart))+' → ':'')+e(score(x.heat))+' &nbsp; / &nbsp; Feature '+(x.featStart?e(score(x.featStart))+' → ':'')+e(score(x.feat))+(x.note?'<p>'+e(x.note)+'</p>':'')+'</div></article>';
}
function event(r){
 return '<article class="panel">'+title(r.status+' / '+timing(r),r.track)+
 (r.updated?'<p>Updated '+e(new Date(r.updated).toLocaleString('en-US',{timeZone:'America/Chicago'}))+' CT</p>':'')+
 '<p>'+e(r.conditions)+'</p>'+r.results.map(row).join('')+'<p>'+e(r.note)+'</p>'+
 (r.status==='Live'&&r.next?'<strong>Up next · '+e(r.next)+'</strong>':'')+
 '<details><summary>Read & share recap</summary><pre>'+e(recap(r,d))+'</pre><button data-share="'+e(r.id)+'">Copy recap</button></details></article>';
}
function calendarFile(r){
 const clean=v=>String(v).replaceAll('\\','\\\\').replace(/[;,]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ');
 const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 // The schedule rows on the home page save the same race nights. Both build
 // the UID from track and date so a fan who uses both gets one calendar entry
 // that updates, not two events on the same day.
 const uid=r.track.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+r.date.replaceAll('-','');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rainey Racing//Team//EN','BEGIN:VEVENT','UID:'+uid+'@raineymotorsports.com','DTSTAMP:'+stamp(Date.now()),r.time?'DTSTART:'+stamp(green(r)):'DTSTART;VALUE=DATE:'+r.date.replaceAll('-',''),'SUMMARY:'+clean(r.track)+' - '+(r.status==='Confirmed'?'Rainey Racing':'attendance pending'),'LOCATION:'+clean(r.address),'STATUS:'+r.status.toUpperCase(),'URL:https://raineymotorsports.com/race-hub/#calendar','END:VEVENT','END:VCALENDAR',''];
 // RFC 5545 folds at 75 octets; fold at 73 so a line never ends mid-character.
 return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.map(l=>l.replace(/(.{73})(?=.)/gu,'$1\r\n ')).join('\r\n'));
}
function schedule(){
 return '<p>All times Central. Tentative dates come from the track. Check here before leaving. Saved dates do not update automatically.</p>'+races(ordered(d));
}
function races(list){
 return list.map(r=>
 '<article class="panel"><small>'+e(r.status)+' · '+timing(r)+'</small><h3>'+e(r.track)+'</h3><p>'+e(r.note)+'</p>'+
 (['Confirmed','Tentative'].includes(r.status)&&r.date>=today()?'<a class="action" download="Rainey-'+r.date+'.ics" href="'+e(calendarFile(r))+'">Save '+r.status.toLowerCase()+' date</a>':'')+
 (r.address&&!['Cancelled','Rainout'].includes(r.status)?link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.address),'Directions'):'')+'</article>').join('');
}
function garage(id){
 const k=d.karts.find(x=>x.id===id)||d.karts[0];
 return title('Inside the garage','Kart #'+k.id)+'<nav>'+d.karts.map(a=>link('#garage/'+a.id,'#'+a.id)).join('')+'</nav><div class="split">'+img(k.photo,'Rainey Racing #'+k.id)+'<div><h2>'+driver(k.id)+' Rainey</h2><p>'+e(k.story)+'</p><p>Engine · '+e(k.motor)+'<br>Chassis · '+e(k.chassis||'To be confirmed')+'</p>'+link('#drivers/'+driver(k.id),'Driver profile')+'</div></div><small>2027 • Final features and heats</small>'+numbers(x=>x.kart===k.id)+history(x=>x.kart===k.id);
}
function history(filter){
 return finals(d).reverse().map(r=>r.results.some(filter)?'<h3>'+dateText(r.date)+' · '+e(r.track)+'</h3>'+r.results.filter(filter).map(row).join(''):'').join('');
}
// Recorded 2026 final scoreboard. Keep these figures aligned with the archive.
const history2026={Travis:{wins:2,podiums:7},Ronnie:{wins:0,podiums:5}};
function profile(id){
 const p=d.drivers.find(x=>x.id===id)||d.drivers[0],filter=x=>driver(x.kart)===p.id;
 const [wins,pods]=stats(d,filter);
 const prior=history2026[p.id];
 return title('Behind the wheel',p.id+' Rainey')+'<nav>'+d.drivers.map(a=>link('#drivers/'+a.id,a.id)).join('')+'</nav><div class="split">'+img(p.photo,p.id+' Rainey')+'<div><small>'+entries.filter(([k])=>driver(k)===p.id).map(([k,c])=>'#'+k+' '+c).join(' / ')+'</small><p>'+e(p.bio)+'</p>'+d.karts.filter(k=>driver(k.id)===p.id).map(k=>link('#garage/'+k.id,'Kart #'+k.id)).join('')+'</div></div><small>2027 season</small>'+numbers(filter)+'<small>Recorded career • 2026–27</small>'+metrics([['Feature wins',wins+prior.wins],['Podiums',pods+prior.podiums],['Awards',d.awards.filter(a=>a.winner===p.id&&a.year>=2026&&a.year<=2027).length]])+history(filter);
}
function partner(s){
 return '<article class="panel">'+(s.logo?img(s.logo,s.name,'sponsors'):'')+'<small>'+e(s.tier)+'</small><h3>'+e(s.name)+'</h3><p>'+e(s.about)+'</p>'+(s.url?link(s.url,s.url.startsWith('tel:')?'Call '+s.url.slice(4):'Visit partner ↗'):'')+'</article>';
}
function rotate(){
 const el=$('#rr-spot');if(!el)return;
 const s=d.sponsors[offset%d.sponsors.length];
 el.innerHTML=s?'<small>Team partner</small><a href="'+hub+'partners">'+e(s.name)+' ↗</a>':'';
}
function render(){
 if(view){
 const [tab,id]=route(),page=Object.hasOwn(routes,tab)?tab:'race';
 $('#tabs').innerHTML=Object.entries(routes).map(([key,name])=>'<a href="#'+key+'" '+(key===page?'aria-current="page"':'')+'>'+name+'</a>').join('');
 const r=live()||next();
 const pages={
 race:()=>title('2027 / West Tennessee','Race center')+(live()?event(live()):'<section class="panel"><small>Next confirmed outing</small><h2>'+e(r?.track||'Schedule pending')+'</h2><p>'+timing(r)+'</p><b id="green-clock"></b>'+link('#calendar','See track dates')+'</section>')+numbers(()=>true)+(finals(d).length?finals(d).reverse().map(event).join(''):'<p>Published results will appear here after the first race.</p>')+link(root+'2026/','Read the championship season'),
 calendar:()=>title('2027 / Track dates','Race schedule')+schedule(),
 garage:()=>garage(id),drivers:()=>profile(id),
 trophies:()=>title('Rainey Racing','Trophy room')+[...d.awards].sort((a,b)=>b.year-a.year).map(a=>'<article class="panel trophy"><small>★ '+a.year+' / '+e(a.track)+'</small><h2>'+e(a.name)+'</h2>'+link('#drivers/'+a.winner,a.winner+' Rainey · #'+a.kart)+'</article>').join('')+link(root+'2026/','2026 season archive'),
 partners:()=>title('On and off the track','Our partners')+'<p>Bronze recognition starts at $100. Silver ($250) and Gold ($500) include logo placement on all three karts. The 2027 Champion spot is filled.</p>'+link(root+'sponsors/','Compare benefits & inquire')+'<div class="grid partners">'+d.sponsors.map(partner).join('')+'</div>'
 };
 view.innerHTML=pages[page]();document.title=routes[page]+' | Rainey Racing';
 }
 if(home){
 const r=live()||next(),last=newest();
 home.innerHTML='<div><small>'+e(r?.status||'2027 season')+'</small><a href="'+hub+'race">'+e(r?.track||'Race center')+' ↗</a>'+timing(r)+'<b id="green-clock"></b></div><div><small>Latest result</small><a href="'+(last?hub+'race':root+'2026/')+'">'+e(last?.track||'Camden Speedway')+' ↗</a>'+e(last?dateText(last.date)+' · View results':'2026 Box Stock champion')+'</div><div id="rr-spot"></div>';
 rotate();
 // Static mode shows the newest finished race under the schedule, but leaves
 // #rr-calendar alone: that block holds the hand-written 2027 schedule, the
 // Adjoining Hearts card and its directions, none of which are in races.js.
 if(!API&&last)$('#rr-final').innerHTML=event(last);
 if(API&&revision>=0){
 $('#rr-now').innerHTML=live()?event(live()):'';
 // Replace only the dated rows inside the schedule section. The written venue
 // guidance, the Adjoining Hearts address and the directions link are not in
 // the database and must survive a connected feed.
 const home27=$('#rr-camden-dates'),away=$('#rr-away-dates');
 const camden=r=>r.track.trim().toLowerCase()==='camden speedway';
 if(home27&&ordered(d).some(camden))home27.innerHTML='<div class="sched-2027-flag">🏁 2027 Season</div><h3>2027 Camden Dates</h3>'+races(ordered(d).filter(camden));
 if(away&&ordered(d).some(r=>!camden(r)))away.innerHTML=races(ordered(d).filter(r=>!camden(r)));
 $('#rr-final').innerHTML=last?event(last):'';
 $('#rr-list').innerHTML=d.sponsors.map(partner).join('');
 const archive=$('#rr-archive');
 if(archive&&!d.sponsors.length)archive.open=true;
 if(archive&&d.sponsors.length&&!archive.dataset.loaded){archive.open=false;archive.dataset.loaded='true'}
 for(const p of d.drivers){
  const el=$('.driver-'+(p.id==='Travis'?'10x':'3')+' .driver-bio');
  if(el && p.bio && p.bio!==seed.drivers.find(x=>x.id===p.id)?.bio)el.textContent=p.bio;
 }
 }
 }
 if(tracker&&revision>=0){
 window.RACES_2027=finals(d);window.dispatchEvent(new Event('rr-results'));
 }
 countdown();
}
document.addEventListener('click',async ev=>{
 const btn=ev.target.closest('[data-share]');if(!btn)return;
 try{await navigator.clipboard.writeText(recap(d.races.find(r=>r.id===btn.dataset.share),d));btn.textContent='Copied'}catch{btn.textContent='Select and copy the text above'}
});
if(view)addEventListener('hashchange',()=>{render();scrollTo(0,0)});
let updating=false;
async function update(){
 if(API&&home&&revision<0){
  $('#orderForm button').disabled=true;
  $('.order-sub').textContent='Checking inventory. Requests are paused until the store connects.';
 }
 if(!API||updating)return;updating=true;
 try{
 const response=await fetch(API+'/public',{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error();
 const result=await response.json();
 if(result.rev!==revision||today()!==update.day){
 update.day=today();
 const stockChanged=JSON.stringify(result.data.stock)!==JSON.stringify(d.stock)||revision<0;
 d=result.data;revision=result.rev;render();
 if(home&&stockChanged)shop();
 }
 if($('#feed'))$('#feed').textContent='Team feed connected • Refreshes every 30 seconds';
 }catch{
 if($('#feed'))$('#feed').textContent='Updates unavailable. '+(revision<0?'Showing the preseason archive.':'Showing last received information.');
 }finally{updating=false}
}
// Fans only see a status line where it tells them something useful: on the
// race center itself. The home and tracker pages stay quiet until connected.
const idle=view&&!finals(d).length?'Race nights and results post here once the season starts.':'';
if($('#feed'))$('#feed').textContent=API?'Checking team updates…':idle;
render();update();
setInterval(()=>{if(!document.hidden){update();countdown()}},30000);
setInterval(()=>{if(!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!$('#rr-spot')?.matches(':hover, :focus-within')){offset++;rotate()}},9000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
function shop(){
 const old=$('#orderForm');
 if(!old)return;
 // Keep the photographed product cards and customer fields. Detach legacy
 // listeners so one request never also goes to the old form service.
 let form=$('#orderForm[data-v2]');
 if(!form){
  form=old.cloneNode(true);old.replaceWith(form);form.dataset.v2='yes';
  form.removeAttribute('action');
  form.querySelector('button').disabled=false;
  form.querySelector('#order-qty').max=50;
  form.querySelector('button').textContent='Request order';
  form.querySelector('#order-notes').maxLength=600;
  $('.order-sub').textContent='We confirm stock, payment and pickup or shipping after your request. No payment is collected here.';
 }
 const item=$('#order-item'),size=$('#order-size'),qty=$('#order-qty'),send=form.querySelector('button'),msg=$('#order-message');
 const available=s=>s.active&&s.qty!==0;
 const options=name=>d.stock.filter(s=>s.item===name&&available(s));
 const previous=item.value;
 item.replaceChildren(new Option('Select item',''),...names.filter(n=>options(n).length).map(n=>new Option(n,n)));
 item.value=previous||'';
 function show(text,kind){msg.className='form-message '+kind;msg.textContent=text;msg.style.display='block'}
 function price(){
  const s=d.stock.find(v=>v.id===size.value);
  qty.max=Math.min(s?.qty??50,50);
  $('#rr-total').textContent=s&&qty.validity.valid?'Estimated subtotal $'+subtotal(s,+qty.value)+' · Shipping excluded':'';
 }
 function choose(){
  size.replaceChildren(new Option('Select option',''),...options(item.value).map(s=>new Option(s.size+' · $'+s.price+(s.pair?' / 2 for $'+s.pair:'')+(s.qty===null?' · confirm stock':' · '+s.qty+' available'),s.id)));
  price();
 }
 item.onchange=choose;size.onchange=qty.oninput=price;
 const before=size.value;choose();if(before){size.value=before;price()}
 document.querySelectorAll('.merch-info').forEach(card=>{
  const name=card.querySelector('h3').textContent.trim(),opts=options(name);
  const label=card.querySelector('.merch-price');
  if(!label)return;
  label.textContent=opts.length?'From $'+Math.min(...opts.map(s=>s.price)):'Unavailable';
  card.querySelector('.rr-action')?.remove();
  if(opts.length){
   const a=document.createElement('a');a.className='rr-action';a.href='#order';a.textContent='Order '+name;
   a.onclick=()=>{item.value=name;choose()};card.append(a);
  }
 });
 form.onsubmit=async ev=>{
  ev.preventDefault();if(send.disabled)return;
  const s=d.stock.find(v=>v.id===size.value);if(!s)return;
  const b={name:$('#order-name').value.trim(),email:$('#order-email').value.trim(),phone:$('#order-phone').value,note:$('#order-notes').value,sku:s.id,qty:+qty.value,total:subtotal(s,+qty.value)};
  const payload=JSON.stringify(b);
  if(form.last!==payload){form.last=payload;form.ref=crypto.randomUUID()}
  send.disabled=true;
  try{
   const response=await fetch(API+'/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...b,id:form.ref}),signal:AbortSignal.timeout(15000)});
   const result=await response.json();
   if(!response.ok){show(result.error,'error');return}
   form.reset();choose();form.last=null;show('Request received · '+result.id.slice(0,8)+'. We’ll contact you to confirm.','success');
  }catch{show('Could not confirm receipt. Retry without changing the fields to reuse your request number.','error')}
  finally{send.disabled=false}
 };
}
