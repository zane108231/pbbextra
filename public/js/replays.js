/* PBB Collab 3.0 Extra On-Demand — replay episode list.
   Playback runs through the main player + floating controls
   (window.PBBPlayReplay in app.js). The list refreshes
   periodically so newly uploaded episodes appear automatically. */
(function () {
  'use strict';

  const state = { episodes: [] };

  const listEl = document.getElementById('replay-list');
  if (!listEl) return;

  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const mm = String(m).padStart(2, '0');
    const ss = String(s).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function render() {
    if (!state.episodes.length) {
      listEl.innerHTML = '<p class="replay-empty">No episodes available right now.</p>';
      return;
    }
    listEl.innerHTML = state.episodes.map((ep, i) => `
      <button class="replay-card" type="button" data-ep="${ep.id}" ${ep.playable ? '' : 'disabled'}>
        <div class="replay-thumb">
          ${ep.image ? `<img src="${ep.image}" alt="" loading="lazy" onerror="this.remove()">` : ''}
          <span class="replay-play-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </span>
          <span class="replay-dur">${fmtDuration(ep.duration)}</span>
          <span class="replay-ep-num">EP ${i + 1}</span>
        </div>
        <div class="replay-meta">
          <strong class="replay-name">${escapeHtml(ep.title)}</strong>
          <span class="replay-sub">${escapeHtml(ep.label)}</span>
        </div>
      </button>`).join('');

    listEl.querySelectorAll('.replay-card').forEach((card) => {
      card.addEventListener('click', () => {
        const ep = state.episodes.find((e) => e.id === card.dataset.ep);
        if (ep && window.PBBPlayReplay) window.PBBPlayReplay(ep);
      });
    });
  }

  function load() {
    fetch('/api/replays', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const eps = d.episodes || [];
        // Only re-render when the list actually changed
        if (JSON.stringify(eps) !== JSON.stringify(state.episodes)) {
          state.episodes = eps;
          render();
        }
      })
      .catch(() => {
        if (!state.episodes.length) {
          listEl.innerHTML = '<p class="replay-empty">Replays are unavailable right now.</p>';
        }
      });
  }

  load();
  // Poll for newly uploaded episodes — iWant adds a new one roughly daily
  setInterval(load, 60_000);
})();
