import { css } from 'lit';

export const shopStyles = css`
  :host {
    display: block;
    margin: 0;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
  }

  .shop-terminal {
    display: grid;
    gap: 16px;
  }

  .hint,
  .error {
    max-width: 900px;
    margin: 0;
    font-family: var(--snk-pixel-font);
    font-size: clamp(8px, 0.82vw, 10px);
    line-height: 1.8;
  }

  .hint {
    color: rgba(245, 242, 235, 0.76);
  }

  .error {
    color: #ff6a4f;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 22px 20px;
  }

  .skill {
    min-height: 190px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    border: 2px solid #5f543d;
    background:
      repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.035) 0 2px, transparent 2px 7px),
      linear-gradient(180deg, rgba(18, 18, 18, 0.92), rgba(4, 4, 4, 0.94));
    padding: 16px;
    box-shadow:
      inset 4px 4px 0 rgba(245, 242, 235, 0.06),
      inset -5px -5px 0 rgba(0, 0, 0, 0.82),
      0 0 0 2px #050505;
  }

  .skill-screen {
    min-width: 0;
    flex: 1;
    display: grid;
    grid-template-rows: auto auto 1fr;
    align-content: start;
    gap: 10px;
  }

  .skill-icon {
    width: 28px;
    height: 18px;
    display: block;
    background:
      linear-gradient(#d4a017 0 0) 0 8px / 28px 4px no-repeat,
      linear-gradient(#c8382a 0 0) 4px 0 / 8px 8px no-repeat,
      linear-gradient(#f5f2eb 0 0) 12px 2px / 6px 6px no-repeat,
      linear-gradient(#c8382a 0 0) 20px 0 / 8px 8px no-repeat;
    image-rendering: pixelated;
  }

  h3 {
    margin: 0;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
    font-size: clamp(10px, 1.05vw, 13px);
    line-height: 1.55;
    text-transform: uppercase;
    text-shadow:
      2px 0 0 #0d0d0d,
      0 2px 0 #0d0d0d,
      3px 3px 0 #8f1c12;
  }

  p {
    margin: 0;
    color: rgba(245, 242, 235, 0.78);
    font-family: var(--snk-pixel-font);
    font-size: clamp(8px, 0.82vw, 10px);
    line-height: 1.8;
  }

  button {
    min-height: 38px;
    width: 100%;
    border: 2px solid #d4a017;
    border-radius: 0;
    background: #111;
    color: #f5f2eb;
    cursor: pointer;
    font: 800 clamp(8px, 0.82vw, 10px)/1.25 var(--snk-pixel-font);
    text-transform: uppercase;
    padding: 0 10px;
    box-shadow:
      inset 3px 3px 0 rgba(245, 242, 235, 0.08),
      inset -4px -4px 0 rgba(0, 0, 0, 0.78),
      0 5px 0 #050505;
  }

  button.available {
    background: #c8382a;
    color: #f5f2eb;
    box-shadow:
      inset 3px 3px 0 #ff7658,
      inset -4px -4px 0 #8f1c12,
      0 5px 0 #050505;
  }

  button.owned {
    border-color: #f5f2eb;
    background: #d4a017;
    color: #0d0d0d;
    cursor: default;
    box-shadow:
      inset 4px 4px 0 #8f6500,
      inset -2px -2px 0 #ffe089,
      0 3px 0 #050505;
  }

  button.locked {
    border-color: #5f543d;
    color: rgba(245, 242, 235, 0.54);
    cursor: not-allowed;
  }

  button:focus {
    outline: 0;
  }

  button:focus-visible {
    border-color: #f5f2eb;
    box-shadow:
      0 0 0 3px #0d0d0d,
      0 0 0 6px #d4a017;
  }

  button.available:active {
    transform: translateY(4px);
    box-shadow:
      inset 2px 2px 0 #8f1c12,
      inset -2px -2px 0 #ff7658,
      0 1px 0 #050505;
  }
`;
