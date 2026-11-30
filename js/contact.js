/*
 * Contact form -> email
 *
 * Uses Web3Forms (https://web3forms.com) to deliver submissions to your inbox
 * without a backend.
 *   1. Go to https://web3forms.com, enter the email that should receive messages.
 *   2. Paste the access key you receive below.
 */
(function(){
  var ACCESS_KEY = 'dc82342d-2ff3-4103-89d3-1942f04e4b16';
  var ENDPOINT = 'https://api.web3forms.com/submit';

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
