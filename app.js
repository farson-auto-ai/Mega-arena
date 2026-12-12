(function(){
if(!CFG.url||!CFG.key)return;
var db=supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false}});
function wire(view,table,read){
 var f=document.querySelector('#v-'+view+' form'),btn=f.querySelector('button'),note=document.querySelector('#v-'+view+' .note');
 btn.disabled=false;note.textContent='';
 var trap=document.createElement('input');trap.style.display='none';trap.name='website';f.appendChild(trap);
 f.addEventListener('submit',async function(e){
  e.preventDefault();if(trap.value)return;
  var row=read(f.elements);
  if(!row.consent){note.textContent='Please tick the consent box.';return}
  btn.disabled=true;
  var r=await db.from(table).insert(row);
  btn.disabled=false;
  note.textContent=r.error?'Not sent. Check the required fields and try again.':'Received. Thank you.';
  if(!r.error)f.reset();
 });
}
wire('prayer','prayer_requests',function(x){return{name:x[0].value,contact:x[1].value,request:x[2].value,consent:x[3].checked}});
wire('visit','visits',function(x){return{name:x[0].value,contact:x[1].value,visit_date:x[2].value||null,visitors:x[3].value||null,consent:x[4].checked}});
var m=document.createElement('div');m.className='view';m.id='v-testimonies';
m.innerHTML='<section><div class="w"><h1>See what God is doing</h1><div id="tlist"></div><h2>Share your testimony</h2><p class="note"></p><form><label>Name<input required maxlength="100"></label><label>Email (optional, not published)<input type="email"></label><label>Title<input required maxlength="150"></label><label>Testimony<textarea rows="6" required maxlength="3000"></textarea></label><label class="chk"><input type="checkbox">I consent to my name and testimony being published.</label><button class="btn">Send testimony</button></form></div></section>';
document.querySelector('main').appendChild(m);
var link=document.createElement('a');link.href='#testimonies';link.textContent='Testimonies';var nv=document.getElementById('nav');nv.insertBefore(link,nv.querySelector('.btn'));
wire('testimonies','testimonies',function(x){return{name:x[0].value,email:x[1].value,title:x[2].value,content:x[3].value,consent:x[4].checked}});
(async function(){var r=await db.from('testimonies').select('title,content,name').order('id');(r.data||[]).forEach(function(d){var b=document.getElementById('tlist');[['h3',d.title],['p',d.content],['p',d.name]].forEach(function(p){var e=document.createElement(p[0]);e.textContent=p[1];b.appendChild(e)})})})();
if(location.hash==='#testimonies')dispatchEvent(new Event('hashchange'));
document.querySelector('#v-privacy p').textContent='Prayer requests, visit enquiries and testimonies are stored privately and seen only by authorised church administrators, except testimonies you consent to publish. Contact the church to ask for yours to be deleted.';
async function list(table,view,keys){
 var r=await db.from(table).select('*').order('id');
 if(r.error||!r.data.length)return;
 var box=document.querySelector('#v-'+view+' .w'),ul=document.createElement('ul');ul.className='list';
 r.data.forEach(function(d){var li=document.createElement('li');
  keys.forEach(function(k){if(!d[k])return;var el;
   if(k==='link'&&/^https:\/\//.test(d[k])){el=document.createElement('a');el.href=d[k];el.textContent='Watch or listen'}
   else{el=document.createElement('span');el.textContent=d[k]}
   li.appendChild(el)});ul.appendChild(li)});
 if(view==='about'){var h=document.createElement('h2');h.textContent='Leadership';box.append(h,ul)}
 else{box.querySelectorAll('p,ul,a.btn').forEach(function(n){n.remove()});box.appendChild(ul)}
}
(async function(){
 var g=await db.from('photos').select('url,caption').order('id',{ascending:false});
 if(g.data&&g.data.length){
  if(g.data.length>=3){var bt=document.getElementById('bento');g.data.slice(0,3).forEach(function(p){var n=document.createElement('img');n.src=p.url;n.alt=p.caption||'Church photograph';n.loading='lazy';bt.appendChild(n)});document.getElementById('lifeS').style.display=''}
  var v=document.createElement('div');v.className='view';v.id='v-gallery';v.innerHTML='<section><div class="w"><h1>Gallery</h1><div class="two"></div></div></section>';
  g.data.forEach(function(p){var f=document.createElement('figure');f.style.margin=0;var i=document.createElement('img');i.className='photo';i.loading='lazy';i.src=p.url;i.alt=p.caption||'Church photograph';var c=document.createElement('figcaption');c.textContent=p.caption||'';f.append(i,c);v.querySelector('.two').appendChild(f)});
  document.querySelector('main').appendChild(v);
  var l=document.createElement('a');l.href='#gallery';l.textContent='Gallery';var n=document.getElementById('nav');n.insertBefore(l,n.querySelector('.btn'));
  if(location.hash==='#gallery')dispatchEvent(new Event('hashchange'));
 }
 var r=await db.from('settings').select('*').order('id',{ascending:false}).limit(1),d=r.data&&r.data[0];
 if(!d)return;
 document.querySelectorAll('#v-about h3').forEach(function(h){var k=h.textContent==='Our vision'?'vision':h.textContent==='Our mission'?'mission':'';if(k&&d[k])h.nextElementSibling.textContent=d[k]});
 var box=document.querySelector('#v-contact .w'),old=Array.from(box.querySelectorAll('p')).find(function(p){return p.textContent.indexOf('coming soon')>-1});
 var links=[['Call '+d.phone,d.phone&&'tel:'+d.phone],['Email '+d.email,d.email&&'mailto:'+d.email],['WhatsApp',d.whatsapp&&'https://wa.me/'+d.whatsapp.replace(/\D/g,'')],['YouTube',/^https:/.test(d.youtube)&&d.youtube],['Facebook',/^https:/.test(d.facebook)&&d.facebook]].filter(function(x){return x[1]});
 if(old&&links.length){old.textContent='';links.forEach(function(x){var e=document.createElement('a');e.href=x[1];e.textContent=x[0];e.style.display='block';old.appendChild(e)})}
 var ft=document.querySelector('footer .w');if(ft&&links.length){var fp=document.createElement('p');links.forEach(function(x){var e=document.createElement('a');e.href=x[1];e.textContent=x[0];e.style.marginRight='16px';fp.appendChild(e)});ft.insertBefore(fp,ft.lastElementChild)}
})();
list('events','events',['title','date','details']);
list('services','services',['title','day','time']);
list('sermons','messages',['title','speaker','date','link']);
list('leaders','about',['name','position']);
})();
