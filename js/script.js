(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;

  /* nav scroll state */
  var nav = document.getElementById('nav');
  function onScroll(){ if(window.scrollY > 40){ nav.classList.add('scrolled'); } else { nav.classList.remove('scrolled'); } }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* cursor glow */
  if(canHover && !reduceMotion){
    var glow = document.getElementById('cursorGlow');
    document.body.classList.add('has-hover');
    window.addEventListener('mousemove', function(e){
      glow.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
    }, {passive:true});
  }

  /* generic reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal');
  var revealObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){ entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(function(el){ revealObserver.observe(el); });

  function debounce(fn, wait){ var t; return function(){ clearTimeout(t); t = setTimeout(fn, wait); }; }

  /* roadmap hover/click reveal */
  var rsteps = Array.prototype.slice.call(document.querySelectorAll('.rstep'));
  rsteps.forEach(function(step){
    step.addEventListener('click', function(){
      rsteps.forEach(function(s){ s.classList.remove('active'); });
      step.classList.add('active');
    });
    if(canHover){
      step.addEventListener('mouseenter', function(){
        rsteps.forEach(function(s){ s.classList.remove('active'); });
        step.classList.add('active');
      });
    }
  });

  /* process thread: node positions */
  var journey = document.querySelector('.process-section');
  var stages = Array.prototype.slice.call(document.querySelectorAll('.stage'));
  var nodes = Array.prototype.slice.call(document.querySelectorAll('.thread-node'));
  function positionNodes(){
    stages.forEach(function(stage, i){
      var top = stage.offsetTop + stage.offsetHeight / 2;
      if(nodes[i]) nodes[i].style.top = top + 'px';
    });
  }
  positionNodes();
  window.addEventListener('resize', debounce(positionNodes, 150));
  window.addEventListener('load', positionNodes);

  var threadFill = document.getElementById('threadFill');
  function updateThreadFill(){
    var rect = journey.getBoundingClientRect();
    var vh = window.innerHeight;
    var progress = (vh * 0.75 - rect.top) / (rect.height + vh * 0.4);
    progress = Math.max(0, Math.min(1, progress));
    threadFill.style.height = (progress * 100) + '%';
  }
  var ticking = false;
  window.addEventListener('scroll', function(){
    if(!ticking){ requestAnimationFrame(function(){ updateThreadFill(); ticking = false; }); ticking = true; }
  }, {passive:true});
  updateThreadFill();

  var stageObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      var idx = stages.indexOf(entry.target);
      if(entry.isIntersecting){ entry.target.classList.add('in-view'); if(nodes[idx]) nodes[idx].classList.add('is-lit'); }
    });
  }, { threshold: 0.4 });
  stages.forEach(function(s){ stageObserver.observe(s); });

  /* case card tilt */
  if(canHover && !reduceMotion){
    document.querySelectorAll('.case-card').forEach(function(card){
      card.addEventListener('mousemove', function(e){
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(800px) rotateY(' + (x*5) + 'deg) rotateX(' + (-y*5) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function(){ card.style.transform = 'perspective(800px) rotateY(0) rotateX(0) translateY(0)'; });
    });
  }

  /* orbit builder (radial nodes) */
  function buildOrbit(containerId, items, radius){
    var container = document.getElementById(containerId);
    if(!container) return;
    items.forEach(function(item, i){
      var angle = (i / items.length) * Math.PI * 2 - Math.PI/2;
      var x = 50 + radius * Math.cos(angle);
      var y = 50 + radius * Math.sin(angle);
      var node = document.createElement('div');
      node.className = 'onode glass';
      node.style.left = x + '%';
      node.style.top = y + '%';
      node.innerHTML = item.label + '<span class="onode-tip">' + item.tip + '</span>';
      container.appendChild(node);
    });
  }
  buildOrbit('orbitIndustries', [
    {label:'Healthcare', tip:'Patient records, scheduling, telehealth'},
    {label:'Retail', tip:'Inventory, POS, personalization'},
    {label:'Education', tip:'LMS, student records, admissions'},
    {label:'Construction', tip:'Project tracking, resource planning'},
    {label:'Manufacturing', tip:'Production monitoring, IoT dashboards'},
    {label:'Finance', tip:'Reporting, compliance, treasury tools'},
    {label:'Government', tip:'Citizen services, internal systems'},
    {label:'Startups', tip:'MVPs built to prove the model fast'},
    {label:'Logistics', tip:'Routing, fleet, warehouse systems'},
    {label:'Hospitality', tip:'Booking, guest experience, operations'}
  ], 40);
  buildOrbit('orbitTech', [
    {label:'Frontend', tip:'React, Vue, Next.js'},
    {label:'Backend', tip:'Node, Django, Go'},
    {label:'Cloud', tip:'AWS, GCP, Azure'},
    {label:'Databases', tip:'PostgreSQL, MongoDB, Redis'},
    {label:'AI', tip:'LLM integration, ML pipelines'},
    {label:'Mobile', tip:'React Native, Swift, Kotlin'},
    {label:'DevOps', tip:'CI/CD, containers, monitoring'},
    {label:'Automation', tip:'Workflow engines, integrations'}
  ], 40);

  /* testimonial rotator */
  var testiCards = Array.prototype.slice.call(document.querySelectorAll('.testi-card'));
  var dotsWrap = document.getElementById('testiDots');
  var current = 0;
  testiCards.forEach(function(_, i){
    var b = document.createElement('button');
    if(i===0) b.classList.add('active');
    b.addEventListener('click', function(){ goTo(i); });
    dotsWrap.appendChild(b);
  });
  var dots = Array.prototype.slice.call(dotsWrap.children);
  function goTo(i){
    testiCards[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = i;
    testiCards[current].classList.add('active');
    dots[current].classList.add('active');
  }
  var testiInterval = setInterval(function(){ goTo((current+1) % testiCards.length); }, 6000);
  var rotator = document.getElementById('testiRotator');
  rotator.addEventListener('mouseenter', function(){ clearInterval(testiInterval); });
  rotator.addEventListener('mouseleave', function(){ testiInterval = setInterval(function(){ goTo((current+1) % testiCards.length); }, 6000); });

  /* continuum ticker */
  var continuumItems = ['Support','Maintenance','Feature Expansion','Scaling','Dedicated Resources','Continuous Innovation'];
  var track = document.getElementById('tickerTrack');
  var html = '';
  for(var loop=0; loop<2; loop++){
    continuumItems.forEach(function(item){
      html += '<span class="ticker-item"><span class="dot"></span>' + item + '</span>';
    });
  }
  track.innerHTML = html;

  /* hero canvas particle network */
  var canvas = document.getElementById('heroCanvas');
  var ctx = canvas.getContext('2d');
  var particles = [];
  var animId;
  function sizeCanvas(){ var hero = document.querySelector('.hero'); canvas.width = hero.offsetWidth; canvas.height = hero.offsetHeight; }
  function initParticles(){
    particles = [];
    var count = Math.min(46, Math.floor(canvas.width / 30));
    for(var i=0;i<count;i++){
      particles.push({ x: Math.random()*canvas.width, y: Math.random()*canvas.height, vx: (Math.random()-0.5)*0.25, vy: (Math.random()-0.5)*0.25, r: Math.random()*1.6+0.6 });
    }
  }
  function drawFrame(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(var i=0;i<particles.length;i++){
      var p = particles[i]; p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>canvas.width) p.vx*=-1;
      if(p.y<0||p.y>canvas.height) p.vy*=-1;
    }
    for(var i=0;i<particles.length;i++){
      for(var j=i+1;j<particles.length;j++){
        var a = particles[i], b = particles[j];
        var dx = a.x-b.x, dy = a.y-b.y;
        var dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 130){
          ctx.strokeStyle = 'rgba(59,130,246,' + (0.15 * (1-dist/130)) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }
    for(var i=0;i<particles.length;i++){
      var p = particles[i];
      ctx.fillStyle = 'rgba(6,182,212,0.6)';
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    }
    animId = requestAnimationFrame(drawFrame);
  }
  sizeCanvas(); initParticles();
  if(!reduceMotion){ drawFrame(); } else { drawFrame(); cancelAnimationFrame(animId); }
  window.addEventListener('resize', debounce(function(){ sizeCanvas(); initParticles(); }, 200));

  /* count-up */
  function animateCount(el){
    var text = el.textContent.trim();
    var match = text.match(/^(\d+)/);
    if(!match) return;
    var target = parseInt(match[1], 10);
    var suffix = text.slice(match[1].length);
    if(reduceMotion) return;
    var dur = 1100; var startTime = null;
    function step(ts){
      if(!startTime) startTime = ts;
      var progress = Math.min(1, (ts-startTime)/dur);
      var eased = 1 - Math.pow(1-progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if(progress < 1) requestAnimationFrame(step); else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }
  var countEls = document.querySelectorAll('.hstat b');
  var countObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){ if(entry.isIntersecting){ animateCount(entry.target); countObserver.unobserve(entry.target); } });
  }, { threshold: 0.6 });
  countEls.forEach(function(el){ countObserver.observe(el); });

  /* chain in-view */
  var chainObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){ if(entry.isIntersecting){ entry.target.classList.add('in-view'); } });
  }, { threshold: 0.5 });
  document.querySelectorAll('.clink').forEach(function(el){ chainObserver.observe(el); });

  /* forms (demo) */
  document.getElementById('ctaForm').addEventListener('submit', function(e){ e.preventDefault(); this.classList.add('sent'); });
  document.getElementById('newsForm').addEventListener('submit', function(e){
    e.preventDefault();
    var btn = this.querySelector('button');
    btn.textContent = 'Joined';
  });

  /* mobile nav toggle */
  var navToggle = document.getElementById('navToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  function closeMenu(){
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }
  function toggleMenu(){
    var isOpen = mobileMenu.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }
  navToggle.addEventListener('click', toggleMenu);
  mobileMenu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
  window.addEventListener('resize', debounce(function(){ if(window.innerWidth > 900) closeMenu(); }, 150));

})();