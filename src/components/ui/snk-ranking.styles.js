import { css } from 'lit';

export const rankingStyles = css`
  :host {
    display: block;
    color: #f5f2eb;
    font-family: var(--snk-ui-font);
  }

  form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
    margin-bottom: 18px;
  }

  input,
  button {
    min-height: 44px;
    border: 2px solid #f5f2eb;
    background: #111;
    color: #f5f2eb;
    font: inherit;
  }

  input {
    min-width: 0;
    padding: 0 12px;
  }

  button {
    cursor: pointer;
    padding: 0 14px;
    background: #c8382a;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: clamp(12px, 1.5vw, 15px);
  }

  th,
  td {
    padding: 9px 6px;
    border-bottom: 1px solid rgba(245, 242, 235, 0.24);
    text-align: left;
  }

  td:last-child,
  th:last-child {
    text-align: right;
  }

  td:nth-child(n + 3),
  th:nth-child(n + 3) {
    text-align: right;
  }

  .empty {
    color: rgba(245, 242, 235, 0.72);
  }
`;
