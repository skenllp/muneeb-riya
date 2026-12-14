/* ===== EDIT THESE ===== */
var GROOM = "Muneeb K K";
var BRIDE = "Riya N P";
var GROOM_SHORT = "Muneeb";
var BRIDE_SHORT = "Riya";
var WEDDING = "2027-01-02T12:30:00+05:30";           /* countdown target (IST) */
var DATE_TEXT = "";
var CAL_YEAR = 2027, CAL_MONTH = 1, CAL_DAY = 2;      /* calendar: January 2027, highlight the 2nd */
var CAL_START_UTC = "20270102T070000Z";               /* 12:30 PM IST */
var CAL_END_UTC   = "20270102T093000Z";               /* 03:00 PM IST */
var CAL_TITLE = "Wedding – Muneeb & Riya";
var VENUE_NAME = "Olive Auditorium";
var VENUE_LOCATION = "Olive Auditorium, Tanur, Malappuram";
var VENUE_URL = "https://www.google.com/maps/search/?api=1&query=Olive+Auditorium+Tanur+Malappuram";
var WISHES_COLLECTION = "muneeb_riya_wishes";         /* Firestore collection */
var FIREBASE_VERSION = "10.14.1";
/* ====================== */
(function(){
  var names = GROOM_SHORT + " & " + BRIDE_SHORT; var full = GROOM + " & " + BRIDE;
  document.querySelectorAll("[data-full]").forEach(function(e){e.textContent=full});
  document.querySelectorAll("[data-names]").forEach(function(e){e.textContent=names});
  var n1 = document.querySelector("[data-n1]");
  var n2 = document.querySelector("[data-n2]");
  if(n1) n1.textContent = GROOM_SHORT;
  if(n2) n2.textContent = BRIDE_SHORT;
  if(DATE_TEXT) document.querySelector("[data-date]").textContent = DATE_TEXT;
  document.title = names + " – Wedding Invitation";

  ["venueImg","venueName","venueBtn"].forEach(function(id){var a=document.getElementById(id);if(a)a.href=VENUE_URL});

  /* ---------- envelope + music ---------- */
  var env = document.getElementById("env");
  var music = document.getElementById("bgMusic");
  var mbtn = document.getElementById("musicBtn");
  function syncMusic(){
    if(!mbtn||!music) return;
    var playing=!music.paused;
    mbtn.classList.toggle("off",!playing);
    mbtn.setAttribute("aria-pressed",String(playing));
    mbtn.setAttribute("aria-label",playing?"Pause music":"Play music");
  }
  if(music){
    music.addEventListener("play",syncMusic);
    music.addEventListener("pause",syncMusic);
    music.addEventListener("error",function(){ if(mbtn) mbtn.hidden=true; },true);
  }
  if(mbtn&&music){
    mbtn.addEventListener("click",function(){
      if(music.paused){var p=music.play();if(p&&p.catch)p.catch(function(){})}else{music.pause()}
    });
  }
  var opened=false;
  function openEnv(){
    if(opened) return; opened=true;
    env.classList.add("open");
    document.body.style.overflow="";
    if(music){var p=music.play();if(p&&p.catch)p.catch(function(){})}
    if(mbtn){mbtn.hidden=false;syncMusic()}
  }
  document.body.style.overflow="hidden";
  env.addEventListener("click",openEnv);
  env.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();openEnv()}});

  /* ---------- countdowns (never negative) ---------- */
  var target = new Date(WEDDING).getTime();
  function remaining(){var d=target-Date.now();return d>0?d:0}
  var cd = document.querySelectorAll("#cd b");
  function tick(){
    var d=remaining();
    var v=[Math.floor(d/864e5),Math.floor(d/36e5)%24,Math.floor(d/6e4)%60,Math.floor(d/1e3)%60];
    v.forEach(function(x,i){cd[i].textContent=String(x).padStart(2,"0")});
    var sb=cd[3];if(sb.dataset.s!==String(v[3])){sb.dataset.s=String(v[3]);sb.classList.remove("pop");void sb.offsetWidth;sb.classList.add("pop")}
  }
  tick(); setInterval(tick,1000);

  /* ---------- scroll reveal ---------- */
  var fades=document.querySelectorAll(".fade");
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)e.target.classList.add("in")})},{threshold:.15});
    fades.forEach(function(e){io.observe(e)});
  } else { fades.forEach(function(e){e.classList.add("in")}) }

  /* ---------- calendar, add-to-calendar, second countdown ---------- */
  (function(){
    var g=document.getElementById("calg"),H="";
    var MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
    ["Su","Mo","Tu","We","Th","Fr","Sa"].forEach(function(d){H+='<div class="h">'+d+'</div>'});
    var first=new Date(CAL_YEAR,CAL_MONTH-1,1).getDay(),n=new Date(CAL_YEAR,CAL_MONTH,0).getDate();
    for(var i=0;i<first;i++)H+='<div></div>';
    for(var d=1;d<=n;d++)H+='<div><div class="x'+(d===CAL_DAY?' on':'')+'">'+d+'</div></div>';
    g.innerHTML=H;
    var ch=document.getElementById("calh"); if(ch) ch.textContent=MONTHS[CAL_MONTH-1]+" "+CAL_YEAR;
    document.getElementById("addcal").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(CAL_TITLE)+"&dates="+CAL_START_UTC+"/"+CAL_END_UTC+"&location="+encodeURIComponent(VENUE_LOCATION);
    var c2=document.getElementById("cd2");
    function t2(){var d=remaining();c2.innerHTML=Math.floor(d/864e5)+" days "+Math.floor(d/36e5)%24+" hours "+Math.floor(d/6e4)%60+" min <span class=\"sec\">"+Math.floor(d/1e3)%60+" sec</span>"}
    t2();setInterval(t2,1000);
  })();

  /* ---------- wishes box (Firebase Firestore) ---------- */
  var wl=document.getElementById("wl"), form=document.getElementById("wform"),
      nIn=document.getElementById("wn"), mIn=document.getElementById("wm"),
      sendBtn=document.getElementById("wsend"), st=document.getElementById("wstatus");
  if(!form) return; /* wishes box commented out in index.html */
  var MAX_NAME=60, MAX_MSG=400, LAST_KEY="mr_last_wish";
  var store=null, fb=null, wishes=[], statusTimer=null, sending=false, listenState="idle";

  function cfgOk(c){
    if(!c) return false;
    return ["apiKey","projectId","appId"].every(function(k){return typeof c[k]==="string"&&c[k]&&c[k].indexOf("YOUR_")!==0});
  }
  function setStatus(text,kind,sticky){
    clearTimeout(statusTimer);
    if(!text){st.hidden=true;st.textContent="";return}
    st.hidden=false;st.textContent=text;st.className="wstatus"+(kind?" "+kind:"");
    if(!sticky&&kind!=="err") statusTimer=setTimeout(function(){st.hidden=true},6000);
  }
  function show(items){
    wl.innerHTML="";
    items.forEach(function(w){
      var d=document.createElement("div");d.className="wish";
      var b=document.createElement("b");b.textContent=w.name;
      var p=document.createElement("p");p.textContent=w.msg;
      d.appendChild(b);d.appendChild(p);wl.appendChild(d);
    });
  }
  function norm(s){return String(s).replace(/\s+/g," ").trim().toLowerCase()}
  function hash(s){
    if(window.crypto&&crypto.subtle&&window.TextEncoder){
      return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(b){
        return Array.prototype.map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("");
      });
    }
    var h1=5381,h2=52711;for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);h1=(h1*33)^c;h2=(h2*33)^c}
    return Promise.resolve(((h1>>>0).toString(16)+(h2>>>0).toString(16)+s.length.toString(16)).padStart(16,"0"));
  }
  function loadScript(src){
    return new Promise(function(res,rej){
      var s=document.createElement("script");s.src=src;s.async=true;
      s.onload=res;s.onerror=function(){rej(new Error("load "+src))};document.head.appendChild(s);
    });
  }

  function startListening(){
    listenState="loading";
    store.collection(WISHES_COLLECTION).orderBy("t","desc").limit(100).onSnapshot(function(sn){
      listenState="ready";
      wishes=sn.docs.map(function(d){var x=d.data({serverTimestamps:"estimate"});return{name:String(x.name||""),msg:String(x.msg||"")}});
      show(wishes);
      /* only replace the passive "loading"/"empty" notes, never a success or error message */
      if(st.classList.contains("load")||st.classList.contains("empty")||st.hidden) setStatus("");
      if(!wishes.length&&st.hidden) setStatus("No wishes yet — be the first to leave one.","empty",true);
    },function(){
      listenState="error";
      setStatus("Could not load wishes right now. Please check your connection and refresh.","err",true);
    });
  }

  function initFirebase(){
    var cfg=window.FIREBASE_CONFIG;
    if(!cfgOk(cfg)){listenState="off";setStatus("The wishes box is not connected yet. Please check back soon.","err",true);return}
    setStatus("Loading wishes…","load",true);
    var base="https://www.gstatic.com/firebasejs/"+FIREBASE_VERSION+"/";
    loadScript(base+"firebase-app-compat.js").then(function(){return loadScript(base+"firebase-firestore-compat.js")}).then(function(){
      fb=window.firebase;
      var app=fb.apps&&fb.apps.length?fb.app():fb.initializeApp(cfg);
      store=app.firestore();
      startListening();
    }).catch(function(){
      listenState="error";
      setStatus("Could not connect to the wishes box. Please check your connection and refresh.","err",true);
    });
  }
  initFirebase();

  function submit(e){
    e.preventDefault();
    if(sending) return;
    var name=nIn.value.replace(/\s+/g," ").trim(), msg=mIn.value.replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
    if(!store){setStatus(listenState==="off"?"The wishes box is not connected yet, so your wish could not be sent.":"Not connected to the wishes box. Please refresh and try again.","err",true);return}
    if(!name){setStatus("Please enter your name.","err");nIn.focus();return}
    if(name.length>MAX_NAME){setStatus("Name must be "+MAX_NAME+" characters or fewer.","err");nIn.focus();return}
    if(!msg){setStatus("Please write your wishes.","err");mIn.focus();return}
    if(msg.length>MAX_MSG){setStatus("Wishes must be "+MAX_MSG+" characters or fewer.","err");mIn.focus();return}
    var key=norm(name)+"\u0000"+norm(msg);
    var dup=wishes.some(function(w){return norm(w.name)+"\u0000"+norm(w.msg)===key});
    try{if(localStorage.getItem(LAST_KEY)===key)dup=true}catch(_){}
    if(dup){setStatus("This wish has already been sent. Thank you!","err");return}

    sending=true;sendBtn.disabled=true;sendBtn.textContent="SENDING…";setStatus("Sending your wishes…","",true);
    /* deterministic document id => the same name+wish can only exist once, even across devices */
    hash(key).then(function(id){
      var ref=store.collection(WISHES_COLLECTION).doc(id);
      return ref.get().then(function(s){
        if(s.exists) return "dup";
        return ref.set({name:name,msg:msg,t:fb.firestore.FieldValue.serverTimestamp()}).then(function(){return "ok"});
      });
    }).then(function(r){
      if(r==="dup"){setStatus("This wish has already been sent. Thank you!","err");return}
      try{localStorage.setItem(LAST_KEY,key)}catch(_){}
      form.reset();
      setStatus("Thank you! Your wishes have been sent.","ok");
    }).catch(function(){
      setStatus("Sorry, your wishes could not be sent. Please try again.","err");
    }).then(function(){
      sending=false;sendBtn.disabled=false;sendBtn.textContent="SEND WISHES";
    });
  }
  form.addEventListener("submit",submit);
})();
