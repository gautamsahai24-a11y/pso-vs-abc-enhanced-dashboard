/* Standard minimization benchmarks and their conventional search domains. */
(() => {
  const benchmarks=[
    {key:'sphere',name:'Sphere',objective:(...x)=>x.reduce((sum,v)=>sum+v*v,0),bounds:{min:-5.12,max:5.12}},
    {key:'rosenbrock',name:'Rosenbrock',objective:(...x)=>x.slice(0,-1).reduce((sum,v,i)=>sum+100*(x[i+1]-v*v)**2+(1-v)**2,0),bounds:{min:-5,max:10}},
    {key:'rastrigin',name:'Rastrigin',objective:(...x)=>10*x.length+x.reduce((sum,v)=>sum+v*v-10*Math.cos(2*Math.PI*v),0),bounds:{min:-5.12,max:5.12}},
    {key:'ackley',name:'Ackley',objective:(...x)=>-20*Math.exp(-.2*Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/x.length))-Math.exp(x.reduce((sum,v)=>sum+Math.cos(2*Math.PI*v),0)/x.length)+20+Math.E,bounds:{min:-32.768,max:32.768}},
    {key:'griewank',name:'Griewank',objective:(...x)=>1+x.reduce((sum,v)=>sum+v*v,0)/4000-x.reduce((product,v,i)=>product*Math.cos(v/Math.sqrt(i+1)),1),bounds:{min:-600,max:600}},
    {key:'schwefel',name:'Schwefel',objective:(...x)=>418.9829*x.length-x.reduce((sum,v)=>sum+v*Math.sin(Math.sqrt(Math.abs(v))),0),bounds:{min:-500,max:500}}
  ];
  window.SwarmBenchmarks=benchmarks;
})();
