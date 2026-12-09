(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;

  /* nav scroll state */
  var nav = document.getElementById('nav');
  function onScroll(){ if(window.scrollY > 40){ nav.classList.add('scrolled'); } else { nav.classList.remove('scrolled'); } }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* generic reveal on scroll */
  var revealEls = document.querySelectorAll('.reveal, .stagger');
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

  /* forms (contact form handled in contact.js) */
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