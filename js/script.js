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

  /* forms: contact + newsletter are handled in contact.js */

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


  /* ---------- shared helpers for the dark feature bands ---------- */
  // Runs `onChange(live)` whenever a section enters/leaves the viewport or the tab is hidden/shown.
  function watchLive(section, onChange){
    var inView = false;
    function sync(){
      var live = inView && !document.hidden;
      section.classList.toggle('is-live', live);
      onChange(live);
    }
    new IntersectionObserver(function(entries){
      inView = entries[0].isIntersecting; sync();
    }, { rootMargin:'100px 0px' }).observe(section);
    document.addEventListener('visibilitychange', sync);
  }
  // Simple requestAnimationFrame loop that can be started and stopped.
  function makeLoop(tick){
    var running = false, id = 0, last = 0;
    function frame(now){
      if(!running) return;
      var dt = last ? Math.min(64, now - last) : 16;
      last = now;
      tick(dt, now);
      id = requestAnimationFrame(frame);
    }
    return {
      start:function(){ if(running) return; running = true; last = 0; id = requestAnimationFrame(frame); },
      stop:function(){ running = false; cancelAnimationFrame(id); }
    };
  }
  var LINE_ICONS = {
    heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    cart:'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    cap:'<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>',
    hardhat:'<path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2Z"/><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"/><path d="M4 15v-3a6 6 0 0 1 6-6"/><path d="M14 6a6 6 0 0 1 6 6v3"/>',
    gears:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12"/>',
    rocket:'<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    building:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>'
  };
  function lineIcon(name){
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + LINE_ICONS[name] + '</svg>';
  }

  /* ---------- WHERE WE WORK: orbit + detail panel ---------- */
  (function(){
    var section = document.getElementById('industries');
    var stage = document.getElementById('wwStage');
    if(!section || !stage) return;

    var INDUSTRIES = [
      { name:'Healthcare',    icon:'heart',    desc:'Patient records, scheduling, telehealth',   chips:['Patient records','Scheduling','Telehealth','CRM'],              proof:'Healthcare CRM · 70% faster appointment processing' },
      { name:'Retail',        icon:'cart',     desc:'Inventory, POS, personalization',           chips:['Inventory','POS systems','Personalization'],                   proof:null },
      { name:'Education',     icon:'cap',      desc:'LMS, student records, admissions',          chips:['LMS','Student records','Admissions'],                          proof:'12,000 students migrated to one system' },
      { name:'Construction',  icon:'hardhat',  desc:'Project tracking, resource planning',       chips:['Project tracking','Resource planning','Progress reporting'],   proof:null },
      { name:'Manufacturing', icon:'gears',    desc:'Production monitoring, IoT dashboards',     chips:['Production monitoring','IoT dashboards','Live alerts'],        proof:'Live monitoring across 12 lines' },
      { name:'Startups',      icon:'rocket',   desc:'MVPs built to prove the model fast',        chips:['MVPs','Rapid prototypes','Product validation'],                proof:null },
      { name:'Logistics',     icon:'truck',    desc:'Routing, fleet, warehouse systems',         chips:['Routing','Fleet management','Warehouse systems'],              proof:null },
      { name:'Real Estate',   icon:'building', desc:'Booking, guest experience, operations',     chips:['Booking','Guest experience','Operations'],                     proof:'Full sales cycle automated end to end' }
    ];
    var N = INDUSTRIES.length, STEP = Math.PI * 2 / N, FRONT = Math.PI / 2;
    var AUTO_MS = 4500, TWEEN_MS = 700, DRIFT = Math.PI * 2 / 90000, GLOBE_SPIN = Math.PI * 2 / 40000;
    function deg(d){ return d * Math.PI / 180; }
    // must match the <ellipse> elements in the markup (viewBox 0 0 100 100)
    var RINGS = [ { rx:.40, ry:.21, rot:deg(-12) }, { rx:.42, ry:.17, rot:deg(-4) }, { rx:.47, ry:.12, rot:deg(8) } ];
    var MAIN = RINGS[1];

    var canvas = document.getElementById('wwGlobe'), ctx = canvas.getContext('2d');
    var nodesWrap = document.getElementById('wwNodes'), partsWrap = document.getElementById('wwParticles');
    var list = document.getElementById('wwList'), panel = document.getElementById('wwPanel'), body = document.getElementById('wwPanelBody');
    var bar = document.getElementById('wwProgress'), barTrack = document.getElementById('wwProgressTrack');
    var visual = document.getElementById('wwVisual'), side = document.getElementById('wwSide');

    /* build nodes + list from the one data array */
    var nodeEls = [], tabEls = [];
    INDUSTRIES.forEach(function(d, i){
      var n = document.createElement('button');
      n.type = 'button'; n.className = 'ww-node'; n.id = 'wwNode' + i;
      n.setAttribute('role', 'tab'); n.setAttribute('aria-controls', 'wwPanel'); n.setAttribute('aria-label', d.name);
      n.innerHTML = lineIcon(d.icon);
      nodesWrap.appendChild(n); nodeEls.push(n);
      var t = document.createElement('button');
      t.type = 'button'; t.className = 'ww-tab'; t.id = 'wwTab' + i;
      t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', 'wwPanel');
      t.textContent = d.name;
      list.appendChild(t); tabEls.push(t);
    });
    var particles = [];
    for(var p = 0; p < 9; p++){
      var el = document.createElement('span'); el.className = 'ww-particle'; partsWrap.appendChild(el);
      particles.push({ el:el, ring:RINGS[p % 3], t:Math.random() * Math.PI * 2, speed:(0.5 + Math.random() * 0.7) * Math.PI * 2 / 30000 });
    }

    /* geometry */
    var S = 0, nodeSize = 72, lift = 30;
    function ringPoint(r, t){
      var x = r.rx * S * Math.cos(t), y = r.ry * S * Math.sin(t), c = Math.cos(r.rot), s = Math.sin(r.rot);
      return { x:S / 2 + x * c - y * s, y:S / 2 + x * s + y * c, d:(Math.sin(t) + 1) / 2 }; // d: 0 = back, 1 = front
    }
    function measure(){
      S = stage.clientWidth;
      nodeSize = nodeEls[0].offsetWidth || 72;
      lift = Math.round(S * 0.055);
      nodesWrap.style.setProperty('--lift', lift + 'px');
      var dpr = Math.min(window.devicePixelRatio || 1, 2), css = canvas.clientWidth;
      canvas.width = Math.round(css * dpr); canvas.height = Math.round(css * dpr);
    }

    /* dot-sphere globe */
    var PTS = [], M = 700, golden = Math.PI * (3 - Math.sqrt(5));
    for(var k = 0; k < M; k++){
      var yy = 1 - (k / (M - 1)) * 2, rr = Math.sqrt(1 - yy * yy), th = golden * k;
      PTS.push([Math.cos(th) * rr, yy, Math.sin(th) * rr]);
    }
    var globeAngle = 0.6, TILT = 0.38, cT = Math.cos(TILT), sT = Math.sin(TILT);
    // dot colour comes from the palette in styles.css (--secondary)
    var dotColor = getComputedStyle(document.documentElement).getPropertyValue('--secondary').trim() || '#356AE6';
    function drawGlobe(){
      var w = canvas.width, R = w / 2 - 2, c = w / 2, unit = w / 260;
      if(R <= 0) return; // canvas not laid out yet (e.g. hidden)
      ctx.clearRect(0, 0, w, w);
      ctx.globalAlpha = 0.25; ctx.strokeStyle = dotColor; ctx.lineWidth = unit;
      ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = dotColor;
      var cA = Math.cos(globeAngle), sA = Math.sin(globeAngle);
      for(var i = 0; i < M; i++){
        var P = PTS[i], x1 = P[0] * cA + P[2] * sA, z1 = -P[0] * sA + P[2] * cA;
        var y2 = P[1] * cT - z1 * sT, z2 = P[1] * sT + z1 * cT, depth = (z2 + 1) / 2;
        ctx.globalAlpha = 0.15 + 0.75 * depth;
        ctx.beginPath(); ctx.arc(c + x1 * R, c + y2 * R, (0.55 + 1.1 * depth) * unit, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    /* orbit state */
    var active = 0, phase = FRONT, tween = null, emph = [];
    for(var e = 0; e < N; e++) emph.push(e === 0 ? 1 : 0);
    function renderOrbit(dt){
      var ease = reduceMotion ? 1 : Math.min(1, dt / 120);
      for(var i = 0; i < N; i++){
        emph[i] += ((i === active ? 1 : 0) - emph[i]) * ease;
        var pt = ringPoint(MAIN, phase + i * STEP);
        var sc = (0.75 + 0.25 * pt.d) * (1 + 0.12 * emph[i]);
        var cx = pt.x, cy = pt.y - sc * (nodeSize / 2 + lift); // node floats above its anchor on the ring
        var el = nodeEls[i];
        el.style.transform = 'translate3d(' + (cx - nodeSize / 2).toFixed(1) + 'px,' + (cy - nodeSize / 2).toFixed(1) + 'px,0) scale(' + sc.toFixed(3) + ')';
        el.style.opacity = Math.max(0.35 + 0.65 * pt.d, emph[i]).toFixed(2);
        // globe sits at z-index 6: back half of the orbit passes behind it
        el.style.zIndex = pt.d < 0.5 ? 1 + Math.round(pt.d * 6) : 7 + Math.round((pt.d - 0.5) * 10);
      }
      for(var j = 0; j < particles.length; j++){
        var q = particles[j], pp = ringPoint(q.ring, q.t);
        q.el.style.transform = 'translate3d(' + pp.x.toFixed(1) + 'px,' + pp.y.toFixed(1) + 'px,0)';
        q.el.style.opacity = (0.2 + 0.7 * pp.d).toFixed(2);
      }
    }
    function easeInOut(k){ return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
    function wrapAngle(a){ a = (a + Math.PI) % (Math.PI * 2); if(a < 0) a += Math.PI * 2; return a - Math.PI; }

    /* autoplay: runs only while the section is live; pauses on hover/focus; stops for good on any click */
    var autoOn = !reduceMotion, hoverPause = false, focusPause = false, elapsed = 0;
    function stopAuto(){
      if(!autoOn) return;
      autoOn = false; barTrack.classList.add('is-stopped'); panel.setAttribute('aria-live', 'polite');
    }
    if(autoOn){ panel.setAttribute('aria-live', 'off'); } else { barTrack.classList.add('is-stopped'); }

    /* panel */
    function pad(n){ return (n < 10 ? '0' : '') + n; }
    function panelHTML(d, i){
      var chips = d.chips.map(function(c){ return '<span>' + c + '</span>'; }).join('');
      var proof = d.proof
        ? '<a class="ww-proof" href="#work"><span class="mono">Proof</span><span>' + d.proof + '&nbsp;<span class="ww-go" aria-hidden="true">&rarr;</span></span></a>'
        : '<a class="ww-proof" href="#contact"><span>Discuss your project&nbsp;<span class="ww-go" aria-hidden="true">&rarr;</span></span></a>';
      return '<span class="ww-count mono">' + pad(i + 1) + ' / ' + pad(N) + '</span>' +
        '<div class="ww-badge">' + lineIcon(d.icon) + '</div>' +
        '<h3>' + d.name + '</h3><p class="ww-desc">' + d.desc + '</p>' +
        '<span class="ww-label mono">What we build</span><div class="ptags">' + chips + '</div>' + proof;
    }
    var swapTimer = 0;
    function showPanel(i, instant){
      var html = panelHTML(INDUSTRIES[i], i);
      panel.setAttribute('aria-labelledby', 'wwTab' + i);
      clearTimeout(swapTimer);
      if(instant || reduceMotion){ body.innerHTML = html; body.classList.remove('is-out'); return; }
      body.classList.add('is-out');
      swapTimer = setTimeout(function(){ body.innerHTML = html; body.classList.remove('is-out'); }, 175);
    }

    function goTo(i, opts){
      opts = opts || {};
      i = (i + N) % N;
      if(opts.user) stopAuto();
      elapsed = 0;
      var changed = i !== active;
      active = i;
      for(var k = 0; k < N; k++){
        var on = k === i;
        nodeEls[k].classList.toggle('is-active', on);
        [nodeEls[k], tabEls[k]].forEach(function(el){ el.setAttribute('aria-selected', on ? 'true' : 'false'); el.tabIndex = on ? 0 : -1; });
      }
      if(changed || opts.instant) showPanel(i, opts.instant);
      if(window.innerWidth < 960 && opts.user && changed){
        tabEls[i].scrollIntoView({ block:'nearest', inline:'nearest', behavior:reduceMotion ? 'auto' : 'smooth' });
      }
      // ease the chosen node round to the front-centre
      var target = phase + wrapAngle(FRONT - i * STEP - phase);
      if(reduceMotion || opts.instant){ phase = target; tween = null; renderOrbit(16); }
      else { tween = { from:phase, to:target, start:performance.now() }; }
    }

    var loop = makeLoop(function(dt, now){
      if(tween){
        var k = Math.min(1, (now - tween.start) / TWEEN_MS);
        phase = tween.from + (tween.to - tween.from) * easeInOut(k);
        if(k >= 1) tween = null;
      } else {
        phase += DRIFT * dt;
      }
      for(var j = 0; j < particles.length; j++) particles[j].t += particles[j].speed * dt;
      globeAngle += GLOBE_SPIN * dt;
      drawGlobe();
      renderOrbit(dt);
      if(autoOn && !hoverPause && !focusPause){
        elapsed += dt;
        if(elapsed >= AUTO_MS){ goTo(active + 1); }
        bar.style.transform = 'scaleX(' + Math.min(1, elapsed / AUTO_MS).toFixed(3) + ')';
      }
    });
    function staticFrame(){ drawGlobe(); renderOrbit(16); }

    /* interaction */
    var lastMove = 0, hoverTimer = 0;
    stage.addEventListener('pointermove', function(){ lastMove = performance.now(); }, { passive:true });
    nodeEls.forEach(function(n, i){
      n.addEventListener('click', function(){ goTo(i, { user:true }); });
      // hover-to-activate only when the pointer is actually moving, so nodes sliding under a still cursor don't trigger it
      n.addEventListener('pointerenter', function(ev){
        if(ev.pointerType !== 'mouse' || tween || performance.now() - lastMove > 120) return;
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function(){ if(n.matches(':hover')) goTo(i); }, 180);
      });
    });
    tabEls.forEach(function(t, i){
      t.addEventListener('click', function(){ goTo(i, { user:true }); });
      if(canHover) t.addEventListener('mouseenter', function(){ goTo(i); });
    });
    function arrowKeys(group){
      return function(ev){
        var idx = group.indexOf(ev.target); if(idx < 0) return;
        var next = null;
        if(ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = idx + 1;
        else if(ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = idx - 1;
        else if(ev.key === 'Home') next = 0;
        else if(ev.key === 'End') next = N - 1;
        if(next === null) return;
        ev.preventDefault();
        goTo(next, { user:true });
        group[(next + N) % N].focus();
      };
    }
    nodesWrap.addEventListener('keydown', arrowKeys(nodeEls));
    list.addEventListener('keydown', arrowKeys(tabEls));
    document.getElementById('wwPrev').addEventListener('click', function(){ goTo(active - 1, { user:true }); });
    document.getElementById('wwNext').addEventListener('click', function(){ goTo(active + 1, { user:true }); });
    side.addEventListener('click', function(ev){ if(ev.target.closest('a, button')) stopAuto(); });
    [visual, side].forEach(function(el){
      el.addEventListener('pointerenter', function(ev){ if(ev.pointerType === 'mouse') hoverPause = true; });
      el.addEventListener('pointerleave', function(){ hoverPause = false; });
      el.addEventListener('focusin', function(){ focusPause = true; });
      el.addEventListener('focusout', function(ev){ if(!el.contains(ev.relatedTarget)) focusPause = false; });
    });

    /* sizing + lifecycle */
    measure();
    goTo(0, { instant:true });
    staticFrame();
    var onResize = debounce(function(){ measure(); staticFrame(); }, 120);
    if(window.ResizeObserver){ new ResizeObserver(onResize).observe(stage); } else { window.addEventListener('resize', onResize); }
    watchLive(section, function(live){ if(live && !reduceMotion) loop.start(); else loop.stop(); });
  })();

  /* ---------- UNDER THE HOOD: hub + connectors ---------- */
  (function(){
    var section = document.getElementById('stack');
    var uh = document.getElementById('uhStage');
    if(!section || !uh) return;
    var svg = document.getElementById('uhWires');
    var hubCore = document.getElementById('uhHubCore'), hubSub = document.getElementById('uhHubSub');
    var items = Array.prototype.slice.call(uh.querySelectorAll('.uh-item'));
    var desktop = window.matchMedia('(min-width: 960px)');
    var SVGNS = 'http://www.w3.org/2000/svg';
    var wires = [], packetsReady = false, activeIdx = -1;

    // one smooth cubic per node, from the node's hub-facing edge into the hub's rim
    function build(){
      svg.innerHTML = ''; wires = [];
      if(!desktop.matches) return;
      var box = uh.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + box.width.toFixed(1) + ' ' + box.height.toFixed(1));
      var hb = hubCore.getBoundingClientRect(), hr = hubCore.offsetWidth / 2;
      var hx = hb.left - box.left + hb.width / 2, hy = hb.top - box.top + hb.height / 2;
      items.forEach(function(item, i){
        var node = item.querySelector('.uh-node'), nb = node.getBoundingClientRect(), nr = node.offsetWidth / 2;
        var nx = nb.left - box.left + nb.width / 2, ny = nb.top - box.top + nb.height / 2;
        var dx = hx - nx, dy = hy - ny, dist = Math.sqrt(dx * dx + dy * dy), ux = dx / dist, uy = dy / dist;
        var sx = nx + (dx > 0 ? nr : -nr), sy = ny;
        var ex = hx - ux * hr, ey = hy - uy * hr;
        var d = 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) +
          ' C' + (sx + (ex - sx) * 0.55).toFixed(1) + ' ' + sy.toFixed(1) +
          ' ' + (ex - ux * 60).toFixed(1) + ' ' + (ey - uy * 60).toFixed(1) +
          ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
        var path = document.createElementNS(SVGNS, 'path');
        path.setAttribute('d', d); path.setAttribute('class', 'uh-wire' + (i === activeIdx ? ' is-active' : ''));
        path.style.setProperty('--i', i);
        svg.appendChild(path);
        var len = path.getTotalLength();
        path.style.setProperty('--len', len.toFixed(1) + 'px');
        var dot = document.createElementNS(SVGNS, 'circle');
        dot.setAttribute('r', '3'); dot.setAttribute('class', 'uh-packet'); dot.style.opacity = '0';
        svg.appendChild(dot);
        wires.push({ path:path, len:len, dot:dot, p:Math.random(), dur:3000 + Math.random() * 3000 });
      });
    }

    var loop = makeLoop(function(dt){
      if(!packetsReady) return;
      for(var i = 0; i < wires.length; i++){
        var w = wires[i];
        w.p += dt / (i === activeIdx ? w.dur / 2.5 : w.dur);
        if(w.p >= 1){ w.p -= 1; w.dur = 3000 + Math.random() * 3000; }
        var pt = w.path.getPointAtLength(w.p * w.len);
        w.dot.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
        w.dot.style.opacity = Math.sin(w.p * Math.PI).toFixed(2);
      }
    });

    function setActive(i){
      activeIdx = i;
      uh.classList.toggle('has-active', i >= 0);
      items.forEach(function(it, k){ it.classList.toggle('is-active', k === i); });
      wires.forEach(function(w, k){ w.path.classList.toggle('is-active', k === i); });
      hubSub.textContent = i >= 0 ? items[i].getAttribute('data-name') : '';
      hubCore.classList.toggle('show-sub', i >= 0);
    }
    items.forEach(function(item, i){
      item.addEventListener('mouseenter', function(){ setActive(i); });
      item.addEventListener('mouseleave', function(){ if(activeIdx === i) setActive(-1); });
      item.addEventListener('focusin', function(){ setActive(i); });
      item.addEventListener('focusout', function(){ if(activeIdx === i) setActive(-1); });
    });

    build();
    var rebuild = debounce(build, 150);
    window.addEventListener('resize', rebuild);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    window.addEventListener('load', build);

    var live = false;
    new IntersectionObserver(function(entries, obs){
      if(!entries[0].isIntersecting) return;
      uh.classList.add('in-view');
      obs.disconnect();
      // packets start once the connectors have drawn in
      setTimeout(function(){ packetsReady = true; }, reduceMotion ? 0 : 2200);
    }, { threshold:0.25 }).observe(uh);
    watchLive(section, function(isLive){
      live = isLive;
      if(live && !reduceMotion && desktop.matches) loop.start(); else loop.stop();
    });
    (desktop.addEventListener ? desktop.addEventListener.bind(desktop, 'change') : desktop.addListener.bind(desktop))(function(){
      build();
      if(live && !reduceMotion && desktop.matches) loop.start(); else loop.stop();
    });
  })();

})();