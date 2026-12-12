/* Comparison charts are drawn directly on Canvas; no external chart library required. */
(() => {
  const palette={grid:'#24354a',text:'#7f91a8',cyan:'#39d2e7',orange:'#f4a04d',green:'#4cdda7'};
  function chart(canvas,sets,labels,format=(v)=>v.toPrecision(3)){const ctx=canvas.getContext('2d'),w=canvas.width=canvas.clientWidth*devicePixelRatio,h=canvas.height=canvas.clientHeight*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);const W=canvas.clientWidth,H=canvas.clientHeight,p={l:48,r:15,t:15,b:35};ctx.clearRect(0,0,W,H);ctx.font='10px DM Sans';let vals=sets.flatMap(s=>s.values).filter(Number.isFinite);if(!vals.length){ctx.fillStyle=palette.text;ctx.fillText('Run the simulations to display results.',p.l,H/2);return}let min=Math.min(...vals),max=Math.max(...vals);if(min===max){max+=1;min=Math.max(0,min-1)}const x=i=>p.l+i/Math.max(1,Math.max(...sets.map(s=>s.values.length))-1)*(W-p.l-p.r),y=v=>p.t+(max-v)/(max-min)*(H-p.t-p.b);
    ctx.strokeStyle=palette.grid;ctx.fillStyle=palette.text;ctx.lineWidth=1;for(let i=0;i<=4;i++){let yy=p.t+i*(H-p.t-p.b)/4;ctx.beginPath();ctx.moveTo(p.l,yy);ctx.lineTo(W-p.r,yy);ctx.stroke();ctx.fillText(format(max-(max-min)*i/4),3,yy+3)}ctx.fillText('Iterations / runs',W/2-32,H-7);
    sets.forEach(s=>{ctx.strokeStyle=s.color;ctx.lineWidth=2;ctx.beginPath();s.values.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.stroke()});
    let lx=p.l;sets.forEach(s=>{ctx.fillStyle=s.color;ctx.fillRect(lx,p.t,12,3);ctx.fillStyle=palette.text;ctx.fillText(s.name,lx+17,p.t+5);lx+=75});
  }
  function bars(canvas,labels,values,colors){const ctx=canvas.getContext('2d'),W=canvas.clientWidth,H=canvas.clientHeight;canvas.width=W*devicePixelRatio;canvas.height=H*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);ctx.clearRect(0,0,W,H);ctx.font='10px DM Sans';ctx.fillStyle=palette.text;const max=Math.max(1,...values.filter(Number.isFinite));values.forEach((v,i)=>{const x=W*(.22+i*.36),height=(H-65)*(v/max);ctx.fillStyle=colors[i];ctx.fillRect(x,H-38-height,Math.min(55,W*.18),height);ctx.fillStyle=palette.text;ctx.fillText(labels[i],x-5,H-18);ctx.fillStyle='#e7eff8';ctx.fillText(Number.isFinite(v)?v.toPrecision(3):'—',x,H-45-height)})}
  const logFitness=v=>Math.log10(Math.max(0,v)+1e-12);
  const quantile=(values,q)=>{const sorted=values.slice().sort((a,b)=>a-b);return sorted[Math.min(sorted.length-1,Math.floor(q*(sorted.length-1)))]};
  function prepare(canvas){
    const ctx=canvas.getContext('2d'),W=canvas.clientWidth,H=canvas.clientHeight,dpr=window.devicePixelRatio||1;
    canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    ctx.font='9px DM Sans';return{ctx,W,H};
  }
  function benchmarkConvergence(canvas,benchmark){
    const{ctx,W,H}=prepare(canvas),runs=[benchmark.psoRuns,benchmark.abcRuns],colors=[palette.cyan,palette.green],names=['PSO','ABC'];
    if(!runs[0].length||!runs[1].length)return;
    const maxEval=Math.max(...runs.flatMap(group=>group.map(run=>run.evaluationHistory[run.evaluationHistory.length-1]||0)));
    const count=51,series=runs.map(group=>Array.from({length:count},(_,point)=>{
      const target=maxEval*point/(count-1);
      const values=group.map(run=>{
        let index=0;
        while(index<run.evaluationHistory.length-1&&run.evaluationHistory[index+1]<=target)index++;
        return logFitness(run.history[index]);
      });
      return{low:quantile(values,.25),median:quantile(values,.5),high:quantile(values,.75)};
    }));
    const all=series.flatMap(group=>group.flatMap(point=>[point.low,point.high]));
    let lo=Math.min(...all),hi=Math.max(...all);if(hi-lo<1){lo-=.5;hi+=.5}
    const p={l:42,r:8,t:25,b:34},x=i=>p.l+i/(count-1)*(W-p.l-p.r),y=v=>p.t+(hi-v)/(hi-lo)*(H-p.t-p.b);
    ctx.strokeStyle=palette.grid;ctx.fillStyle=palette.text;ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const value=hi-(hi-lo)*i/4,yy=y(value);ctx.beginPath();ctx.moveTo(p.l,yy);ctx.lineTo(W-p.r,yy);ctx.stroke();ctx.fillText(`10^${value.toFixed(1)}`,2,yy+3)}
    series.forEach((points,index)=>{
      ctx.beginPath();points.forEach((point,i)=>i?ctx.lineTo(x(i),y(point.high)):ctx.moveTo(x(i),y(point.high)));
      for(let i=points.length-1;i>=0;i--)ctx.lineTo(x(i),y(points[i].low));
      ctx.closePath();ctx.globalAlpha=.18;ctx.fillStyle=colors[index];ctx.fill();ctx.globalAlpha=1;
      ctx.beginPath();points.forEach((point,i)=>i?ctx.lineTo(x(i),y(point.median)):ctx.moveTo(x(i),y(point.median)));
      ctx.strokeStyle=colors[index];ctx.lineWidth=2;ctx.stroke();
      const lx=p.l+index*58;ctx.fillStyle=colors[index];ctx.fillRect(lx,9,10,3);ctx.fillText(names[index],lx+14,13);
    });
    const labels=[0,Math.round(maxEval/2),maxEval];labels.forEach((value,i)=>ctx.fillText(value>=1000?`${(value/1000).toFixed(value>=10000?0:1)}k`:String(value),x(i*(count-1)/2)-9,H-17));
    ctx.fillText('Function evaluations',W/2-39,H-3);
  }
  function benchmarkBoxPlot(canvas,benchmark){
    const{ctx,W,H}=prepare(canvas),datasets=[benchmark.psoRuns,benchmark.abcRuns].map(runs=>runs.map(run=>logFitness(run.history[run.history.length-1]))),colors=[palette.cyan,palette.green];
    if(!datasets[0].length||!datasets[1].length)return;
    const all=datasets.flat(),min=Math.min(...all),max=Math.max(...all),pad=Math.max(.35,(max-min)*.12),lo=min-pad,hi=max+pad;
    const p={l:39,r:8,t:14,b:36},y=v=>p.t+(hi-v)/(hi-lo)*(H-p.t-p.b);
    ctx.strokeStyle=palette.grid;ctx.fillStyle=palette.text;ctx.lineWidth=1;
    for(let i=0;i<=4;i++){const value=hi-(hi-lo)*i/4,yy=y(value);ctx.beginPath();ctx.moveTo(p.l,yy);ctx.lineTo(W-p.r,yy);ctx.stroke();ctx.fillText(value.toFixed(1),5,yy+3)}
    datasets.forEach((values,index)=>{
      const sorted=values.slice().sort((a,b)=>a-b),q1=quantile(sorted,.25),med=quantile(sorted,.5),q3=quantile(sorted,.75),iqr=q3-q1;
      const lower=Math.max(sorted[0],q1-1.5*iqr),upper=Math.min(sorted[sorted.length-1],q3+1.5*iqr),x=W*(index ? .72 : .32),boxW=Math.min(34,W*.16);
      ctx.strokeStyle=colors[index];ctx.fillStyle=colors[index];ctx.globalAlpha=.72;
      ctx.fillRect(x-boxW/2,y(q3),boxW,Math.max(1,y(q1)-y(q3)));ctx.globalAlpha=1;ctx.strokeRect(x-boxW/2,y(q3),boxW,Math.max(1,y(q1)-y(q3)));
      ctx.beginPath();ctx.moveTo(x,y(upper));ctx.lineTo(x,y(q3));ctx.moveTo(x,y(q1));ctx.lineTo(x,y(lower));ctx.moveTo(x-boxW/2,y(med));ctx.lineTo(x+boxW/2,y(med));ctx.moveTo(x-boxW/4,y(upper));ctx.lineTo(x+boxW/4,y(upper));ctx.moveTo(x-boxW/4,y(lower));ctx.lineTo(x+boxW/4,y(lower));ctx.stroke();
      sorted.forEach(value=>{if(value<lower||value>upper){ctx.beginPath();ctx.arc(x,y(value),2,0,Math.PI*2);ctx.stroke()}});
      ctx.fillStyle=palette.text;ctx.fillText(index?'ABC':'PSO',x-11,H-14);
    });
  }
  window.SwarmCharts={chart,bars,benchmarkConvergence,benchmarkBoxPlot};
})();