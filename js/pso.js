/* Particle Swarm Optimization: minimization in a bounded 2-D search space. */
(() => {
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function rng(seed) {
    let state=(seed>>>0)||0x6d2b79f5;
    return ()=>{state=(state+0x6d2b79f5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  }
  class PSO {
    constructor(params, objective, bounds) {
      this.params={...params,dimensions:params.dimensions||2};
      this.objective=objective;this.bounds=bounds;this.random=rng(params.seed||12345);this.reset();
    }
    rand(){return this.bounds.min+this.random()*(this.bounds.max-this.bounds.min)}
    reset() {
      this.iteration=0;this.history=[];this.evaluationHistory=[];this.diversityHistory=[];this.elapsed=0;this.done=false;this.finishing=false;this.finishT=0;
      this.evaluations=0;this.convergenceIteration=null;
      this.particles=Array.from({length:this.params.particles},()=>{
        const position=Array.from({length:this.params.dimensions},()=>this.rand());
        const velocity=Array.from({length:this.params.dimensions},()=> (this.random()-.5)*.3);
        const fit=this.evaluate(position);
        return{position,velocity,pbest:{position:[...position],fit},trail:[]};
      });
      this.updateBest();this.record();
    }
    evaluate(position){this.evaluations++;return this.objective(...position)}
    updateBest(){
      const p=this.particles.reduce((a,b)=>b.pbest.fit<a.pbest.fit?b:a,this.particles[0]);
      this.gbest={position:[...p.pbest.position],fit:p.pbest.fit};
    }
    step(){
      if(this.done||this.iteration>=this.params.iterations)return false;
      this.particles.forEach(p=>{
        p.trail.push([...p.position]);if(p.trail.length>20)p.trail.shift();
        for(let j=0;j<this.params.dimensions;j++){
          const r1=this.random(),r2=this.random();
          p.velocity[j]=clamp(this.params.w*p.velocity[j]+this.params.c1*r1*(p.pbest.position[j]-p.position[j])+this.params.c2*r2*(this.gbest.position[j]-p.position[j]),-this.params.vmax,this.params.vmax);
          p.position[j]=clamp(p.position[j]+p.velocity[j],this.bounds.min,this.bounds.max);
        }
        const fit=this.evaluate(p.position);
        if(fit<p.pbest.fit)p.pbest={position:[...p.position],fit};
      });
      this.iteration++;this.updateBest();this.record();
      if(this.gbest.fit<=1e-6&&this.convergenceIteration===null)this.convergenceIteration=this.iteration;
      if(this.iteration>=this.params.iterations){this.done=true;this.finishing=true;this.finishT=0;}
      return true;
    }
    record(){
      this.history.push(this.gbest.fit);this.evaluationHistory.push(this.evaluations);
      const centroid=Array.from({length:this.params.dimensions},(_,j)=>this.particles.reduce((s,p)=>s+p.position[j],0)/this.particles.length);
      const diversity=this.particles.reduce((s,p)=>s+Math.sqrt(p.position.reduce((q,v,j)=>q+(v-centroid[j])**2,0)),0)/this.particles.length;
      this.diversityHistory.push(diversity);
    }
    visualStep(dt){if(!this.finishing)return;this.finishT+=dt;const t=Math.min(1,this.finishT/1000),ease=1-Math.pow(1-t,3);this.particles.forEach(p=>{p.visualPosition=p.position.map((v,j)=>v+(this.gbest.position[j]-v)*ease)});if(t>=1)this.finishing=false}
    get displayParticles(){return this.particles.map(p=>({...p,position:p.visualPosition||p.position}))}
    get progress(){return this.iteration/this.params.iterations}
  }
  window.PSO=PSO;
})();