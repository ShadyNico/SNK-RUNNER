// TEMARIO 1.2.3 ES MODULES:
// Como lo hace: este punto de entrada importa cada Web Component para ejecutar
// sus `customElements.define(...)` antes de que el navegador renderice <snk-app>.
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
