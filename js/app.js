// js/app.js

// Reloj en tiempo real
function updateClock() {
  const now = new Date();
  document.getElementById('currentTime').textContent = now.toLocaleTimeString('es-MX', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}
// Ejecutar el reloj inmediatamente y luego cada segundo
updateClock();
setInterval(updateClock, 1000);

// Cambiar video de fondo segun condicion
function updateBackground(condition) {
  // Se asume que VIDEO_MAP se definió globalmente en weather.js
  const map = VIDEO_MAP[condition] || VIDEO_MAP['Clouds'];
  const video = document.getElementById('bgVideo');
  
  if (video.querySelector('source').src.includes(map.video)) return;
  
  video.style.opacity = '0';
  video.poster = map.poster;
  video.querySelector('source[type="video/mp4"]').src = map.video;
  video.load();
  
  video.play().catch(() => {
    // Autoplay bloqueado: mostrar poster como fallback
    document.body.style.backgroundImage = `url('${map.poster}')`;
  });
  
  video.style.opacity = '1';
}

// Renderizar tarjeta individual
function renderCard(cardId, data) {
  const card = document.getElementById(cardId);
  card.querySelector('.city-name').textContent = data.city;
  card.querySelector('.temperature').textContent = `${data.temperature}°C`;
  // Para que coincida con la maquetación CSS
  card.querySelector('.condition').textContent = data.description;
  card.querySelector('.details').textContent = `Humedad: ${data.humidity}% | Viento: ${data.windSpeed} m/s`;
}

// Escuchar el evento cuando se selecciona una ciudad con Enter/OK
document.addEventListener('card-select', e => {
  // Extraer el índice de 'card0', 'card1', etc.
  const idx = parseInt(e.detail.cardId.replace('card', ''));
  
  if (window._weatherData?.[idx]) {
    const data = window._weatherData[idx];
    updateBackground(data.condition);
    document.getElementById('cityName').textContent = data.city;
  }
});

// Cargar datos de la API al iniciar
async function init() {
  try {
    const data = await fetchAllCities(); // Viene de weather.js
    window._weatherData = data; // Guardamos globalmente para cuando el usuario navegue
    
    // Renderizar cada tarjeta
    data.forEach((d, i) => renderCard(`card${i}`, d));
    
    // Configurar el video y header inicial según la primera ciudad (Querétaro)
    updateBackground(data[0].condition);
    document.getElementById('cityName').textContent = data[0].city;
  } catch (err) {
    console.error('Error cargando clima:', err.message);
    document.getElementById('cityName').textContent = 'Error de conexion';
  }
}

// Registrar Service Worker para PWA (offline)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(reg => console.log('SW registrado:', reg.scope))
    .catch(err => console.error('SW error:', err));
}

// Arrancar la app
init();

// Refrescar datos automáticamente cada 10 minutos
setInterval(init, 10 * 60 * 1000);