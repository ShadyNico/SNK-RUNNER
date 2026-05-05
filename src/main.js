// Validacion 1.2.3 ES Modules: el punto de entrada importa cada modulo para
// registrar sus Custom Elements antes de que la aplicacion los use en el DOM.
import './components/game/snk-stage.js';
import './components/game/snk-player.js';
import './components/game/snk-titan.js';
import './components/game/snk-obstacles.js';
import './components/hud/snk-hud.js';
import './components/ui/snk-ranking.js';
import './components/ui/snk-shop.js';
import './components/ui/snk-app.js';

const root = document.documentElement;
root.style.overscrollBehavior = 'none';
root.style.touchAction = 'none';
