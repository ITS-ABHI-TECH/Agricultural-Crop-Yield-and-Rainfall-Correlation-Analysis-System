(()=>{
const help={'Overview':'A quick summary of the data used. Click Explore correlations to begin.',
'Crop yield':'Yield means tonnes of crop per hectare. Pick a state and crop to see it year by year.',
'Rainfall':'Annual rain compared with monsoon rain (June to September) for one state.',
'Correlation':'r goes from -1 to +1. Above 0 means yield tended to rise with rain. It does not prove cause.',
'Planning':'Shows which state and crop results move most strongly with rain.',
'Hive queries':'Runs ready-made Hive commands on this computer.',
'Hadoop':'Checks HDFS storage and YARN on this computer.',
'NoSQL':'HBase finds rows by key. Cassandra reads history by state and crop.',
'Methodology':'CSV files, then HDFS, MapReduce, Hive and finally this dashboard.'};
const script=document.currentScript,nav=document.querySelector('nav'),title=document.querySelector('h1');
const box=document.createElement('div');box.id='help';title.after(box);
function refresh(){
 box.textContent='💡 '+(help[title.textContent]||'Choose a tab to begin.');
 if(!nav.querySelector('a')){const a=document.createElement('a');a.href=script.dataset.link;a.textContent='Reliability ✓';nav.append(a)}
}
new MutationObserver(refresh).observe(nav,{childList:true});
const b=document.createElement('button');b.id='mode';document.querySelector('header').append(b);
let mode='light';try{mode=localStorage.getItem('mode')||mode}catch{}
function paint(){document.documentElement.dataset.mode=mode;b.textContent=mode==='dark'?'☀ Light':'☾ Dark'}
b.onclick=()=>{mode=mode==='dark'?'light':'dark';paint();try{localStorage.setItem('mode',mode)}catch{}};
paint();refresh();
})();
