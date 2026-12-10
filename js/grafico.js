/* Gráfico de crescimento: simulação ilustrativa, desenhada pela rolagem */
(function(){
  var A=[1200,1500,1900,2450,3150,4000,5100,6400,8000,9800,11800,13900]; // com agência
  var B=[1200,1230,1270,1300,1340,1370,1400,1440,1480,1510,1560,1600]; // sem agência
  var X0=56,X1=600,Y0=390,Y1=30,MAX=15000;
  var sec=document.getElementById('crescimento'),chart=document.getElementById('gChart');
  var pA=document.getElementById('gA'),pB=document.getElementById('gB'),area=document.getElementById('gArea'),clipR=document.getElementById('gClipR');
  var dA=document.getElementById('gDotA'),dB=document.getElementById('gDotB'),lA=document.getElementById('gLabA'),lB=document.getElementById('gLabB');
  var kA=document.getElementById('kA'),kB=document.getElementById('kB'),mult=document.getElementById('gMult'),gx=document.getElementById('gX'),bar=document.getElementById('gBar');
  var steps=[].slice.call(document.querySelectorAll('.g-step'));
  function x(i){return X0+(X1-X0)*i/11} function y(v){return Y0-(Y0-Y1)*v/MAX}
  function smooth(d){var n=d.length,m=[],s='M'+x(0)+','+y(d[0]),dx=(X1-X0)/11;
    for(var i=0;i<n;i++){m[i]=i===0?d[1]-d[0]:i===n-1?d[n-1]-d[n-2]:(d[i+1]-d[i-1])/2;}
    for(i=1;i<n;i++){s+=' C'+(x(i-1)+dx/3)+','+y(d[i-1]+m[i-1]/3)+' '+(x(i)-dx/3)+','+y(d[i]-m[i]/3)+' '+x(i)+','+y(d[i]);}
    return s}
  pA.setAttribute('d',smooth(A));pB.setAttribute('d',smooth(B));
  area.setAttribute('d',smooth(A)+' L'+x(11)+','+Y0+' L'+x(0)+','+Y0+' Z');
  document.getElementById('gBmask').remove();
  // grade e eixos
  var g=document.getElementById('gGrid'),ns='http://www.w3.org/2000/svg',h='';
  [0,5000,10000,15000].forEach(function(v){h+='<line x1="'+X0+'" x2="'+X1+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#2a2d21" stroke-width="1"/><text class="g-grid-t" x="'+(X0-10)+'" y="'+(y(v)+4)+'" text-anchor="end">'+(v?(v/1000)+' mil':'0')+'</text>';});
  [0,3,7,11].forEach(function(i){h+='<text class="g-grid-t" x="'+x(i)+'" y="'+(Y0+24)+'" text-anchor="middle">Mês '+(i+1)+'</text>';});
  g.innerHTML=h;
  var LA=pA.getTotalLength(),LB=pB.getTotalLength();
  pA.style.strokeDasharray=LA;pB.style.strokeDasharray='6 6';
  var fmt=function(n){return Math.round(n).toLocaleString('pt-BR')};
  function val(d,t){var f=t*11,i=Math.floor(f),r=f-i;if(i>=11)return d[11];return d[i]+(d[i+1]-d[i])*r}
  var lastStep=-1;
  function render(p){
    var t=Math.min(Math.max((p-0.06)/0.66,0),1);           // desenho das linhas
    var z=Math.min(Math.max((p-0.76)/0.2,0),1);            // zoom final
    pA.style.strokeDashoffset=LA*(1-t);
    // linha B: revela com clip simples via dasharray dinâmico
    var lenB=LB*t;pB.style.strokeDasharray='6 6';pB.setAttribute('stroke-dasharray','6 6');
    pB.style.clipPath='inset(0 '+(100-t*100)+'% 0 0)';
    clipR.setAttribute('width',x(0)+(X1-X0)*t);
    var ptA=pA.getPointAtLength(LA*t),xB=x(0)+(X1-X0)*t,vB=val(B,t),ptB={x:xB,y:y(vB)};
    dA.setAttribute('cx',ptA.x);dA.setAttribute('cy',ptA.y);dB.setAttribute('cx',ptB.x);dB.setAttribute('cy',ptB.y);
    lA.setAttribute('x',ptA.x-12);lA.setAttribute('y',ptA.y-14);lB.setAttribute('x',ptB.x-10);lB.setAttribute('y',ptB.y+24);
    lA.style.opacity=lB.style.opacity=t>0.08?1:0;
    var va=val(A,t);kA.textContent=fmt(va);kB.textContent=fmt(vB);
    var s=t<0.25?0:t<0.6?1:t<0.95?2:3;
    if(s!==lastStep){steps.forEach(function(e,i){e.classList.toggle('on',i===s)});lastStep=s;}
    mult.classList.toggle('on',t>0.98);
    gx.textContent=(t>0.98?(va/vB):1).toFixed(1).replace('.',',')+'×';
    chart.style.transform='scale('+(1+z*0.07)+')';
    bar.style.width=(Math.min(Math.max(p,0),1)*100)+'%';
  }
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){render(1);}
  else{
    (function tick(){
      var r=sec.getBoundingClientRect(),vh=window.innerHeight;
      var p=-r.top/(r.height-vh);
      if(r.bottom>0&&r.top<vh) render(Math.min(Math.max(p,0),1));
      requestAnimationFrame(tick);
    })();
  }
  // tooltip ao passar o mouse
  var svg=document.getElementById('gSvg'),hit=document.getElementById('gHit'),hl=document.getElementById('gHoverL'),tip=document.getElementById('gTip');
  hit.addEventListener('mousemove',function(e){
    var pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;var sp=pt.matrixTransform(svg.getScreenCTM().inverse());
    var i=Math.round((sp.x-X0)/(X1-X0)*11);i=Math.max(0,Math.min(11,i));
    hl.setAttribute('x1',x(i));hl.setAttribute('x2',x(i));hl.style.display='';
    tip.innerHTML='<b>Mês '+(i+1)+'</b><br><span class="a">Com a Conecta: '+fmt(A[i])+'</span><br><span class="b">Sem agência: '+fmt(B[i])+'</span>';
    var cr=chart.getBoundingClientRect(),left=e.clientX-cr.left+14;if(left>cr.width-190)left-=210;
    tip.style.left=left+'px';tip.style.top=(e.clientY-cr.top-20)+'px';tip.style.opacity=1;
  });
  hit.addEventListener('mouseleave',function(){tip.style.opacity=0;hl.style.display='none'});
})();
