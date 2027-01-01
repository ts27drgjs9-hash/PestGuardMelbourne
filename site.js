/* Pest Guard Melbourne - small shared script.
   Quote forms send through FormSubmit (formsubmit.co), which emails each enquiry to TO.
   Email addresses are stored encoded (reversed, then base64) so scrapers can't read them;
   em() decodes them in the browser. The quote_form_submit event (used for the Google Ads
   conversion) is pushed only after FormSubmit confirms it received the enquiry. */
function em(s) { return atob(s).split('').reverse().join(''); }
(function () {
  'use strict';

  var EMAIL = em('dWEubW9jLmVucnVvYmxlbWRyYXVndHNlcEBvZm5p');
  var PHONE = '0401 042 325';
  var TO = em('bW9jLm9vaGF5QG5haGt6b29tZWs=');
  var SUBJECT = 'New quote request from Pest Guard';

  document.querySelectorAll('[data-em]').forEach(function (a) { a.setAttribute('href', 'mailto:' + em(a.getAttribute('data-em'))); });
  document.querySelectorAll('[data-emt]').forEach(function (s) { s.textContent = em(s.getAttribute('data-emt')); });

  document.querySelectorAll('form[data-quote]').forEach(function (form) {
    var sending = false;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) { return; }
      var status = form.querySelector('.form-status');
      var button = form.querySelector('button[type="submit"]');
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      if (data.get('_honey')) { return; } // hidden spam trap was filled in
      var fields = {};
      data.forEach(function (value, key) {
        if (key === '_honey' || !value) { return; }
        fields[key] = value;
      });
      fields._subject = SUBJECT;
      fields._template = 'table';
      fields._captcha = 'false';
      fields.page = window.location.pathname;
      if (fields.email) { fields._replyto = fields.email; }

      sending = true;
      if (button) { button.disabled = true; }
      status.textContent = 'Sending your enquiry...';
      fetch('https://formsubmit.co/ajax/' + TO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(fields)
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (json) {
          if (!response.ok || String(json.success) !== 'true') { throw new Error('send failed'); }
        });
      }).then(function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'quote_form_submit', page_path: window.location.pathname });
        form.reset();
        status.textContent = 'Thanks, your enquiry has been sent. We will reply with your written quote, usually within business hours.';
      }).catch(function () {
        status.textContent = 'We could not send your enquiry. Please call ' + PHONE + ' or email ' + EMAIL + '.';
      }).then(function () {
        sending = false;
        if (button) { button.disabled = false; }
      });
    });
  });
})();


