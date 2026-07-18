// js/navigation.js

// Mapa de navegación: define hacia dónde moverse desde cada tarjeta (grid 2x2)
const NAV_MAP = {
  card0: { right: 'card1', down: 'card2' },
  card1: { left: 'card0', down: 'card3' },
  card2: { right: 'card3', up: 'card0' },
  card3: { left: 'card2', up: 'card1' }
};

let currentFocus = 'card0';

function moveFocus(nextId) {
  // 1. Quitar el foco de la tarjeta actual
  const currentEl = document.getElementById(currentFocus);
  currentEl.classList.remove('focused');
  currentEl.setAttribute('tabindex', '-1');

  // 2. Actualizar el ID actual al nuevo
  currentFocus = nextId;

  // 3. Poner el foco en la nueva tarjeta
  const nextEl = document.getElementById(currentFocus);
  nextEl.classList.add('focused');
  nextEl.setAttribute('tabindex', '0');
  nextEl.focus({ preventScroll: true });
}

document.addEventListener('keydown', e => {
  // Mapear las teclas de flecha a direcciones
  const dirMap = {
    ArrowRight: 'right', 
    ArrowLeft: 'left',
    ArrowDown: 'down',
    ArrowUp: 'up'
  };
  
  const dir = dirMap[e.key];

  // Si presionamos una flecha
  if (dir) {
    e.preventDefault(); // Evitar que la pantalla haga scroll
    const next = NAV_MAP[currentFocus]?.[dir];
    if (next) moveFocus(next);
    return;
  }

  // Enter / OK del control remoto (Espacio o Enter)
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    // Emitir evento personalizado para seleccionar tarjeta
    const card = document.getElementById(currentFocus);
    card.dispatchEvent(new CustomEvent('card-select', {
      bubbles: true,
      detail: { cardId: currentFocus }
    }));
  }
});