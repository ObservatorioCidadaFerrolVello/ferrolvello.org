document.documentElement.classList.add('js');
const menu=document.querySelector('.menu-button'),nav=document.querySelector('#nav-main');
if(menu&&nav){const close=()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')};menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));}
const q=document.querySelector('#q'),cat=document.querySelector('#cat'),sources=[...document.querySelectorAll('.resource')],count=document.querySelector('#result'),empty=document.querySelector('#no-results');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filter(){let n=0;for(const x of sources){let ok=(!q?.value||norm(x.textContent).includes(norm(q.value)))&&(!cat?.value||x.dataset.category===cat.value);x.hidden=!ok;if(ok)n++;}if(count)count.textContent=n+' fonte'+(n===1?'':'s');if(empty)empty.hidden=n!==0;}
if(q&&cat){q.addEventListener('input',filter);cat.addEventListener('change',filter);filter();}
const incidence=document.querySelector('#incidence');
if(incidence){
 const type=document.getElementById('tipo'),requested=new URLSearchParams(location.search).get('tipo');
 if(requested&&[...type.options].some(o=>o.value===requested))type.value=requested;
 const val=id=>document.getElementById(id).value.trim(),status=document.getElementById('mail-status');
 const payload=()=>({subject:'[OCFV]['+val('tipo').toUpperCase()+'] '+val('asunto'),body:['Tipo: '+val('tipo'),'Lugar: '+(val('zona')||'Sen indicar'),'Data: '+(val('data')||'Sen indicar'),'','Descrición:',val('detalle'),'','Anexos: engadir ao correo se procede.'].join('\n')});
 incidence.addEventListener('submit',e=>{e.preventDefault();if(!incidence.reportValidity())return;const {subject,body}=payload();status.textContent='Correo preparado. Confirma o envío na túa aplicación de correo; esta web non envía nin confirma a recepción.';location.href='mailto:contacto@ferrolvello.org?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});
 document.getElementById('copy-message')?.addEventListener('click',async()=>{if(!incidence.reportValidity())return;const {subject,body}=payload();try{await navigator.clipboard.writeText(subject+'\n\n'+body);status.textContent='Mensaxe copiada. Podes pegala no teu correo.'}catch{status.textContent='Non foi posible copiar. Usa o botón de correo preparado.'}});
}
document.querySelectorAll('[data-share]').forEach(button=>button.addEventListener('click',async()=>{const url=location.origin+location.pathname;try{if(navigator.share){await navigator.share({title:document.title,url})}else{await navigator.clipboard.writeText(url);button.textContent='Ligazón copiada'}}catch(e){if(e.name!=='AbortError')button.textContent='Non se puido compartir; copia a ligazón do navegador'}}));
