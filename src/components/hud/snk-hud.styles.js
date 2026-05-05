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
    grid-template-columns: minmax(150px, 320px) auto auto;
    gap: 16px;
    align-items: start;
  }

  .meter {
    max-width: 320px;
  }

  .life {
    min-width: 96px;
  }

  .life-row {
    display: flex;
    gap: 7px;
    height: 20px;
    align-items: center;
  }

  .life-row span {
    width: 18px;
    height: 18px;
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
    margin-bottom: 6px;
    font-size: 11px;
    letter-spacing: 0;
    text-transform: uppercase;
    color: #d4a017;
  }

  .bar {
    height: 16px;
    border: 2px solid #f5f2eb;
    background: rgba(0, 0, 0, 0.45);
  }

  .fill {
    height: 100%;
    background: linear-gradient(90deg, #75d6ff, #f5f2eb);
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

  .danger.on {
    opacity: 1;
    animation: blink 0.42s steps(2) infinite;
  }

  @keyframes blink {
    50% { opacity: 0.35; }
  }
`;
