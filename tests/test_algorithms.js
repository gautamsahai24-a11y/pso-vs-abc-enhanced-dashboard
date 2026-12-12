const fs=require('fs');
const vm=require('vm');
const assert=require('assert');

function load(file,context){vm.runInContext(fs.readFileSync(file,'utf8'),context)}
const context={window:{},console,Math};context.globalThis=context;vm.createContext(context);
load(__dirname+'/../js/objectives.js',context);
load(__dirname+'/../js/pso.js',context);
load(__dirname+'/../js/abc.js',context);

const sphere=(...x)=>x.reduce((s,v)=>s+v*v,0);
const rastrigin=(...x)=>10*x.length+x.reduce((s,v)=>s+v*v-10*Math.cos(2*Math.PI*v),0);
assert.strictEqual(sphere(0,0),0);
assert.strictEqual(rastrigin(0,0),0);
assert.ok(Math.abs(rastrigin(1,1)-2) < 0.01);
const benchmark=(key)=>context.window.SwarmBenchmarks.find(item=>item.key===key);
assert.strictEqual(benchmark('sphere').objective(0,0),0);
assert.strictEqual(benchmark('rosenbrock').objective(1,1),0);
assert.strictEqual(benchmark('rastrigin').objective(0,0),0);
assert.ok(Math.abs(benchmark('ackley').objective(0,0))<1e-10);
assert.strictEqual(benchmark('griewank').objective(0,0),0);
assert.ok(Math.abs(benchmark('schwefel').objective(420.968746,420.968746))<1e-3);
assert.strictEqual(benchmark('ackley').bounds.min,-32.768);
assert.strictEqual(benchmark('ackley').bounds.max,32.768);

const bounds={min:-5.12,max:5.12};
const pso=new context.window.PSO({particles:20,iterations:30,dimensions:3,w:.7,c1:1.5,c2:1.5,vmax:.6,seed:42},sphere,bounds);
pso.step();
assert.strictEqual(pso.particles.length,20);
assert.strictEqual(pso.gbest.position.length,3);
assert.ok(pso.evaluations>=20);
assert.ok(pso.history.every(Number.isFinite));
assert.strictEqual(pso.evaluationHistory.length,pso.history.length);
assert.strictEqual(pso.evaluationHistory[0],20);
assert.strictEqual(pso.evaluationHistory[1],40);

const abc=new context.window.ABC({sources:12,iterations:30,dimensions:3,limit:12,radius:1,influence:1,seed:42},sphere,bounds);
abc.step();
assert.strictEqual(abc.sources.length,12);
assert.strictEqual(abc.best.position.length,3);
assert.ok(abc.evaluations>=12);
assert.ok(abc.history.every(Number.isFinite));
assert.strictEqual(abc.evaluationHistory.length,abc.history.length);
assert.strictEqual(abc.evaluationHistory[0],12);
assert.ok(abc.evaluationHistory[1]>abc.evaluationHistory[0]);

console.log('Algorithm tests passed.');
