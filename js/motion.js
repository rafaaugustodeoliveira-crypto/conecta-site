/* Efeitos de movimento: Lenis (rolagem suave) + GSAP ScrollTrigger, SplitText e ScrambleText */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!window.gsap){document.querySelectorAll('[data-st]').forEach(function(e){e.classList.add('st-ready')});return;}
  gsap.registerPlugin(ScrollTrigger,SplitText,ScrambleTextPlugin);

  // 1. Rolagem suave
  var lenis=null;
  if(!reduce&&window.Lenis){
    lenis=new Lenis({duration:1.15,smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function(a){
      a.addEventListener('click',function(e){
        var id=a.getAttribute('href');if(id.length<2)return;
        var el=document.querySelector(id);if(!el)return;
        e.preventDefault();lenis.scrollTo(el,{offset:-20});
        var m=document.getElementById('menu');if(m)m.classList.remove('open');
      });
    });
  }

  // 4. Números que embaralham até o valor certo
  document.querySelectorAll('[data-scramble]').forEach(function(el){
    var final=el.dataset.scramble;
    if(reduce){el.textContent=final;return;}
    ScrollTrigger.create({trigger:el,start:'top 88%',once:true,onEnter:function(){
      gsap.to(el,{duration:1.6,scrambleText:{text:final,chars:'0123456789',revealDelay:.5,speed:.4}});
    }});
  });

  // 4. Títulos subindo linha por linha (SplitText)
  function splitTitles(){
    document.querySelectorAll('[data-st]').forEach(function(el){
      el.classList.add('st-ready');
      if(reduce)return;
      SplitText.create(el,{type:'lines,words',mask:'lines',autoSplit:true,onSplit:function(self){
        return gsap.from(self.words,{yPercent:115,rotate:4,duration:1.1,ease:'expo.out',stagger:.06,
          scrollTrigger:{trigger:el,start:'top 88%',once:true}});
      }});
    });
  }
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(splitTitles);

  if(reduce)return;
  var mm=gsap.matchMedia();

  // 2. Foto do escritório: card → tela cheia
  mm.add('(min-width:0px)',function(){
    var tl=gsap.timeline({scrollTrigger:{trigger:'#xpand',start:'top top',end:'+=110%',scrub:.6,pin:true,anticipatePin:1}});
    tl.fromTo('#heroImg',{clipPath:'inset(6% 4% 6% 4% round 28px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'none'},0)
      .fromTo('#heroImg img',{scale:1.2},{scale:1,ease:'none'},0)
      .to('.xpand-cap b',{opacity:1,y:0,duration:.35,ease:'power2.out'},.55)
      .fromTo('.xpand-cap span',{y:20,opacity:0},{y:0,opacity:1,duration:.3,stagger:.05},.5);
    gsap.set('.xpand-cap b',{y:30});
  });

  // 3. Serviços: rolagem horizontal fixada (desktop)
  var track=document.getElementById('svcTrack'),now=document.getElementById('svcNow'),bar=document.getElementById('svcBar');
  var cards=track?track.querySelectorAll('.hcard'):[];
  mm.add('(min-width:901px)',function(){
    var dist=function(){return track.scrollWidth-window.innerWidth};
    gsap.to(track,{x:function(){return -dist()},ease:'none',
      scrollTrigger:{trigger:'.hsvc-pin',start:'top top',end:function(){return '+='+dist()},scrub:.8,pin:true,anticipatePin:1,invalidateOnRefresh:true,
        onUpdate:function(st){
          bar.style.width=(st.progress*100)+'%';
          var i=Math.min(cards.length,Math.max(1,Math.round(st.progress*(cards.length-1))+1));
          now.textContent=(i<10?'0':'')+i;
        }}});
    gsap.from(cards,{y:60,opacity:0,stagger:.06,duration:.9,ease:'expo.out',scrollTrigger:{trigger:'.hsvc',start:'top 70%',once:true}});
  });
  mm.add('(max-width:900px)',function(){
    function upd(){var max=track.scrollWidth-track.clientWidth;var p=max>0?track.scrollLeft/max:0;bar.style.width=(p*100)+'%';
      var i=Math.round(p*(cards.length-1))+1;now.textContent=(i<10?'0':'')+i;}
    track.addEventListener('scroll',upd,{passive:true});upd();
    return function(){track.removeEventListener('scroll',upd)};
  });

  window.addEventListener('load',function(){ScrollTrigger.refresh()});
})();
