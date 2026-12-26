(()=>{
const help={'Overview':'A quick summary of the data used. Choose Explore analytics to begin.','Crop yield':'Yield means tonnes of crop per hectare. Pick a state and crop.','Rainfall':'Annual and June to September rain for one state.','Correlation':'r goes from -1 to +1. It shows whether two values moved together, not that one caused the other.','Planning':'State and crop results ranked by strength of association.','Hive queries':'Runs ready-made Hive commands on this computer.','Hadoop':'Checks HDFS and YARN on this computer.','NoSQL':'HBase finds rows by key. Cassandra reads history by state and crop.','Methodology':'Select a step to see what it does.'};
const stages=[['Datasets','Crop production and rainfall CSV files from public mirrors of government data.'],['HDFS','Stores the raw files in blocks.'],['MapReduce','A Java job on YARN cleans rows and totals districts by state, year and crop.'],['Hive','Joins yield with rainfall and calculates Pearson correlation.'],['HBase','Keeps records for lookup by the key state#crop#year.'],['Cassandra','Keeps yield history and scores, organised for queries.'],['Flask','Reads the Hive result files and sends them to the browser.'],['Dashboard','Charts and tables. The public site uses an exported data.json.']];
const $=s=>document.querySelector(s),script=document.currentScript,nav=$('nav'),title=$('h1'),view=$('section'),root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tip=document.createElement('div');tip.id='help';title.after(tip);
const gh=Object.assign(document.createElement('a'),{className:'gh',href:'https://github.com/ITS-ABHI-TECH/Agricultural-Crop-Yield-and-Rainfall-Correlation-Analysis-System',textContent:'GitHub'});
const b=document.createElement('button');b.id='mode';$('header').append(gh,b);
const icon={light:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',dark:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>'};
function paint(){const m=root.dataset.mode||'light',css=getComputedStyle(root);
 b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'+icon[m]+'</svg>';b.ariaLabel='Switch to '+(m==='dark'?'light':'dark')+' theme';
 if(window.Chart){Chart.defaults.color=css.getPropertyValue('--mute');Chart.defaults.borderColor=css.getPropertyValue('--line')}}
b.onclick=()=>{root.dataset.mode=root.dataset.mode==='dark'?'light':'dark';try{localStorage.setItem('mode',root.dataset.mode)}catch{}paint();draw()};
const go=name=>[...nav.querySelectorAll('button')].find(x=>x.textContent===name)?.click();
const el_=(c,h)=>Object.assign(document.createElement('div'),{className:c,innerHTML:h});
function hero(el){
 let rain='';for(let i=0;i<24;i++)rain+=`<path class="drop" d="M${(i*137)%1000} 0l-4 16" style="animation-delay:-${(i*.37)%1.8}s"/>`;
 el.classList.add('hero');el.innerHTML=`<svg viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rain}</svg><div><h2>Does more rain mean a bigger harvest?</h2><p>AgriPulse compares rainfall with Kharif crop yield across Indian states, so you can see the answer in the data.</p><button>Try it below</button> <button>Open correlations</button></div>`;
 const [x,y]=el.querySelectorAll('button');y.onclick=()=>go('Correlation');
 const demo=el_('land','<h2>Pick a state, a crop and a year</h2><div class="demo"><div class="chips"></div><div class="chips"></div><label></label><input type="range" aria-label="Year"><output></output></div>');
 el.after(demo);x.onclick=()=>demo.scrollIntoView();
 const [sc,cc]=demo.querySelectorAll('.chips'),range=demo.querySelector('input'),label=demo.querySelector('label'),out_=demo.querySelector('output');
 const uniq=a=>[...new Set(a)].sort();let st='PUNJAB',cr='RICE',rows=[];
 function chips(box,list,on,pick){box.replaceChildren(...list.map(v=>{const b=Object.assign(document.createElement('button'),{textContent:v,className:v===on?'on':''});b.onclick=()=>pick(v);return b}))}
 function show(){const r=rows[range.value];label.textContent='Year '+r.year;out_.innerHTML=`<div><b>${Math.round(r.annual).toLocaleString('en-IN')} mm</b>rain that year</div><div><b>${r.yield.toFixed(2)} t/ha</b>crop yield</div>`}
 function draw_(){const crops=uniq(p.filter(r=>r.state===st).map(r=>r.crop));if(!crops.includes(cr))cr=crops[0];
  chips(sc,uniq(p.map(r=>r.state)),st,v=>{st=v;draw_()});chips(cc,crops,cr,v=>{cr=v;draw_()});
  rows=p.filter(r=>r.state===st&&r.crop===cr).sort((a,b)=>a.year-b.year);range.min=0;range.max=rows.length-1;range.value=range.max;show()}
 range.oninput=show;draw_();
 const steps=[['Collect','Two files: crop production and rainfall.'],['Clean','MapReduce removes bad rows and adds up districts.'],['Join','Hive matches the same state and year.'],['Compare','Correlation shows whether rain and yield moved together.']];
 view.append(el_('land','<h2>From two files to one answer</h2><div class="steps">'+steps.map((s,i)=>`<div><b>${i+1}</b><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('')+'</div>'));
 const faq=[['Does rain cause higher yield?','Not proven here. Correlation only shows that the two moved together.'],['Can it predict next year?','No. It studies past data from 2001 to 2014.'],['Why yield and not production?','Production also rises when more land is planted.']];
 view.append(el_('land','<h2>Common questions</h2>'+faq.map(q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')));
 const end=el_('land cta','<h2>See the full picture</h2><button>Check data reliability</button>');end.querySelector('button').onclick=()=>location.href=script.dataset.link;view.append(end)}
function count(el){const t=el.textContent;if(calm||!/^[\d,]+$/.test(t))return;const end=+t.replace(/,/g,''),s=performance.now();
 const step=now=>{const k=Math.min((now-s)/700,1);el.textContent=k<1?Math.round(end*k).toLocaleString('en-IN'):t;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function tools(card){const c=card.querySelector('canvas'),d=document.createElement('div');d.className='tools';d.innerHTML='<button>Full screen</button><button>Save PNG</button>';card.prepend(d);
 const [f,s]=d.children;f.onclick=()=>document.fullscreenElement?document.exitFullscreen():card.requestFullscreen?.();
 s.onclick=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d');g.fillStyle=getComputedStyle(card).backgroundColor;g.fillRect(0,0,o.width,o.height);g.drawImage(c,0,0);Object.assign(document.createElement('a'),{href:o.toDataURL(),download:(card.querySelector('h2')?.textContent||'chart')+'.png'}).click()}}
function pipeline(){const a=document.createElement('article');a.innerHTML='<h2>How the data flows</h2><div class="pipe">'+stages.map(x=>'<button>'+x[0]+'</button>').join('<i></i>')+'</div><p aria-live="polite"></p><p>HBase, Cassandra and the dashboard are separate uses of the Hive results.</p>';
 const bs=a.querySelectorAll('.pipe button'),p=a.querySelector('p');bs.forEach((x,i)=>x.onclick=()=>{bs.forEach(y=>y.classList.toggle('on',y===x));p.textContent=stages[i][1]});view.prepend(a);bs[0].click()}
let shown='';
function pills(){document.querySelectorAll('#filters select:not([data-done])').forEach(sel=>{sel.dataset.done=1;if(sel.options.length>8)return;
 const label=sel.parentElement,box=Object.assign(document.createElement('div'),{className:'chips'});label.classList.add('chipped');
 [...sel.options].forEach(o=>{const b=Object.assign(document.createElement('button'),{textContent:o.text,className:o.value===sel.value?'on':''});b.type='button';b.onclick=e=>{e.preventDefault();sel.value=o.value;sel.onchange()};box.append(b)});label.append(box)})}
function more(page){if((page!=='Rainfall'&&page!=='Correlation')||view.querySelector('.extra'))return;
 const card=document.createElement('article');card.className='extra';let cfg,h,note;
 if(page==='Rainfall'){const m=new Map(p.filter(r=>r.state===state).map(r=>[r.year,r.annual])),yrs=[...m.keys()].sort(),avg=[...m.values()].reduce((a,b)=>a+b,0)/m.size,d=yrs.map(y=>Math.round(m.get(y)-avg));
  h='Wetter or drier than usual';note='Annual rain minus the average of the years shown ('+Math.round(avg).toLocaleString('en-IN')+' mm). Green is wetter, orange is drier.';
  cfg={type:'bar',data:{labels:yrs,datasets:[{label:'Difference (mm)',data:d,backgroundColor:d.map(v=>v>=0?'#16a34a':'#d97706')}]}}}
 else{const rows=c.filter(x=>x.period===period).sort((a,b)=>b.r-a.r),name=x=>x.state+' • '+x.crop;
  h='All results compared';note=period+' rainfall. Green bars are positive, orange are negative. The darker bar is your selection.';
  cfg={type:'bar',data:{labels:rows.map(name),datasets:[{label:'r',data:rows.map(x=>+x.r.toFixed(3)),backgroundColor:rows.map(x=>x.state===state&&x.crop===crop?(x.r>=0?'#14532d':'#7c2d12'):(x.r>=0?'#4ade80':'#fbbf24'))}]},options:{indexAxis:'y',scales:{y:{ticks:{autoSkip:false,font:{size:10}}}}}}}
 card.innerHTML='<h2>'+h+'</h2><p>'+note+'</p><div class="plot" style="height:'+(page==='Rainfall'?320:520)+'px"><canvas></canvas></div>';
 const first=view.querySelector('canvas')?.closest('article');first?first.after(card):view.append(card);
 cfg.options={...cfg.options,responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}};
 charts.push(new Chart(card.querySelector('canvas'),cfg))}
function refresh(){const page=title.textContent;document.body.classList.toggle('home',page==='Overview');pills();tip.textContent=help[page]||'';
 if(!nav.querySelector('a'))nav.append(Object.assign(document.createElement('a'),{href:script.dataset.link,textContent:'Data reliability'}));
 const banner=view.querySelector('.banner:not(.hero)');if(banner){hero(banner);view.querySelectorAll('.metric b').forEach(count)}
 more(page);
 view.querySelectorAll('canvas').forEach(c=>{const card=c.closest('article');if(card&&!card.querySelector('.tools'))tools(card)});
 if(page==='Methodology'&&!view.querySelector('.pipe'))pipeline();shown=page}
new MutationObserver(()=>requestAnimationFrame(refresh)).observe(view,{childList:true});
paint();refresh();
})();
