// The Dark mode switch. Until it is used, the page follows the system theme.
{
  const root = document.documentElement, button = document.getElementById('mode');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('mode'); } catch { return null; } };
  let chosen = Boolean(saved());

  function show(mode) {
    root.dataset.mode = mode;
    button.setAttribute('aria-checked', mode === 'dark');
  }
  button.addEventListener('click', () => {
    chosen = true;
    show(root.dataset.mode === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('mode', root.dataset.mode); } catch {}
  });
  system.addEventListener('change', () => { if (!chosen) show(system.matches ? 'dark' : 'light'); });
  show(root.dataset.mode);
}
