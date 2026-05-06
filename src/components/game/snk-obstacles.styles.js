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
    transform: translateY(calc(var(--world-y) * -0.62vh));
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
    width: clamp(132px, calc(var(--world-width) * 0.64vw), 230px);
    height: clamp(26px, 3vw, 38px);
    border: 3px solid #2a160b;
    background:
      linear-gradient(180deg, rgba(245, 242, 235, 0.22), rgba(0, 0, 0, 0) 42%),
      repeating-linear-gradient(90deg, transparent 0 34px, rgba(42, 22, 11, 0.78) 34px 38px),
      repeating-linear-gradient(0deg, #b8672b 0 15px, #87451e 15px 19px);
    box-shadow:
      inset 0 4px 0 rgba(255, 214, 124, 0.44),
      inset 0 -5px 0 rgba(68, 30, 12, 0.72),
      0 8px 0 rgba(13, 13, 13, 0.54);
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

  @keyframes gas-float {
    to { transform: translateY(calc(var(--world-y) * -0.62vh - 5px)); }
  }

  @keyframes barrel-break {
    to {
      opacity: 0;
      transform: translateY(calc(var(--world-y) * -0.62vh - 10px)) scale(1.34) rotate(12deg);
    }
  }
`;
