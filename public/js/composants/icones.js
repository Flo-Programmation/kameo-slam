// Icônes dessinées pour l'appli. Les pleines prennent la couleur du texte (currentColor).
const svg = (contenu, vue = '0 0 24 24') => `<svg class="ico" viewBox="${vue}" aria-hidden="true">${contenu}</svg>`;
const trait = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

export const ICONES = {
  // types de défi sur le parcours
  sql: svg('<path fill="currentColor" d="M12 2c4.700 0 8 1.500 8 3.500S16.700 9 12 9 4 7.500 4 5.500 7.300 2 12 2zM4 8.600c1.700 1.300 4.700 2 8 2s6.300-.7 8-2V12c0 2-3.300 3.500-8 3.500S4 14 4 12zM4 15.100c1.700 1.300 4.700 2 8 2s6.300-.7 8-2v3.400c0 2-3.300 3.500-8 3.500s-8-1.500-8-3.500z"/>'),
  js: svg(trait('M8 6l-5 6 5 6M16 6l5 6-5 6')),
  code: svg(trait('M8 6l-5 6 5 6M16 6l5 6-5 6')),
  talk: svg('<path fill="currentColor" d="M6 3h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-5l-5 5v-5H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/>'),
  pick: svg('<circle cx="10.500" cy="10.500" r="6.500" fill="none" stroke="currentColor" stroke-width="3.400"/><path d="M15.500 15.500L21 21" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>'),
  ordre: svg('<path d="M10 6h11M10 12h11M10 18h11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="4.500" cy="6" r="2" fill="currentColor"/><circle cx="4.500" cy="12" r="2" fill="currentColor"/><circle cx="4.500" cy="18" r="2" fill="currentColor"/>'),
  paires: svg('<path d="M10 14a4.500 4.500 0 0 0 6.400 0l3.200-3.200a4.500 4.500 0 0 0-6.400-6.400L12 5.600M14 10a4.500 4.500 0 0 0-6.400 0l-3.200 3.200a4.500 4.500 0 0 0 6.400 6.400l1.200-1.200" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  trous: svg('<path fill="currentColor" d="M9 3.500h-4A2.500 2.500 0 0 0 2.500 6v4h1.200a2.300 2.300 0 0 1 0 4.600H2.500V18A2.500 2.500 0 0 0 5 20.500h4v-1.200a2.300 2.300 0 0 1 4.600 0v1.200H17a2.500 2.500 0 0 0 2.500-2.500v-3.400h.6a2.300 2.300 0 0 0 0-4.600h-.6V6A2.500 2.500 0 0 0 17 3.500h-3.400v.6a2.300 2.300 0 0 1-4.600 0z"/>'),
  // blocs du cours
  signet: svg('<path fill="currentColor" d="M7 2h10a2.500 2.500 0 0 1 2.500 2.500V22L12 17l-7.500 5V4.500A2.500 2.500 0 0 1 7 2z"/>'),
  ampoule: svg('<path fill="#FFC857" stroke="#D19A2E" stroke-width="1.400" d="M12 2a7 7 0 0 1 4 12.700c-.7.600-1 1.300-1 2.300H9c0-1-.3-1.700-1-2.300A7 7 0 0 1 12 2z"/><path d="M9.500 20h5M10.500 22.500h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  valise: svg('<path d="M9 7V5a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 5v2" fill="none" stroke="currentColor" stroke-width="2.400"/><rect x="2.500" y="7" width="19" height="14" rx="3.500" fill="currentColor"/><path d="M2.500 13h19" stroke="#fff" stroke-width="1.800"/>'),
  alerte: svg('<path fill="currentColor" d="M10 3.300a2.300 2.300 0 0 1 4 0l8 14.200a2.300 2.300 0 0 1-2 3.500H4a2.300 2.300 0 0 1-2-3.500z"/><path d="M12 8.500v5M12 17v.1" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>'),
  // interface
  fleche: svg(trait('M12 19V6M6 11l6-6 6 6')),
  lien: svg(trait('M14 4h6v6M20 4l-9 9M18 14v5H5V6h5')),
  joker: svg('<path fill="#5CC3FF" stroke="#2A86BE" stroke-width="1.200" d="M12 1.800l8.500 3.200v6c0 5.500-3.600 9-8.500 11.200C7.100 20 3.500 16.500 3.500 11V5z"/><path d="M12 7v9M8.200 9.200l7.600 4.600M15.800 9.200l-7.600 4.600" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>'),
  coupe: svg('<path fill="none" stroke="#D19A2E" stroke-width="2" d="M6 5H3c0 4 1.500 6 4 6M18 5h3c0 4-1.500 6-4 6"/><path fill="#FFC857" d="M6 3h12v6c0 4-2.500 6.500-6 6.500S6 13 6 9z"/><path fill="#D19A2E" d="M10.800 15h2.400v3h-2.400z"/><rect x="7.500" y="18" width="9" height="3.500" rx="1.200" fill="#8A5A3C"/>'),
  verrou: svg('<path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="5" y="10.500" width="14" height="10.500" rx="3" fill="currentColor"/>'),
  coche: svg(trait('M5 13l4.500 4.500L19 7.500')),
  croix: svg(trait('M6 6l12 12M18 6L6 18')),
  cahier: svg('<path fill="currentColor" d="M7 2h11a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2v-1.500H3.500a1.300 1.300 0 0 1 0-2.600H5v-2.600H3.500a1.300 1.300 0 0 1 0-2.600H5V8.100H3.500a1.300 1.300 0 0 1 0-2.600H5V4a2 2 0 0 1 2-2z"/><path d="M10 8h7M10 12h7M10 16h4" stroke="var(--c,#6C55E0)" stroke-width="2" stroke-linecap="round"/>'),
  flamme: svg('<path fill="#F0782A" d="M12.500 1.500c.8 4 6.500 6.600 6.500 12.700A7 7 0 0 1 5 14.200c0-3 1.500-4.700 2.700-6.200.5 1.400 1.100 2 1.900 2.300 0-3.500.9-6.500 2.900-8.800z"/><path fill="#FFC857" d="M12 12c1.700 1.600 2.700 2.800 2.700 4.600a2.700 2.700 0 0 1-5.400 0C9.300 14.800 10.300 13.600 12 12z"/>'),
  eclair: svg('<path fill="#FFC857" stroke="#D19A2E" stroke-width="1.200" stroke-linejoin="round" d="M13.500 2L5 13.500h5.500L9.500 22 19 9.800h-6z"/>'),
  etoile: svg('<path fill="#6C55E0" d="M12 2l3 6.300 6.900.9-5 4.800 1.200 6.800L12 17.500l-6.100 3.300L7.100 14l-5-4.800 6.900-.9z"/>'),
  // barre de navigation
  parcours: svg('<path fill="#D9D0FF" d="M4 11l8-7 8 7v8a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 19z"/><path d="M2.500 12L12 3.500l9.500 8.500" fill="none" stroke="#6C55E0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path fill="#6C55E0" d="M9.500 21.500V16a2.500 2.500 0 0 1 5 0v5.500z"/>'),
  themes: svg('<rect x="3" y="3" width="8" height="8" rx="2.500" fill="#CF2E4C"/><rect x="13" y="3" width="8" height="8" rx="2.500" fill="#FFC857"/><rect x="3" y="13" width="8" height="8" rx="2.500" fill="#0E9A8C"/><rect x="13" y="13" width="8" height="8" rx="2.500" fill="#6C55E0"/>'),
  entrainer: svg('<circle cx="12" cy="12" r="10" fill="#0E9A8C"/><circle cx="12" cy="12" r="6.300" fill="#fff"/><circle cx="12" cy="12" r="3" fill="#CF2E4C"/>'),
  quetes: svg('<path fill="#F0782A" d="M5 2.500h2.600V22H5z"/><path fill="#FFC857" d="M7.600 3.500c4-2.500 7 2 12.400 0-1.600 3.400-1.600 5.600 0 9-5.400 2-8.400-2.500-12.400 0z"/>'),
  memo: svg('<rect x="3" y="6" width="13" height="16" rx="3" fill="#A99BFF" transform="rotate(-8 9 14)"/><rect x="8" y="2.500" width="13" height="16" rx="3" fill="#6C55E0"/><path d="M11.500 8h6M11.500 12h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
  profil: svg('<circle cx="12" cy="8" r="5" fill="#F0782A"/><path fill="#FFC857" d="M2.800 21.500c.6-5 4.400-7.500 9.200-7.500s8.600 2.500 9.200 7.500z"/>'),
};

export const coffre = ouvert => `<svg class="coffre" viewBox="0 0 80 74" aria-hidden="true">
<ellipse cx="40" cy="68" rx="34" ry="6" fill="#1B1F3B" opacity=".1"/>
${ouvert
    ? '<path d="M10 30L16 6h48l6 24z" fill="#4C38B0"/><path d="M16 28l4-17h40l4 17z" fill="#2B1F70"/><path d="M28 30l6-16 6 10 7-12 5 18z" fill="#FFC857"/>'
    : '<path d="M8 34V24A16 16 0 0 1 24 8h32a16 16 0 0 1 16 16v10z" fill="#8A76F0"/>'}
<rect x="8" y="32" width="64" height="34" rx="7" fill="#6C55E0"/><path d="M8 54h64v5a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z" fill="#4C38B0"/>
<path d="M18 32h9v34h-9zM53 32h9v34h-9z" fill="#FFC857"/><rect x="5" y="29" width="70" height="9" rx="4.500" fill="#FFDB8F"/><circle cx="40" cy="40" r="9" fill="#FFC857" stroke="#D19A2E" stroke-width="2.500"/><path d="M40 37v6" stroke="#7A5410" stroke-width="3" stroke-linecap="round"/></svg>`;
