// RPG Manager · Nebula Forge · Entrega 1 (cliente). Los "envíos al servidor" se simulan con alert(JSON).
const KEY="nf_db_v1";
const seed=()=>({user:null,users:[{nombre:"Capitán",email:"jugador@nebula.com",pass:"Nebula123"}],
chars:[{id:1,nombre:"Kaela Vance",clase:"Piloto",nivel:3,historia:"Contrabandista de la Franja Exterior.",img:"",off:false}],
camps:[
{id:1,nombre:"Ecos de Kepler",gm:"Raquel",estado:"activa",char:1,jugadores:["Kaela Vance","Dax","Mira"],resumen:"La tripulación investiga una señal que llega desde un planeta deshabitado.",
 partidas:[{id:1,titulo:"La señal",fecha:"2026-11-20",jugada:true,resumen:"Aterrizaje en Kepler-22b. Se encontró una baliza antigua."},
 {id:2,titulo:"Tormenta de iones",fecha:"2026-12-05",jugada:true,resumen:"La nave sobrevivió a la tormenta con daños en el casco."},
 {id:3,titulo:"El archivo perdido",fecha:"2027-01-10",jugada:false,resumen:"La baliza apunta a una estación abandonada."}]},
{id:2,nombre:"La Flota Fantasma",gm:"Sara",estado:"pendiente",char:null,jugadores:["Lyn","Torr"],resumen:"Una flota desaparecida reaparece en el sector 9.",partidas:[]}]});
let db=JSON.parse(localStorage.getItem(KEY)||"null")||seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sendJSON=o=>alert(JSON.stringify(o,null,2));
const go=h=>{location.hash=h};

// ---------- validación ----------
function check(i){
  const v=i.value.trim(), rules=(i.dataset.rule||"").split(" ").filter(Boolean); let m="";
  for(const r of rules){const [k,a]=r.split(":");
    if(k==="req"&&!v)m="Este campo es obligatorio.";
    else if(v&&k==="email"&&!/^\S+@\S+\.\S+$/.test(v))m="Escribe un email válido (ej. nombre@correo.com).";
    else if(v&&k==="minlen"&&v.length<+a)m=`Mínimo ${a} caracteres.`;
    else if(v&&k==="pass"&&!(v.length>=8&&/\d/.test(v)&&/[a-zA-Z]/.test(v)))m="Mínimo 8 caracteres, con letras y números.";
    else if(v&&k==="same"&&v!==$("#"+a).value)m="Las contraseñas no coinciden.";
    else if(v&&k==="min"&&+v<+a)m=`El valor mínimo es ${a}.`;
    else if(v&&k==="max"&&+v>+a)m=`El valor máximo es ${a}.`;
    if(m)break;}
  i.setAttribute("aria-invalid",!!m); i.parentElement.querySelector(".err").textContent=m; return !m;
}
const validate=f=>[...f.querySelectorAll("[data-rule]")].map(check).every(Boolean);
document.addEventListener("focusout",e=>{if(e.target.dataset?.rule)check(e.target)});
const fld=(id,label,type,val="",rule="",extra="")=>`<div><label for="${id}">${label}</label>${type==="textarea"?`<textarea id="${id}" name="${id}" rows="4" data-rule="${rule}" ${extra}>${esc(val)}</textarea>`:`<input id="${id}" name="${id}" type="${type}" value="${esc(val)}" data-rule="${rule}" ${extra}>`}<span class="err" role="alert"></span></div>`;

// ---------- cabecera ----------
function header(){
  const h=location.hash;
  $("#top").innerHTML=`<a class="logo" href="#/">✦ RPG Manager</a>`+(db.user?`<nav aria-label="Principal">
  <a href="#/dashboard" class="${h.includes("dashboard")?"on":""}">Panel</a>
  <a href="#/campanas" class="${h.includes("campanas")||h.includes("partida")||h.includes("jugar")?"on":""}">Campañas</a>
  <a href="#/personajes" class="${h.includes("personajes")?"on":""}">Personajes</a>
  <a href="#/" id="out">Salir</a></nav>`:`<nav><a href="#/login">Entrar</a></nav>`);
  const o=$("#out"); if(o)o.onclick=()=>{db.user=null;db.me=null;save();fetch("api/logout.php",{method:"POST",credentials:"same-origin"})};
}

// ---------- vistas ----------
const V={};
V.landing=()=>`<section class="hero"><h1>Tu campaña, a años luz de casa.</h1>
<p>RPG Manager reúne a game masters y jugadores: campañas, partidas y fichas de personaje en un solo puente de mando. Una creación de <strong>Nebula Forge</strong>.</p>
<div class="row"><a class="btn" href="#/login" id="loginBtn">Iniciar sesión</a></div></section>`;

V.login=()=>`<h1>Iniciar sesión</h1><p>Demo: jugador@nebula.com / Nebula123</p>
<form id="f" novalidate>${fld("email","Email","email","","req email")}${fld("pass","Contraseña","password","","req")}
<span class="err" id="fe" role="alert"></span><div class="row"><button class="btn">Entrar</button></div></form>`;
V.login.init=()=>{$("#f").onsubmit=async e=>{e.preventDefault();if(!validate(e.target))return;
  const fe=$("#fe");fe.textContent="";
  try{
    const r=await fetch("api/login.php",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",
      body:JSON.stringify({email:$("#email").value.trim(),password:$("#pass").value})});
    const d=await r.json();
    if(!r.ok||!d.ok){fe.textContent=d.mensaje||"No se pudo iniciar sesión.";return}
    db.me=d.usuario;db.user=d.usuario.email;save();go("#/dashboard");
  }catch(err){fe.textContent="No se puede conectar con el servidor. Abre la app desde http://localhost/rpg-manager/ con Apache y MySQL encendidos."}}};

V.dashboard=()=>{const u=db.me||{nombre:"",rol:""};return `<h1>Bienvenido, ${esc(u.nombre)}</h1><p>Rol: ${esc(u.rol)}</p><div class="grid">
<a class="card" href="#/campanas"><h3>Campañas</h3><p>${db.camps.filter(c=>c.estado==="activa").length} activas · ${db.camps.filter(c=>c.estado==="pendiente").length} invitaciones</p></a>
<a class="card" href="#/personajes"><h3>Personajes</h3><p>${db.chars.length} en tu hangar</p></a>
<a class="card" href="#/construccion/Mensajes"><h3>Mensajes</h3><p>Próximamente</p></a>
<a class="card" href="#/construccion/Ajustes"><h3>Ajustes</h3><p>Próximamente</p></a></div>`};

V.construccion=n=>`<h1>${esc(decodeURIComponent(n))}</h1><div class="sheet"><h2>En construcción</h2><p>Los ingenieros de Nebula Forge siguen soldando esta sección. Vuelve pronto.</p><a class="btn" href="#/dashboard">Volver al panel</a></div>`;

V.campanas=()=>`<h1>Campañas</h1>${db.camps.length?`<div class="grid">${db.camps.map(c=>`<a class="card" href="#/campanas/${c.id}"><span class="tag ${c.estado==="pendiente"?"w":""}">${c.estado==="pendiente"?"Invitación":"Activa"}</span><h3>${esc(c.nombre)}</h3><p>GM: ${esc(c.gm)}</p></a>`).join("")}</div>`:`<p>No tienes campañas. Cuando un GM te invite, aparecerá aquí.</p>`}`;

V.campana=id=>{const c=db.camps.find(x=>x.id==id);if(!c)return V.campanas();
  const head=`<a class="crumb" href="#/campanas">← Campañas</a><h1>${esc(c.nombre)}</h1><p>GM: <strong>${esc(c.gm)}</strong></p><p>${esc(c.resumen)}</p>`;
  if(c.estado==="pendiente")return head+`<div class="row"><button class="btn" id="acc">Aceptar campaña</button><button class="btn bad" id="rej">Rechazar</button></div>`;
  const ch=db.chars.find(x=>x.id===c.char), libres=db.chars.filter(x=>!x.off);
  return head+`<h2>Jugadores</h2><p>${c.jugadores.map(esc).join(", ")}${ch?", "+esc(ch.nombre):""}</p>
<h2>Tu personaje</h2>${ch?`<p><a href="#/personajes/${ch.id}">${esc(ch.nombre)}</a></p>`:`<div class="row"><select id="asig" aria-label="Personaje">${libres.length?libres.map(x=>`<option value="${x.id}">${esc(x.nombre)}</option>`).join(""):"<option value=''>Sin personajes disponibles</option>"}</select><button class="btn" id="asigBtn" ${libres.length?"":"disabled"}>Asignar personaje</button></div>`}
<h2>Partidas</h2><ul class="clean">${[...c.partidas].sort((a,b)=>a.fecha.localeCompare(b.fecha)).map(p=>`<li><a class="item" href="#/partidas/${c.id}/${p.id}"><span>${esc(p.titulo)} · ${p.fecha}</span><span class="tag ${p.jugada?"":"w"}">${p.jugada?"Jugada":"Pendiente"}</span></a></li>`).join("")||"<li>Aún no hay partidas.</li>"}</ul>
<p><button class="btn bad" id="leave">Salir de la campaña</button></p>`};
V.campana.init=id=>{const c=db.camps.find(x=>x.id==id);if(!c)return;
  const $b=s=>document.querySelector(s);
  if($b("#acc"))$b("#acc").onclick=()=>{c.estado="activa";sendJSON({accion:"aceptar_campana",campana:c.id});save();render()};
  if($b("#rej"))$b("#rej").onclick=()=>{db.camps=db.camps.filter(x=>x!==c);sendJSON({accion:"rechazar_campana",campana:c.id});save();go("#/campanas")};
  if($b("#asigBtn"))$b("#asigBtn").onclick=()=>{c.char=+$b("#asig").value;sendJSON({accion:"asignar_personaje",campana:c.id,personaje:c.char});save();render()};
  if($b("#leave"))$b("#leave").onclick=()=>{if(!confirm("¿Seguro que quieres salir de la campaña? Se quitará de tu listado."))return;
    sendJSON({accion:"salir_campana",campana:c.id});db.camps=db.camps.filter(x=>x!==c);save();go("#/campanas")}};

const part=(cid,pid)=>{const c=db.camps.find(x=>x.id==cid);return [c,c?.partidas.find(p=>p.id==pid)]};
V.partida=(a)=>{const [cid,pid]=a.split("/");const [c,p]=part(cid,pid);if(!p)return V.campanas();
  return `<a class="crumb" href="#/campanas/${c.id}">← ${esc(c.nombre)}</a><h1>${esc(p.titulo)}</h1><p><span class="tag ${p.jugada?"":"w"}">${p.jugada?"Jugada":"Pendiente"}</span> ${p.fecha}</p><h2>Resumen</h2><p>${esc(p.resumen)}</p>
  ${p.doc?`<h2>Notas de la partida</h2><div class="sheet">${esc(p.doc)}</div>`:""}
  ${p.jugada?"":(c.char?`<a class="btn" href="#/jugar/${c.id}/${p.id}">Jugar partida</a>`:`<p>Asigna un personaje a la campaña para poder jugar.</p>`)}`};

V.jugar=a=>{const [cid,pid]=a.split("/");const [c,p]=part(cid,pid);const ch=db.chars.find(x=>x.id===c?.char);if(!p||!ch)return V.campanas();
  return `<h1>Jugando: ${esc(p.titulo)}</h1><form id="f" novalidate><div class="sheet"><h2>Ficha de ${esc(ch.nombre)}</h2>
  ${fld("vida","Vida (0-100)","number",ch.vida??100,"req min:0 max:100")}${fld("energia","Energía (0-100)","number",ch.energia??50,"req min:0 max:100")}
  ${fld("doc","Documento de la partida (notas)","textarea",p.doc||"","req minlen:5")}</div>
  <div class="row"><button class="btn">Guardar partida</button><button type="button" class="btn sec" id="exit">Salir sin guardar</button></div></form>`};
V.jugar.init=a=>{const [cid,pid]=a.split("/");const [c,p]=part(cid,pid);if(!p)return;const ch=db.chars.find(x=>x.id===c.char);
  $("#exit").onclick=()=>{if(confirm("¿Salir sin guardar? Se perderán los cambios."))go("#/campanas/"+c.id)};
  $("#f").onsubmit=e=>{e.preventDefault();if(!validate(e.target))return;
    ch.vida=+$("#vida").value;ch.energia=+$("#energia").value;p.doc=$("#doc").value.trim();p.jugada=true;
    sendJSON({accion:"guardar_partida",partida:p.id,personaje:{id:ch.id,vida:ch.vida,energia:ch.energia},documento:p.doc});save();go("#/partidas/"+c.id+"/"+p.id)}};

V.personajes=()=>`<div class="row"><h1 style="flex:1">Personajes</h1><a class="btn" href="#/personajes/nuevo">Crear personaje</a></div>
${db.chars.length?`<div class="grid">${db.chars.map(c=>`<a class="card ${c.off?"off":""}" href="#/personajes/${c.id}"><h3>${esc(c.nombre)}</h3><p>${esc(c.clase)} · nivel ${c.nivel}</p>${c.off?'<span class="tag">Deshabilitado</span>':""}</a>`).join("")}</div>`:"<p>Aún no tienes personajes. Crea el primero.</p>"}`;

const form=c=>`<form id="f" novalidate>
${fld("nombre","Nombre","text",c.nombre||"","req minlen:2")}${fld("clase","Clase","text",c.clase||"","req")}${fld("nivel","Nivel (1-20)","number",c.nivel||1,"req min:1 max:20")}
${fld("historia","Historia","textarea",c.historia||"","req minlen:10")}
<div><label for="img">Imagen (opcional)</label><input id="img" type="file" accept="image/*"><span class="err"></span><img id="prev" class="avatar" alt="Vista previa" ${c.img?`src="${c.img}"`:'hidden'}></div>
<div class="row"><button class="btn">Guardar personaje</button><a class="btn sec" href="#/personajes">Cancelar</a></div></form>`;
function formInit(c,cb){let img=c.img||"";
  $("#img").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{img=r.result;$("#prev").src=img;$("#prev").hidden=false};r.readAsDataURL(f)};
  $("#f").onsubmit=e=>{e.preventDefault();if(!validate(e.target))return;
    cb({nombre:$("#nombre").value.trim(),clase:$("#clase").value.trim(),nivel:+$("#nivel").value,historia:$("#historia").value.trim(),img})}}
V.nuevo=()=>`<a class="crumb" href="#/personajes">← Personajes</a><h1>Nuevo personaje</h1>`+form({});
V.nuevo.init=()=>formInit({},d=>{const c={id:Date.now(),off:false,...d};sendJSON({accion:"crear_personaje",personaje:{...d,img:d.img?"(imagen)":""}});db.chars.push(c);save();go("#/personajes")});

V.personaje=id=>{const c=db.chars.find(x=>x.id==id);if(!c)return V.personajes();
  return `<a class="crumb" href="#/personajes">← Personajes</a><div class="row">${c.img?`<img class="avatar" src="${c.img}" alt="${esc(c.nombre)}">`:`<div class="avatar" aria-hidden="true">✦</div>`}<div><h1 style="margin:0">${esc(c.nombre)}</h1><p>${esc(c.clase)} · nivel ${c.nivel} ${c.off?'<span class="tag">Deshabilitado</span>':""}</p></div></div>
  <h2>Historia</h2><p>${esc(c.historia)}</p><div class="row"><a class="btn" href="#/personajes/${c.id}/editar">Editar personaje</a><button class="btn bad" id="del">Borrar personaje</button></div>`};
V.personaje.init=id=>{const c=db.chars.find(x=>x.id==id);if(!c)return;
  $("#del").onclick=()=>{const cs=db.camps.filter(x=>x.char===c.id&&x.estado==="activa");
    if(cs.length){if(confirm(`${c.nombre} participa en: ${cs.map(x=>x.nombre).join(", ")}.\nNo se puede borrar, pero sí deshabilitar (no podrá jugar más).\n¿Deshabilitar personaje?`)){
      c.off=true;sendJSON({accion:"deshabilitar_personaje",personaje:c.id});save();go("#/personajes")}}
    else if(confirm(`¿Borrar a ${c.nombre}? Esta acción no se puede deshacer.`)){
      db.chars=db.chars.filter(x=>x!==c);sendJSON({accion:"borrar_personaje",personaje:c.id});save();go("#/personajes")}}};
V.editar=id=>{const c=db.chars.find(x=>x.id==id);if(!c)return V.personajes();return `<a class="crumb" href="#/personajes/${c.id}">← ${esc(c.nombre)}</a><h1>Editar personaje</h1>`+form(c)};
V.editar.init=id=>{const c=db.chars.find(x=>x.id==id);if(!c)return;
  formInit(c,d=>{Object.assign(c,d);sendJSON({accion:"editar_personaje",personaje:{id:c.id,...d,img:d.img?"(imagen)":""}});save();go("#/personajes")})};

// ---------- router ----------
function render(){
  let h=location.hash.replace(/^#\/?/,"");const p=h.split("/");const priv=!["","login"].includes(p[0]);
  if(priv&&!db.user){go("#/login");return}
  if(db.user&&["login"].includes(p[0])){go("#/dashboard");return}
  let name,arg;
  if(p[0]==="")name="landing";
  else if(p[0]==="campanas")[name,arg]=p[1]?["campana",p[1]]:["campanas"];
  else if(p[0]==="partidas")[name,arg]=["partida",p[1]+"/"+p[2]];
  else if(p[0]==="jugar")[name,arg]=["jugar",p[1]+"/"+p[2]];
  else if(p[0]==="personajes")[name,arg]=p[1]==="nuevo"?["nuevo"]:p[1]?(p[2]==="editar"?["editar",p[1]]:["personaje",p[1]]):["personajes"];
  else if(p[0]==="construccion")[name,arg]=["construccion",p[1]];
  else name=p[0];
  const v=V[name]||V.landing;
  header();app.innerHTML=v(arg);v.init&&v.init(arg);window.scrollTo(0,0);
}
async function boot(){ // comprueba con el servidor si hay sesión activa
  try{const r=await fetch("api/session.php",{credentials:"same-origin"});const d=await r.json();
    if(r.ok&&d.ok){db.me=d.usuario;db.user=d.usuario.email}else{db.me=null;db.user=null}
  }catch(e){db.me=null;db.user=null}
  save();render();
}
window.addEventListener("hashchange",render);boot();
