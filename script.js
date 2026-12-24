var $=function(i){return document.getElementById(i)};
var CT={
  "İstanbul":["IST",41.27,28.75],"Ankara":["ESB",39.9,32.9],"İzmir":["ADB",38.4,27.1],
  "Antalya":["AYT",36.9,30.7],"Trabzon":["TZX",41,39.7],"Gaziantep":["GZT",37,37.4],
  "Malaga":["AGP",36.67,-4.49],"Dublin":["DUB",53.42,-6.27],"Stuttgart":["STR",48.69,9.22],
  "Berlin":["BER",52.5,13.4],"Frankfurt":["FRA",50.1,8.7],"Paris":["CDG",48.9,2.35],
  "Londra":["LHR",51.5,-0.1],"Madrid":["MAD",40.5,-3.6],"Roma":["FCO",41.8,12.25],
  "Atina":["ATH",37.9,23.9],"Moskova":["SVO",55.8,37.6],"Dubai":["DXB",25.2,55.3],"New York":["JFK",40.7,-74]
};
var CN=Object.keys(CT),TRC=["İstanbul","Ankara","İzmir","Antalya","Trabzon","Gaziantep"];

/* %100 Telifsiz Kurgusal Uçak Modelleri & 2026 Türkiye Piyasası Ölçekli Fiyatlar */
var M=[
  {n:"Anadolu AR-20",pn:"PN-AN20",c:"Dar Gövde",s:180,k:6300,v:830,p:4.6e9,pop:1},
  {n:"Bozkurt BK-8",pn:"PN-BK08",c:"Dar Gövde",s:189,k:6500,v:830,p:5.1e9,pop:1},
  {n:"Anadolu AR-21X",pn:"PN-AN21",c:"Dar Gövde",s:210,k:7400,v:835,p:5.9e9,pop:1},
  {n:"Karadeniz K-35",pn:"PN-KD35",c:"Geniş Gövde",s:320,k:15000,v:900,p:14.2e9,pop:1},
  {n:"Pegasus-X PX-9",pn:"PN-PX09",c:"Geniş Gövde",s:296,k:14100,v:900,p:13.6e9},
  {n:"Toros TR-75",pn:"PN-TR75",c:"Bölgesel",s:76,k:3700,v:780,p:2.3e9,pop:1},
  {n:"YıldızJet YJ-10",pn:"PN-YJ10",c:"Özel Jet",s:9,k:6200,v:830,p:1.45e9},
  {n:"Zirve G-700",pn:"PN-ZR70",c:"Özel Jet",s:19,k:16700,v:900,p:3.6e9,pop:1},
  {n:"Kuzey K-750",pn:"PN-KZ75",c:"Özel Jet",s:19,k:17000,v:920,p:3.85e9},
  {n:"Ege E-195",pn:"PN-EG95",c:"Bölgesel",s:120,k:4800,v:825,p:2.85e9},
  {n:"Marmara M-33",pn:"PN-MR33",c:"Geniş Gövde",s:290,k:11300,v:870,p:10.9e9},
  {n:"Okyanus OK-4",pn:"PN-OK04",c:"Geniş Gövde",s:480,k:15200,v:905,p:19.5e9}
];
var CATS=["Popüler","Dar Gövde","Geniş Gövde","Bölgesel","Özel Jet"];

var START_CASH=7.5e9;
var STARTERS=[
  {id:"regional",name:"Bölgesel Bağlantı",desc:"Anadolu hatlarına odaklanır · 1x Anadolu AR-20",mIdx:0,dest:"Ankara",bonus:0},
  {id:"euro",name:"Avrupa Koridoru",desc:"Dış hat odaklı başlangıç · 1x Bozkurt BK-8",mIdx:1,dest:"Berlin",bonus:2.5e9},
  {id:"vip",name:"Butik & VIP",desc:"Yüksek marjlı charter · 1x YıldızJet YJ-10",mIdx:6,dest:"Dubai",bonus:4.5e9}
];

var AUTH_KEY="nemutlu_users_v1";
var SESSION_KEY="nemutlu_session_v1";
var AUTH_UI={mode:"login",err:"",info:"",bootDone:false};
var DEV_UI={open:false,taps:0,lastTap:0};

function hashPass(pw){
  var h=2166136261;
  for(var i=0;i<pw.length;i++){h^=pw.charCodeAt(i);h=Math.imul(h,16777619)}
  return "h_"+(h>>>0).toString(16);
}
function loadUsers(){
  try{var raw=JSON.parse(localStorage.getItem(AUTH_KEY)||"{}");return raw&&typeof raw==="object"?raw:{}}catch(e){return{}}
}
function saveUsers(u){try{localStorage.setItem(AUTH_KEY,JSON.stringify(u))}catch(e){}}
function currentUser(){try{return localStorage.getItem(SESSION_KEY)||""}catch(e){return""}}
function setSession(u){try{if(u)localStorage.setItem(SESSION_KEY,u);else localStorage.removeItem(SESSION_KEY)}catch(e){}}
function userSaveKey(u){return "nemutlu_save_"+encodeURIComponent(u.toLowerCase())}

function planeArtSvg(c,pn){
  var pal={
    "Dar Gövde":["#0f2952","#1d4ed8","#38bdf8"],
    "Geniş Gövde":["#1e1b4b","#4338ca","#a78bfa"],
    "Bölgesel":["#064e3b","#059669","#34d399"],
    "Özel Jet":["#1c1917","#78350f","#fbbf24"]
  }[c]||["#0f2952","#1d4ed8","#38bdf8"];
  var safeId=String(pn||"X").replace(/[^a-zA-Z0-9_-]/g,"");
  return '<div class="ph-svg"><svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">'
    +'<defs><linearGradient id="g'+safeId+'" x1="0" y1="0" x2="1" y2="1">'
    +'<stop offset="0%" stop-color="'+pal[0]+'"/><stop offset="100%" stop-color="'+pal[1]+'"/></linearGradient></defs>'
    +'<rect width="320" height="120" fill="url(#g'+safeId+')"/>'
    +'<circle cx="265" cy="24" r="46" fill="'+pal[2]+'" opacity=".16"/>'
    +'<path d="M0 98 Q160 72 320 96 L320 120 L0 120 Z" fill="rgba(255,255,255,.07)"/>'
    +'<g transform="translate(160,60)">'
    +'<path d="M-85 6 L55 6 Q85 4 98 -4 Q85 -14 55 -14 L-60 -14 L-88 -34 L-96 -34 L-82 -10 L-96 6 Z" fill="#f8fafc"/>'
    +'<path d="M-20 -2 L18 -2 L-14 26 L-36 26 Z" fill="#cbd5e1"/>'
    +'<path d="M46 -9 Q64 -9 74 -4 L46 -4 Z" fill="'+pal[0]+'" opacity=".85"/>'
    +'<rect x="-42" y="-7" width="76" height="4" rx="2" fill="'+pal[2]+'"/>'
    +'</g></svg><span class="ph-badge">'+pn+' · '+c+'</span></div>';
}

var ICONS={
  home:'<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-5h5v5"/></svg>',
  map:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>',
  routes:'<svg viewBox="0 0 24 24"><path d="M4 9V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 6v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-6Z"/><path d="M10 8v8" stroke-dasharray="2 2"/></svg>',
  shop:'<svg viewBox="0 0 24 24"><path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  fleet:'<svg viewBox="0 0 24 24"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
  crew:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a4.5 4.5 0 0 1 5 4.8"/></svg>',
  base:'<svg viewBox="0 0 24 24"><path d="M4 21V6l8-3 8 3v15"/><path d="M9 21v-4h6v4"/><path d="M9 9h.01M15 9h.01M9 13h.01M15 13h.01"/></svg>',
  spons:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="5"/><path d="m8.5 13-1 8 4.5-2.5L16.5 21l-1-8"/></svg>',
  vip:'<svg viewBox="0 0 24 24"><path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 10H5L3 8Z"/><path d="M5 21h14"/></svg>',
  bank:'<svg viewBox="0 0 24 24"><path d="m3 9 9-6 9 6"/><path d="M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18"/></svg>'
};
var TABS=[["home","Ana Ekran"],["map","Harita"],["routes","Seferler"],["shop","Mağaza"],["fleet","Filo"],["crew","Ekip"],["base","Üs"],["spons","Sponsor"],["vip","VIP"],["bank","Banka"]];
/* Sponsorluk: [kategori, ad, aylıkGelir, itibarBonus, reqRep, reqPlanes, reqLegs] */
var OF=[
  ["Ulusal Lig","Forma Göğüs Sponsorluğu",140e6,3.1,65,4,30],
  ["Ulusal Lig","Stadyum İsim Hakkı",220e6,5.4,78,6,80],
  ["Ulusal Lig","Resmi Ulaşım Partneri",135e6,1.3,58,3,20],
  ["Spor ve Etkinlik","Maraton Ana Sponsorluğu",65e6,2.0,52,2,10],
  ["Spor ve Etkinlik","Müzik Festivali Ortaklığı",95e6,2.5,56,3,15],
  ["Markalar","Banka Ortaklığı",160e6,1.5,68,5,40],
  ["Markalar","Otel Zinciri Mil Programı",110e6,1.8,60,3,25],
  ["Reklam","Koltuk Arkası Reklamı",48e6,0,50,1,3],
  ["Reklam","Dergi Reklamı",32e6,0.5,50,1,0]
];
var MAX_SPONS=3;
var LG=[["Haliç Spor",18],["Boğaziçi SK",18],["Kadıköy Gücü",13],["Ege Yıldızları",10],["Çukurova FK",7],["Başkent FK",6],["Karadeniz FK",6],["Akdeniz Spor",6]];
var LOAN=[["İşletme Kredisi","Günlük operasyon ve yakıt nakit ihtiyacı",3.4,24],["Yatırım Kredisi","Tesis, yeni üs ve filo yatırımları",2.9,48],["Döviz Kredisi","Düşük faiz, günlük kur riski içerir",1.6,36]];
var VN=[["Sanat ve Medya","Mavi Dalga Grubu"],["İş Dünyası","Fuar Heyeti"],["Spor","Milli Takım Kafilesi"],["Sanat ve Medya","Konser Turu Ekibi"]];

function callCode(){return (S&&S.company&&S.company.code)||"NA"}
function cmpName(){return (S&&S.company&&S.company.name)||"Nemutlu Airlines"}

window.resetHavayolu=function(){
  if(!confirm("Tüm yerel oyun verisi silinecek. Emin misin?"))return;
  try{localStorage.removeItem("nemutlu_v4")}catch(e){}
  location.reload();
};
window.restartGame=function(){
  var u=currentUser();
  if(!u){renderAuth();return;}
  if(!confirm("Şirketin ve tüm ilerlemen silinecek. Baştan kurmak istediğine emin misin?"))return;
  try{localStorage.removeItem(userSaveKey(u))}catch(e){}
  S=newS();
  S.company={name:u+" Airlines",code:"NA",focus:"regional",step:0,done:false};
  S.planes=[];
  S.landings=[];
  save();
  renderSetup();
};
window.logoutUser=function(){
  save();
  setSession("");
  AUTH_UI.mode="login";
  AUTH_UI.err="";
  AUTH_UI.info="Çıkış yapıldı. Devam etmek için giriş yap.";
  $("nav").innerHTML="";
  renderAuth();
};
window.toggleLandscape=async function(){
  try{
    if(!document.fullscreenElement)await document.documentElement.requestFullscreen();
    if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock("landscape");
  }catch(e){}
};

function mkv(){var v=VN[Math.floor(Math.random()*VN.length)],d=CN[Math.floor(Math.random()*(CN.length-1))+1];return{c:v[0],n:v[1],b:d,pax:5+Math.floor(Math.random()*12)}}
function seedLandings(){return[]}
function newS(){
  return{
    money:START_CASH,min:360,day:0,today:0,dl:0,dp:0,df:0,legs:0,nid:0,fxRate:1.0,
    pil:18,cab:30,lv:{t:0,h:0,c:0},sp:{},loans:[],
    led:{rev:0,cost:0,sp:0,sal:0,loan:0},vip:[mkv(),mkv()],planes:[],
    bases:["İstanbul"],activeBase:"İstanbul",landings:seedLandings(),
    company:{name:"Nemutlu Airlines",code:"NA",focus:"regional",step:0,done:false},
    tab:"home",ui:{cat:"Popüler",mt:"Avrupa",sub:{spons:"Ulusal Lig",bank:"Krediler",base:"Üsler"},q:"",la:[5e8,1e9,2e9],vs:0,newr:false,np:0,nd:"Malaga",nb:"İzmir"}
  };
}
var S=newS();
function mkp(m,ref){var id=(ref?ref.nid++:(S?S.nid++:0));return{m:m,id:id,c:100,age:Math.floor(Math.random()*8),t:0,dir:0,a:null,b:null,price:0,fn:0,busy:0,dep:360,fee:0,vipRoute:""}}
function dist(a,b){var p=CT[a],q=CT[b],y=(p[1]-q[1])*111,x=(p[2]-q[2])*84;return Math.sqrt(x*x+y*y)}
function base(km){return Math.round((2400+km*4.8)/100)*100}
function safeS(raw){
  var b=newS();
  if(!raw||typeof raw!=="object")return b;
  for(var k in b)if(raw[k]===undefined||raw[k]===null)raw[k]=b[k];
  if(!Number.isFinite(Number(raw.money)))raw.money=b.money;
  if(!Array.isArray(raw.planes))raw.planes=[];
  if(!Array.isArray(raw.loans))raw.loans=[];
  raw.loans.forEach(function(l){
    if(typeof l.rem!=="number")l.rem=Math.max(0,(l.amt||0)*(l.left||0)/Math.max(1,(LOAN[l.t]?LOAN[l.t][3]*30:720)));
    if(typeof l.fx!=="number")l.fx=1.0;
  });
  if(!Array.isArray(raw.vip)||!raw.vip.length)raw.vip=[mkv(),mkv()];
  if(!Array.isArray(raw.bases)||!raw.bases.length)raw.bases=["İstanbul"];
  if(!raw.activeBase||!CT[raw.activeBase])raw.activeBase=raw.bases[0];
  if(!Array.isArray(raw.landings))raw.landings=[];
  if(!raw.company||typeof raw.company!=="object")raw.company=b.company;
  if(typeof raw.fxRate!=="number")raw.fxRate=1.0;
  return raw;
}
function loadUserState(u){
  try{var raw=localStorage.getItem(userSaveKey(u));if(raw)return safeS(JSON.parse(raw))}catch(e){}
  var fresh=newS();
  fresh.company={name:u+" Airlines",code:"NA",focus:"regional",step:0,done:false};
  fresh.planes=[];fresh.landings=[];
  return fresh;
}
function save(){
  var u=currentUser();
  if(!u)return;
  try{localStorage.setItem(userSaveKey(u),JSON.stringify(S))}catch(e){}
}
function mon(n){var a=Math.abs(n),s=n<0?"-":"";if(a>=1e9)return s+"₺ "+(a/1e9).toFixed(2).replace(".",",")+" Mr";if(a>=1e6)return s+"₺ "+(a/1e6).toFixed(a>=1e8?0:1).replace(".",",")+" Mn";return s+"₺ "+Math.round(a).toLocaleString("tr-TR")}
function tl(n){return(n<0?"-":"")+"₺ "+Math.round(Math.abs(n)).toLocaleString("tr-TR")}
function tail(p){var pre=(callCode()[0]||"N");return"TC-"+pre+String.fromCharCode(65+(p.id/26|0)%26)+String.fromCharCode(65+p.id%26)}
function hm(m){m=Math.floor(m)%1440;var h=Math.floor(m/60),n=m%60;return(h<10?"0":"")+h+":"+(n<10?"0":"")+n}
function isP(p){return M[p.m].c==="Özel Jet"}
function reg(){return S.planes.filter(function(p){return!isP(p)})}
function prv(){return S.planes.filter(isP)}
function cap(){return (6+S.lv.t*6)*Math.max(1,S.bases.length)}
function rt(){return S.planes.filter(function(p){return p.a&&!isP(p)})}
function crew(){var r=reg(),np=r.length*6+prv().length*2,nc=r.length*10;return{np:np,nc:nc,r:Math.min(1,np?S.pil/np:1,nc?S.cab/nc:1)}}
function dur(p){return dist(p.a,p.b)/M[p.m].v*60+20}
/* Gerçekçi talep eğrisi & zarar edebilen net kâr hesabı */
function leg(p){
  var m=M[p.m],km=dist(p.a,p.b),bPrice=base(km),r=p.price/bPrice;
  var f=r>=2.5?0:Math.max(0,Math.min(1,1.65-0.66*r));
  if(p.c<30)f*=0.8;
  var pax=Math.round(m.s*f*crew().r);
  var rev=pax*p.price;
  var fuel=m.s*(km*2.6+950);
  var net=rev-fuel;
  return{pax:pax,f:f,km:km,rev:rev,cost:fuel,net:net};
}
function fixc(p){return M[p.m].p*0.004*(1-S.lv.h*0.12)}
function rep(){var b=0;OF.forEach(function(o,i){if(S.sp[i])b+=o[3]});return Math.min(100,Math.round(50+S.legs/10+b))}
function crs(){return Math.min(1000,500+S.day*8+Math.floor(S.legs/5)+(S.cb||0))}
function ceil(){var f=S.planes.reduce(function(a,p){return a+M[p.m].p*0.5},0);return(1.5e9+f)*(crs()/500)}
function used(){return S.loans.reduce(function(a,l){return a+l.rem},0)}
function UP(k){return({t:1.8e9,h:1.1e9,c:9e8})[k]*Math.pow(2.2,S.lv[k])}
function baseCost(){return 6.5e9*Math.pow(1.35,Math.max(0,S.bases.length-1))}
function activeSponsCount(){return Object.keys(S.sp).filter(function(k){return S.sp[k]}).length}

var A={};
A.buy=function(i){var m=M[i],pv=m.c==="Özel Jet";if(S.money<m.p||(pv?prv().length>=4:reg().length>=cap()))return;S.money-=m.p;S.planes.push(mkp(i));render()};
A.fix=function(i){var p=S.planes[i],c=fixc(p);if(S.money<c)return;S.money-=c;p.c=100;render()};
A.sell=function(i){var p=S.planes[i];S.money+=M[p.m].p*0.72;S.planes.splice(i,1);render()};
A.pm=function(v){var a=v.split(","),p=S.planes[+a[0]];if(!p)return;p.price=Math.max(500,p.price+(+a[1]));render()};
A.cl=function(i){var p=S.planes[i];if(!p)return;p.a=null;p.b=null;p.t=0;render()};
A.bulk=function(){rt().forEach(function(p){p.price=Math.round(base(dist(p.a,p.b))*1.1/100)*100});render()};
A.nr=function(){S.ui.newr=!S.ui.newr;render()};A.np=function(v){S.ui.np=+v;render()};A.nd=function(v){S.ui.nd=v;render()};
A.mk=function(){var p=S.planes[S.ui.np],d=S.ui.nd,hub=S.activeBase||"İstanbul";if(!p||!d||d===hub)return;if(M[p.m].k<dist(hub,d))return;p.a=hub;p.b=d;p.price=base(dist(hub,d));p.fn=100+Math.floor(Math.random()*2900);p.t=0;S.ui.newr=false;render()};
A.cat=function(v){S.ui.cat=v;render()};A.q=function(v){S.ui.q=v;var fl=$("fl");if(fl)fl.innerHTML=fleetList()};A.go=function(v){S.tab=v;nav();render()};A.mt=function(v){S.ui.mt=v;render()};
A.nb=function(v){S.ui.nb=v;render()};
A.setBase=function(city){if(S.bases.indexOf(city)>=0){S.activeBase=city;render()}};
A.mkBase=function(){var city=S.ui.nb;if(!city||!CT[city]||S.bases.indexOf(city)>=0)return;var cost=baseCost();if(S.money<cost)return;S.money-=cost;S.bases.push(city);S.activeBase=city;render()};
A.hire=function(v){var c=v==="p"?12e6:5e6;if(S.money<c*10)return;S.money-=c*10;if(v==="p")S.pil+=10;else S.cab+=10;render()};
A.up=function(v){var c=UP(v);if(S.lv[v]>=5||S.money<c)return;S.money-=c;S.lv[v]++;render()};
A.sub=function(v){var a=v.split(",");S.ui.sub[a[0]]=a[1];render()};
A.sp=function(i){
  if(S.sp[i]){delete S.sp[i];render();return;}
  var o=OF[i];
  if(activeSponsCount()>=MAX_SPONS)return;
  if(rep()<o[4]||S.planes.length<o[5]||S.legs<o[6])return;
  S.sp[i]=true;render();
};
A.vs=function(i){S.ui.vs=+i;render()};
A.vg=function(i){
  var cr=crew();if(cr.r<1)return;
  var v=S.vip[S.ui.vs],j=S.planes[i];
  if(!v||!j||j.busy>0||j.c<=0)return;
  var hub=S.activeBase||"İstanbul",km=dist(hub,v.b);
  if(M[j.m].k<km||M[j.m].s<v.pax)return;
  j.busy=Math.max(10,Math.round(km/M[j.m].v*120+30));
  j.fee=Math.round((4.5e6+km*v.pax*950)*(1+0.2*S.lv.c));
  j.vipRoute=CT[hub][0]+"→"+CT[v.b][0];
  S.vip[S.ui.vs]=mkv();
  render();
};
A.la=function(v){var a=v.split(",");S.ui.la[+a[0]]=+a[1];render()};
A.ln=function(i){
  if(S.loans.length)return;
  var a=S.ui.la[i],L=LOAN[i];
  if(a>ceil())return;
  var r=L[2]/100,n=L[3],inst=a*r/(1-Math.pow(1+r,-n));
  S.money+=a;
  S.loans.push({amt:a,rem:a,inst:inst,left:n*30,t:i,fx:1.0});
  render();
};
/* Erken kapama: kalan tüm faiz yerine kalan anapara + %2 erken kapama komisyonu */
A.pay=function(i){
  var l=S.loans[i];if(!l)return;
  var fxMult=l.t===2?(l.fx||1):1;
  var c=Math.round(l.rem*fxMult*1.02);
  if(S.money<c)return;
  S.money-=c;S.led.loan+=c;S.loans.splice(i,1);S.cb=(S.cb||0)+25;
  render();
};

/* Gizli Geliştirici Kasa Paneli */
A.devToggle=function(force){
  DEV_UI.open=typeof force==="boolean"?force:!DEV_UI.open;
  renderDevModal();
};
A.devAddMoney=function(amt){
  var n=Number(amt);
  if(!Number.isFinite(n)||n===0)return;
  S.money+=n;
  if(n>0){S.today+=n;S.led.rev+=n;}
  save();
  render();
};
A.devCustomMoney=function(){
  var el=$("devAmt");
  if(!el)return;
  var n=Number(el.value);
  if(!Number.isFinite(n)||n===0)return;
  A.devAddMoney(n);
};

/* Üyelik Aksiyonları */
A.authTab=function(mode){AUTH_UI.mode=mode;AUTH_UI.err="";AUTH_UI.info="";renderAuth()};
A.authSubmit=function(e){
  if(e&&e.preventDefault)e.preventDefault();
  var uEl=$("authUser"),pEl=$("authPass"),cEl=$("authPass2");
  var username=(uEl&&uEl.value.trim())||"",pass=(pEl&&pEl.value)||"",pass2=(cEl&&cEl.value)||"";
  if(username.length<3||!/^[a-zA-Z0-9._-]+$/.test(username)){AUTH_UI.err="Kullanıcı adı en az 3 karakter olmalı (harf, rakam, ., _, -).";renderAuth();return}
  if(pass.length<6){AUTH_UI.err="Şifre en az 6 karakter olmalı.";renderAuth();return}
  var key=username.toLowerCase(),users=loadUsers();
  if(AUTH_UI.mode==="register"){
    if(pass!==pass2){AUTH_UI.err="Şifreler eşleşmiyor. Lütfen kontrol et.";renderAuth();return}
    if(users[key]){AUTH_UI.err="Bu kullanıcı adı zaten kayıtlı. Giriş Yap sekmesini kullan.";renderAuth();return}
    users[key]={username:username,hash:hashPass(pass),createdAt:Date.now()};
    saveUsers(users);setSession(username);S=loadUserState(username);
    AUTH_UI.err="";AUTH_UI.info="";save();render();return;
  }
  var rec=users[key];
  if(!rec){AUTH_UI.err="Üyelik bulunamadı. Önce Üye Ol sekmesinden hesap açmalısın.";renderAuth();return}
  if(rec.hash!==hashPass(pass)){AUTH_UI.err="Şifre hatalı.";renderAuth();return}
  setSession(rec.username);S=loadUserState(rec.username);
  AUTH_UI.err="";AUTH_UI.info="";
  if(S.company&&S.company.done)nav();
  render();
};

/* Kurulum Sihirbazı Aksiyonları — 1. adımda yazılan ad/kod her adımda korunur */
function syncSetupInputs(){
  var inp=$("cmpName"),codeInp=$("cmpCode");
  if(inp&&inp.value.trim())S.company.name=inp.value.trim();
  if(codeInp&&codeInp.value.trim())S.company.code=codeInp.value.trim().toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,3)||"NA";
}
A.stName=function(v){S.company.name=v};
A.stCode=function(v){S.company.code=v.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,3)};
A.stNext=function(){syncSetupInputs();if(S.company.step<2){S.company.step++;renderSetup()}else A.stFinish()};
A.stBack=function(){syncSetupInputs();if(S.company.step>0){S.company.step--;renderSetup()}};
A.stFocus=function(v){syncSetupInputs();S.company.focus=v;renderSetup()};
A.stBase=function(v){syncSetupInputs();S.activeBase=v;S.bases=[v];renderSetup()};
A.stFinish=function(){
  syncSetupInputs();
  var rawName=(S.company.name||"").trim()||"Nemutlu Airlines";
  var rawCode=((S.company.code||"NA").trim().toUpperCase()).replace(/[^A-Z0-9]/g,"").slice(0,3)||"NA";
  var st=STARTERS.find(function(x){return x.id===S.company.focus})||STARTERS[0];
  var hub=S.activeBase||"İstanbul";
  var dest=st.dest;
  if(dest===hub){
    dest=TRC.find(function(c){return c!==hub})||CN.find(function(c){return c!==hub})||"İzmir";
  }
  S.company.name=rawName;S.company.code=rawCode;S.company.done=true;
  S.money=START_CASH+st.bonus;
  S.day=0;S.min=360;S.today=0;S.dl=0;S.dp=0;S.df=0;S.legs=0;S.fxRate=1.0;
  S.bases=[hub];S.activeBase=hub;S.planes=[];S.loans=[];S.sp={};
  S.led={rev:0,cost:0,sp:0,sal:0,loan:0};S.landings=[];
  var p=mkp(st.mIdx);
  if(M[st.mIdx].c!=="Özel Jet"){p.a=hub;p.b=dest;p.price=base(dist(hub,dest));p.fn=101;p.t=30}
  S.planes.push(p);
  save();nav();render();
};

function sel(arr,cur,k,fn){return'<select data-s="'+k+'">'+arr.map(function(x){var v=fn?fn(x)[0]:x,l=fn?fn(x)[1]:x;return'<option value="'+v+'"'+(String(v)===String(cur)?" selected":"")+'>'+l+'</option>'}).join("")+'</select>'}
function top_(){
  var P=S.planes||[],lines=rt().length,g=[5,10,20,40,60,100].filter(function(x){return x>P.length})[0]||200,r=rep(),hub=S.activeBase||"İstanbul";
  var brandEl=document.querySelector(".nm b");if(brandEl)brandEl.textContent=cmpName();
  if($("sub"))$("sub").textContent=CT[hub][0]+" üssü ("+S.bases.length+") · "+P.length+" uçak · "+lines+" hat";
  if($("cash"))$("cash").textContent=mon(S.money);
  if($("rep"))$("rep").textContent="İtibar "+r;
  if($("rl"))$("rl").textContent=r<60?"Bölgesel":r<90?"Ulusal":"Bayrak Taşıyıcı";
  if($("goal"))$("goal").textContent=P.length+"/"+g;
  var dtStr="";try{dtStr=new Date(2026,11,21+(S.day|0)).toLocaleDateString("tr-TR",{day:"numeric",month:"long"})}catch(e){dtStr="Gün "+(S.day+1)}
  if($("date"))$("date").textContent=dtStr;if($("clock"))$("clock").textContent=hm(S.min);
  if($("cbar"))$("cbar").style.width=((S.min%60)/60*100)+"%";
  var w=P.filter(function(p){return p&&p.c<40}).length,b=document.querySelector("#nav .bd");
  if(b){b.textContent=w;b.style.display=w?"block":"none"}
}
function nav(){$("nav").innerHTML=TABS.map(function(t){return'<button data-a="go" data-v="'+t[0]+'" class="'+(S.tab===t[0]?"on":"")+'">'+ICONS[t[0]]+'<span>'+t[1]+'</span>'+(t[0]==="fleet"?'<i class="bd" style="display:none"></i>':"")+'</button>'}).join("")}
function seg(k,arr){return'<div class="seg">'+arr.map(function(x){return'<button data-a="sub" data-v="'+k+','+x+'" class="'+(S.ui.sub[k]===x?"on":"")+'">'+x+'</button>'}).join("")+'</div>'}

function airportSvg(){
  var active=rt().slice(0,4),stands="",planes="",cc=callCode();
  for(var i=0;i<7;i++){
    var sx=22+i*82,sn=201+i;
    stands+='<rect x="'+sx+'" y="176" width="72" height="82" rx="6" fill="rgba(15,23,42,.55)" stroke="rgba(148,163,184,.28)" stroke-dasharray="4 3"/>';
    stands+='<text x="'+(sx+36)+'" y="192" text-anchor="middle" fill="#64748b" font-size="10" font-weight="700">'+sn+'</text>';
    if(i<3){stands+='<path d="M'+(sx+36)+' 206 v30 M'+(sx+20)+' 221 h32 M'+(sx+28)+' 240 l8 7 8-7" stroke="rgba(148,163,184,.45)" stroke-width="2" fill="none"/>'}
  }
  var pos=[{x:96,y:76,bg:"#e11d48"},{x:220,y:76,bg:"#1e293b"},{x:288,y:134,bg:"#e11d48"},{x:402,y:134,bg:"#0f172a"}];
  active.forEach(function(p,idx){
    var d=pos[idx]||pos[0],shift=((S.min*2+idx*11)%26)-13,px=d.x+(idx<2?shift:shift*0.6),py=d.y,mod=M[p.m];
    planes+='<g transform="translate('+px+','+py+')">'
      +'<path d="M-24 0 L-6 -4 L14 -3 L24 0 L14 3 L-6 4 Z M-4 -18 L4 -18 L10 -3 L2 -3 Z M-4 18 L4 18 L10 3 L2 3 Z" fill="#e2e8f0" opacity=".92"/>'
      +'<rect x="-34" y="-34" width="68" height="17" rx="4" fill="'+d.bg+'" stroke="rgba(255,255,255,.35)"/>'
      +'<text x="0" y="-22" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="800" font-family="ui-monospace,Menlo,monospace">'+(idx===3?tail(p):cc+" "+p.fn)+'</text>'
      +'<text x="0" y="25" text-anchor="middle" fill="#7dd3fc" font-size="8" font-weight="700" font-family="ui-monospace,Menlo,monospace">'+mod.pn+'</text></g>';
  });
  return '<svg class="apron-svg" viewBox="0 0 620 275">'
    +'<rect x="0" y="54" width="620" height="38" fill="#1e293b" stroke="#334155"/>'
    +'<line x1="0" y1="73" x2="620" y2="73" stroke="#f8fafc" stroke-width="2" stroke-dasharray="16 14" opacity=".75"/>'
    +'<rect x="0" y="120" width="620" height="28" fill="#111c31" stroke="#253654"/>'
    +'<line x1="0" y1="134" x2="620" y2="134" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="12 10" opacity=".7"/>'
    +stands+planes+'</svg>';
}
function landingsHtml(){
  var cc=callCode(),now=Date.now();
  var list=(S.landings||[]).filter(function(r){return r&&r.ts&&(now-r.ts)<7500}).slice(0,2);
  return list.map(function(r){
    var fading=(now-r.ts)>6000?" out":"";
    var sign=r.amt>=0?"+":"";
    var col=r.amt>=0?"#4ade80":"#fb7185";
    return '<div class="feed-card'+fading+'"><span class="feed-ic">🛬</span><div class="feed-meta"><span class="feed-amt" style="color:'+col+'">'+sign+mon(r.amt)+'</span> · '+cc+' '+r.fn+' '+r.from+'→'+r.to+' <span class="pn-tag">'+r.pn+'</span></div></div>';
  }).join("");
}
function brd(){var cr=crew(),cc=callCode();return rt().sort(function(a,b){return b.dep-a.dep}).slice(0,6).map(function(p){var s=p.c<=0?'<span class="tag g">Bakım</span>':cr.r<1?'<span class="tag g">Ekip Eksik</span>':p.t<20?'<span class="tag y">Yerde</span>':'<span class="tag">Havada</span>';var d=p.dir?p.a:p.b;return'<div class="br"><span>'+hm(p.dep)+'</span><em>'+cc+' '+p.fn+'</em><span>'+CT[d][0]+' · '+M[p.m].pn+'</span>'+s+'</div>'}).join("")||'<div class="br"><span style="grid-column:1/5">Henüz hat yok</span></div>'}
function home(){
  var w=S.planes.filter(function(p){return p.c<40}).length,hub=S.activeBase||"İstanbul";
  return '<div class="grid"><div><div class="st3"><div class="st"><small>Bugün Net</small><b id="sn" class="'+(S.today>=0?"g":"r")+'">'+mon(S.today)+'</b></div><div class="st"><small>Sefer · Yolcu</small><b id="sy"></b></div><div class="st"><small>Doluluk</small><b id="sd"></b></div></div><div id="al">'+(w?'<div class="alert" data-a="go" data-v="fleet"><span>🔧 '+w+' uçak bakım istiyor</span><span>›</span></div>':"")+'</div><div class="board"><div class="bh"><span>✈ '+CT[hub][0]+' · KALKIŞ / PN</span><span id="bt">'+hm(S.min)+'</span></div><div id="brd">'+brd()+'</div></div></div>'
    +'<div class="view" id="apView">'+airportSvg()
    +'<div class="apron-hud"><b>'+hub+' Havalimanı</b><small>'+CT[hub][0]+' · Pist 09R · Gece operasyonu</small></div>'
    +'<div class="live-pill"><i></i>Canlı</div>'
    +'<div class="feed-stack" id="feedStack">'+landingsHtml()+'</div></div></div>';
}
function homeUp(){
  if(!$("sn"))return;
  $("sn").textContent=mon(S.today);
  $("sn").className=S.today>=0?"g":"r";
  $("sy").textContent=S.dl+" · "+S.dp.toLocaleString("tr-TR");
  $("sd").textContent=S.dl?Math.round(S.df/S.dl*100)+"%":"—";$("brd").innerHTML=brd();$("bt").textContent=hm(S.min);
  var v=$("apView");if(v){var svg=v.querySelector(".apron-svg");if(svg)svg.outerHTML=airportSvg();var fs=$("feedStack");if(fs)fs.innerHTML=landingsHtml()}
}
function ticket(p,i){var l=leg(p),d=dur(p),pr=base(l.km),hub=p.a||"İstanbul",mod=M[p.m],cc=callCode(),daily=l.net*Math.floor(1440/d);return'<div class="tk"><div class="tl"><small>'+cc+'</small><b>'+p.fn+'</b><small class="pn-tag" style="margin-top:4px">'+mod.pn+'</small></div><div class="tb"><div class="rt"><b>'+CT[hub][0]+'</b><hr><span>✈</span><hr><b>'+CT[p.b][0]+'</b></div><div class="mut">'+hub+' → '+p.b+' · '+Math.round(d-20)+' dk · '+Math.round(l.km)+' km</div><div class="tg"><div><small>UÇAK</small>'+tail(p)+'<div class="mut">'+mod.n+'</div></div><div><small>SEFER</small>Günde '+Math.floor(1440/d)+'</div><div><small>DOLULUK</small><span class="'+(l.f>0.2?"g":"r")+'">%'+Math.round(l.f*100)+'</span></div><div><small>GÜNLÜK KÂR</small><span class="'+(daily>=0?"g":"r")+'">'+mon(daily)+'</span></div></div></div><div class="tr"><div><small class="mut">Bilet</small><div class="pm"><button data-a="pm" data-v="'+i+',-250">-</button><b>'+tl(p.price)+'</b><button data-a="pm" data-v="'+i+',250">+</button></div><div class="mut">Önerilen '+tl(pr)+'</div></div><button class="gh" data-a="cl" data-v="'+i+'">Hattı Kapat</button></div></div>'}
function routes(){var idle=reg().filter(function(p){return!p.a}),R=S.planes.map(function(p,i){return p.a&&!isP(p)?ticket(p,i):""}).join(""),f="",hub=S.activeBase||"İstanbul";if(S.ui.newr){var dests=CN.filter(function(c){return c!==hub});if(!S.ui.nd||S.ui.nd===hub)S.ui.nd=dests[0];var km=dist(hub,S.ui.nd),ip=S.planes.map(function(p,i){return[i,tail(p)+" · "+M[p.m].pn+" ("+M[p.m].k+" km)"]}).filter(function(x){var pl=S.planes[x[0]];return!pl.a&&!isP(pl)&&M[pl.m].k>=km});if(ip.length){if(ip.every(function(x){return x[0]!==S.ui.np}))S.ui.np=ip[0][0];f='<div class="card row">'+sel(ip,S.ui.np,"np",function(x){return x})+sel(dests,S.ui.nd,"nd")+'<span class="mut">'+Math.round(km)+' km</span><button data-a="mk">Hattı Aç</button></div>'}else{f='<div class="card row sp"><span class="mut">'+sel(dests,S.ui.nd,"nd")+'</span><span class="r">'+Math.round(km)+' km için uygun boşta uçak yok</span></div>'}}return'<div class="row sp" style="margin-bottom:10px"><span class="bh2"><b>🎫</b>Seferler '+rt().length+' hat ('+CT[hub][0]+')</span><span class="mut">'+idle.length+' boşta yolcu uçağı</span></div><div class="row" style="margin-bottom:10px"><button class="gh" data-a="bulk">Toplu Fiyat (+%10)</button><button class="nr" data-a="nr">＋ Yeni sefer</button></div>'+f+(R||'<div class="card mut">Henüz hat yok.</div>')}
function shop(){var c=S.ui.cat,L=M.map(function(m,i){return[m,i]}).filter(function(x){return c==="Popüler"?x[0].pop:x[0].c===c});return'<div class="sb"><div class="side"><b>Uçak Mağazası</b><span class="mut" style="color:#9fb0d4">'+M.length+' özgün model · telifsiz</span>'+CATS.map(function(k){return'<button data-a="cat" data-v="'+k+'" class="'+(c===k?"on":"")+'">'+k+'</button>'}).join("")+'</div><div class="g3">'+L.map(function(x){var m=x[0],pv=m.c==="Özel Jet",full=pv?prv().length>=4:reg().length>=cap();return'<div class="pc">'+planeArtSvg(m.c,m.pn)+'<div><div class="mut">'+m.c+' · '+m.pn+'</div><b>'+m.n+'</b><div class="mut">Koltuk: '+m.s+' · Menzil: '+m.k.toLocaleString("tr-TR")+' km · '+m.v+' km/s</div><div class="row sp" style="margin-top:8px"><span class="mut">'+(full?"Kapı dolu":"2026 Piyasa")+'</span><button data-a="buy" data-v="'+x[1]+'" '+(S.money<m.p||full?"disabled":"")+'>'+mon(m.p)+'</button></div></div></div>'}).join("")+'</div></div>'}
function fleetList(){var q=(S.ui.q||"").toLowerCase(),cc=callCode();return'<div class="g3">'+S.planes.map(function(p,i){return[p,i]}).filter(function(x){var p=x[0];return!q||(tail(p)+M[p.m].n+M[p.m].pn+(p.b||"")).toLowerCase().indexOf(q)>=0}).map(function(x){var p=x[0],i=x[1],mod=M[p.m],st=p.busy>0?"Özel uçuşta":p.c<=0?"Bakımda":p.a?cc+" "+p.fn+" · "+CT[p.a][0]+"–"+CT[p.b][0]:"Boşta";return'<div class="pc">'+planeArtSvg(mod.c,tail(p))+'<div><div class="row sp"><b>'+mod.n+'</b><span id="fst_'+p.id+'" class="tag '+(p.c<40?"g":"")+'">'+st+'</span></div><div class="bar"><i id="fbr_'+p.id+'" style="width:'+Math.round(p.c)+'%;background:'+(p.c<40?"#e11d48":"var(--ok)")+'"></i></div><div id="fc_'+p.id+'" class="mut" style="margin-top:4px">Kondisyon %'+Math.round(p.c)+' · '+p.age+' yaş · '+mod.pn+'</div><div class="row" style="margin-top:8px"><button class="am" data-a="fix" data-v="'+i+'" '+(p.c>=100?"disabled":"")+'>Bakım '+mon(fixc(p))+'</button>'+(p.a||p.busy>0?"":'<button class="gh" data-a="sell" data-v="'+i+'">Sat</button>')+'</div></div></div>'}).join("")+'</div>'}
function fleet(){return'<div class="row sp" style="margin-bottom:10px"><span class="bh2"><b>✈</b>Filo '+reg().length+'/'+cap()+' kapı</span><button class="gr" data-a="go" data-v="shop">Uçak Al</button></div><input type="text" oninput="A.q(this.value)" placeholder="Uçak, PN, kuyruk kodu ya da şehir ara" value="'+S.ui.q+'" style="width:100%;margin-bottom:10px"><div id="fl">'+fleetList()+'</div>'}
function crewT(){var c=crew(),mo=Math.round(60+40*c.r),sal=S.pil*12e6+S.cab*5e6;function box(t,sub,have,need,k,col,cost){var f=have>=need;return'<div class="card"><div class="row sp"><div><b style="color:var(--ok);font-size:17px">'+t+'</b> <span class="mut">'+sub+'</span></div><span class="tag '+(f?"ok":"g")+'">'+(f?"Tam Kadro":"Eksik kadro")+'</span></div><div style="font-size:22px;margin:4px 0"><b>'+have+'</b> <span class="mut">/ '+need+'</span></div><div class="bar"><i style="width:'+Math.min(100,have/Math.max(1,need)*100)+'%;background:'+col+'"></i></div><div class="row" style="margin-top:10px"><button data-a="hire" data-v="'+k+'" style="margin-left:auto">+ 10 '+t.split(" ")[0]+' Al · '+mon(cost*10)+'</button></div></div>'}return'<div class="sb"><div class="side"><div style="background:var(--amb);color:#1b1500;border-radius:12px;padding:10px"><b>Uçuş Ekibi</b><br>'+(S.pil+S.cab)+' kişi</div><div style="padding:6px">Moral <b style="font-size:24px;color:#34d399">'+mo+'</b><div class="bar"><i style="width:'+mo+'%"></i></div><div class="mut" style="color:#9fb0d4;margin-top:6px">Aylık Maaş</div><b style="color:var(--amb)">'+mon(sal)+'</b></div></div><div>'+box("Pilotlar","Kokpit Ekibi",S.pil,c.np,"p","#2563eb",12e6)+box("Kabin Ekibi","Amir ve Hostesler",S.cab,c.nc,"c","#d6336c",5e6)+'</div></div>'}
function baseT(){var t=S.ui.sub.base,lv=S.lv,s=seg("base",["Üsler","Geliştirmeler"]);if(t==="Üsler"){var avail=CN.filter(function(c){return S.bases.indexOf(c)<0});if(avail.indexOf(S.ui.nb)<0)S.ui.nb=avail[0]||"İstanbul";var cost=baseCost(),u=currentUser();var list=S.bases.map(function(city){var on=city===S.activeBase;return'<div class="base-item"><div><b>'+CT[city][0]+' · '+city+'</b>'+(on?' <span class="tag ok">Aktif Üs</span>':' <span class="tag y">Üs</span>')+'</div>'+(on?'':'<button class="gh" onclick="A.setBase(\''+city+'\')">Aktif Yap</button>')+'</div>'}).join("");var form=avail.length?'<div class="row" style="margin-top:10px">'+sel(avail,S.ui.nb,"nb")+'<button class="gr" onclick="A.mkBase()" '+(S.money<cost?"disabled":"")+'>Yeni Üs Kur ('+mon(cost)+')</button></div>':'<div class="mut" style="margin-top:10px">Tüm şehirlerde üssün var.</div>';return s+'<div class="card"><b>Üs Yönetimi</b><div class="mut">Toplam '+S.bases.length+' üs · Kapı kapasitesi: '+cap()+' uçak</div>'+list+form+'<div class="row" style="margin-top:12px"><button class="gh" onclick="restartGame()">Şirketi Sıfırla & Baştan Kur</button>'+(u?'<button class="gh" onclick="logoutUser()">Çıkış ('+u+')</button>':'')+'</div></div>'}function up(k,n,d,now,next){var l=lv[k],mx=l>=5;return'<div class="pc">'+planeArtSvg("Dar Gövde","SV-"+l)+'<div><b>'+n+'</b><div class="mut">'+d+'</div><div class="bar"><i style="width:'+(l*20)+'%;background:#fbbf24"></i></div><div class="st" style="margin-top:8px"><small>ŞİMDİ</small>'+now+'</div>'+(mx?'<div class="g" style="margin-top:8px">Tamamlandı</div>':'<div class="st" style="margin-top:6px"><small>SONRAKİ</small>'+next+'</div><div class="row sp" style="margin-top:8px"><b>'+mon(UP(k))+'</b><button data-a="up" data-v="'+k+'" '+(S.money<UP(k)?"disabled":"")+'>↑ Seviye '+(l+1)+'</button></div>')+'</div></div>'}return s+'<div class="st3" style="margin-bottom:10px"><div class="st"><small>Yolcu Uçağı</small><b>'+reg().length+'/'+cap()+'</b></div><div class="st"><small>Özel Uçak</small><b>'+prv().length+'/4</b></div><div class="st"><small>Tesis Seviyesi</small><b>'+(lv.t+lv.h+lv.c)+'/15</b></div></div><div class="g3">'+up("t","Terminal Kapıları","Yolcu uçağı filo kapasitesi","En fazla "+cap()+" uçak","En fazla "+(cap()+6*Math.max(1,S.bases.length))+" uçak")+up("h","Bakım Hangarı","Bakım daha ucuz","Bakım -%"+(lv.h*12),"Bakım -%"+((lv.h+1)*12))+up("c","CIP Salonu","Özel uçuş gelirleri","Özel uçuş +%"+(lv.c*20),"Özel uçuş +%"+((lv.c+1)*20))+'</div>'}
function sponsT(){
  var t=S.ui.sub.spons,tabs=["Ulusal Lig","Spor ve Etkinlik","Markalar","Reklam","Sözleşmelerim"];
  var get=0,pay=S.loans.reduce(function(a,l){return a+l.inst},0)+S.pil*12e6+S.cab*5e6;
  var r=rep(),cnt=activeSponsCount();
  OF.forEach(function(o,i){if(S.sp[i])get+=o[2]});
  var list=OF.map(function(o,i){return[o,i]}).filter(function(x){return t==="Sözleşmelerim"?S.sp[x[1]]:x[0][0]===t}).map(function(x){
    var o=x[0],i=x[1],on=!!S.sp[i];
    var reqOk=r>=o[4]&&S.planes.length>=o[5]&&S.legs>=o[6];
    var canSign=!on&&reqOk&&cnt<MAX_SPONS;
    var reqTxt="Şart: İtibar "+o[4]+", "+o[5]+" uçak, "+o[6]+" sefer";
    return'<div class="card row sp"><div><b>'+o[1]+'</b><div class="mut">Aylık '+mon(o[2])+' · <span class="g">İtibar +'+o[3]+'</span></div><div class="mut" style="font-size:11px;color:'+(reqOk?"var(--ok)":"#f59e0b")+'">'+reqTxt+'</div></div>'
      +'<button class="'+(on?"gh":"gr")+'" data-a="sp" data-v="'+i+'" '+(!on&&!canSign?"disabled":"")+'>'+(on?"İptal":cnt>=MAX_SPONS?"Limit ("+MAX_SPONS+")":"Anlaş")+'</button></div>';
  }).join("")||'<div class="card mut">Sözleşme yok.</div>';
  var lg=t==="Ulusal Lig"?'<div class="card"><b>Ulusal Lig</b> <span class="mut">8. sezon</span><table><tr><th>#</th><th>Kulüp</th><th>P</th></tr>'+LG.map(function(c,i){return'<tr'+(i<3?' class="hl"':"")+'><td>'+(i+1)+'</td><td>'+c[0]+'</td><td><b>'+c[1]+'</b></td></tr>'}).join("")+'</table></div>':"";
  return seg("spons",tabs)+'<div class="row sp mut" style="margin-bottom:8px"><span>Aktif <b style="color:var(--tx)">'+cnt+'/'+MAX_SPONS+'</b> · Ödediğin <b class="r">'+mon(pay)+'/ay</b></span><span>Aldığın <b class="g">'+mon(get)+'/ay</b></span></div><div class="grid"><div>'+lg+'</div><div>'+list+'</div></div>';
}
function vipT(){
  var cr=crew(),v=S.vip[S.ui.vs]||S.vip[0],hub=S.activeBase||"İstanbul",km=dist(hub,v.b),k=1+0.2*S.lv.c,fee=(4.5e6+km*v.pax*950)*k;
  var jets=S.planes.map(function(p,i){return[p,i]}).filter(function(x){return isP(x[0])});
  var leftHtml=S.vip.map(function(q,i){var f=(4.5e6+dist(hub,q.b)*q.pax*950)*k;return'<div class="card" data-a="vs" data-v="'+i+'" style="cursor:pointer;'+(i===S.ui.vs?"border:2px solid var(--ac)":"")+'"><span class="tag" style="background:#ede4ff;color:#6d28d9">'+q.c+'</span><div class="row sp" style="margin-top:6px"><b>'+q.n+'</b><b class="g">'+mon(f)+'</b></div><div class="mut">'+CT[hub][0]+' → '+CT[q.b][0]+' · '+q.pax+' kişi</div></div>'}).join("");
  var rightHtml=jets.length?jets.map(function(x){
    var p=x[0],mod=M[p.m];
    var crewOk=cr.r>=1,condOk=p.c>0,rangeOk=mod.k>=km,seatOk=mod.s>=v.pax;
    var ok=!(p.busy>0)&&crewOk&&condOk&&rangeOk&&seatOk;
    var stTxt=p.busy>0?("Uçuşta · "+p.busy+" tick kaldı · +"+mon(p.fee||0)):
      !crewOk?"Ekip eksik (Ekip sekmesinden al)":
      !condOk?"Bakım gerekli (kondisyon %0)":
      !rangeOk?"Menzil yetersiz ("+mod.k+" km)":
      !seatOk?"Koltuk yetersiz ("+mod.s+")":
      (mod.n+" · "+mod.s+" koltuk · %"+Math.round(p.c));
    return'<div class="card row sp"><div><b>'+tail(p)+' · '+mod.pn+'</b><div id="vst_'+p.id+'" class="mut">'+stTxt+'</div></div><button data-a="vg" data-v="'+x[1]+'" '+(ok?"":"disabled")+'>'+(p.busy>0?"Uçuşta":"Onayla")+'</button></div>';
  }).join(""):'<div class="card mut">Özel jetin yok. <button class="gh" data-a="go" data-v="shop">Mağazadan al</button></div>';
  return'<div class="grid"><div><div class="bh2"><b>VIP</b>Talepler '+S.vip.length+'</div><div style="margin-top:8px">'+leftHtml+'</div></div><div><div class="row" style="margin-bottom:8px"><div class="st" style="flex:1"><small>Mesafe</small><b>'+Math.round(km)+' km</b></div><div class="st" style="flex:1"><small>Ücret</small><b class="g">'+tl(fee)+'</b></div></div>'+rightHtml+'</div></div>';
}
function gauge(sc){var a=-90+sc/1000*180,col=sc<550?"#e5484d":sc<700?"#f5a524":sc<850?"#8ccf4d":"#16a34a";return'<svg viewBox="0 0 200 110" style="width:70%;display:block;margin:0 auto"><path d="M20 100A80 80 0 0 1 180 100" fill="none" stroke="#cbd5e1" stroke-width="16" stroke-linecap="round"/><path d="M20 100A80 80 0 0 1 180 100" fill="none" stroke="'+col+'" stroke-width="16" stroke-linecap="round" stroke-dasharray="'+(sc/1000*251)+' 300"/><line x1="100" y1="100" x2="100" y2="36" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round" transform="rotate('+a+' 100 100)"/><circle cx="100" cy="100" r="6" fill="#1e293b"/></svg>'}
function bankT2(){
  var t=S.ui.sub.bank,s=seg("bank",["Krediler","Nakit Akışı"]);
  if(t==="Nakit Akışı"){var L=S.led;return s+'<div class="card"><b>Toplam Nakit Akışı</b>'+[["Bilet ve VIP geliri",L.rev],["Yakıt ve uçuş giderleri",-L.cost],["Sponsor geliri",L.sp],["Maaşlar",-L.sal],["Kredi taksitleri",-L.loan]].map(function(x){return'<div class="row sp" style="padding:7px 0;border-top:1px solid var(--ln)"><span>'+x[0]+'</span><b class="'+(x[1]>=0?"g":"r")+'">'+mon(x[1])+'</b></div>'}).join("")+'</div>'}
  var sc=crs(),lb=sc<550?"Düşük":sc<700?"Orta":sc<850?"İyi":"Çok iyi",mi=S.loans.reduce(function(a,l){return a+l.inst*(l.t===2?(l.fx||1):1)},0),act=S.loans.length>0,cl=["b","g","o"];
  return s+'<div class="grid"><div><div class="bank"><b>'+cmpName()+'</b><div style="color:#bfdbfe;font-size:12px">Kurumsal ticari hesap</div><div class="chip"></div><small>KULLANILABİLİR BAKİYE</small><b class="big">'+tl(S.money)+'</b></div><div class="card" style="margin-top:10px">'+gauge(sc)+'<div style="text-align:center"><b style="font:700 30px ui-monospace,monospace">'+sc+'</b> <span class="tag ok">'+lb+'</span></div><div class="st3" style="margin-top:8px"><div class="st"><small>Borç tavanı</small><b>'+mon(ceil())+'</b></div><div class="st"><small>Kalan anapara</small><b>'+mon(used())+'</b></div><div class="st"><small>Aylık taksit</small><b>'+mon(mi)+'</b></div></div></div>'
    +S.loans.map(function(l,i){var fx=l.t===2?(l.fx||1):1,c=Math.round(l.rem*fx*1.02);return'<div class="card row sp"><div><b>'+LOAN[l.t][0]+'</b><div class="mut">Anapara '+mon(l.rem)+' · '+Math.ceil(l.left/30)+' ay'+(l.t===2?' · Kur ×'+fx.toFixed(2):'')+'</div></div><button class="am" data-a="pay" data-v="'+i+'" '+(S.money<c?"disabled":"")+'>Kapat '+mon(c)+'</button></div>'}).join("")
    +'</div><div>'+LOAN.map(function(L,i){var a=S.ui.la[i],r=L[2]/100,n=L[3],inst=a*r/(1-Math.pow(1+r,-n)),ok=!act&&a<=ceil();return'<div class="card lc"><div class="lh '+cl[i]+'"><b>'+L[0]+'</b><small>'+L[1]+'</small></div><div><div class="row sp"><b style="font-size:24px">%'+String(L[2]).replace(".",",")+'</b><span class="mut">aylık faiz · '+n+' ay</span></div><div class="row sp" style="margin:7px 0"><span class="mut">Tutar</span><select data-s="la'+i+'">'+[250e6,500e6,1e9,2e9,4e9,8e9].map(function(x){return'<option value="'+i+','+x+'"'+(x===a?" selected":"")+'>'+mon(x)+'</option>'}).join("")+'</select></div><div class="row sp"><span class="mut">Aylık taksit</span><b>'+mon(inst)+'</b></div><button class="'+(i===1?"gr":i===2?"am":"")+'" data-a="ln" data-v="'+i+'" style="width:100%;margin-top:9px" '+(ok?"":"disabled")+'>'+(a>ceil()?"Tavan aşıldı":"Krediyi Kullan")+'</button></div></div>'}).join("")+'</div></div>';
}
var VW={"Türkiye":[25,45,35,43],"Avrupa":[-12,60,24,60],"Dünya":[-80,70,15,60]};
function px(v,lon,lat){return[(lon-v[0])/(v[1]-v[0])*400,(v[3]-lat)/(v[3]-v[2])*240]}
function mapSvg(){var v=VW[S.ui.mt],o='<svg viewBox="0 0 400 240">',i;for(i=0;i<9;i++)o+='<line x1="0" x2="400" y1="'+(i*30)+'" y2="'+(i*30)+'" stroke="#163b6e"/><line y1="0" y2="240" x1="'+(i*50)+'" x2="'+(i*50)+'" stroke="#163b6e"/>';S.bases.forEach(function(bCity){var h=px(v,CT[bCity][2],CT[bCity][1]);rt().forEach(function(p){if((p.a||"İstanbul")!==bCity)return;var b=px(v,CT[p.b][2],CT[p.b][1]);o+='<line x1="'+h[0]+'" y1="'+h[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#fbbf24" stroke-width="1.5" stroke-opacity=".8"/>'})});CN.forEach(function(c){var a=px(v,CT[c][2],CT[c][1]);if(a[0]<0||a[0]>400||a[1]<0||a[1]>240)return;var isB=S.bases.indexOf(c)>=0;o+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+(c===S.activeBase?5.5:isB?4.5:3.5)+'" fill="'+(isB?"#22d3ee":"#fbbf24")+'"/><text x="'+(a[0]+6)+'" y="'+(a[1]-5)+'" fill="#fff" font-size="9" font-weight="700">'+CT[c][0]+'</text>'});rt().forEach(function(p){if(p.c<=0||p.t<20)return;var f=Math.min(1,p.t/(dur(p)-20)),hub=p.a||"İstanbul",a=px(v,CT[hub][2],CT[hub][1]),b=px(v,CT[p.b][2],CT[p.b][1]),x=p.dir?b[0]+(a[0]-b[0])*f:a[0]+(b[0]-a[0])*f,y=p.dir?b[1]+(a[1]-b[1])*f:a[1]+(b[1]-a[1])*f,ang=Math.atan2((p.dir?-1:1)*(b[1]-a[1]),(p.dir?-1:1)*(b[0]-a[0]))*57.3-45;o+='<text x="'+x+'" y="'+y+'" font-size="14" fill="#fff" text-anchor="middle" dominant-baseline="central" transform="rotate('+ang+' '+x+' '+y+')">✈</text>'});return o+'</svg>'}
function mapT(){var air=rt().filter(function(p){return p.t>=20&&p.c>0}).length,ds={};rt().forEach(function(p){ds[p.b]=1});var ints=Object.keys(ds).filter(function(c){return TRC.indexOf(c)<0}).length,hub=S.activeBase||"İstanbul";return'<div class="grid"><div><div class="seg">'+["Türkiye","Avrupa","Dünya"].map(function(k){return'<button data-a="mt" data-v="'+k+'" class="'+(S.ui.mt===k?"on":"")+'">'+k+'</button>'}).join("")+'</div><div class="map" id="mp">'+mapSvg()+'</div></div><div class="dk"><b style="font:700 28px ui-monospace,monospace;color:#22d3ee">'+CT[hub][0]+'</b> <b>'+hub+' Havalimanı</b><div class="mut" style="color:#9fb0d4">Aktif üs · '+S.bases.length+' üs kurulu</div><div class="st3" style="margin-top:12px;grid-template-columns:1fr 1fr"><div class="st"><b>'+rt().length+'</b><small>Hat</small></div><div class="st"><b>'+ints+'</b><small>Yurt dışı</small></div><div class="st"><b>'+air+'</b><small>Havada</small></div><div class="st"><b>'+Object.keys(ds).length+'</b><small>İniş hakkı</small></div></div></div></div>'}

function renderDevModal(){
  var old=$("devModal");
  if(!DEV_UI.open){if(old)old.remove();return;}
  if(!old){
    old=document.createElement("div");
    old.id="devModal";
    old.className="dev-backdrop";
    document.body.appendChild(old);
  }
  old.innerHTML='<div class="dev-box">'
    +'<div class="row sp"><b>Geliştirici Kasa Paneli</b><button type="button" class="gh" onclick="A.devToggle(false)">✕</button></div>'
    +'<div class="mut" style="margin:6px 0 10px">Test için kasa ekleme/çıkarma (kayıt otomatik kaydedilir).</div>'
    +'<div class="row" style="margin-bottom:10px">'
    +'<button type="button" class="gr" onclick="A.devAddMoney(100e6)">+100 Mn</button>'
    +'<button type="button" class="gr" onclick="A.devAddMoney(1e9)">+1 Mr</button>'
    +'<button type="button" class="am" onclick="A.devAddMoney(5e9)">+5 Mr</button>'
    +'<button type="button" class="gh" onclick="A.devAddMoney(-1e9)">-1 Mr</button>'
    +'</div>'
    +'<div class="row">'
    +'<input id="devAmt" type="number" step="1000000" placeholder="Özel tutar (örn. 250000000)" style="flex:1">'
    +'<button type="button" onclick="A.devCustomMoney()">Ekle</button>'
    +'</div></div>';
}

function renderAuth(){
  $("nav").innerHTML="";
  var brandEl=document.querySelector(".nm b");if(brandEl)brandEl.textContent="Nemutlu Airlines";
  if($("sub"))$("sub").textContent="AOC Üyelik Kapısı";
  if($("cash"))$("cash").textContent="₺ 0";
  var isReg=AUTH_UI.mode==="register";
  $("main").innerHTML='<div class="auth-wrap">'
    +'<div class="auth-hero"><small>Havayolu Portalı · 2026</small><h1>'+(isReg?"Yeni Üyelik Aç":"Operasyona Giriş")+'</h1><p>'
    +(isReg?"Hesabını oluştur, şifreni doğrula ve 7,5 Mr ₺ başlangıçla kendi havayolunu kur.":"Üyeliğinle giriş yap; şirketini ve filonu kaldığın yerden sürdür.")
    +'</p></div>'
    +'<form class="auth-body" onsubmit="A.authSubmit(event)">'
    +'<div class="auth-tabs"><button type="button" class="'+(!isReg?"on":"")+'" data-a="authTab" data-v="login">Giriş Yap</button>'
    +'<button type="button" class="'+(isReg?"on":"")+'" data-a="authTab" data-v="register">Üye Ol</button></div>'
    +(AUTH_UI.err?'<div class="auth-err">'+AUTH_UI.err+'</div>':'')
    +(AUTH_UI.info?'<div class="auth-ok">'+AUTH_UI.info+'</div>':'')
    +'<div class="auth-field"><label>Kullanıcı Adı</label><input id="authUser" type="text" autocomplete="username" placeholder="örn. emir_air"></div>'
    +'<div class="auth-field"><label>Şifre</label><input id="authPass" type="password" autocomplete="'+(isReg?"new-password":"current-password")+'" placeholder="En az 6 karakter"></div>'
    +(isReg?'<div class="auth-field"><label>Şifre Tekrar (Kontrol)</label><input id="authPass2" type="password" autocomplete="new-password" placeholder="Şifreyi tekrar gir"></div>':'')
    +'<button type="submit" class="'+(isReg?"gr":"")+'" style="width:100%;margin-top:4px">'+(isReg?"Üye Ol & Şirket Kur":"Giriş Yap & Devam Et")+'</button>'
    +'</form></div>';
  renderDevModal();
}

function renderSetup(){
  var c=S.company||{name:"Nemutlu Airlines",code:"NA",focus:"regional",step:0,done:false};
  var step=c.step||0,hub=S.activeBase||"İstanbul";
  var brandEl=document.querySelector(".nm b");if(brandEl)brandEl.textContent=c.name||"Nemutlu Airlines";
  var bars=[0,1,2].map(function(i){return'<div class="setup-step '+(i<=step?"on":"")+'"></div>'}).join("");
  var body="";
  if(step===0){
    body='<b>1/3 · Hikâye & Marka Kimliği</b>'
      +'<p class="mut" style="margin:6px 0 12px">Eski bir hangar, '+mon(START_CASH)+' başlangıç fonu ve taze bir AOC lisansı masada. Gökyüzünde kendi çağrı kodunla yerini al.</p>'
      +'<div class="row"><input id="cmpName" type="text" value="'+c.name+'" oninput="A.stName(this.value)" placeholder="Havayolu Adı" style="flex:1;min-width:200px">'
      +'<input id="cmpCode" type="text" value="'+c.code+'" oninput="A.stCode(this.value)" maxlength="3" placeholder="Kod (örn. NA)" style="width:110px;text-transform:uppercase"></div>';
  }else if(step===1){
    body='<b>2/3 · Ana Üs Seçimi</b>'
      +'<p class="mut" style="margin:6px 0 10px">İlk operasyon merkezini belirle. Tüm hatlar ve gece apronu bu meydandan açılır.</p>'
      +'<div class="setup-grid">'+TRC.map(function(city){
        var on=city===hub;
        return'<button type="button" class="choice '+(on?"on":"")+'" data-a="stBase" data-v="'+city+'">'
          +'<b style="color:'+(on?"#fff":"#e8edf5")+'">'+CT[city][0]+' · '+city+'</b>'
          +'<span style="font-size:11.5px;color:'+(on?"#dbeafe":"#94a3b8")+'">Yurt içi & dış hat üssü</span></button>';
      }).join("")+'</div>';
  }else{
    body='<b>3/3 · Başlangıç Stratejisi</b>'
      +'<p class="mut" style="margin:6px 0 10px">İlk uçağını ve ek kasa desteğini seçip seferleri başlat.</p>'
      +'<div class="setup-grid">'+STARTERS.map(function(st){
        var on=c.focus===st.id;
        return'<button type="button" class="choice '+(on?"on":"")+'" data-a="stFocus" data-v="'+st.id+'">'
          +'<b style="color:'+(on?"#fff":"#e8edf5")+'">'+st.name+'</b>'
          +'<span style="font-size:11.5px;color:'+(on?"#dbeafe":"#94a3b8")+'">'+st.desc+'</span>'
          +'<span style="margin-top:4px;font-weight:700;color:'+(on?"#86efac":"#34d399")+'">'+(st.bonus?"+"+mon(st.bonus)+" fon":"Standart "+mon(START_CASH))+'</span></button>';
      }).join("")+'</div>';
  }
  $("nav").innerHTML="";
  $("main").innerHTML='<div class="setup-wrap">'
    +'<div class="setup-hero"><small>AOC Lisans Başvurusu · 2026</small><h1>Yeni Havayolu Kurulumu</h1><p>Slot tahsisi onaylandı; marka adını, ana üssünü ve ilk filonu seçerek operasyonu başlat.</p></div>'
    +'<div class="setup-steps">'+bars+'</div>'
    +'<div class="setup-body">'+body+'<div class="setup-foot">'
    +'<button type="button" class="gh" onclick="restartGame()">Sıfırla</button>'
    +'<div class="row">'+(step>0?'<button type="button" class="gh" data-a="stBack">Geri</button>':'')
    +'<button type="button" class="gr" data-a="stNext">'+(step<2?"Devam Et ›":"Şirketi Kur & Uç")+'</button></div>'
    +'</div></div></div>';
  top_();
  renderDevModal();
}

function render(){
  if(!AUTH_UI.bootDone)return;
  var u=currentUser();
  if(!u){renderAuth();return;}
  if(!S.company||!S.company.done){renderSetup();return;}
  if(!$("nav").innerHTML.trim())nav();
  var f={home:home,map:mapT,routes:routes,shop:shop,fleet:fleet,crew:crewT,base:baseT,spons:sponsT,vip:vipT,bank:bankT2}[S.tab]||home;
  $("main").innerHTML=f();
  if(S.tab==="home")homeUp();
  top_();save();
  renderDevModal();
}

$("main").onclick=function(e){var b=e.target.closest("[data-a]");if(b&&A[b.dataset.a]){e.preventDefault();A[b.dataset.a](b.dataset.v)}};
$("nav").onclick=$("main").onclick;
$("main").onchange=function(e){var s=e.target.dataset.s;if(!s)return;if(s.indexOf("la")===0)A.la(e.target.value);else if(A[s])A[s](e.target.value)};

(function bindSecretLogo(){
  var logo=document.querySelector(".top .logo");
  if(!logo)return;
  logo.style.cursor="pointer";
  logo.addEventListener("click",function(){
    var now=Date.now();
    if(now-DEV_UI.lastTap>1400)DEV_UI.taps=0;
    DEV_UI.lastTap=now;
    DEV_UI.taps++;
    if(DEV_UI.taps>=5){
      DEV_UI.taps=0;
      A.devToggle(true);
    }
  });
})();

setInterval(function(){
  if(!AUTH_UI.bootDone||!currentUser()||!S.company||!S.company.done)return;
  S.min++;
  if(S.min>=1440){
    S.min=0;S.day++;S.today=0;S.dl=0;S.dp=0;S.df=0;
    var sal=(S.pil*12e6+S.cab*5e6)/30;
    S.money-=sal;S.led.sal+=sal;
    OF.forEach(function(o,i){if(S.sp[i]){S.money+=o[2]/30;S.led.sp+=o[2]/30}});
    S.loans=S.loans.filter(function(l){
      /* Döviz kredisi kur dalgalanması */
      if(l.t===2){var delta=(Math.random()*0.06)-0.025;l.fx=Math.max(0.8,Math.min(2.2,(l.fx||1)*(1+delta)));}
      var fx=l.t===2?(l.fx||1):1;
      var dailyPay=(l.inst/30)*fx;
      S.money-=dailyPay;S.led.loan+=dailyPay;
      l.rem=Math.max(0,l.rem-(l.amt/Math.max(1,LOAN[l.t][3]*30)));
      l.left--;
      if(l.left<=0){l.rem=0;S.cb=(S.cb||0)+25;}
      return l.left>0;
    });
  }
  var cr=crew(),landingChanged=false,vipFinished=false;
  S.planes.forEach(function(p){
    if(p.busy>0){
      p.busy--;
      if(p.busy===0){
        var fee=Math.round(p.fee||0);
        S.money+=fee;S.today+=fee;S.led.rev+=fee;S.legs++;
        p.c=Math.max(0,p.c-0.8);
        var routeParts=(p.vipRoute||"VIP→HUB").split("→");
        S.landings.unshift({amt:fee,fn:p.fn||700,from:routeParts[0]||"VIP",to:routeParts[1]||"HUB",pn:M[p.m].pn,ts:Date.now()});
        if(S.landings.length>3)S.landings.length=3;
        p.fee=0;p.vipRoute="";landingChanged=true;vipFinished=true;
      }else{
        var el=$("vst_"+p.id);
        if(el)el.textContent="Uçuşta · "+p.busy+" tick kaldı · +"+mon(p.fee||0);
      }
      return;
    }
    if(!p.a||isP(p)||p.c<=0||cr.r<1)return;
    p.t++;
    if(p.t>=dur(p)){
      var l=leg(p);p.t=0;
      var payout=Math.round(l.net);
      S.money+=payout;S.today+=payout;
      S.led.rev+=l.rev;S.led.cost+=l.cost;
      S.dl++;S.dp+=l.pax;S.df+=l.f;S.legs++;p.c=Math.max(0,p.c-0.6);
      var fromCode=p.dir?CT[p.b][0]:CT[p.a||"İstanbul"][0];
      var toCode=p.dir?CT[p.a||"İstanbul"][0]:CT[p.b][0];
      S.landings.unshift({amt:payout,fn:p.fn,from:fromCode,to:toCode,pn:M[p.m].pn,ts:Date.now()});
      if(S.landings.length>3)S.landings.length=3;
      landingChanged=true;
      p.dir=p.dir?0:1;p.dep=S.min;
    }
  });
  if(S.landings&&S.landings.length){
    var nowTs=Date.now();
    var nextL=S.landings.filter(function(r){return r&&r.ts&&(nowTs-r.ts)<7500});
    if(nextL.length!==S.landings.length){S.landings=nextL;landingChanged=true;}
  }
  top_();
  var t=S.tab;
  if(t==="home")homeUp();
  else if(t==="vip"&&vipFinished)render();
  else if(t==="fleet"){
    S.planes.forEach(function(p){
      var fbr=$("fbr_"+p.id),fc=$("fc_"+p.id);
      if(fbr){fbr.style.width=Math.round(p.c)+"%";fbr.style.background=p.c<40?"#e11d48":"var(--ok)"}
      if(fc){fc.textContent="Kondisyon %"+Math.round(p.c)+" · "+p.age+" yaş · "+M[p.m].pn}
    });
  }
  else if(t==="map"){$("mp").innerHTML=mapSvg()}
  if(landingChanged||S.min%10===0)save();
},500);

function startBootAndApp(){
  var boot=document.createElement("div");
  boot.className="boot-screen";
  boot.innerHTML='<div class="boot-plane">✈</div>'
    +'<div><b style="font-size:20px;letter-spacing:.3px">Nemutlu Airlines</b><div id="bootTxt" style="color:#cbd5e1;font-size:12.5px;margin-top:4px">Slot ve AOC sistemleri hazırlanıyor...</div></div>'
    +'<div class="boot-bar"><i id="bootFill"></i></div>';
  document.body.appendChild(boot);
  var steps=[[28,"Havalimanı koordinatları yükleniyor..."],[62,"2026 ekonomi ve filo verileri kontrol ediliyor..."],[90,"Üyelik doğrulama kapısı açılıyor..."],[100,"Hazır"]];
  var idx=0;
  var t=setInterval(function(){
    var st=steps[idx++];
    if(!st){
      clearInterval(t);
      AUTH_UI.bootDone=true;
      boot.classList.add("hide");
      setTimeout(function(){boot.remove()},500);
      var u=currentUser();
      if(!u){renderAuth();}
      else{S=loadUserState(u);if(S.company&&S.company.done)nav();render();}
      return;
    }
    var fill=$("bootFill"),txt=$("bootTxt");
    if(fill)fill.style.width=st[0]+"%";
    if(txt)txt.textContent=st[1];
  },340);
}

startBootAndApp();
