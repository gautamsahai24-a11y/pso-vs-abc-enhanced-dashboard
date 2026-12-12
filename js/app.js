(() => {
  const $=id=>document.getElementById(id);
  const benchmarks=window.SwarmBenchmarks;
  const benchmarkByKey=Object.fromEntries(benchmarks.map(benchmark=>[benchmark.key,benchmark]));
  let currentBenchmark=benchmarkByKey[$('objective').value],objective=currentBenchmark.objective,bounds=currentBenchmark.bounds;
  let running=false,last=0,raf=0,pso,abc,multi=null,crossMulti=null,runTimes={pso:0,abc:0};
  const format=v=>Number.isFinite(v)?(v!==0&&Math.abs(v)<0.001?v.toExponential(3):v.toFixed(5)):'—';
  const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:NaN;
  const sd=a=>{const m=mean(a);return a.length?Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length):NaN};
  function psoParams(seed){
    return{particles:+$('psoParticles').value,iterations:+$('psoIterations').value,dimensions:+$('dimensions').value,w:+$('psoW').value,c1:+$('psoC1').value,c2:+$('psoC2').value,vmax:+$('psoVmax').value,seed};
  }
  function abcParams(seed){
    return{sources:+$('abcSources').value,iterations:+$('abcIterations').value,dimensions:+$('dimensions').value,limit:+$('abcLimit').value,radius:+$('abcRadius').value,influence:+$('abcInfluence').value,seed};
  }
  function create(seed=12345){pso=new PSO(psoParams(seed),objective,bounds);abc=new ABC(abcParams(seed+7919),objective,bounds);runTimes={pso:0,abc:0};running=false;update()}
  function timedStep(which){const start=performance.now();if(which==='pso')pso.step();else abc.step();runTimes[which]+=performance.now()-start}
  function positionText(position){return`(${position.map(v=>v.toFixed(4)).join(', ')})`}
  function update(){
    $('ovPsoIter').textContent=pso.iteration;$('ovPsoFit').textContent=format(pso.gbest.fit);$('ovPsoPos').textContent=positionText(pso.gbest.position);
    $('ovAbcIter').textContent=abc.iteration;$('ovAbcFit').textContent=format(abc.best.fit);$('ovAbcPos').textContent=positionText(abc.best.position);
    $('psoIter').textContent=`${pso.iteration} / ${pso.params.iterations}`;$('psoFit').textContent=format(pso.gbest.fit);$('psoPos').textContent=positionText(pso.gbest.position);$('psoProgress').textContent=Math.round(pso.progress*100)+'%';$('psoProgressBar').style.width=(pso.progress*100)+'%';
    $('abcIter').textContent=`${abc.iteration} / ${abc.params.iterations}`;$('abcFit').textContent=format(abc.best.fit);$('abcPos').textContent=positionText(abc.best.position);$('abcProgress').textContent=Math.round(abc.progress*100)+'%';$('abcProgressBar').style.width=(abc.progress*100)+'%';
    $('psoStatus').textContent=pso.finishing?'CONVERGING':pso.done?'COMPLETE':pso.iteration?'RUNNING':'READY';
    $('abcStatus').textContent=abc.finishing?'CONVERGING':abc.done?'COMPLETE':abc.iteration?'RUNNING':'READY';
    SwarmViz.renderPso($('psoCanvas'),pso,bounds);SwarmViz.renderAbc($('abcCanvas'),abc,bounds);
    SwarmViz.renderPso($('overviewPso'),pso,bounds,true);SwarmViz.renderAbc($('overviewAbc'),abc,bounds,true);
    drawCharts();updateComparison();
  }
  function drawCharts(){
    SwarmCharts.chart($('convergenceChart'),[{name:'PSO',values:pso.history,color:'#39d2e7'},{name:'ABC',values:abc.history,color:'#f4a04d'}],[]);
    SwarmCharts.bars($('timeChart'),['PSO','ABC'],[runTimes.pso,runTimes.abc],['#39d2e7','#f4a04d']);
    SwarmCharts.bars($('fitnessChart'),['PSO','ABC'],[pso.gbest.fit,abc.best.fit],['#39d2e7','#f4a04d']);
    if(pso.diversityHistory.length||abc.diversityHistory.length)SwarmCharts.chart($('diversityChart'),[{name:'PSO',values:pso.diversityHistory,color:'#39d2e7'},{name:'ABC',values:abc.diversityHistory,color:'#f4a04d'}],[]);
    if(multi)SwarmCharts.chart($('multiChart'),[{name:'PSO mean',values:multi.psoMean,color:'#39d2e7'},{name:'ABC mean',values:multi.abcMean,color:'#f4a04d'}],[]);
    if(multi)drawBoxPlot();
    if(crossMulti)drawBenchmarkCharts();
  }
  function drawBoxPlot(){
    const canvas=$('boxChart'),ctx=canvas.getContext('2d'),W=canvas.clientWidth,H=canvas.clientHeight;
    canvas.width=W*devicePixelRatio;canvas.height=H*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,W,H);
    ctx.font='10px DM Sans';ctx.fillStyle='#7f91a8';
    const vals=[multi.psoBest,multi.abcBest].map(a=>a.slice().sort((a,b)=>a-b));const all=vals.flat();
    if(!all.length)return;const lo=0,hi=Math.max(...all,Number.EPSILON),y=v=>(H-35)-(v-lo)/(hi-lo)*(H-65);
    vals.forEach((a,i)=>{const x=W*(.32+i*.36),q=(n)=>a[Math.min(a.length-1,Math.floor(n*(a.length-1)))];const min=a[0],q1=q(.25),med=q(.5),q3=q(.75),max=a[a.length-1],c=i?'#f4a04d':'#39d2e7';
      ctx.strokeStyle=c;ctx.fillStyle=c;ctx.fillRect(x-18,y(q3),36,y(q1)-y(q3));ctx.strokeRect(x-18,y(q3),36,y(q1)-y(q3));ctx.beginPath();ctx.moveTo(x,y(min));ctx.lineTo(x,y(q1));ctx.moveTo(x,y(q3));ctx.lineTo(x,y(max));ctx.moveTo(x-12,y(med));ctx.lineTo(x+12,y(med));ctx.stroke();ctx.fillText(i?'ABC':'PSO',x-10,H-8)});
  }
  function buildBenchmarkPanels(){
    [['benchmarkConvergenceGrid','convergence'],['benchmarkDistributionGrid','distribution']].forEach(([gridId,prefix])=>{
      $(gridId).innerHTML=benchmarks.map(benchmark=>`<div class="benchmark-panel"><h4>${benchmark.name}</h4><canvas id="${prefix}-${benchmark.key}" aria-label="${benchmark.name} ${prefix} comparison"></canvas></div>`).join('');
    });
  }
  function drawBenchmarkCharts(){
    benchmarks.forEach(benchmark=>{
      const results=crossMulti[benchmark.key];
      SwarmCharts.benchmarkConvergence($(`convergence-${benchmark.key}`),results);
      SwarmCharts.benchmarkBoxPlot($(`distribution-${benchmark.key}`),results);
    });
  }
  function meanHistory(runs){
    const length=Math.max(...runs.map(run=>run.history.length));
    return Array.from({length},(_,i)=>mean(runs.map(run=>run.history[Math.min(i,run.history.length-1)])));
  }
  function runBenchmarkTrials(){
    const trials=Math.max(1,Math.min(50,+$('runCount').value||30)),base=+($('dimensions').value)*1000+12345;
    const results={};
    benchmarks.forEach(benchmark=>{
      const result={psoRuns:[],abcRuns:[],records:[]};
      for(let i=0;i<trials;i++){
        const seed=base+i*1009,p=new PSO(psoParams(seed),benchmark.objective,benchmark.bounds),a=new ABC(abcParams(seed+7919),benchmark.objective,benchmark.bounds);
        const psoStart=performance.now();while(!p.done)p.step();const psoTime=performance.now()-psoStart;
        const abcStart=performance.now();while(!a.done)a.step();const abcTime=performance.now()-abcStart;
        result.records.push({functionKey:benchmark.key,functionName:benchmark.name,run:i+1,seed,psoFitness:p.gbest.fit,abcFitness:a.best.fit,psoPosition:p.gbest.position,abcPosition:a.best.position,psoIterations:p.convergenceIteration||p.iteration,abcIterations:a.convergenceIteration||a.iteration,psoEvaluations:p.evaluations,abcEvaluations:a.evaluations,psoTime,abcTime,psoDistance:Math.sqrt(p.gbest.position.reduce((s,v)=>s+v*v,0)),abcDistance:Math.sqrt(a.best.position.reduce((s,v)=>s+v*v,0)),psoDiversity:p.diversityHistory.at(-1)||0,abcDiversity:a.diversityHistory.at(-1)||0,psoSuccess:p.gbest.fit<=1e-2,abcSuccess:a.best.fit<=1e-2});
        result.psoRuns.push({history:p.history.slice(),evaluationHistory:p.evaluationHistory.slice()});
        result.abcRuns.push({history:a.history.slice(),evaluationHistory:a.evaluationHistory.slice()});
      }
      results[benchmark.key]=result;
    });
    crossMulti=results;
    const selected=results[currentBenchmark.key];
    multi={...selected,psoMean:meanHistory(selected.psoRuns),abcMean:meanHistory(selected.abcRuns),psoBest:selected.records.map(record=>record.psoFitness),abcBest:selected.records.map(record=>record.abcFitness)};
    $('multiSubtitle').textContent=`Mean convergence over ${trials} paired seeded runs for the selected function`;
    $('trialResults').textContent=`${trials} paired runs per function complete · `+benchmarks.map(benchmark=>{const records=results[benchmark.key].records;return`${benchmark.name}: PSO ${format(mean(records.map(r=>r.psoFitness)))} ± ${format(sd(records.map(r=>r.psoFitness)))} · ABC ${format(mean(records.map(r=>r.abcFitness)))} ± ${format(sd(records.map(r=>r.abcFitness)))}`}).join('  |  ');
    populateMetrics(benchmarks.flatMap(benchmark=>results[benchmark.key].records));
    drawBenchmarkCharts();drawCharts();
  }
  function winnerLower(a,b){if(!Number.isFinite(a)||!Number.isFinite(b))return '—';if(Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b)))return 'TIE';return a<b?'PSO':'ABC'}
  function updateComparison(){
    const complete=pso.iteration>0&&abc.iteration>0,eps=1e-8;
    function winner(a,b){if(!complete)return '—';if(Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)))return 'Nearly equal';return a<b?'PSO':'ABC'}
    const wf=winner(pso.gbest.fit,abc.best.fit),ws=winner(pso.iteration,abc.iteration),wt=winner(runTimes.pso,runTimes.abc);
    $('winnerFitness').textContent=wf;$('fitnessDetail').textContent=complete?`PSO ${format(pso.gbest.fit)} · ABC ${format(abc.best.fit)}`:'Awaiting results';
    $('winnerSpeed').textContent=ws;$('speedDetail').textContent=complete?`PSO ${pso.iteration} · ABC ${abc.iteration} iterations`:'Awaiting results';
    $('winnerTime').textContent=wt;$('timeDetail').textContent=complete?`PSO ${runTimes.pso.toFixed(2)} ms · ABC ${runTimes.abc.toFixed(2)} ms`:'Awaiting results';
    if(complete){const wins=[wf,ws,wt].filter(x=>x==='PSO'||x==='ABC');const score={PSO:wins.filter(x=>x==='PSO').length,ABC:wins.filter(x=>x==='ABC').length};$('winnerTitle').textContent=score.PSO===score.ABC?'Nearly equal performance':score.PSO>score.ABC?'PSO leads in this run':'ABC leads in this run';$('winnerText').textContent=`This run: PSO wins ${score.PSO} metric(s), ABC wins ${score.ABC}. Repeated paired trials are required for conclusions.`}else{$('winnerTitle').textContent='Simulation results in progress';$('winnerText').textContent='Run both algorithms to compare fitness, iterations and measured execution time.'}
  }
  function run(which){
    if(which==='pso'&&pso.done||which==='abc'&&abc.done)return;if(which==='both'&&pso.done&&abc.done)return;
    running=true;last=performance.now();cancelAnimationFrame(raf);
    function frame(now){if(!running)return;const dt=Math.min(40,now-last||16);last=now;if((which==='pso'||which==='both')&&!pso.done)timedStep('pso');if((which==='abc'||which==='both')&&!abc.done)timedStep('abc');pso.visualStep(dt);abc.visualStep(dt);update();const active=(which==='pso'?(!pso.done||pso.finishing):which==='abc'?(!abc.done||abc.finishing):(!pso.done||pso.finishing||!abc.done||abc.finishing));if(active)raf=requestAnimationFrame(frame);else running=false}
    raf=requestAnimationFrame(frame);
  }
  function runBoth(){
    if(pso.done&&abc.done)reset();
    runBenchmarkTrials();
    run('both');
  }
  function step(which){running=false;cancelAnimationFrame(raf);if(which==='pso'||which==='both')timedStep('pso');if(which==='abc'||which==='both')timedStep('abc');update()}
  function pause(){running=false;cancelAnimationFrame(raf)}
  function reset(){
    pause();multi=null;crossMulti=null;
    $('trialResults').textContent='Run the paired experiment to compare PSO and ABC on all six functions.';
    $('multiSubtitle').textContent='Mean convergence across paired seeded runs for the selected function';
    $('metricRows').innerHTML='<tr><td colspan="4">Run all benchmark comparisons to populate metrics for every function.</td></tr>';
    ['multiChart','boxChart',...benchmarks.flatMap(benchmark=>[`convergence-${benchmark.key}`,`distribution-${benchmark.key}`])].forEach(id=>{
      const canvas=$(id),ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
    });
    create(+($('dimensions').value)*1000+123);
  }
  function tableRow(name,p,a,interpret='lower'){$('metricRows').insertAdjacentHTML('beforeend',`<tr><td>${name}</td><td>${p}</td><td>${a}</td><td>${interpret}</td></tr>`)}
  function populateMetrics(records){
    const rows=$('metricRows');rows.textContent='';
    benchmarks.forEach(benchmark=>{
      const runs=records.filter(record=>record.functionKey===benchmark.key),ps=runs.map(record=>record.psoFitness),as=runs.map(record=>record.abcFitness);
      if(!runs.length)return;
      rows.insertAdjacentHTML('beforeend',`<tr class="benchmark-group-row"><td colspan="4">${benchmark.name} · ${runs.length} paired runs</td></tr>`);
      tableRow('Best fitness',format(Math.min(...ps)),format(Math.min(...as)),winnerLower(Math.min(...ps),Math.min(...as)));
      tableRow('Mean final fitness',format(mean(ps)),format(mean(as)),winnerLower(mean(ps),mean(as)));
      tableRow('Worst fitness',format(Math.max(...ps)),format(Math.max(...as)),winnerLower(Math.max(...ps),Math.max(...as)));
      tableRow('Standard deviation',format(sd(ps)),format(sd(as)),winnerLower(sd(ps),sd(as)));
      tableRow('Mean execution time',`${mean(runs.map(record=>record.psoTime)).toFixed(2)} ms`,`${mean(runs.map(record=>record.abcTime)).toFixed(2)} ms`,winnerLower(mean(runs.map(record=>record.psoTime)),mean(runs.map(record=>record.abcTime))));
      tableRow('Iterations to convergence',mean(runs.map(record=>record.psoIterations)).toFixed(1),mean(runs.map(record=>record.abcIterations)).toFixed(1),winnerLower(mean(runs.map(record=>record.psoIterations)),mean(runs.map(record=>record.abcIterations))));
      tableRow('Objective evaluations',mean(runs.map(record=>record.psoEvaluations)).toFixed(0),mean(runs.map(record=>record.abcEvaluations)).toFixed(0),winnerLower(mean(runs.map(record=>record.psoEvaluations)),mean(runs.map(record=>record.abcEvaluations))));
      const pSuccess=runs.filter(record=>record.psoSuccess).length/runs.length,aSuccess=runs.filter(record=>record.abcSuccess).length/runs.length;
      tableRow('Success rate',`${(pSuccess*100).toFixed(1)}%`,`${(aSuccess*100).toFixed(1)}%`,Math.abs(pSuccess-aSuccess)<1e-12?'TIE':pSuccess>aSuccess?'PSO':'ABC');
      tableRow('Mean distance from optimum',format(mean(runs.map(record=>record.psoDistance))),format(mean(runs.map(record=>record.abcDistance))),winnerLower(mean(runs.map(record=>record.psoDistance)),mean(runs.map(record=>record.abcDistance))));
      tableRow('Final population diversity',format(mean(runs.map(record=>record.psoDiversity))),format(mean(runs.map(record=>record.abcDiversity))),'context-dependent');
    });
  }
  function exportCsv(){
    if(!crossMulti){alert('Run the all-benchmark comparison before exporting.');return}
    const headers=['function','run','seed','psoFitness','abcFitness','psoIterations','abcIterations','psoEvaluations','abcEvaluations','psoTimeMs','abcTimeMs','psoDistance','abcDistance','psoSuccess','abcSuccess'];
    const records=benchmarks.flatMap(benchmark=>crossMulti[benchmark.key].records);
    const lines=[headers.join(','),...records.map(r=>[
      r.functionName,r.run,r.seed,r.psoFitness,r.abcFitness,r.psoIterations,r.abcIterations,r.psoEvaluations,r.abcEvaluations,r.psoTime,r.abcTime,r.psoDistance,r.abcDistance,r.psoSuccess,r.abcSuccess
    ].join(','))];
    const blob=new Blob([lines.join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`PSO_vs_ABC_all_functions_${$('dimensions').value}D.csv`;a.click();URL.revokeObjectURL(a.href);
  }
  $('objective').addEventListener('change',e=>{currentBenchmark=benchmarkByKey[e.target.value];objective=currentBenchmark.objective;bounds=currentBenchmark.bounds;$('boundsLabel').textContent=`Search space: ${bounds.min} to +${bounds.max}`;multi=null;reset();$('trialResults').textContent='Run the paired experiment to compare PSO and ABC on all six functions.'});
  ['psoParticles','psoIterations','psoW','psoC1','psoC2','psoVmax','abcSources','abcIterations','abcLimit','abcRadius','abcInfluence','dimensions','runCount'].forEach(id=>{if($(id))$(id).addEventListener('input',e=>{const val=$(id+'Val');if(val)val.textContent=['psoW','psoC1','psoC2','psoVmax','abcRadius','abcInfluence'].includes(id)?(+e.target.value).toFixed(2):e.target.value})});
  $('runBoth').onclick=runBoth;$('runPso').onclick=()=>run('pso');$('runAbc').onclick=()=>run('abc');$('stepBoth').onclick=()=>step('both');$('stepPso').onclick=()=>step('pso');$('stepAbc').onclick=()=>step('abc');$('pause').onclick=pause;$('resume').onclick=()=>run('both');$('reset').onclick=reset;$('runAgain').onclick=()=>{reset();runBoth()};$('multiRun').onclick=runBenchmarkTrials;$('exportCsv').onclick=exportCsv;$('exportReport').onclick=()=>window.print();
  buildBenchmarkPanels();window.addEventListener('resize',()=>{if(pso&&abc)update()});create();
})();
