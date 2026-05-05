import { css } from 'lit';

export const hudStyles = css`
  :host {
    position: absolute;
    inset: 0;
    z-index: 8;
    pointer-events: none;
    color: #f5f2eb;
    font-family: var(--snk-ui-font);
  }

  .panel {
    position: absolute;
    top: max(18px, env(safe-area-inset-top));
    left: max(18px, env(safe-area-inset-left));
    right: max(18px, env(safe-area-inset-right));
    display: grid;
    grid-template-columns: minmax(130px, 260px) auto minmax(120px, 220px) auto;
    gap: 16px;
    align-items: start;
  }

  .meter {
    max-width: 320px;
    padding: 8px 10px;
    border: 2px solid rgba(117, 214, 255, 0.82);
    background: rgba(0, 0, 0, 0.68);
    box-shadow: 0 0 14px rgba(117, 214, 255, 0.22);
  }

  .life {
    min-width: 96px;
    padding: 8px 10px;
    border: 2px solid rgba(200, 56, 42, 0.86);
    background: rgba(0, 0, 0, 0.68);
    box-shadow: 0 0 14px rgba(200, 56, 42, 0.22);
  }

  .mission {
    min-width: 120px;
  }

  .life-row {
    display: flex;
    gap: 9px;
    height: 24px;
    align-items: center;
  }

  .life-row span {
    width: 22px;
    height: 22px;
    display: block;
    border: 2px solid #f5f2eb;
    background: rgba(0, 0, 0, 0.48);
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.42);
    clip-path: polygon(50% 0, 100% 32%, 82% 100%, 18% 100%, 0 32%);
  }

  .life-row span.on {
    background: #c8382a;
  }

  .label {
    margin-bottom: 8px;
    font-size: 15px;
    font-weight: 900;
    letter-spacing: 0;
    text-transform: uppercase;
    color: #f5f2eb;
    text-shadow: 0 2px 0 #0d0d0d, 0 0 10px rgba(212, 160, 23, 0.58);
  }

  .meter .label {
    color: #75d6ff;
  }

  .life .label {
    color: #ff6a4f;
  }

  .bar {
    height: 20px;
    border: 2px solid #f5f2eb;
    background: rgba(0, 0, 0, 0.45);
  }

  .fill {
    height: 100%;
    background: linear-gradient(90deg, #75d6ff, #f5f2eb);
  }

  .goal {
    height: 100%;
    background: linear-gradient(90deg, #d4a017, #f5f2eb);
  }

  .score {
    min-width: 136px;
    text-align: right;
    font-size: clamp(18px, 3vw, 34px);
    font-weight: 800;
    text-shadow: 0 3px 0 #111;
  }

  .danger {
    position: absolute;
    left: 50%;
    top: 18px;
    transform: translateX(-50%);
    color: #ff6a4f;
    font-size: 12px;
    text-transform: uppercase;
    opacity: 0;
  }

  .skills {
    position: absolute;
    left: max(18px, env(safe-area-inset-left));
    top: max(72px, calc(env(safe-area-inset-top) + 72px));
    font-size: 12px;
    color: #d4a017;
    text-transform: uppercase;
    text-shadow: 0 2px 0 #111;
  }

  .danger.on {
    opacity: 1;
    animation: blink 0.42s steps(2) infinite;
  }

  @keyframes blink {
    50% { opacity: 0.35; }
  }
`;
