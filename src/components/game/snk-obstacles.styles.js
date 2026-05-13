import { css } from 'lit';

export const obstacleStyles = css`
  :host {
    position: absolute;
    inset: 0;
    pointer-events: none;
    image-rendering: pixelated;
  }

  .world-item {
    position: absolute;
    bottom: 15.2%;
    transform: translateY(calc(var(--world-bottom) * -0.62vh));
    filter: drop-shadow(0 10px 6px rgba(0, 0, 0, 0.46));
  }

  .barrel {
    width: clamp(44px, 4.8vw, 70px);
    aspect-ratio: 0.51;
    background: url('/assets/sprites/optimized/obstaculo.png') center bottom / 82% auto no-repeat;
  }

  .barrel.broken {
    background:
      radial-gradient(circle at 44% 58%, rgba(245, 242, 235, 0.9) 0 5%, transparent 6%),
      radial-gradient(circle at 60% 48%, rgba(212, 160, 23, 0.9) 0 6%, transparent 7%),
      conic-gradient(from 20deg, transparent 0 12%, #6a3d21 12% 19%, transparent 19% 35%, #2a1b12 35% 43%, transparent 43% 68%, #8b5a2b 68% 76%, transparent 76% 100%);
    animation: barrel-break 240ms steps(3) forwards;
  }

  .platform {
    --tile-main: #9f3f24;
    --tile-dark: #4f2119;
    --tile-light: #cf7342;
    --beam: #2a160b;
    --scar-x: 69%;
    width: calc(var(--world-width) * 1vw);
    height: calc(var(--world-height) * 0.62vh);
    border: 0;
    isolation: isolate;
    transform: translateY(calc(var(--world-bottom) * -0.62vh)) rotate(var(--roof-tilt));
    clip-path: polygon(0 18%, 4% 0, 92% 0, 100% 26%, 97% 100%, 3% 100%);
    background:
      linear-gradient(135deg, transparent 0 9%, rgba(12, 8, 6, 0.74) 9% 13%, transparent 13% 100%),
      radial-gradient(circle at var(--scar-x) 62%, rgba(13, 10, 9, 0.82) 0 7%, transparent 8%),
      linear-gradient(180deg, rgba(255, 230, 174, 0.28), rgba(255, 230, 174, 0) 28%),
      repeating-linear-gradient(90deg, transparent 0 22px, rgba(19, 12, 9, 0.42) 22px 26px),
      repeating-linear-gradient(0deg, var(--tile-light) 0 9px, var(--tile-main) 9px 18px, var(--tile-dark) 18px 22px);
    box-shadow:
      inset 0 5px 0 rgba(255, 223, 158, 0.28),
      inset 0 -7px 0 rgba(28, 15, 10, 0.88),
      0 8px 0 rgba(10, 7, 6, 0.88),
      0 15px 14px rgba(0, 0, 0, 0.52);
  }

  .platform::before,
  .platform::after {
    content: '';
    position: absolute;
    pointer-events: none;
    z-index: -1;
  }

  .platform::before {
    left: 8%;
    right: 10%;
    top: -24%;
    height: 42%;
    background:
      linear-gradient(90deg, transparent 0 10%, var(--beam) 10% 14%, transparent 14% 42%, var(--beam) 42% 47%, transparent 47% 78%, var(--beam) 78% 84%, transparent 84%),
      linear-gradient(180deg, #3b2115 0 38%, #1b100b 38% 100%);
    clip-path: polygon(0 100%, 6% 24%, 14% 100%, 44% 18%, 58% 100%, 84% 0, 100% 100%);
    opacity: 0.96;
  }

  .platform::after {
    right: 11%;
    top: -54%;
    width: clamp(14px, 1.7vw, 28px);
    height: 72%;
    background:
      linear-gradient(90deg, rgba(255, 235, 181, 0.2), transparent 34%),
      repeating-linear-gradient(0deg, #593322 0 9px, #2c1912 9px 12px);
    box-shadow: -0.45vw 0.42vh 0 -0.12vw rgba(24, 15, 12, 0.92);
    clip-path: polygon(8% 0, 100% 8%, 92% 100%, 0 92%);
  }

  .roof-slate {
    --tile-main: #53575c;
    --tile-dark: #25292e;
    --tile-light: #81878b;
    --beam: #1a1210;
  }

  .roof-timber {
    --tile-main: #7c4a28;
    --tile-dark: #32190f;
    --tile-light: #b06a34;
    --beam: #1e1009;
  }

  .damage-2 {
    --scar-x: 57%;
    clip-path: polygon(0 26%, 6% 0, 36% 3%, 42% 16%, 50% 0, 93% 0, 100% 34%, 95% 100%, 5% 100%);
  }

  .damage-3 {
    --scar-x: 43%;
    clip-path: polygon(0 12%, 7% 0, 24% 0, 30% 20%, 39% 0, 75% 5%, 86% 0, 100% 30%, 96% 100%, 3% 100%);
  }

  .gas {
    width: clamp(44px, 4.2vw, 64px);
    aspect-ratio: 0.72;
    background:
      radial-gradient(circle at 50% 18%, #f5f2eb 0 8%, transparent 9%),
      url('/assets/sprites/gas.png') center / contain no-repeat;
    filter:
      drop-shadow(0 0 10px rgba(117, 214, 255, 0.7))
      drop-shadow(0 10px 6px rgba(0, 0, 0, 0.46));
    animation: gas-float 0.72s ease-in-out infinite alternate;
  }

  .coin {
    width: clamp(18px, calc(var(--world-width) * 0.86vw), 32px);
    aspect-ratio: 1;
    background:
      linear-gradient(#fff3a6 0 0) 38% 18% / 24% 16% no-repeat,
      linear-gradient(#ffd700 0 0) 28% 26% / 48% 52% no-repeat,
      linear-gradient(#a86b00 0 0) 38% 34% / 24% 36% no-repeat,
      linear-gradient(#5f3d00 0 0) 28% 78% / 48% 12% no-repeat;
    image-rendering: pixelated;
    filter:
      drop-shadow(0 0 8px rgba(255, 215, 0, 0.86))
      drop-shadow(0 8px 4px rgba(0, 0, 0, 0.48));
    animation:
      coin-bob 0.58s steps(2, end) infinite alternate,
      coin-flicker 0.92s steps(3, end) infinite;
  }

  @keyframes gas-float {
    to { transform: translateY(calc(var(--world-bottom) * -0.62vh - 5px)); }
  }

  @keyframes coin-bob {
    to { transform: translateY(calc(var(--world-bottom) * -0.62vh - 4px)); }
  }

  @keyframes coin-flicker {
    50% { filter: drop-shadow(0 0 14px rgba(255, 243, 166, 0.95)) drop-shadow(0 8px 4px rgba(0, 0, 0, 0.48)); }
  }

  @keyframes barrel-break {
    to {
      opacity: 0;
      transform: translateY(calc(var(--world-bottom) * -0.62vh - 10px)) scale(1.34) rotate(12deg);
    }
  }

  .debug-hitbox {
    position: absolute;
    z-index: 20;
    box-sizing: border-box;
    pointer-events: none;
    opacity: 0.8;
  }

  .debug-player {
    border: 2px solid #ff1f1f;
    background: rgba(255, 31, 31, 0.12);
    box-shadow: 0 0 10px rgba(255, 31, 31, 0.86);
  }

  .debug-platform {
    border: 2px solid #ff1f1f;
    background: rgba(255, 31, 31, 0.07);
  }
`;
