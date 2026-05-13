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
    height: 31%;
    background:
      linear-gradient(180deg, rgba(36, 28, 22, 0.08), rgba(20, 18, 15, 0.9)),
      linear-gradient(135deg, transparent 0 18%, rgba(10, 7, 6, 0.88) 18% 22%, transparent 22% 100%) 0 10% / 18rem 55%,
      linear-gradient(45deg, transparent 0 20%, rgba(116, 57, 31, 0.74) 20% 35%, transparent 35% 100%) 5rem 28% / 20rem 52%,
      repeating-linear-gradient(90deg, #3c352d 0 44px, #2a241f 44px 88px);
    border-top: 4px solid rgba(212, 160, 23, 0.42);
    box-shadow: inset 0 18px 22px rgba(0, 0, 0, 0.42);
  }

  .ground::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 58%;
    height: 58%;
    background:
      linear-gradient(90deg, transparent 0 6%, rgba(27, 19, 15, 0.94) 6% 20%, transparent 20% 27%, rgba(38, 24, 17, 0.9) 27% 46%, transparent 46% 54%, rgba(29, 20, 16, 0.92) 54% 72%, transparent 72% 100%),
      repeating-linear-gradient(90deg, rgba(184, 119, 66, 0.28) 0 10px, rgba(45, 26, 17, 0.3) 10px 22px);
    clip-path: polygon(0 72%, 7% 42%, 16% 70%, 24% 34%, 36% 72%, 45% 28%, 56% 73%, 68% 36%, 77% 70%, 88% 26%, 100% 68%, 100% 100%, 0 100%);
    opacity: 0.82;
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
