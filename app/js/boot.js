// Ultra-lean zero-FOUC bootstrap: loads main stylesheet, then mounts the modular Tallymark app.
function loadStylesheet(href) {
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  });
}

async function startTallymark() {
  await loadStylesheet('styles/main.css');
  const app = await import('./app.js');
  app.mountTallymarkApp();
}

startTallymark();
