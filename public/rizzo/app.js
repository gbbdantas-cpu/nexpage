window.hasFilm={"mobile":true,"desktop":true};
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const main=$('main'), modal=$('dialog'), motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const img='assets/images/',hero=img+'hero-desktop.webp?v=4'
let db=[],saved=[],filters={},timer,scene=0,active,slide=0,observer
try{saved=JSON.parse(localStorage.rizzo||'[]')}catch{}
const price=p=>p.preco.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0})+(p.finalidade==='Alugar'?' / mês':'')
const photo=(n,alt='',lazy=true)=>`<picture>${n?'<source type="image/avif" srcset="'+(img+n+'.avif')+'">':''}<img ${lazy?'loading="lazy"':''} alt="${alt}" src="${n?img+n+'.webp':hero}"></picture>`
const fav=p=>`<button data-fav="${p.id}" aria-label="Favoritar ${p.nome}" aria-pressed="${saved.includes(p.id)}">${saved.includes(p.id)?'♥':'♡'}</button>`
const facts=p=>`<div class="facts"><span>${p.area} m²</span><span>${p.quartos} quartos</span><span>${p.banhos} banheiros</span><span>${p.vagas} vaga${p.vagas>1?'s':''}</span></div>`
const card=p=>`<article><a href="#imovel/${p.id}"><figure>${photo(p.fotos[0],p.nome)}<em>${p.lancamento?'Lançamento':p.finalidade}</em><b>↗</b></figure><small>${p.bairro} · Goiânia</small><h3>${p.nome}</h3>${facts(p)}<strong>${price(p)}</strong><span class="more">Ver detalhes ↗</span></a>${fav(p)}</article>`
const scenes=['Arquitetura exterior','Hall de entrada','Sala de estar','Cozinha','Suíte principal','Varanda panorâmica','Piscina','Terraço ao pôr do sol']
function search(){
const fields={finalidade:['Finalidade','Comprar','Alugar'],tipo:['Tipo de imóvel','Apartamento','Casa','Cobertura'],cidade:['Cidade','Goiânia'],bairro:['Bairro',...new Set(db.map(p=>p.bairro))],preco:['Preço máximo',5000,10000,800000,2000000,3500000],quartos:['Quartos',2,3,4]}
return '<form id="search">'+Object.entries(fields).map(([key,[label,...values]])=>`<label>${label}<select name="${key}"><option value="">${key==='preco'?'Sem limite':key==='cidade'?'Todas':'Todos'}</option>${values.map(v=>`<option value="${v}" ${filters[key]==v?'selected':''}>${key==='preco'?'R$ '+v.toLocaleString('pt-BR'):v+(key==='quartos'?'+':'')}</option>`).join('')}</select></label>`).join('')+'<button class="solid">Buscar imóveis ↗</button></form>'
}
function catalog(){
return `<section id="imoveis"><small>Seleção demonstrativa · Imagens ilustrativas</small><div class="row"><h2>Imóveis em destaque</h2><select id="order" aria-label="Ordenar"><option value="0">Relevância</option><option value="1">Menor preço</option><option value="-1">Maior preço</option><option value="2">Maior área</option></select></div><div id="count"></div><div class="grid" id="results"></div></section>`
}
function results(){
let list=db.filter(p=>Object.entries(filters).every(([k,v])=>!v||(k==='quartos'?p[k]>=+v:k==='preco'?p[k]<=+v:p[k]===v)))
let n=+$('#order').value
list.sort((a,b)=>n===2?b.area-a.area:n*(a.preco-b.preco))
$('#results').innerHTML=list.map(card).join('')
$('#count').innerHTML=(list.length?list.length+' resultado'+(list.length===1?'':'s'):'Nenhum imóvel encontrado.')+' <a href="#busca">Alterar busca</a> · <button id="reset">Limpar filtros</button>'
}
const wa='https://wa.me/5562996992607?text='
const map=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+', Goiânia, GO')
function contact(p){
return `<section id="contato"><div><small>Atendimento · Goiânia</small><h2>${p?'Agendar uma visita':'Seu próximo endereço<br><i>começa aqui.</i>'}</h2><p>Rizzo Imobiliária · Matriz</p><a href="${map('Rua 94, 831, Setor Sul')}" target="_blank" rel="noopener">Rua 94, nº 831, Setor Sul ↗</a><p><a href="tel:+556230959000">(62) 3095-9000</a></p></div>
<form id="lead"><label>Nome completo<input name="Nome" required minlength="3" autocomplete="name" pattern=".*\\S.*"></label><label>E-mail<input type="email" name="E-mail" required autocomplete="email"></label><label>WhatsApp<input type="tel" name="Telefone" required autocomplete="tel" minlength="10" maxlength="22"></label><label>Interesse<select name="Interesse">${p?'<option>Visita · '+p.nome+' (demonstração)</option>':''}<option>Comprar</option><option>Alugar</option><option>Lançamentos</option></select></label>
${p?'<label class="wide">Data desejada<input name="Data" type="date" required min="'+new Date(Date.now()-10800000).toISOString().slice(0,10)+'"></label>':''}
<label class="wide">Mensagem<textarea name="Mensagem" required maxlength="800" rows="2"></textarea></label>
<label class="wide"><input required type="checkbox"> Autorizo o uso dos meus dados pela Rizzo para responder a este contato pelo WhatsApp.</label>
<button class="solid wide">Revisar no WhatsApp ↗</button><div class="wide" role="status">Você revisa e envia a mensagem no WhatsApp. A equipe precisa confirmar a visita.</div></form></section>`
}
function home(){
main.innerHTML=`<div id="inicio"><picture class="back"><source media="(max-aspect-ratio: 1/1)" srcset="${img}hero-mobile.webp?v=4"><img fetchpriority="high" src="${hero}" alt=""></picture>
<div id="film"></div><div class="shade"></div>
<div class="copy"><small>Goiânia &nbsp; / &nbsp; Goiás</small><h1><span>Uma nova perspectiva</span><span><i>para o seu futuro.</i></span></h1><p>Encontre imóveis que combinam arquitetura, localização e qualidade de vida.</p><div class="actions"><a class="solid" href="#imoveis">Explorar imóveis ↗</a><a class="pill" href="#lancamentos">Conhecer lançamentos</a></div></div>
<div class="controls"><button id="replay">▶ &nbsp; Assistir à construção</button><a href="#busca" aria-label="Rolar para a busca">↓</a></div><button id="skip">Pular introdução &nbsp; →</button><div id="progress"></div></div>
<div id="busca">${search()}</div>${catalog()}
<section id="lancamentos"><small>Em Goiânia · Demonstração</small><h2>Lançamentos</h2><div class="grid duo">${db.filter(p=>p.lancamento).map(card).join('')}</div></section>
<div id="empreendimentos"><div class="stage"><div class="strip">${scenes.map((s,i)=>photo(i,s)).join('')}</div><div class="stageText"><small>Horizonte Marista · Conceito ilustrativo</small><h2></h2><div><button id="prev" aria-label="Cena anterior">←</button> <span></span> <button id="next" aria-label="Próxima cena">→</button></div><a class="pill" href="#imovel/0">Conhecer empreendimento ↗</a></div></div></div>
<section id="sobre"><div><small>Sobre a Rizzo</small><h2>Construindo histórias.<br><i>Conectando pessoas.</i></h2><p>A escolha de um endereço começa pelo bairro. Em Goiânia, a Rizzo organiza suas equipes comerciais por região para orientar a busca de quem quer comprar ou alugar.</p><a href="https://rizzoimobiliaria.com.br/" target="_blank" rel="noopener">Conheça a Rizzo no site oficial ↗</a></div>${photo(9,'Fachada residencial ilustrativa')}</section>${contact()}`
results();$('#order').onchange=results
$('#search').onsubmit=e=>{e.preventDefault();filters=Object.fromEntries(new FormData(e.target));results();go('imoveis')}
$('#reset').onclick=()=>{filters={};$('#search').reset();all('#search select').forEach(s=>s.value='');results()}
$('#replay').onclick=()=>{scrollTo(0,0);intro()}
$('#skip').onclick=finish
$('#prev').onclick=()=>shift(-1);$('#next').onclick=()=>shift(1)
showScene(0)
}
function showScene(n){
scene=n;$('.strip').style.transform='translateX(-'+n*100+'%)'
$('.stageText h2').textContent=scenes[n];$('.stageText span').textContent='0'+(n+1)+' / 08'
}
function shift(d){
const n=(scene+d+8)%8,el=$('#empreendimentos')
if(el.offsetHeight>innerHeight+10)scrollTo(0,el.offsetTop+n*(el.offsetHeight-innerHeight)/7)
showScene(n)
}
let currentFilm
function finish(){
clearTimeout(timer)
document.body.classList.remove('playing')
if(currentFilm){
 currentFilm.onplaying=currentFilm.ontimeupdate=currentFilm.onended=null
 currentFilm.pause()
 currentFilm.remove()
 currentFilm=null
}
}
function intro(){
finish()
const f=$('#film'),mobile=matchMedia('(max-aspect-ratio: 1/1)').matches
document.body.classList.add('playing')
f.innerHTML=[1,2,3].map(n=>'<img src="'+(img+'intro'+n+'.webp')+'" alt="">').join('')
timer=setTimeout(finish,10000)
if(!window.hasFilm?.[mobile?'mobile':'desktop'])return
const v=currentFilm=document.createElement('video')
const source='assets/videos/intro-'+(mobile?'mobile':'desktop')+'.mp4'
v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto'
v.onplaying=()=>{
 if(v!==currentFilm||!f.isConnected)return v.pause()
 f.replaceChildren(v)
 clearTimeout(timer)
 timer=setTimeout(finish,15000)
}
v.ontimeupdate=()=>{if(v.currentTime>=8)document.body.classList.remove('playing')}
v.onended=finish
v.src=window.movies?.[source]||source+'?v=4'
f.append(v)
v.play().catch(()=>{v.remove();if(currentFilm===v){currentFilm=null;clearTimeout(timer);timer=setTimeout(finish,8000)}})
}
function details(p){
active=p;slide=0
main.innerHTML=`<div class="gallery"><button id="zoom" aria-label="Ampliar foto"></button><div class="switch"><button data-arrow="-1" aria-label="Foto anterior">←</button><span></span><button data-arrow="1" aria-label="Próxima foto">→</button></div></div>
<section class="detail"><div><a href="#imoveis">← Voltar aos imóveis</a><p><small>Imóvel demonstrativo · ${p.tipo}</small></p><h1>${p.nome}</h1>${facts(p)}<p>${p.descricao}</p><h3>Comodidades</h3><p>${p.tipo==='Casa'?'Jardim privativo · Piscina · Área gourmet':'Varanda · Elevador · Espaço de convivência'}</p><h3>Planta ilustrativa</h3><div class="plan" style="--rooms:${p.quartos}"><span>Sala</span><span>Cozinha</span>${Array.from({length:p.quartos},(_,i)=>'<span>Quarto '+(i+1)+'</span>').join('')}</div><p>Esquema sem escala, com os ambientes principais.</p><h3>${p.bairro}, Goiânia</h3><p><a target="_blank" rel="noopener" href="${map(p.bairro)}">Ver bairro no Google Maps ↗</a></p><iframe loading="lazy" title="Localização aproximada do bairro" src="https://maps.google.com/maps?q=${encodeURIComponent(p.bairro+', Goiânia')}&output=embed"></iframe></div>
<aside>${fav(p)}<h3>${price(p)}</h3><a class="solid" href="#contato">Agendar visita ↗</a><a class="pill" target="_blank" rel="noopener" href="${wa+encodeURIComponent('Olá! Procuro um imóvel em '+p.bairro+' como o da demonstração '+p.nome+'.')}">WhatsApp ↗</a></aside></section>
<section><h2>Imóveis semelhantes</h2><div class="grid">${db.filter(x=>x.id!==p.id&&(x.finalidade===p.finalidade||x.tipo===p.tipo)).slice(0,3).map(card).join('')}</div></section>${contact(p)}`
modal.innerHTML='<button id="close" aria-label="Fechar">×</button><div id="large"></div>'+$('.switch').outerHTML
$('#zoom').onclick=()=>modal.showModal();$('#close').onclick=()=>modal.close();gallery(0)
}
function gallery(d){
let pics=active.fotos;slide=(slide+d+pics.length)%pics.length
$('#zoom').innerHTML=$('#large').innerHTML=photo(pics[slide],active.nome,false)
all('.switch span').forEach(x=>x.textContent=(slide+1)+' / '+pics.length)
}
function favorites(){
main.innerHTML='<section class="saved"><h1>Favoritos</h1><div class="grid">'+(db.filter(p=>saved.includes(p.id)).map(card).join('')||'<p>Você ainda não salvou imóveis.</p>')+'</div><p><a href="#imoveis">Explorar imóveis ↗</a></p></section>'
}
function go(id){if(location.hash==='#'+id)route();else location.hash=id}
function route(first=false){
finishIfNeeded();modal.close();$('header').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')
let hash=location.hash.slice(1)||'inicio',p=db.find(p=>hash==='imovel/'+p.id)
if(p)details(p)
else if(hash==='favoritos')favorites()
else if(!$('#inicio')&&!(hash==='contato'&&$('#contato')))home()
document.title=(p?.nome||'Imóveis em Goiânia')+' | Rizzo Imobiliária'
if($('#lead'))$('#lead').onsubmit=submit
if(first===true&&hash==='inicio'&&motion){history.scrollRestoration='manual';scrollTo(0,0);intro()}
const target=document.getElementById(hash)
if(target)target.scrollIntoView({behavior:motion&&first!==true?'smooth':'instant'})
else scrollTo(0,0)
observer?.disconnect()
observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('seen')}),{rootMargin:'0px 0px 50px'})
all('section h2,figure,#sobre picture').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
scrollUpdate()
}
function finishIfNeeded(){if(document.body.classList.contains('playing'))finish()}
function submit(e){
e.preventDefault()
let phone=e.target.elements.Telefone,status=e.target.querySelector('[role=status]')
if(!/^\d{10,13}$/.test(phone.value.replace(/\D/g,''))){status.textContent='Confira o telefone com DDD.';phone.focus();return}
const url=wa+encodeURIComponent('Olá, Rizzo! Vi o catálogo demonstrativo.\n'+Array.from(new FormData(e.target),a=>a.join(': ')).join('\n'))
status.innerHTML='Mensagem preparada. <a target="_blank" rel="noopener" href="'+url+'">Abrir WhatsApp ↗</a>'
window.open(url,'_blank','noopener')
}
document.onclick=e=>{
const b=e.target.closest('button,a');if(!b)return
if(b.id==='menu')b.setAttribute('aria-expanded',$('header').classList.toggle('open'))
if(b.matches('a[href^="#"]')&&b.hash===location.hash)route()
if(b.dataset.arrow)gallery(+b.dataset.arrow)
if(b.dataset.fav){
let id=+b.dataset.fav
saved=saved.includes(id)?saved.filter(n=>n!==id):[...saved,id]
try{localStorage.rizzo=JSON.stringify(saved)}catch{}
all('[data-fav="'+id+'"]').forEach(x=>x.outerHTML=fav(db[id]))
if(location.hash==='#favoritos')favorites()
}}
document.onkeydown=e=>{if(modal.open&&e.key.startsWith('Arrow'))gallery(e.key==='ArrowLeft'?-1:1);if(e.key==='Escape')finishIfNeeded()}
function scrollUpdate(){
$('header').classList.toggle('paper',scrollY>50||!!$('.saved'))
if(scrollY>60)finishIfNeeded()
const el=$('#empreendimentos')
if(!el||!motion)return
if(el.offsetHeight>innerHeight+10){
let n=Math.round(7*Math.max(0,Math.min(1,(scrollY-el.offsetTop)/(el.offsetHeight-innerHeight))))
if(n!==scene)showScene(n)}
if(scrollY<innerHeight)$('#inicio').style.setProperty('--y',scrollY*.16+'px')
}
window.onscroll=scrollUpdate;window.onhashchange=()=>route()
if(motion&&matchMedia('(pointer:fine)').matches)document.onpointermove=e=>{
const c=$('#cursor');c.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';c.style.opacity=e.target.closest('figure')?1:0}
fetch('./imoveis.json').then(r=>r.json()).then(data=>{db=data;route(true)}).catch(e=>{console.error(e);main.innerHTML='<section>Não foi possível abrir o catálogo. Recarregue a página.</section>'})

if(motion && matchMedia('(pointer:fine)').matches){
  async function loadLibrary(url){
    return new Promise((resolve,reject)=>{
      const el=document.createElement('script')
      el.onload=resolve;el.onerror=reject;el.src=url;document.head.append(el)
    })
  }
  async function enhance(){
    const cdn='https://cdn.jsdelivr.net/npm/'
    await loadLibrary(cdn+'gsap@3.13.0/dist/gsap.min.js')
    await loadLibrary(cdn+'gsap@3.13.0/dist/ScrollTrigger.min.js')
    gsap.registerPlugin(ScrollTrigger)
    function animate(){
      ScrollTrigger.getAll().forEach(t=>t.kill())
      all('#sobre picture img, #lancamentos figure img').forEach(el=>{
        gsap.fromTo(el,{scale:1.1,yPercent:-3},{scale:1.1,yPercent:3,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}})
      })
    }
    animate();window.addEventListener('hashchange',animate)
    await loadLibrary(cdn+'lenis@1.3.11/dist/lenis.min.js')
    const lenis=new Lenis({autoRaf:true,duration:.85,prevent:node=>node.tagName==='DIALOG'})
    lenis.on('scroll',ScrollTrigger.update)
    window.addEventListener('hashchange',()=>lenis.resize())
  }
  if(location.protocol!=='file:')window.addEventListener('load',()=>enhance().catch(()=>{}))
}


