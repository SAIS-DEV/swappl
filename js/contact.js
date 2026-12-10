(function(){
  var ACCESS_KEY = 'dc82342d-2ff3-4103-89d3-1942f04e4b16';
  var ENDPOINT = 'https://api.web3forms.com/submit';

  /* ---- "Stay In The Loop" newsletter signup ---- */
  (function(){
    var news = document.getElementById('newsForm');
    if(!news) return;
    var input = news.querySelector('input[type="email"]');
    var trap = news.querySelector('input[name="botcheck"]');
    var btn = news.querySelector('button[type="submit"]');
    var status = document.getElementById('newsStatus');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function say(msg, kind){
      status.textContent = msg;
      status.className = 'news-status' + (kind ? ' is-' + kind : '');
    }

    // after a successful signup, typing a new address re-enables the button
    input.addEventListener('input', function(){
      if(btn.disabled && btn.textContent === 'Joined'){ btn.disabled = false; btn.textContent = 'Join'; say(''); }
    });

    news.addEventListener('submit', function(e){
      e.preventDefault();
      var email = input.value.trim();
      if(!EMAIL_RE.test(email)){
        say('Please enter a valid email address.', 'error');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      if(trap && trap.checked) return; // bot filled the hidden field

      btn.disabled = true;
      btn.textContent = 'Joining…';
      say('');

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: 'New newsletter signup: ' + email,
          from_name: 'SWAPPL Website',
          email: email,
          replyto: email,
          message: email + ' asked to join the "Stay In The Loop" list.',
          botcheck: ''
        })
      })
      .then(function(res){ return res.json().then(function(data){ return { ok: res.ok, data: data }; }); })
      .then(function(r){
        if(!(r.ok && r.data.success)) throw new Error(r.data && r.data.message);
        news.reset();
        btn.textContent = 'Joined';
        say("You're on the list. Thanks for joining!", 'ok');
      })
      .catch(function(err){
        btn.disabled = false;
        btn.textContent = 'Join';
        say('Something went wrong. Please try again in a moment.', 'error');
        if(err && err.message) console.error('newsletter:', err.message);
      });
    });
  })();

  var form = document.getElementById('ctaForm');
  if(!form) return;

  var button = form.querySelector('button[type="submit"]');
  var buttonHTML = button.innerHTML;
  var errorEl = document.createElement('div');
  errorEl.className = 'form-error';
  errorEl.setAttribute('role', 'alert');
  form.insertBefore(errorEl, form.querySelector('.form-success'));

  function setLoading(on){
    button.disabled = on;
    button.innerHTML = on ? 'Sending…' : buttonHTML;
  }

  function showError(msg){
    errorEl.textContent = msg;
    errorEl.style.display = msg ? 'block' : 'none';
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    showError('');

    var name = form.querySelector('#name').value.trim();
    var email = form.querySelector('#email').value.trim();
    var message = form.querySelector('#message').value.trim();

    if(!name || !email){
      showError('Please add your name and email.');
      return;
    }
    if(!ACCESS_KEY || ACCESS_KEY === 'YOUR_WEB3FORMS_ACCESS_KEY'){
      showError('Contact form is not configured yet.');
      console.warn('contact.js: set ACCESS_KEY to your Web3Forms access key.');
      return;
    }

    setLoading(true);

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: 'New project inquiry from ' + name,
        from_name: 'SWAPPL Website',
        name: name,
        email: email,
        replyto: email,
        message: message || '(no message)',
        botcheck: ''
      })
    })
    .then(function(res){ return res.json().then(function(data){ return { ok: res.ok, data: data }; }); })
    .then(function(r){
      if(r.ok && r.data.success){
        form.reset();
        form.classList.add('sent');
      } else {
        throw new Error(r.data && r.data.message);
      }
    })
    .catch(function(err){
      showError('Something went wrong sending your message. Please try again or email us directly.');
      if(err && err.message) console.error('contact.js:', err.message);
    })
    .then(function(){ setLoading(false); });
  });
})();
