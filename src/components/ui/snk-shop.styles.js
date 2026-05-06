import { css } from 'lit';

export const shopStyles = css`
  :host {
    display: block;
    margin: 18px 0;
    color: #f5f2eb;
    font-family: var(--snk-ui-font);
  }

  .wallet {
    margin-bottom: 10px;
    color: #d4a017;
    font-weight: 800;
    text-transform: uppercase;
  }

  .hint {
    margin: 0 0 10px;
    font-size: 12px;
    color: rgba(245, 242, 235, 0.76);
  }

  .error {
    margin: 0 0 10px;
    color: #ff6a4f;
    font-size: 12px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(148px, 1fr));
    gap: 8px;
  }

  .skill {
    border: 2px solid rgba(245, 242, 235, 0.78);
    background: rgba(13, 13, 13, 0.72);
    padding: 10px;
  }

  h3 {
    margin: 0 0 6px;
    font-size: 14px;
  }

  p {
    margin: 0 0 10px;
    font-size: 12px;
    color: rgba(245, 242, 235, 0.78);
  }

  button {
    min-height: 38px;
    width: 100%;
    border: 2px solid #d4a017;
    background: #111;
    color: #f5f2eb;
    cursor: pointer;
    font: 800 12px/1 var(--snk-ui-font);
    text-transform: uppercase;
  }

  button.owned {
    border-color: #f5f2eb;
    background: #d4a017;
    color: #0d0d0d;
    cursor: default;
  }

  button:disabled:not(.owned) {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;
