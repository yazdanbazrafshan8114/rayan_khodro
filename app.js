const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let db={customers:read('rk_customers',[]),vehicles:read('rk_vehicles',[]),repairs:read('rk_repairs',[])};
let settings=read('rk_settings',{theme:'red',tuning:true,belt:true});
const save=()=>{localStorage.setItem('rk_customers',JSON.stringify(db.customers));localStorage.setItem('rk_vehicles',JSON.stringify(db.vehicles));localStorage.setItem('rk_repairs',JSON.stringify(db.repairs));localStorage.setItem('rk_settings',JSON.stringify(settings));};
const fa=n=>Number(n||0).toLocaleString('fa-IR');
function page(id){$$('.page').forEach(x=>x.classList.toggle('active',x.id===id));$$('.tab').forEach(x=>x.classList.toggle('active',x.dataset.page===id));if(id==='vehicles')fillCustomers();if(id==='repairs')fillVehicles();}
$$('.tab').forEach(b=>b.onclick=()=>page(b.dataset.page));$$('[data-go]').forEach(b=>b.onclick=()=>page(b.dataset.go));
function fillCustomers(){const s=$('#vehicleCustomer');s.innerHTML=db.customers.length?db.customers.map(c=>`<option value="${c.id}">${esc(c.name)} · ${esc(c.phone)}</option>`).join(''):'<option value="">ابتدا مشتری ثبت کنید</option>'}
function fillVehicles(){const s=$('#repairVehicle');s.innerHTML=db.vehicles.length?db.vehicles.map(v=>`<option value="${v.id}">${esc(v.model)} · ${esc(v.plate||'بدون پلاک')}</option>`).join(''):'<option value="">ابتدا خودرو ثبت کنید</option>'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#customerForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);db.customers.push({id:crypto.randomUUID(),name:f.get('name').trim(),phone:f.get('phone').trim(),date:new Date().toISOString()});save();e.target.reset();render();alert('مشتری در همین مرورگر ثبت شد.');};
$('#vehicleForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(!f.get('customerId'))return;db.vehicles.push({id:crypto.randomUUID(),customerId:f.get('customerId'),model:f.get('model'),plate:f.get('plate'),year:f.get('year'),km:Number(f.get('km')),tuningKm:null,beltKm:null});save();e.target.reset();render();alert('خودرو ثبت شد.');};
$('#repairForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const v=db.vehicles.find(x=>x.id===f.get('vehicleId'));if(!v)return;const type=f.get('type'),km=Number(f.get('km'));if(km<v.km){if(!confirm('کیلومتر سرویس از کیلومتر فعلی کمتر است. ادامه می‌دهید؟'))return;}v.km=Math.max(v.km,km);if(type==='تنظیم موتور')v.tuningKm=km;if(type==='تعویض تسمه تایم')v.beltKm=km;db.repairs.unshift({id:crypto.randomUUID(),vehicleId:v.id,type,km,notes:f.get('notes'),date:new Date().toISOString()});save();e.target.reset();render();alert('سابقه تعمیر ثبت شد.');};
$('#customerSearch').oninput=render;
function dueCount(){let count=0;db.vehicles.forEach(v=>{if(settings.tuning&&v.tuningKm!==null&&v.tuningKm!==undefined&&v.tuningKm+29000<=v.km)count++;if(settings.belt&&v.beltKm!==null&&v.beltKm!==undefined&&v.beltKm+49000<=v.km)count++;});return count}
function render(){ $('#customerCount').textContent=fa(db.customers.length);$('#vehicleCount').textContent=fa(db.vehicles.length);$('#repairCount').textContent=fa(db.repairs.length);$('#dueCount').textContent=fa(dueCount());
 const q=($('#customerSearch')?.value||'').trim();const cs=db.customers.filter(c=>!q||c.name.includes(q)||c.phone.includes(q));$('#customerList').className='list'+(cs.length?'':' empty');$('#customerList').innerHTML=cs.length?cs.map(c=>`<div class="entry"><div><b>${esc(c.name)}</b><small>${esc(c.phone)}</small></div><small>${fa(db.vehicles.filter(v=>v.customerId===c.id).length)} خودرو</small></div>`).join(''):'مشتری‌ای ثبت نشده است.';
 $('#vehicleList').className='list'+(db.vehicles.length?'':' empty');$('#vehicleList').innerHTML=db.vehicles.length?db.vehicles.map(v=>{let c=db.customers.find(x=>x.id===v.customerId);return `<div class="entry"><div><b>${esc(v.model)} · ${esc(v.plate||'بدون پلاک')}</b><small>مالک: ${esc(c?.name||'نامشخص')} · سال ${esc(v.year||'—')}</small></div><b>${fa(v.km)} km</b></div>`}).join(''):'خودرویی ثبت نشده است.';
 $('#repairList').className='list'+(db.repairs.length?'':' empty');$('#repairList').innerHTML=db.repairs.length?db.repairs.map(r=>{let v=db.vehicles.find(x=>x.id===r.vehicleId);return `<div class="entry"><div><b>${esc(r.type)} · ${esc(v?.model||'خودرو')}</b><small>${esc(r.notes||'بدون توضیحات')}</small></div><b>${fa(r.km)} km</b></div>`}).join(''):'سابقه‌ای ثبت نشده است.';
 $('#recentList').className='list'+(db.repairs.length?'':' empty');$('#recentList').innerHTML=db.repairs.length?db.repairs.slice(0,5).map(r=>`<div class="entry"><b>${esc(r.type)}</b><small>${fa(r.km)} کیلومتر</small></div>`).join(''):'هنوز سابقه‌ای ثبت نشده است.';
 fillCustomers();fillVehicles();
}
$('#themeSelect').value=settings.theme;$('#tuningReminder').checked=settings.tuning;$('#beltReminder').checked=settings.belt;
$('#saveSettings').onclick=()=>{settings={theme:$('#themeSelect').value,tuning:$('#tuningReminder').checked,belt:$('#beltReminder').checked};applyTheme();save();render();alert('تنظیمات ذخیره شد.');};
function applyTheme(){document.body.classList.remove('blue','navy');if(settings.theme!=='red')document.body.classList.add(settings.theme)}
$('#themeBtn').onclick=()=>{settings.theme=settings.theme==='red'?'blue':settings.theme==='blue'?'navy':'red';$('#themeSelect').value=settings.theme;applyTheme();save();};
applyTheme();render();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
