import { css } from 'lit';

export const playerStyles = css`
  :host {
    position: absolute;
    left: 16%;
    bottom: 11.5%;
    width: clamp(180px, 23vw, 340px);
    aspect-ratio: 1.55;
    pointer-events: none;
    image-rendering: pixelated;
    overflow: visible;
  }

  .sprite {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center bottom;
    filter: drop-shadow(0 14px 8px rgba(0, 0, 0, 0.38));
    transform-origin: center bottom;
    will-change: transform;
  }

  .rig {
    position: absolute;
    inset: 0;
    transition: transform 120ms ease-out;
    will-change: transform;
  }

  .run {
    animation: run-bob 0.38s steps(2) infinite;
  }

  .jump {
    animation: jump-float 0.42s ease-in-out infinite alternate;
  }

  .dash {
    left: -18%;
    width: 126%;
    animation: dash-rush 0.28s ease-out infinite;
    filter: drop-shadow(0 0 14px rgba(112, 226, 255, 0.74));
  }

  .gas {
    position: absolute;
    right: -16%;
    bottom: 18%;
    width: 44%;
    aspect-ratio: 1;
    background: url('/assets/sprites/gas.png') center / contain no-repeat;
    opacity: 0;
  }

  .dash + .gas {
    opacity: 0.9;
    animation: pulse 0.18s steps(2) infinite;
  }

  @keyframes run-bob {
    50% { transform: translateY(3px) scaleY(0.98); }
  }

  @keyframes jump-float {
    to { transform: translateY(-5px) rotate(-1deg); }
  }

  @keyframes dash-rush {
    45% { transform: translateX(10px) skewX(-5deg); }
  }

  @keyframes pulse {
    50% { transform: scale(1.18); }
  }
`;
