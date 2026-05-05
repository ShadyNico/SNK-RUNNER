import { css } from 'lit';

export const titanStyles = css`
  :host {
    position: absolute;
    bottom: 10.8%;
    width: clamp(290px, 34vw, 520px);
    aspect-ratio: 1.83;
    pointer-events: none;
    image-rendering: pixelated;
    overflow: visible;
  }

  .sprite {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center bottom;
    animation: titan-bob 0.5s steps(2) infinite;
    filter: drop-shadow(0 18px 10px rgba(0, 0, 0, 0.45));
    transform-origin: center bottom;
  }

  .rig {
    width: 100%;
    height: 100%;
    will-change: transform;
  }

  .danger {
    filter: drop-shadow(0 0 16px rgba(200, 56, 42, 0.78));
  }

  @keyframes titan-bob {
    50% { transform: scaleX(-1) translateY(4px); }
    100% { transform: scaleX(-1); }
  }
`;
