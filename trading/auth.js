/* BioMed TradeAI guest-entry mode.
   Login gate disabled at the user's request so the dashboard opens directly.
   Trading data remains local to this browser until secure account login is restored. */
(() => {
  const shell = document.querySelector('.shell');
  if (!shell) return;
  shell.style.display = '';
  const tools = document.querySelector('.tools');
  if (tools) {
    const badge = document.createElement('span');
    badge.className = 'mode';
    badge.textContent = 'GUEST MODE · LOCAL DATA';
    tools.appendChild(badge);
  }
  const status = document.querySelector('.market-status');
  if (status) {
    const small = status.querySelector('small');
    if (small) small.textContent = 'Guest mode · Paper trading only';
  }
  // No Supabase sign-in, cloud writes, or broker orders are performed in guest mode.
  if (typeof window.render === 'function') window.render('Overview');
})();
