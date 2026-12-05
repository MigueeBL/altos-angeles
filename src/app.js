const app=document.getElementById('app');
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let page='',lastCtx=null;
/* ---------- sincronización de estado ---------- */
function sync(){
  save();
  $$('[data-bind]').forEach(el=>{if(document.activeElement!==el)el.value=S[el.dataset.bind]===undefined?'':S[el.dataset.bind]});
  const b=$('#bld');
  if(b){
    $$('#bld .chip').forEach(c=>{const on=c.dataset.type?c.dataset.type==S.type:(S.type=='mesa'&&c.dataset.day==S.day);c.setAttribute('aria-pressed',on)});
    $('#b-dia').hidden=S.type!='mesa';$('#b-fecha').hidden=S.type!='posada';
    $('#b-n').textContent=S.n;$('#b-menos').disabled=S.n<=1;$('#b-mas').disabled=S.n>=60;
    $('#b-note').textContent={mesa:'Reservamos de jueves a domingo. Las promociones de cada noche valen llegando antes de las 9 p.m.',jueves:'Consume desde $500 y pide el dado con tu cuenta, de 3:00 a 10:00 p.m. Un tiro por mesa. Si pasas de $1,000, pagas la diferencia.',posada:'Barra ilimitada de 3 horas o paquetes de coctelería, botellas y alimentos. 15% de descuento al reservar tu paquete. Facturamos.'}[S.type];
    const m=msg();$('#b-msg').textContent=m;$('#b-send').href=WA+'?text='+encodeURIComponent(m);
    const sl=$('#b-sellist');$('#b-selw').toggleAttribute('data-open',S.items.length>0);
    sl.innerHTML=S.items.map(id=>ITEM[id]?`<button type="button" data-rm="${id}" aria-label="Quitar ${esc(ITEM[id].n)}">${ITEM[id].n}</button>`:'').join('');
  }
  const pm=msg('posada');
  $$('[data-possend]').forEach(a=>a.href=WA+'?text='+encodeURIComponent(pm));
  $$('[data-posmsg]').forEach(p=>p.textContent=pm);
  $$('[data-pack]').forEach(c=>c.setAttribute('aria-pressed',S.pack==c.dataset.pack));
  $$('[data-add]').forEach(btn=>btn.setAttribute('aria-pressed',S.items.includes(btn.dataset.add)));
  const pill=$('#pill');pill.hidden=!S.items.length;$('#pill-n').textContent=S.items.length;
}
const tc=document.querySelector('meta[name="theme-color"]');
function tint(){ /* la barra del navegador toma el color de arriba de la página */
  const el=app.firstElementChild;if(!el||!tc)return;
  const st=getComputedStyle(el);let c=st.getPropertyValue('--bg').trim()||st.backgroundColor;
  if(!c||c=='transparent'||/rgba\(.*,\s*0\)$/.test(c))c='#F2EFE8';
  tc.content=c;
}
function setMood(m){
  S.mood=m;
  $$('.band').forEach(b=>b.dataset.mood=m);
  $$('.mc').forEach((el,i)=>{el.toggleAttribute('data-on',i==m);i==m?el.removeAttribute('aria-hidden'):el.setAttribute('aria-hidden','true')});
  $$('.hph img').forEach((el,i)=>el.toggleAttribute('data-on',i==m));
  $$('.tt').forEach(t=>{t.style.setProperty('--i',m);$$('button',t).forEach((bt,i)=>{bt.setAttribute('aria-checked',i==m);bt.tabIndex=i==m?0:-1})});
  save();tint();
}
/* ---------- ruteo ---------- */
function parse(){const h=(location.hash||'#/inicio').replace(/^#\/?/,'').split('/');return{page:h[0]||'inicio',sub:h[1]||''}}
function render(p){
  app.innerHTML=p=='menu'?menuHtml():p=='trabaja'?trabajaHtml():homeHtml();
  page=p;
  document.title={inicio:'Altos Ángeles | Rooftop en Progreso de Obregón',menu:'La carta | Altos Ángeles',trabaja:'Trabaja con nosotros | Altos Ángeles'}[p];
  sync();tint();
}
function scrollTo(sub,p){
  if(!sub){window.scrollTo({top:0,behavior:'instant'});return}
  if(p=='menu'&&V.m==1){selectTab(sub);window.scrollTo({top:0,behavior:'instant'});return}
  const el=document.getElementById(p=='menu'?'c-'+sub:p=='trabaja'?'tp-'+sub:'s-'+sub);
  if(el){if(el.tagName=='DETAILS')el.open=true;el.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'start'})}
}
function route(){
  const r=parse();
  if(r.page!=page){render(r.page);window.scrollTo({top:0,behavior:'instant'});if(r.sub)requestAnimationFrame(()=>scrollTo(r.sub,r.page))}
  else scrollTo(r.sub,r.page);
}
addEventListener('hashchange',route);
/* ---------- pestañas (M2) ---------- */
function selectTab(id){
  $$('[data-tab]').forEach(t=>{const on=t.dataset.tab==id;t.setAttribute('aria-selected',on);if(t.classList.contains('chip'))t.setAttribute('aria-pressed',on);t.tabIndex=on?0:-1});
  $$('[data-t]').forEach(el=>el.toggleAttribute('data-on',el.dataset.t==id));
}
/* ---------- eventos delegados ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-m],[data-pick],[data-type],[data-day],#b-menos,#b-mas,[data-add],[data-rm],[data-pack],[data-tab],[data-scroll],[data-pause],[data-goto]');
  if(!t)return;
  if(t.dataset.goto){const el=document.getElementById(t.dataset.goto);if(el){el.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'start'});const f=el.querySelector('input');if(f)setTimeout(()=>f.focus({preventScroll:true}),reduce()?0:450)}return}
  if(t.dataset.m!==undefined){setMood(+t.dataset.m);return}
  if(t.dataset.pick){const[a,b]=t.dataset.pick.split('|');S.type=a;if(a=='mesa'&&b)S.day=b;sync();location.hash='#/inicio/reserva';if(parse().page=='inicio')scrollTo('reserva','inicio');return}
  if(t.dataset.type){S.type=t.dataset.type;sync();return}
  if(t.dataset.day){S.type='mesa';S.day=t.dataset.day;sync();return}
  if(t.id=='b-menos'){S.n=Math.max(1,S.n-1);sync();return}
  if(t.id=='b-mas'){S.n=Math.min(60,S.n+1);sync();return}
  if(t.dataset.add){const id=t.dataset.add,i=S.items.indexOf(id);i<0?S.items.push(id):S.items.splice(i,1);sync();return}
  if(t.dataset.rm){S.items=S.items.filter(x=>x!=t.dataset.rm);sync();return}
  if(t.dataset.pack){S.type='posada';S.pack=S.pack==t.dataset.pack?'':t.dataset.pack;sync();return}
  if(t.dataset.tab&&t.tagName=='BUTTON'){selectTab(t.dataset.tab);return}
  if(t.dataset.scroll){const s=$('.pa-t',t.closest('.w')||document);if(s)s.scrollBy({left:t.dataset.scroll*Math.min(s.clientWidth*.8,560),behavior:reduce()?'auto':'smooth'});return}
  if(t.dataset.pause!==undefined){const pc=$('.pc'),on=pc.toggleAttribute('data-pause');t.setAttribute('aria-pressed',on);t.textContent=on?'Reanudar':'Pausar';return}
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset&&el.dataset.bind){
    const k=el.dataset.bind;
    if(k=='n'){const v=parseInt(el.value,10);S.n=isNaN(v)?S.n:Math.max(1,Math.min(500,v))}else S[k]=el.value;
    if(el.closest('[data-posf]'))S.type='posada';
    sync();
  }
  if(el.matches&&el.matches('[data-files]')){const n=el.files.length,note=el.closest('.up').querySelector('[data-filesnote]');if(note)note.textContent=n?(n==1?'1 foto elegida.':n+' fotos elegidas.')+' Las mandamos por el chat si no se adjuntan.':note.textContent}
});
document.addEventListener('keydown',e=>{
  const r=e.target.closest&&e.target.closest('[role="tablist"],.tt');
  if(r&&(e.key=='ArrowRight'||e.key=='ArrowLeft')){
    const bts=$$('button',r),i=bts.indexOf(document.activeElement);if(i<0)return;
    const j=(i+(e.key=='ArrowRight'?1:-1)+bts.length)%bts.length;bts[j].focus();bts[j].click();e.preventDefault();e.stopPropagation();
  }
},true);
document.addEventListener('submit',e=>{
  const f=e.target.closest('form[data-form]');if(f){e.preventDefault();sendJob(f);return}
  if(e.target.id=='bld')e.preventDefault();
});
function sendJob(f){
  const role=f.dataset.form,err=$('[data-err]',f),ok=$('[data-ok]',f),g=n=>(f.elements[n]&&f.elements[n].value||'').trim();
  const edad=parseInt(g('Edad'),10),wa=g('WhatsApp').replace(/\D/g,'');
  ok.innerHTML='';
  let m='';
  if(!g('Nombre')||!g('Apellido'))m='Escribe tu nombre y apellido.';
  else if(isNaN(edad)||edad<18)m='Debes tener 18 años o más para aplicar.';
  else if(wa.length<10)m='Escribe tu WhatsApp con 10 dígitos.';
  else if(!f.elements.consent.checked)m='Acepta el uso de tus datos para continuar.';
  err.textContent=m;if(m){const bad=m.startsWith('Escribe tu n')?'Nombre':m.startsWith('Debes')?'Edad':m.startsWith('Escribe tu W')?'WhatsApp':'consent';f.elements[bad].focus();return}
  const lines=[`Hola, quiero aplicar como ${role=='mesera'?'mesera':'embajadora'} en Altos Ángeles.`,`Nombre: ${g('Nombre')} ${g('Apellido')}`,`Edad: ${edad}`,`WhatsApp: ${g('WhatsApp')}`];
  ['Instagram','Vivo en'].forEach(k=>{if(g(k))lines.push(`${k}: ${g(k)}`)});
  if(role=='mesera'){['Experiencia','Días disponibles','Tiempo','Transporte seguro'].forEach(k=>{const c=f.querySelector(`input[name="${k}"]:checked`);if(c)lines.push(`${k=='Tiempo'?'Tiempo que pienso quedarme':k}: ${c.value}`)});if(g('Me haría única'))lines.push(`Qué me haría única: ${g('Me haría única')}`)}
  else if(g('Me motiva'))lines.push(`Qué me motiva: ${g('Me motiva')}`);
  lines.push('Mis fotos las mando por este chat.');
  const url=WA+'?text='+encodeURIComponent(lines.join('\n'));
  ok.innerHTML=`<p class="okb">Abrimos WhatsApp con tu solicitud. Si no se abrió, <a href="${url}" target="_blank" rel="noopener">tócalo aquí</a>.</p>`;
  window.open(url,'_blank','noopener');
}
/* ---------- arranque ---------- */
render(parse().page);
requestAnimationFrame(()=>{const r=parse();if(r.sub)scrollTo(r.sub,r.page)});
