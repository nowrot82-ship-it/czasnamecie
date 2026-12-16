const items = [
  [
    'Zapisy online',
    'Wygodne zgłoszenia zawodników.',
    'M8 5H5v16h14V5h-3 M8 3h8v4H8z M8 11h8 M8 15h8',
    'kontakt.html'
  ],
  [
    'Pomiar czasu',
    'Sprzęt i obsługa techniczna.',
    'M12 7a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M9 2h6 M12 2v5 M12 11v5 M18 7l2-2',
    'pomiar.html'
  ],
  [
    'Wyniki LIVE',
    'Aktualne klasyfikacje online.',
    'M3 4h18v13H3z M8 21h8 M12 17v4 M10 8l5 3-5 3z',
    'wyniki.html'
  ],
  [
    'LIVE TV',
    'Wyniki na dużych ekranach.',
    'M12 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4 M7 6a8 8 0 0 0 0 12 M17 6a8 8 0 0 1 0 12 M4 3a12 12 0 0 0 0 18 M20 3a12 12 0 0 1 0 18',
    'kontakt.html'
  ]
];

if (document.querySelector('#tiles')) {
  document.querySelector('#tiles').innerHTML = items.map(
    ([t, d, p, h]) => `
      <a class="tile" href="${h}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="${p}"/>
        </svg>
        <strong>${t}</strong>
        <p>${d}</p>
        <span class="arrow">↗</span>
      </a>
    `
  ).join('');
}

const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');

if (menu && nav) {
  menu.addEventListener('click', () => {
    menu.setAttribute(
      'aria-expanded',
      String(nav.classList.toggle('open'))
    );
  });

  nav.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  });
}
