/* Pest Guard Melbourne - small shared script.
   Enquiry forms send to the endpoint in data-endpoint if one is set (for example a Formspree URL).
   If no endpoint is set, the form opens the visitor's email app with the enquiry filled in,
   addressed to info@pestguardmelbourne.com.au. The page never says a message was sent
   unless the endpoint accepted it. */
(function () {
  'use strict';

  var EMAIL = 'info@pestguardmelbourne.com.au';
  var PHONE = '0401 042 325';

  document.querySelectorAll('form[data-quote]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = form.querySelector('.form-status');
      var endpoint = form.getAttribute('data-endpoint') || '';

      if (endpoint && endpoint.indexOf('REPLACE') === -1) {
        status.textContent = 'Sending your enquiry...';
        fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        }).then(function (response) {
          if (!response.ok) { throw new Error('send failed'); }
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'quote_form_submit' });
          form.reset();
          status.textContent = 'Thanks. We will reply with your written quote, usually within business hours.';
        }).catch(function () {
          status.textContent = 'We could not send your enquiry. Please call ' + PHONE + ' or email ' + EMAIL + '.';
        });
        return;
      }

      // No form service connected: open the visitor's email app with the details filled in.
      var data = new FormData(form);
      var lines = [];
      data.forEach(function (value, key) {
        if (key && value) { lines.push(key + ': ' + value); }
      });
      var subject = encodeURIComponent('Quote request from website');
      var body = encodeURIComponent(lines.join('\n'));
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'quote_form_submit' });
      status.textContent = 'Your email app should open with your enquiry. If it does not, email ' + EMAIL + ' or call ' + PHONE + '.';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
    });
  });
})();
