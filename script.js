const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let rockets = [], sparks = [], sound = localStorage.getItem("diwaliSound") !== "off", audio;
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;}
resize();addEventListener('resize',resize);
const toggle=document.getElementById('sound');
function updateSound(){toggle.textContent=sound?'🔊 Sound on':'🔇 Sound off';toggle.setAttribute('aria-pressed',String(sound));}
async function unlock(){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();await audio.resume();}catch(e){}}
updateSound();unlock();
document.addEventListener('pointerdown',e=>{if(e.target!==toggle)unlock();});
document.addEventListener('keydown',e=>{if(e.target!==toggle)unlock();});
toggle.addEventListener('click',async()=>{sound=!sound;localStorage.setItem('diwaliSound',sound?'on':'off');updateSound();if(sound)await unlock();else if(audio)await audio.suspend();});
function crackle(){if(!sound||!audio)return;const length=audio.sampleRate*.35;const buffer=audio.createBuffer(1,Math.floor(length),audio.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(length*.16));const source=audio.createBufferSource();source.buffer=buffer;const gain=audio.createGain();gain.gain.value=.12;source.connect(gain).connect(audio.destination);source.start();}
function launch(){if(reduced)return;rockets.push({x:canvas.width*(.12+Math.random()*.76),y:canvas.height,target:canvas.height*(.12+Math.random()*.38),h:Math.random()*360});}
function burst(r){crackle();for(let i=0;i<85;i++){const a=Math.random()*Math.PI*2,v=1+Math.random()*5;sparks.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,h:r.h+Math.random()*45,life:1});}}
function celebrate(){unlock();const next=document.querySelector(".next-step");if(next){next.hidden=false;document.querySelector(".fire-hint").hidden=true;}if(reduced){crackle();return;}for(let i=0;i<6;i++)setTimeout(launch,i*280);}
function animate(){ctx.clearRect(0,0,canvas.width,canvas.height);for(const r of rockets){r.y-=7;ctx.strokeStyle='#ffe2a0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x,r.y+22);ctx.stroke();if(r.y<=r.target){burst(r);r.done=true;}}rockets=rockets.filter(r=>!r.done);for(const s of sparks){s.x+=s.vx;s.y+=s.vy;s.vy+=.045;s.vx*=.99;s.life-=.012;ctx.fillStyle=`hsla(${s.h},100%,70%,${Math.max(0,s.life)})`;ctx.beginPath();ctx.arc(s.x,s.y,2,0,Math.PI*2);ctx.fill();}sparks=sparks.filter(s=>s.life>0);requestAnimationFrame(animate);}
if(!reduced){animate();launch();setInterval(()=>{if(!document.hidden)launch();},2200);}

function showPage(name){const page=festivalPages[name];if(!page)return;document.querySelector('main').innerHTML=page.main;document.title=page.title;document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===name));const main=document.querySelector('main');main.style.animation='none';void main.offsetWidth;main.style.animation='';window.scrollTo(0,0);}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;const name=a.getAttribute('href');if(!festivalPages[name])return;e.preventDefault();unlock();try{history.pushState({name},'',name);}catch(err){history.pushState({name},'','#'+name);}showPage(name);});
addEventListener('popstate',e=>showPage(e.state?.name||location.pathname.split('/').pop()||'index.html'));
if(location.hash&&festivalPages[location.hash.slice(1)])showPage(location.hash.slice(1));
