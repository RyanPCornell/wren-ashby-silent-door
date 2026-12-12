// Entry point. The story starts with the Prologue; #ch1 is Chapter 1, #hall opens the Hall of Echoes preview.
// Each part runs on a fresh page so an iPad only ever holds one set of rooms in memory.
if (location.hash === '#hall') await import('./hallScene.js?v=16');
else if (location.hash === '#ch6') await import('./ch6.js?v=10');
else if (location.hash === '#ch7') await import('./ch7.js?v=9');
else if (location.hash === '#ch8') await import('./ch8.js?v=18');
else if (location.hash === '#ending') await import('./ending.js?v=3');
else if (location.hash === '#home') await import('./home.js?v=8');
else if (location.hash === '#ch5') await import('./ch5.js?v=11');
else if (location.hash === '#ch4') await import('./ch4.js?v=13');
else if (location.hash === '#ch3') await import('./ch3.js?v=17');
else if (location.hash === '#ch2') await import('./ch2.js?v=19');
else if (location.hash === '#ch1') await import('./ch1.js?v=13');
else await import('./prologue.js?v=8');
addEventListener('hashchange', () => location.reload());
