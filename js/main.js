// Entry point. The story starts with the Prologue; #ch1 is Chapter 1, #hall opens the Hall of Echoes preview.
// Each part runs on a fresh page so an iPad only ever holds one set of rooms in memory.
const menu = await import('./menu.js?v=5');   // first: it sets up sound-effect volume before any page makes a sound
if (location.hash === '#hall') await import('./hallScene.js?v=32');
else if (location.hash === '#ch6') await import('./ch6.js?v=26');
else if (location.hash === '#ch7') await import('./ch7.js?v=25');
else if (location.hash === '#ch8') await import('./ch8.js?v=34');
else if (location.hash === '#ending') await import('./ending.js?v=19');
else if (location.hash === '#home') await import('./home.js?v=24');
else if (location.hash === '#ch5') await import('./ch5.js?v=27');
else if (location.hash === '#ch4') await import('./ch4.js?v=29');
else if (location.hash === '#ch3') await import('./ch3.js?v=33');
else if (location.hash === '#ch2') await import('./ch2.js?v=35');
else if (location.hash === '#ch1') await import('./ch1.js?v=29');
else await import('./prologue.js?v=26');
menu.ready();
addEventListener('hashchange', () => location.reload());
