/* Artificial Bee Colony: employed, onlooker and scout phases for minimization. */
(() => {
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function rng(seed) {
    let state=(seed>>>0)||0x6d2b79f5;
    return ()=>{state=(state+0x6d2b79f5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  }
  class ABC {
    constructor(params,objective,bounds){this.params={...params,dimensions:params.dimensions||2};this.objective=objective;this.bounds=bounds;this.random=rng(params.seed||12345);this.reset()}
    rand(){return this.bounds.min+this.random()*(this.bounds.max-this.bounds.min)}
    makeSource(){const position=Array.from({length:this.params.dimensions},()=>this.rand());return{position,fit:this.evaluate(position),trials:0,trail:[]}}
    evaluate(position){this.evaluations++;return this.objective(...position)}
    reset(){this.iteration=0;this.history=[];this.evaluationHistory=[];this.diversityHistory=[];this.elapsed=0;this.done=false;this.finishing=false;this.finishT=0;this.evaluations=0;this.convergenceIteration=null;this.sources=Array.from({length:this.params.sources},()=>this.makeSource());this.updateBest();this.record();this.assignments=[];this.abandoned=[]}
    updateBest(){const s=this.sources.reduce((a,b)=>b.fit<a.fit?b:a);if(!this.best||s.fit<this.best.fit)this.best={position:[...s.position],fit:s.fit}}
    candidate(i){
      const src=this.sources[i];
      let k=i;while(k===i)k=Math.floor(this.random()*this.sources.length);
      const j=Math.floor(this.random()*this.params.dimensions),phi=(this.random()*2-1)*this.params.radius;
      const cand=[...src.position];cand[j]=clamp(src.position[j]+phi*(src.position[j]-this.sources[k].position[j]),this.bounds.min,this.bounds.max);
      const fit=this.evaluate(cand);
      if(fit<src.fit){src.position=cand;src.fit=fit;src.trials=0}else src.trials++;
      return [...src.position];
    }
    step(){
      if(this.done||this.iteration>=this.params.iterations)return false;
      this.assignments=[];this.abandoned=[];
      this.sources.forEach((s,i)=>this.candidate(i));
      const quality=this.sources.map(s=>1/(1+Math.max(0,s.fit)));
      const weighted=quality.map(q=>Math.pow(q,this.params.influence)),sum=weighted.reduce((a,b)=>a+b,0);
      const probs=weighted.map(q=>q/sum);
      for(let n=0;n<this.params.sources;n++){let r=this.random(),i=0;while(i<probs.length-1&&r>probs[i]){r-=probs[i];i++}this.candidate(i);this.assignments.push(i)}
      this.sources.forEach((s,i)=>{if(s.trials>=this.params.limit){Object.assign(s,this.makeSource());this.abandoned.push(i)}});
      this.iteration++;this.updateBest();this.record();
      if(this.best.fit<=1e-6&&this.convergenceIteration===null)this.convergenceIteration=this.iteration;
      if(this.iteration>=this.params.iterations){this.done=true;this.finishing=true;this.finishT=0}
      return true;
    }
    record(){
      this.history.push(this.best.fit);this.evaluationHistory.push(this.evaluations);
      const centroid=Array.from({length:this.params.dimensions},(_,j)=>this.sources.reduce((s,x)=>s+x.position[j],0)/this.sources.length);
      const diversity=this.sources.reduce((s,x)=>s+Math.sqrt(x.position.reduce((q,v,j)=>q+(v-centroid[j])**2,0)),0)/this.sources.length;
      this.diversityHistory.push(diversity);
    }
    visualStep(dt){if(!this.finishing)return;this.finishT+=dt;const t=Math.min(1,this.finishT/1000),ease=1-Math.pow(1-t,3);this.bees=this.sources.map((s,i)=>({position:s.position.map((v,j)=>v+(this.best.position[j]-v)*ease),type:i%3}));if(t>=1)this.finishing=false}
    get displayBees(){return this.bees||this.sources.map((s,i)=>({position:s.position,type:i%3}))}
    get progress(){return this.iteration/this.params.iterations}
  }
  window.ABC=ABC;
})();