import { css } from 'lit';

export const stageStyles = css`
  :host {
    display: block;
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #161616;
    image-rendering: pixelated;
  }

  .viewport,
  .layer,
  .content {
    position: absolute;
    inset: 0;
  }

  .layer {
    width: 220%;
    background-repeat: repeat-x;
    background-size: auto 100%;
    will-change: transform;
    pointer-events: none;
  }

  .sky {
    z-index: 0;
    background-image: linear-gradient(180deg, rgba(28, 32, 37, 0.16), rgba(10, 9, 8, 0.64)),
      url('/assets/backgrounds/principal.jpg');
  }

  .wall {
    z-index: 1;
    opacity: 0.98;
    background-image: url('/assets/backgrounds/fondomuralla.png');
  }

  .fog {
    z-index: 2;
    opacity: 0.58;
    background:
      linear-gradient(90deg, rgba(233, 227, 212, 0.02) 0 18%, rgba(233, 227, 212, 0.17) 24% 36%, transparent 42% 100%),
      linear-gradient(180deg, transparent 0 58%, rgba(44, 37, 33, 0.55) 100%);
    background-size: 46rem 100%, 100% 100%;
  }

  .ground {
    z-index: 3;
    top: auto;
    height: 24%;
    background:
      linear-gradient(180deg, rgba(36, 28, 22, 0.08), rgba(20, 18, 15, 0.88)),
      repeating-linear-gradient(90deg, #3c352d 0 44px, #2a241f 44px 88px);
    border-top: 4px solid rgba(212, 160, 23, 0.42);
  }

  .content {
    z-index: 4;
  }

  .vignette {
    z-index: 5;
    background:
      linear-gradient(180deg, rgba(22, 33, 42, 0.2), rgba(0, 0, 0, 0.18)),
      radial-gradient(circle at 50% 45%, transparent 0 56%, rgba(0, 0, 0, 0.42) 100%);
    pointer-events: none;
  }
`;
