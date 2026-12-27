// Run this file in the context of an authenticated https://mail.google.com tab.
// Usage:
//   await window.gmailReader.list({ query: 'is:unread', max: 10 })
//   await window.gmailReader.read({ index: 0 })
(() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const visibleRows = () =>
    [...document.querySelectorAll('tr.zA')].filter((r) => r.offsetParent !== null);

  window.gmailReader = {
    async list({ query = '', max = 10 } = {}) {
      const targetHash = query ? '#search/' + encodeURIComponent(query) : '#inbox';
      if (location.hash !== targetHash) {
        location.hash = targetHash;
        await sleep(3000);
      }
      let rows = visibleRows();
      for (let i = 0; i < 10 && rows.length === 0; i++) {
        await sleep(1000);
        rows = visibleRows();
      }
      const items = rows.slice(0, Math.min(Number(max) || 10, 50)).map((r, i) => {
        const senderEl = r.querySelector('.zF');
        const dateEl = [...r.querySelectorAll('span[title]')].find((s) =>
          /\d/.test(s.getAttribute('title') || '')
        );
        return {
          index: i,
          from: senderEl ? senderEl.getAttribute('name') || senderEl.innerText.trim() : '',
          subject: (r.querySelector('.bqe')?.innerText || '').trim(),
          snippet: (r.querySelector('.y2')?.innerText || '').replace(/^\s*-\s*/, '').trim(),
          date: dateEl ? dateEl.getAttribute('title') : (r.querySelector('.bq3')?.innerText || '').trim(),
          unread: r.classList.contains('zE'),
        };
      });
      return { mode: 'list', count: items.length, items };
    },

    async read({ index = 0 } = {}) {
      const idx = Number(index) || 0;
      let rows = visibleRows();
      if (!rows.length) {
        location.hash = '#inbox';
        await sleep(2500);
        rows = visibleRows();
      }
      if (idx >= rows.length) return { error: 'Message not found', visibleCount: rows.length };

      const row = rows[idx];
      (row.querySelector('.y6') || row).click();
      let bodyEl = null;
      for (let i = 0; i < 20; i++) {
        await sleep(500);
        const els = [...document.querySelectorAll('.a3s.aiL, .a3s')].filter(
          (e) => e.offsetParent !== null && e.innerText.trim()
        );
        if (document.querySelector('h2.hP') && els.length) {
          bodyEl = els[els.length - 1];
          break;
        }
      }
      const fromEl = document.querySelector('.gD');
      return {
        mode: 'read',
        subject: (document.querySelector('h2.hP')?.innerText || '').trim(),
        fromEmail: fromEl?.getAttribute('email') || '',
        fromName: fromEl?.innerText?.trim() || '',
        date: document.querySelector('.g3')?.getAttribute('title') || '',
        body: (bodyEl?.innerText || '').slice(0, 15000),
      };
    },
  };
})();
