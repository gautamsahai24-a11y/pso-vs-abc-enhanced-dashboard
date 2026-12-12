/* Canvas renderers. Coordinates are mapped consistently from the objective search bounds. */
(() => {
  const colors={bg:'#091524',grid:'#1a2b40',text:'#71859f',cyan:'#39d2e7',purple:'#a18aff',green:'#4cdda7',orange:'#f4a04d'};
  function map(x,y,b,w,h){const pad=25;return{x:pad+(x-b.min)/(b.max-b.min)*(w-2*pad),y:h-pad-(y-b.min)/(b.max-b.min)*(h-2*pad)}}
  function base(ctx,w,h,b){ctx.clearRect(0,0,w,h);ctx.fillStyle=colors.bg;ctx.fillRect(0,0,w,h);ctx.strokeStyle=colors.grid;ctx.lineWidth=1;for(let i=0;i<=8;i++){let x=25+i*(w-50)/8,y=25+i*(h-50)/8;ctx.beginPath();ctx.moveTo(x,25);ctx.lineTo(x,h-25);ctx.stroke();ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(w-25,y);ctx.stroke()}ctx.fillStyle=colors.text;ctx.font='10px DM Sans';ctx.fillText(b.min.toFixed(1),22,h-8);ctx.fillText(b.max.toFixed(1),w-42,h-8);ctx.fillText('x',w-15,h-9);ctx.fillText('y',8,18)}
  function point(ctx,p,b,w,h,color,r=4){const q=map(p.x,p.y,b,w,h);ctx.beginPath();ctx.arc(q.x,q.y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();return q}
  function renderPso(canvas,model,bounds,mini=false){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;base(c,w,h,bounds);
    const ps=model.displayParticles||model.particles;
    ps.forEach(p=>{if(p.trail?.length>1){c.beginPath();p.trail.forEach((v,i)=>{const q=map(v[0]||0,v[1]||0,bounds,w,h);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)});c.strokeStyle='rgba(57,210,231,.25)';c.lineWidth=1.3;c.stroke()}});
    ps.forEach(p=>{point(c,{x:p.pbest.position[0],y:p.pbest.position[1]},bounds,w,h,colors.purple,mini?2.5:3);point(c,{x:p.position?.[0]||p.position[0],y:p.position?.[1]||p.position[1]},bounds,w,h,colors.cyan,mini?3:4)});
    const g=point(c,{x:model.gbest.position[0],y:model.gbest.position[1]},bounds,w,h,colors.green,mini?5:7);c.beginPath();c.arc(g.x,g.y,mini?9:13,0,Math.PI*2);c.strokeStyle=colors.green;c.globalAlpha=.5;c.stroke();c.globalAlpha=1;
    if(model.finishing){c.fillStyle=colors.green;c.font='bold 12px DM Sans';c.fillText('Final visual convergence',w/2-68,18)}
  }
  function renderAbc(canvas,model,bounds,mini=false){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;base(c,w,h,bounds);
    model.sources.forEach((s,i)=>{const q=map(s.position[0],s.position[1],bounds,w,h);c.beginPath();c.arc(q.x,q.y,mini?7:10,0,Math.PI*2);c.fillStyle='rgba(161,138,255,.17)';c.fill();c.strokeStyle=colors.purple;c.stroke();c.beginPath();c.arc(q.x,q.y,mini?2.5:3.5,0,Math.PI*2);c.fillStyle=colors.purple;c.fill()});
    const best=point(c,{x:model.best.position[0],y:model.best.position[1]},bounds,w,h,colors.green,mini?6:8);c.beginPath();c.arc(best.x,best.y,mini?10:14,0,Math.PI*2);c.strokeStyle=colors.green;c.stroke();
    (model.displayBees||[]).forEach((bee,i)=>{const q=map(bee.position[0],bee.position[1],bounds,w,h);c.save();c.translate(q.x,q.y);c.fillStyle=colors.orange;c.beginPath();c.ellipse(0,0,mini?3.5:5,mini?2.5:3.5,0,0,Math.PI*2);c.fill();c.strokeStyle='#ffe0a8';c.lineWidth=1;c.beginPath();c.moveTo(-2,-2);c.lineTo(-2,2);c.moveTo(2,-2);c.lineTo(2,2);c.stroke();c.restore()});
    if(model.finishing){c.fillStyle=colors.green;c.font='bold 12px DM Sans';c.fillText('Final visual convergence',w/2-68,18)}
  }
  window.SwarmViz={renderPso,renderAbc};
})();