import { css } from 'lit';

export const obstacleStyles = css`
  :host {
    position: absolute;
    inset: 0;
    pointer-events: none;
    image-rendering: pixelated;
  }

  .obstacle {
    position: absolute;
    bottom: 15.2%;
    width: clamp(44px, 4.8vw, 70px);
    aspect-ratio: 0.51;
    background: url('/assets/sprites/optimized/obstaculo.png') center bottom / contain no-repeat;
    filter: drop-shadow(0 10px 6px rgba(0, 0, 0, 0.46));
  }
`;
