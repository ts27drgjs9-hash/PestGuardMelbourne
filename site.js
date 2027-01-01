/* Pest Guard Melbourne - small shared script.
   Quote forms: see quoteForms() at the top of this file.
   Email addresses are stored encoded (reversed, then base64) so scrapers can't read them;
   em() decodes them in the browser. The quote_form_submit event (used for the Google Ads
   conversion) is pushed only after Web3Forms confirms it received the enquiry. */
/* Paste your Web3Forms access key between the quotes below (the same key works on every site). */
var FORM_KEY = 'd93ed5fa-c3e8-4cdb-b6fa-906e7ef7a6a4';
/* Quote forms send through Web3Forms (api.web3forms.com) in the background, so the
   visitor never leaves the page. Enquiries go to the inbox that owns FORM_KEY.
   Until a key is pasted, or if a send fails, the visitor stays on the page: with no key
   the form opens their email app with the enquiry filled in, as before; a failed send shows
   the phone number. The Google Ads conversion (quote_form_submit) is pushed only after
   Web3Forms confirms it received the enquiry. */
function quoteForms(forms, opts) {
  function statusOf(form) { return form.querySelector('.form-status, .fstatus, #formStatus'); }
  forms.forEach(function (form) {
    var sending = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) { return; }
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var hp = form.querySelector('[name="_honey"]');
      if (hp && hp.value) { return; }
      var fields = {};
      var lines = [];
      new FormData(form).forEach(function (value, key) {
        if (!value || key.charAt(0) === '_') { return; }
        fields[key] = value;
        lines.push(key + ': ' + value);
      });
      var st = statusOf(form);
      var b = form.querySelector('button[type="submit"]');
      if (!opts.key || opts.key.indexOf('PASTE_') === 0) {
        // No form service key yet: open the email app with the enquiry, as the site did before.
        if (st) { st.textContent = 'Your email app should open with your enquiry ready. Press send there to finish, or call ' + opts.phone + '.'; }
        window.location.href = 'mailto:' + opts.fallback + '?subject=' + encodeURIComponent(opts.subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        return;
      }
      fields.access_key = opts.key;
      fields.subject = opts.subject;
      fields.from_name = opts.site + ' website';
      fields.page = location.pathname;
      sending = true;
      if (b) { b.disabled = true; }
      if (st) { st.textContent = 'Sending your enquiry...'; }
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(fields)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || j.success !== true) { throw new Error(j.message || ('error ' + r.status)); }
        });
      }).then(function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'quote_form_submit', page_path: location.pathname });
        form.reset();
        if (st) { st.textContent = 'Thanks, your enquiry has been sent. We will reply with your written quote, usually within business hours.'; }
      }).catch(function (err) {
        // The form service's reason is shown in brackets so a failed test can be diagnosed.
        var why = err && err.message ? ' (' + String(err.message).slice(0, 120) + ')' : '';
        if (st) { st.textContent = 'We could not send your enquiry just now. Please call ' + opts.phone + '.' + why; }
      }).then(function () {
        sending = false;
        if (b) { b.disabled = false; }
      });
    });
  });
}
function em(s) { return atob(s).split('').reverse().join(''); }
(function () {
  'use strict';

  var EMAIL = em('dWEubW9jLmVucnVvYmxlbWRyYXVndHNlcEBvZm5p');
  var PHONE = '0401 042 325';
  var SUBJECT = 'New quote request from Pest Guard';

  document.querySelectorAll('[data-em]').forEach(function (a) { a.setAttribute('href', 'mailto:' + em(a.getAttribute('data-em'))); });
  document.querySelectorAll('[data-emt]').forEach(function (s) { s.textContent = em(s.getAttribute('data-emt')); });

  quoteForms(document.querySelectorAll('form[data-quote]'), { key: FORM_KEY, subject: SUBJECT, site: 'Pest Guard', phone: PHONE, fallback: EMAIL });
})();


