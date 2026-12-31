export const entries=[['14','Box Stock'],['10X','RWYB'],['3','Clone'],['3','RWYB']];
export const states=['Tentative','Confirmed','Live','Rainout','Cancelled','Final'];
export const driver=k=>k==='3'?'Ronnie':'Travis';
export const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const dateText=d=>!d?'Date pending':new Date(d+'T12:00Z').toLocaleDateString('en-US',{timeZone:'UTC',month:'short',weekday:'short',day:'numeric'});
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(new Date());
export function green(r){
 if(!r.time)return null;
 const noon=Date.parse(r.date+'T18:00:00Z');
 const central=Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'numeric',hourCycle:'h23'}).format(noon));
 const [h,m]=r.time.split(':').map(Number);
 return noon+((h-central)*60+m)*60000;
}
export function race(date=today().startsWith('2027-')?today():''){
 return {id:'',date,time:'',track:'Camden Speedway',address:'500 US-70 Business, Camden, TN',status:'Tentative',conditions:'',next:'',note:'',results:[]};
}
const products=[
 ['Team T-Shirt',['Youth S','Youth M','Youth L','Youth XL','S','M','L','XL','2XL','3XL'],[10,10,10,10,15,15,15,15,20,20]],
 ['Team Hat',['One size'],[25]],['Drink Koozie',['Black','Purple'],[5,5]],
 ['Team Decal',['6 inch','8 inch'],[7,10]],['Team Sticker',['4 × 4'],[7]]
];
export const names=products.map(p=>p[0]);
export const seed={
 races:['04-03','05-01','06-05','07-03','08-07','09-04'].map(d=>({...race('2027-'+d),id:'ahr-'+d,track:'Adjoining Hearts Raceway',address:'2635 Liverpool Rd, Woodlawn, TN'})),
 karts:[
 {id:'14',motor:'Predator • Box Stock',chassis:'Phantom',photo:'rr-151.jpg',story:'The yellow Phantom joined us in September 2026. Travis brought it home third in both races on its Camden debut and went on to win the Box Stock title.'},
 {id:'10X',motor:'RWYB • family-built motor',chassis:'',photo:'rr-81.jpg',story:'The yellow and purple go back to Dad’s Mini Stock. Travis keeps the original number on dirt in Run What You Brung.'},
 {id:'3',motor:'Clone / RWYB',chassis:'',photo:'rr-106.jpg',story:'Dad had the blue and yellow #3 ready in a week. Ronnie took fourth in both Clone and RWYB points in 2026.'}],
 drivers:[
 {id:'Travis',photo:'rr-80.jpg',bio:'Travis grew up spending Saturday nights at the dirt track with his dad. Now he races the #14 and carries the family’s yellow and purple 10X into another season.'},
 {id:'Ronnie',photo:'rr-86.jpg',bio:'Ronnie started racing at ten. He brings decades of dirt racing experience to the blue #3, with his brother on the team and their dad turning the wrenches.'}],
 sponsors:[
 ['Affordable Towing','24-hour towing, lockouts and jump starts in Springville.','tel:+17313330522','affordable-towing.png','Champion Partner'],
 ['Thompson Auto Repair','Steve Thompson’s repair shop in Springville, Tennessee.','tel:+17313364063','thompson-auto-repair.png','Champion Partner'],
 ["Bubba’s Hot Dogs",'The first business to back Rainey Racing.','','bubbas.jpg','Team partner'],
 ['Pouring Rein','Mobile coffee and dirty sodas.','','pouring-rein.jpg','Team partner'],
 ['BBB Creations & DTF Printing','Team apparel and printing in Camden.','https://www.facebook.com/groups/945842354046545/','bbb-creations.jpg','Merch partner'],
 ['Superb Athletes','Speed and agility training with Kory Wilson.','https://superbathletes.com','superb-athletes.png','Team partner']
 ].map(([name,about,url,logo,tier],i)=>({id:'partner-'+i,name,about,url,logo,tier})),
 awards:[{id:'camden26',year:2026,name:'Box Stock points champion',track:'Camden Speedway',winner:'Travis',kart:'14'}],
 stock:products.flatMap(([item,options,prices],i)=>options.map((size,j)=>({id:'sku-'+i+'-'+j,item,size,price:prices[j],pair:i===4?12:0,qty:null,active:true})))
};
export function subtotal(s,n){return s.pair?Math.floor(n/2)*s.pair+(n%2)*s.price:s.price*n}
export const score=v=>typeof v==='number'?'P'+v:v||'—';
export const ordered=d=>[...d.races].sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
export const finals=d=>ordered(d).filter(r=>r.status==='Final');
export function stats(d,match=()=>true){
 const rows=finals(d).flatMap(r=>r.results).filter(match);
 return [rows.filter(x=>x.feat===1).length,rows.filter(x=>typeof x.feat==='number'&&x.feat<=3).length,rows.filter(x=>x.heat===1).length];
}
export function recap(r,d){
 const line=(label,start,end)=>label+' '+(start?score(start)+' → ':'')+score(end);
 return ['Rainey Racing • '+r.track+' • '+dateText(r.date)+', 2027',r.status+(r.conditions?' • '+r.conditions:''),
 ...r.results.map(x=>'#'+x.kart+' '+driver(x.kart)+' • '+x.cls+' | '+line('Heat',x.heatStart,x.heat)+' | '+line('Feature',x.featStart,x.feat)+(x.note?' — '+x.note:'')),
 r.note,r.status==='Live'&&r.next?'Up next — '+r.next:'',
 ...d.awards.filter(a=>a.raceId===r.id&&r.id).map(a=>'🏆 '+a.winner+' • '+a.name),
 d.sponsors.length?'Thank you to '+d.sponsors.map(s=>s.name).join(', ')+'.':'','God First. Family Always.'].filter(Boolean).join('\n');
}
