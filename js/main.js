// Entry point. The story starts with the Prologue; #ch1 is Chapter 1, #hall opens the Hall of Echoes preview.
// Each part runs on a fresh page so an iPad only ever holds one set of rooms in memory.
const menu = await import('./menu.js?v=13');   // first: it sets up sound-effect volume before any page makes a sound
if (location.hash === '#hall') await import('./hallScene.js?v=36');
else if (location.hash === '#ch6') await import('./ch6.js?v=30');
else if (location.hash === '#ch7') await import('./ch7.js?v=29');
else if (location.hash === '#ch8') await import('./ch8.js?v=38');
else if (location.hash === '#ending') await import('./ending.js?v=23');
else if (location.hash === '#home') await import('./home.js?v=28');
else if (location.hash === '#ch5') await import('./ch5.js?v=31');
else if (location.hash === '#ch4') await import('./ch4.js?v=33');
else if (location.hash === '#ch3') await import('./ch3.js?v=37');
else if (location.hash === '#ch2') await import('./ch2.js?v=39');
else if (location.hash === '#ch1') await import('./ch1.js?v=33');
else await import('./prologue.js?v=30');
menu.ready();
addEventListener('hashchange', () => location.reload());
