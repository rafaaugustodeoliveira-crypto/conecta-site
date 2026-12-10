(function(){
  document.getElementById('yr').textContent=new Date().getFullYear();
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // títulos palavra por palavra
  document.querySelectorAll('[data-split]').forEach(function(el){
    var i=0;
    (function walk(node){
      Array.from(node.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var frag=document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(part){
            if(!part)return;
            if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(part));return;}
            var w=document.createElement('span');w.className='wd';
            var s=document.createElement('span');s.textContent=part;s.style.transitionDelay=(i++*0.07)+'s';
            w.appendChild(s);frag.appendChild(w);
          });
          node.replaceChild(frag,c);
        } else if(c.nodeType===1){walk(c);}
      });
    })(el);
  });

  // manifesto: palavras acendem com a rolagem
  var man=document.getElementById('manifesto');
  var words=[];
  (function(){
    var html=man.textContent.trim().split(/\s+/).map(function(w){
      var hl=false;
      if(w.indexOf('[')===0){w=w.slice(1);hl=true;man._open=true;}
      if(man._open)hl=true;
      if(w.indexOf(']')>-1){w=w.replace(']','');man._open=false;}
      return '<span class="w'+(hl?' hl':'')+'">'+w+'</span>';
    }).join(' ');
    man.innerHTML=html;words=man.querySelectorAll('.w');
  })();

  // contadores
  function count(el){
    var to=parseFloat(el.dataset.count),dec=el.dataset.dec?1:0,t0=null;
    function step(t){ if(!t0)t0=t; var p=Math.min((t-t0)/1400,1); p=1-Math.pow(1-p,3);
      el.textContent=(to*p).toFixed(dec).replace('.',','); if(p<1)requestAnimationFrame(step);}
    reduce?el.textContent=to.toFixed(dec).replace('.',','):requestAnimationFrame(step);
  }

  // aparecer ao entrar na tela
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;el.classList.add('in');
      el.querySelectorAll&&el.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(el);
    });
  },{threshold:.15,rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('[data-reveal],[data-split],[data-reveal-clip],[data-case]').forEach(function(el){io.observe(el)});

  if(reduce){words.forEach(function(w){w.classList.add('on')});return;}

  // marquees
  var mqs=[].slice.call(document.querySelectorAll('[data-marquee]')).map(function(m){
    var tr=m.querySelector('.track');tr.innerHTML=tr.innerHTML+tr.innerHTML+tr.innerHTML+tr.innerHTML;
    return {tr:tr,dir:parseFloat(m.dataset.marquee),x:0};
  });

  var hdr=document.getElementById('hdr'),heroImg=document.querySelector('#heroImg img'),heroBox=document.getElementById('heroImg');
  var par=[].slice.call(document.querySelectorAll('[data-parallax]'));
  var lastY=window.scrollY,vel=0;

  function loop(){
    var y=window.scrollY,vh=window.innerHeight,d=y-lastY;lastY=y;
    vel+= (d-vel)*0.12;

    // header
    hdr.classList.toggle('scrolled',y>40);
    if(Math.abs(d)>4) hdr.classList.toggle('hide',d>0&&y>400);

    // zoom do hero
    var r=heroBox.getBoundingClientRect();
    var p=Math.min(Math.max(1-(r.top/vh),0),1.6);
    heroImg.style.transform='scale('+(1.25-Math.min(p,1)*0.25)+') translateY('+(Math.max(p-1,0)*8)+'%)';

    // parallax
    par.forEach(function(img){
      var b=img.parentElement.getBoundingClientRect();
      if(b.bottom<0||b.top>vh)return;
      var c=(b.top+b.height/2-vh/2)/vh;
      img.style.transform='translateY('+(c*parseFloat(img.dataset.parallax)*-100-8)+'%)';
    });

    // marquee
    mqs.forEach(function(m){
      var w=m.tr.scrollWidth/4;
      m.x-= (0.6+Math.abs(vel)*0.35)*m.dir*(vel<-0.5?-1:1);
      if(m.x<-w)m.x+=w; if(m.x>0)m.x-=w;
      m.tr.style.transform='translateX('+m.x+'px)';
    });

    // manifesto
    var mr=man.getBoundingClientRect();
    var mp=(vh*0.85-mr.top)/(mr.height+vh*0.35);
    var n=Math.floor(Math.min(Math.max(mp,0),1)*words.length*1.05);
    for(var i=0;i<words.length;i++) words[i].classList.toggle('on',i<n);

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
