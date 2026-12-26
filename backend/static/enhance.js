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
function hero(el){
 let rain='';for(let i=0;i<34;i++)rain+=`<path class="drop" d="M${(i*137)%1000} 0l-4 16" style="animation-delay:-${(i*.37)%1.8}s"/>`;
 let field='';for(let i=0;i<9;i++)field+=`<path d="M0 ${250+i*22}C220 ${170+i*26} 420 ${330+i*12} 640 ${240+i*20}S900 ${180+i*24} 1000 ${230+i*22}" fill="none" stroke="#A3E635" opacity="${.12+i*.035}"/>`;
 el.classList.add('hero');el.innerHTML=`<svg viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rain}${field}</svg><div><h2>Turning rainfall into agricultural intelligence.</h2><p>Explore how rainfall and crop yield moved together across Indian states, using a big data pipeline.</p><button>Explore analytics</button><button>View architecture</button></div>`;
 const [x,y]=el.querySelectorAll('button');x.onclick=()=>go('Correlation');y.onclick=()=>go('Methodology')}
function count(el){const t=el.textContent;if(calm||!/^[\d,]+$/.test(t))return;const end=+t.replace(/,/g,''),s=performance.now();
 const step=now=>{const k=Math.min((now-s)/700,1);el.textContent=k<1?Math.round(end*k).toLocaleString('en-IN'):t;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function tools(card){const c=card.querySelector('canvas'),d=document.createElement('div');d.className='tools';d.innerHTML='<button>Full screen</button><button>Save PNG</button>';card.prepend(d);
 const [f,s]=d.children;f.onclick=()=>document.fullscreenElement?document.exitFullscreen():card.requestFullscreen?.();
 s.onclick=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d');g.fillStyle=getComputedStyle(card).backgroundColor;g.fillRect(0,0,o.width,o.height);g.drawImage(c,0,0);Object.assign(document.createElement('a'),{href:o.toDataURL(),download:(card.querySelector('h2')?.textContent||'chart')+'.png'}).click()}}
function pipeline(){const a=document.createElement('article');a.innerHTML='<h2>How the data flows</h2><div class="pipe">'+stages.map(x=>'<button>'+x[0]+'</button>').join('<i></i>')+'</div><p aria-live="polite"></p><p>HBase, Cassandra and the dashboard are separate uses of the Hive results.</p>';
 const bs=a.querySelectorAll('.pipe button'),p=a.querySelector('p');bs.forEach((x,i)=>x.onclick=()=>{bs.forEach(y=>y.classList.toggle('on',y===x));p.textContent=stages[i][1]});view.prepend(a);bs[0].click()}
let shown='';
function refresh(){const page=title.textContent;tip.textContent=help[page]||'';
 if(!nav.querySelector('a'))nav.append(Object.assign(document.createElement('a'),{href:script.dataset.link,textContent:'Data reliability'}));
 const banner=view.querySelector('.banner:not(.hero)');if(banner){hero(banner);view.querySelectorAll('.metric b').forEach(count)}
 view.querySelectorAll('canvas').forEach(c=>{const card=c.closest('article');if(card&&!card.querySelector('.tools'))tools(card)});
 if(page==='Methodology'&&!view.querySelector('.pipe'))pipeline();shown=page}
new MutationObserver(()=>requestAnimationFrame(refresh)).observe(view,{childList:true});
paint();refresh();
})();
