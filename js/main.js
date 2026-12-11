// Entry point. The story starts with the Prologue; index.html#hall opens the Hall of Echoes preview.
// Each part runs on a fresh page so an iPad only ever holds one set of rooms in memory.
if (location.hash === '#hall') await import('./hallScene.js?v=12');
else await import('./prologue.js?v=3');
addEventListener('hashchange', () => location.reload());
