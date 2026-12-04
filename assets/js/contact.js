(function () {
  function buildBriefText() {
    const name = (document.getElementById('brief-name')?.value || '').trim() || 'A prospective client';
    const type = document.getElementById('brief-type')?.value || 'Website';
    const timeline = document.getElementById('brief-timeline')?.value || 'Flexible';
    const details = (document.getElementById('brief-details')?.value || '').trim() || 'Looking to discuss scope, timeline, and pricing.';

    return (
      'Hi Shubham,\n\n' +
      'Name / Organization: ' + name + '\n' +
      'Project Type: ' + type + '\n' +
      'Target Timeline: ' + timeline + '\n\n' +
      'Project Details:\n' + details + '\n\n' +
      'Sent from your portfolio.'
    );
  }

  function updateLinks() {
    const preview = document.getElementById('brief-preview');
    const emailBtn = document.getElementById('brief-email-btn');
    const tgBtn = document.getElementById('brief-tg-btn');
    if (!preview) return;

    const text = buildBriefText();
    preview.textContent = text;

    const type = document.getElementById('brief-type')?.value || 'Website';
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
