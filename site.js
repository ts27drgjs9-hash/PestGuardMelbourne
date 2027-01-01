/* Pest Guard Melbourne - small shared script.
   Quote forms send through Web3Forms (api.web3forms.com), which emails each enquiry
   to the inbox that owns FORM_KEY. Put this site's Web3Forms access key in FORM_KEY.
   Until a key is set, the form opens the visitor's email app instead, as before.
   The quote_form_submit event (used for the Google Ads conversion) is pushed only
   after Web3Forms confirms it received the enquiry. */
(function () {
  'use strict';

  var EMAIL = 'info@pestguardmelbourne.com.au';
  var PHONE = '0401 042 325';
  var SITE = 'Pest Guard Melbourne';
  var FORM_KEY = 'PASTE_WEB3FORMS_ACCESS_KEY';
  var ENDPOINT = 'https://api.web3forms.com/submit';

  document.querySelectorAll('form[data-quote]').forEach(function (form) {
    var sending = false;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) { return; }
      var status = form.querySelector('.form-status');
      var button = form.querySelector('button[type="submit"]');
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      if (data.get('botcheck')) { return; } // hidden spam trap was ticked
      var fields = {};
      var lines = [];
      data.forEach(function (value, key) {
        if (key === 'botcheck' || !value) { return; }
        fields[key] = value;
        lines.push(key + ': ' + value);
      });

      if (!FORM_KEY || FORM_KEY.indexOf('PASTE_') === 0) {
        // No form service key yet: open the visitor's email app. No conversion is counted.
        status.textContent = 'Your email app should open with your enquiry. If it does not, email ' + EMAIL + ' or call ' + PHONE + '.';
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Quote request from website') + '&body=' + encodeURIComponent(lines.join('\n'));
        return;
      }

      fields.access_key = FORM_KEY;
      fields.subject = 'Quote request from the ' + SITE + ' website';
      fields.from_name = SITE + ' website';
      fields.page = window.location.pathname;

      sending = true;
      if (button) { button.disabled = true; }
      status.textContent = 'Sending your enquiry...';
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(fields)
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (json) {
          if (!response.ok || json.success === false) { throw new Error('send failed'); }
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

