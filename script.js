/* ============================================================
   PWA — Service Worker Registration
   ============================================================ */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        console.log('[PWA] Service Worker registered. Scope:', reg.scope);
      })
      .catch((err) => {
        console.warn('[PWA] Service Worker registration failed:', err);
      });
  });
}

/* ============================================================
   PWA — Install Prompt Handling
   ============================================================ */

let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const installBtn = document.getElementById('installBtn');
  if (installBtn) installBtn.style.display = 'inline-flex';
});

async function installApp() {
  const installBtn = document.getElementById('installBtn');
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  console.log('[PWA] Install prompt outcome:', outcome);
  deferredInstallPrompt = null;
  if (installBtn) installBtn.style.display = 'none';
}

window.addEventListener('appinstalled', () => {
  console.log('[PWA] App installed successfully!');
  const installBtn = document.getElementById('installBtn');
  if (installBtn) installBtn.style.display = 'none';
  deferredInstallPrompt = null;
});

/* ============================================================
   END OF PWA CODE — existing app code continues below
   ============================================================ */

const moistureData=[40,45,50,60,65,70,72];

const tempData=[22,24,25,27,29,31,30];

const humData=[40,45,50,60,65,70,68];

const tdsData=[180,220,260,280,300,340,320];

const phData=[5.8,6.1,6.3,6.5,6.8,7.0,6.8];

const waterData=[900,1200,1400,1600,1800,2000,1800];

const pumpData=[5,8,12,20,35,45,12];

const modeData=[1,1,1,1,1,1,1];

let chart;

/* LOGIN */

function login(){

const username=
document.getElementById("username").value;

const password=
document.getElementById("password").value;

if(
username==="admin"
&&
password==="1234"
){

document.getElementById(
"loginPage"
).style.display="none";

document.getElementById(
"dashboard"
).style.display="block";

}

else{

document.getElementById(
"loginError"
).innerHTML=
"❌ Invalid Username or Password";

}

}

/* CLOCK */

function updateClock(){

const now=new Date();

document.getElementById(
"liveClock"
).innerHTML=
now.toLocaleString();

}

setInterval(updateClock,1000);

updateClock();

/* THEME */

function toggleTheme(){

document.body.classList.toggle(
"lightMode"
);

}

/* CURSOR GLOW */

const glow=
document.querySelector(
'.cursorGlow'
);

window.addEventListener(
'mousemove',

(e)=>{

glow.style.left=
e.clientX+'px';

glow.style.top=
e.clientY+'px';

}
);

/* OPEN DETAILS */

function openDetails(
title,
current,
high,
low,
data
){

document.getElementById(
"homePage"
).style.display="none";

document.getElementById(
"detailsPage"
).style.display="block";

document.getElementById(
"detailHeading"
).innerHTML=title;

document.getElementById(
"currentValue"
).innerHTML=current;

document.getElementById(
"highestValue"
).innerHTML=high;

document.getElementById(
"lowestValue"
).innerHTML=low;

createChart(title,data);

}

/* GO HOME */

function goHome(){

document.getElementById(
"detailsPage"
).style.display="none";

document.getElementById(
"homePage"
).style.display="block";

}

/* CHART */

function createChart(title,data){

const ctx=
document.getElementById(
'sensorChart'
).getContext('2d');

if(chart){

chart.destroy();

}

chart=new Chart(ctx,{

type:'line',

data:{

labels:[
'1','2','3',
'4','5','6','7'
],

datasets:[{

label:title,

data:data,

borderColor:'#00e676',

backgroundColor:
'rgba(0,230,118,0.2)',

fill:true,

tension:0.4,

borderWidth:3,

pointRadius:5

}]

},

options:{

responsive:true,

plugins:{

legend:{
labels:{
color:'white'
}
}

},

scales:{

x:{
ticks:{
color:'white'
}
},

y:{
ticks:{
color:'white'
}
}

}

}

});

}

/* AI HEALTH */

function updateAIHealth(){

let moisture=
moistureData[
moistureData.length-1
];

let message="";

if(moisture<50){

message=
"⚠️ Soil moisture low.";

}

else{

message=
"🌱 Farm conditions healthy.";

}

document.getElementById(
"healthMessage"
).innerHTML=message;

}

updateAIHealth();