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
    grid-template-columns: minmax(130px, 240px) auto minmax(170px, 236px) minmax(110px, 150px) auto;
    gap: 16px;
    align-items: start;
  }

  .hud-card {
    min-width: 0;
    box-sizing: border-box;
    padding: 8px 10px;
    border: 2px solid var(--hud-accent);
    background: rgba(0, 0, 0, 0.68);
    box-shadow:
      0 0 0 2px rgba(0, 0, 0, 0.44),
      0 0 14px var(--hud-glow);
  }

  .meter {
    width: 100%;
    max-width: 320px;
  }

  .hud-card--gas {
    --hud-accent: rgba(117, 214, 255, 0.82);
    --hud-glow: rgba(117, 214, 255, 0.22);
    --hud-label: #75d6ff;
  }

  .life {
    min-width: 96px;
  }

  .hud-card--life {
    --hud-accent: rgba(200, 56, 42, 0.86);
    --hud-glow: rgba(200, 56, 42, 0.22);
    --hud-label: #ff6a4f;
  }

  .mission {
    min-width: 170px;
  }

  .hud-card--mission {
    --hud-accent: rgba(212, 160, 23, 0.9);
    --hud-glow: rgba(212, 160, 23, 0.3);
    --hud-label: #d4a017;
  }

  .hud-card--coins {
    --hud-accent: rgba(255, 215, 0, 0.88);
    --hud-glow: rgba(255, 215, 0, 0.24);
    --hud-label: #ffd700;
    min-width: 110px;
  }

  .mission-head {
    display: flex;
    min-height: 22px;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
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

  .hud-card .label {
    color: var(--hud-label);
  }

  .bar {
    position: relative;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    overflow: hidden;
    height: 20px;
    border: 2px solid #f5f2eb;
    background: rgba(0, 0, 0, 0.45);
  }

  .fill {
    max-width: 100%;
    height: 100%;
    background: linear-gradient(90deg, #75d6ff, #f5f2eb);
  }

  .goal {
    max-width: 100%;
    height: 100%;
    background:
      repeating-linear-gradient(90deg, rgba(13, 13, 13, 0.16) 0 4px, transparent 4px 8px),
      linear-gradient(90deg, #d4a017, #f5f2eb);
  }

  @media (max-width: 920px) {
    .panel {
      grid-template-columns: minmax(124px, 1fr) minmax(104px, auto) minmax(156px, 1fr) minmax(96px, auto);
      gap: 10px;
    }

    .score {
      grid-column: 1 / -1;
      min-width: 0;
      text-align: right;
    }
  }

  @media (max-width: 640px) {
    .panel {
      top: max(10px, env(safe-area-inset-top));
      left: max(10px, env(safe-area-inset-left));
      right: max(10px, env(safe-area-inset-right));
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 8px;
    }

    .hud-card {
      padding: 7px 8px;
    }

    .mission {
      min-width: 0;
    }

    .hud-card--coins {
      min-width: 0;
    }

    .label {
      font-size: 12px;
    }

    .score {
      grid-column: 1 / -1;
      font-size: 18px;
    }
  }

  .label--pixel {
    display: inline-flex;
    gap: 3px;
    margin-bottom: 0;
    font-family: var(--snk-pixel-font, "Lucida Console", "Courier New", monospace);
    font-size: 11px;
    line-height: 1;
  }

  .label--pixel span {
    display: inline-grid;
    width: 16px;
    height: 18px;
    place-items: center;
    color: #0d0d0d;
    background: var(--hud-label);
    box-shadow:
      2px 0 #0d0d0d,
      0 2px #0d0d0d,
      2px 2px #0d0d0d,
      0 0 8px rgba(212, 160, 23, 0.48);
  }

  .label--pixel span:nth-child(2n) {
    background: #f5f2eb;
  }

  .mission-percent,
  .mission-value,
  .coin-count {
    font-family: var(--snk-pixel-font, "Lucida Console", "Courier New", monospace);
    color: #f5f2eb;
    text-shadow: 0 2px 0 #0d0d0d;
  }

  .mission-percent {
    font-size: 11px;
  }

  .mission-value {
    margin-top: 6px;
    font-size: 9px;
    color: #d4a017;
    text-align: right;
  }

  .coin-count {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #ffd700;
    font-size: 16px;
  }

  .coin-icon {
    width: 18px;
    height: 18px;
    background:
      linear-gradient(#fff3a6 0 0) 38% 18% / 24% 16% no-repeat,
      linear-gradient(#ffd700 0 0) 28% 26% / 48% 52% no-repeat,
      linear-gradient(#a86b00 0 0) 38% 34% / 24% 36% no-repeat,
      linear-gradient(#5f3d00 0 0) 28% 78% / 48% 12% no-repeat;
    image-rendering: pixelated;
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
