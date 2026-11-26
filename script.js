(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse={x:0,y:0};
addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth-.5;mouse.y=e.clientY/innerHeight-.5});

/* ---------- Background: drifting particles ---------- */
const bg=document.getElementById('bg'),bx=bg.getContext('2d');let P=[];
function sizeBg(){bg.width=innerWidth;bg.height=innerHeight;P=Array.from({length:Math.min(90,innerWidth/14)},()=>({x:Math.random()*bg.width,y:Math.random()*bg.height,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3}))}
function drawBg(){bx.clearRect(0,0,bg.width,bg.height);
 for(const p of P){p.x=(p.x+p.vx+bg.width)%bg.width;p.y=(p.y+p.vy+bg.height)%bg.height;bx.fillStyle='#7dd3fc88';bx.fillRect(p.x,p.y,1.6,1.6)}
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<110){bx.strokeStyle=`rgba(99,130,255,${.14*(1-d/110)})`;bx.beginPath();bx.moveTo(P[i].x,P[i].y);bx.lineTo(P[j].x,P[j].y);bx.stroke()}}
 if(!reduce)requestAnimationFrame(drawBg)}
sizeBg();drawBg();addEventListener('resize',sizeBg);

/* ---------- Hero: 3D neural brain ---------- */
const bc=document.getElementById('brain'),c=bc.getContext('2d');let W,H,N=[],E=[];
function fit(){const r=bc.getBoundingClientRect(),d=devicePixelRatio||1;W=bc.width=r.width*d;H=bc.height=r.height*d}
function build(){N=[];E=[];
 for(let i=0;i<190;i++){ // points on a brain-like shape: two lobes, flattened ellipsoid
  const u=Math.random()*Math.PI*2,v=Math.acos(2*Math.random()-1),lobe=Math.random()<.5?-1:1;
  let x=Math.sin(v)*Math.cos(u),y=Math.cos(v)*.78,z=Math.sin(v)*Math.sin(u)*.85;
  const fold=1+.07*Math.sin(x*9+y*7)*Math.cos(z*8);
  N.push({x:(x*fold*.78+lobe*.08),y:y*fold*.9,z:z*fold,t:Math.random()*6,type:i%4})}
 for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j];if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.3)E.push([i,j])}}
const col=['#38bdf8','#a78bfa','#22d3ee','#818cf8'];let rot=0,tm=0;
function drawBrain(){
 tm+=.016;rot+=reduce?0:.0045;c.clearRect(0,0,W,H);
 const ry=rot+mouse.x*.8,rx=mouse.y*.5,cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),S=Math.min(W,H)*.36;
 const pr=N.map(n=>{let x=n.x*cy-n.z*sy,z=n.x*sy+n.z*cy,y=n.y*cx-z*sx;z=n.y*sx+z*cx;const k=1/(1.9-z*.6);return{x:W/2+x*S*k*1.5,y:H/2+y*S*k*1.5,k,z}});
 const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,S*1.6);g.addColorStop(0,'#5b4bff33');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.lineWidth=1;
 for(const [i,j] of E){const a=pr[i],b=pr[j],pulse=.5+.5*Math.sin(tm*2+N[i].t);c.strokeStyle=`rgba(110,160,255,${(.1+.25*pulse)*(a.k+b.k)/2.2})`;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
 for(let i=0;i<N.length;i++){const p=pr[i],n=N[i],a=.5+.5*Math.sin(tm*2.4+n.t),r=(1.4+a*1.8)*p.k*(W/600);
  c.shadowColor=col[n.type];c.shadowBlur=12*p.k;c.fillStyle=col[n.type];c.beginPath();c.arc(p.x,p.y,r,0,7);c.fill()}
 c.shadowBlur=0;requestAnimationFrame(drawBrain)}
fit();build();drawBrain();addEventListener('resize',fit);

/* ---------- Pipeline tabs ---------- */
const steps=[
 ['1. Input','The model receives raw data in different forms: a sentence, a photo, a voice clip or a video. Each looks completely different to a computer: characters, pixels, sound waves and frames.','"A dog catches a frisbee"  +  🖼  +  🔊  +  🎞'],
 ['2. Encode','A separate encoder for each modality converts its data into numbers called embeddings. Text uses a language encoder, images use a vision transformer, and audio uses a spectrogram encoder.','[0.12, -0.83, 0.44, …]  [0.91, 0.05, -0.37, …]'],
 ['3. Align','Training teaches the model that matching things sit close together. The caption "a dog" and a photo of a dog end up near each other in one shared space. CLIP popularised this contrastive approach.','text ≈ image ≈ sound  →  one shared meaning space'],
 ['4. Fuse','Attention layers let every token look at every other, across modalities. A word in the question can focus on the exact region of the image or the moment in the video that answers it.','cross-attention: "frisbee" ⟶ 🖼 region (312, 140)'],
 ['5. Generate','A decoder turns the fused understanding into an output: written text, a new image through diffusion, synthesized speech or video. Output can be in any modality, not just the input type.','prompt → ✍ text · 🎨 image · 🔊 voice · 🎬 video']];
const body=document.getElementById('stepBody'),tabs=document.querySelectorAll('.steps button');
function show(i){body.innerHTML=`<h3>${steps[i][0]}</h3><p>${steps[i][1]}</p><div class="vec">${steps[i][2]}</div>`;tabs.forEach((t,k)=>{t.classList.toggle('on',k==i);t.setAttribute('aria-selected',k==i)})}
tabs.forEach(t=>t.onclick=()=>show(+t.dataset.i));show(0);

/* ---------- Fusion Lab ---------- */
const boxes=document.querySelectorAll('.toggles input'),bar=document.getElementById('bar'),pct=document.getElementById('pct'),lt=document.getElementById('labText');
const clue={text:'The caption says “a dog at the beach”',image:'the photo shows a brown dog mid-leap',audio:'the audio has barking and waves',video:'the clip shows the dog catching a frisbee at sunset'};
function lab(){const on=[...boxes].filter(b=>b.checked).map(b=>b.dataset.m);const p=on.length?Math.min(97,on.length*22+(on.length>3?9:0)):0;
 bar.style.width=p+'%';pct.textContent=p+'%';
 if(!on.length){lt.textContent='No input yet. Turn on at least one modality to give the model something to work with.';return}
 const parts=on.map(m=>clue[m]);
 const verdict=on.length==1?'With one sense the guess is shaky. It could be many things.':on.length<4?'Clues now support each other, so ambiguity drops.':'Every sense agrees: a happy dog catching a frisbee on a beach at sunset. This is multimodal fusion.';
 lt.textContent=`Model sees: ${parts.join('; ')}. ${verdict}`}
boxes.forEach(b=>b.onchange=lab);lab();
})();
