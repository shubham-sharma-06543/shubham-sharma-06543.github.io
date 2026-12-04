(function () {
  function getSelectedFeatures() {
    return Array.from(document.querySelectorAll('input[name="brief-feature"]:checked')).map(function (el) {
      return el.value;
    });
  }

  function calculateEstimate(type, features) {
    let weeksMin = 1;
    let weeksMax = 2;
    if (type.includes('Full-Stack Web App') || type.includes('Desktop') || type.includes('Native Android')) {
      weeksMin += 1;
      weeksMax += 2;
    }
    if (features.length >= 3) {
      weeksMin += 1;
      weeksMax += 1;
    }
    if (features.length >= 5) {
      weeksMax += 1;
    }
    return weeksMin + '–' + weeksMax + ' weeks';
  }

  function buildBriefText() {
    const name = (document.getElementById('brief-name')?.value || '').trim() || 'A prospective client';
    const type = document.getElementById('brief-type')?.value || 'Website';
    const timeline = document.getElementById('brief-timeline')?.value || 'Flexible';
    const features = getSelectedFeatures();
    const estimate = calculateEstimate(type, features);
    const details = (document.getElementById('brief-details')?.value || '').trim() || 'Looking to discuss scope, timeline, and pricing.';

    return (
      'Hi Shubham,\n\n' +
      'Name / Organization: ' + name + '\n' +
      'Project Type: ' + type + '\n' +
      'Selected Scope: ' + (features.length ? features.join(', ') : 'Standard build') + '\n' +
      'Target Timeline: ' + timeline + ' (Est. ' + estimate + ')\n\n' +
      'Project Details:\n' + details + '\n\n' +
      'Sent from your portfolio.'
    );
  }

  function updateLinks() {
    const preview = document.getElementById('brief-preview');
    const emailBtn = document.getElementById('brief-email-btn');
    const tgBtn = document.getElementById('brief-tg-btn');
    const estEl = document.getElementById('brief-estimate');
    if (!preview) return;

    const type = document.getElementById('brief-type')?.value || 'Website';
    const features = getSelectedFeatures();
    const estimate = calculateEstimate(type, features);
    if (estEl) {
      estEl.textContent = 'Estimated delivery: ' + estimate + ' (' + features.length + ' module' + (features.length === 1 ? '' : 's') + ')';
    }

    const text = buildBriefText();
    preview.textContent = text;

    if (emailBtn) {
      emailBtn.href = 'mailto:shubham.ss06543@gmail.com?subject=' + encodeURIComponent('Project Inquiry: ' + type) + '&body=' + encodeURIComponent(text);
    }
    if (tgBtn) {
      tgBtn.href = 'https://t.me/shubham-sharma-06543';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('brief-builder');
    if (!form) return;

    form.addEventListener('input', updateLinks);
    form.addEventListener('change', updateLinks);
    updateLinks();

    const copyBtn = document.getElementById('brief-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const text = buildBriefText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            window.PortfolioApp?.showToast('Project brief copied! Paste it in Instagram DM, Telegram, or Email.');
          });
        }
      });
    }
  });
})();
