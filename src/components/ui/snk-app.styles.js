import { css } from 'lit';

export const appStyles = css`
  :host {
    --snk-ui-font: "Segoe UI", system-ui, sans-serif;
    --snk-pixel-font: "Press Start 2P", "Lucida Console", "Courier New", monospace;
    display: block;
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: #111;
    color: #f5f2eb;
    font-family: var(--snk-ui-font);
    letter-spacing: 0;
    image-rendering: pixelated;
  }

  .game {
    position: fixed;
    inset: 0;
  }

  audio {
    display: none;
  }

  .intro {
    position: fixed;
    inset: 0;
    z-index: 30;
    background: #000;
    overflow: hidden;
  }

  .intro video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .intro::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(0, 0, 0, 0.76), transparent 48%, rgba(0, 0, 0, 0.56)),
      linear-gradient(180deg, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.68));
    pointer-events: none;
  }

  .intro-title {
    position: absolute;
    left: clamp(18px, 6vw, 80px);
    bottom: clamp(88px, 16vh, 180px);
    z-index: 1;
    max-width: min(900px, 88vw);
  }

  .intro-actions {
    position: absolute;
    left: 50%;
    top: 58%;
    transform: translate(-50%, -50%);
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: center;
  }

  .overlay {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    place-items: center;
    padding: 24px;
    background: linear-gradient(180deg, rgba(13, 13, 13, 0.62), rgba(13, 13, 13, 0.88));
  }

  .menu {
    width: min(680px, 100%);
  }

  h1 {
    margin: 0 0 10px;
    font-size: clamp(42px, 9vw, 90px);
    line-height: 0.92;
    text-transform: uppercase;
    text-shadow: 0 5px 0 #0d0d0d;
  }

  .game-title,
  .intro-title {
    display: grid;
    gap: 13px;
    font-family: var(--snk-pixel-font);
    font-weight: 400;
    text-transform: uppercase;
    letter-spacing: 0;
    -webkit-font-smoothing: none;
    font-smooth: never;
    text-rendering: geometricPrecision;
  }

  .game-title {
    margin: 0 0 10px;
    font-size: clamp(42px, 9vw, 90px);
    line-height: 0.92;
  }

  .intro-title {
    font-size: clamp(22px, 5.6vw, 62px);
    line-height: 1.14;
  }

  .title-line {
    display: flex;
    flex-wrap: wrap;
    gap: 0.08em;
  }

  .title-letter {
    display: inline-block;
    color: #f5f2eb;
    opacity: 0;
    transform: translateY(24px) scale(0.92);
    animation: title-in 620ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
    animation-delay: calc(var(--i) * 86ms + 320ms);
    filter: contrast(1.18);
    text-shadow:
      2px 0 #0d0d0d,
      0 2px #0d0d0d,
      2px 2px #0d0d0d,
      4px 4px #c8382a,
      6px 6px #d4a017;
  }

  .title-line:first-child .title-letter {
    color: #c8382a;
    text-shadow:
      2px 0 #0d0d0d,
      0 2px #0d0d0d,
      2px 2px #0d0d0d,
      4px 4px #d4a017,
      6px 6px rgba(245, 242, 235, 0.42);
  }

  .title-gap {
    width: 0.42em;
  }

  @keyframes title-in {
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  h2 {
    margin: 0 0 18px;
    font-size: clamp(24px, 5vw, 48px);
  }

  p {
    max-width: 580px;
    margin: 0 0 22px;
    color: rgba(245, 242, 235, 0.82);
    font-size: clamp(15px, 2vw, 18px);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .auth-menu {
    width: min(480px, 100%);
  }

  .auth-form {
    display: grid;
    gap: 12px;
  }

  .auth-form label {
    display: grid;
    gap: 6px;
    color: #d4a017;
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
  }

  .auth-form input {
    min-height: 46px;
    min-width: 0;
    border: 2px solid #f5f2eb;
    background: rgba(13, 13, 13, 0.86);
    color: #f5f2eb;
    font: 800 16px/1 var(--snk-ui-font);
    padding: 0 12px;
  }

  .auth-error {
    margin: 0;
    color: #ff6a4f;
    font-size: 13px;
  }

  .session-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    width: fit-content;
    min-height: 42px;
    margin: 0 0 12px;
    padding: 0 8px 0 14px;
    border: 2px solid rgba(245, 242, 235, 0.82);
    background: rgba(13, 13, 13, 0.76);
    text-transform: uppercase;
  }

  .session-banner strong {
    color: #75d6ff;
  }

  .session-banner button {
    min-height: 30px;
    padding: 0 10px;
    font-size: 11px;
  }

  .coin-banner {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 42px;
    margin: 0 0 14px;
    padding: 0 14px;
    border: 2px solid #d4a017;
    background: rgba(13, 13, 13, 0.76);
    color: #f5f2eb;
    text-transform: uppercase;
    box-shadow: 0 0 12px rgba(212, 160, 23, 0.24);
  }

  .coin-banner strong {
    color: #d4a017;
    font-size: 22px;
  }

  .coin-banner.reward strong {
    color: #56d364;
  }

  .difficulty {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0;
    margin: 0 0 16px;
    border: 2px solid #f5f2eb;
    background: rgba(13, 13, 13, 0.72);
  }

  .difficulty button {
    min-height: 40px;
    border: 0;
    border-right: 2px solid #f5f2eb;
    background: transparent;
    color: #f5f2eb;
    padding: 0 14px;
  }

  .difficulty button:last-child {
    border-right: 0;
  }

  .difficulty button.selected {
    background: #d4a017;
    color: #0d0d0d;
  }

  button {
    min-height: 48px;
    border: 2px solid #f5f2eb;
    background: #111;
    color: #f5f2eb;
    cursor: pointer;
    font: 800 14px/1 var(--snk-ui-font);
    text-transform: uppercase;
    padding: 0 18px;
  }

  button.primary {
    background: #c8382a;
  }

  .start-intro {
    min-height: 68px;
    border-color: #d4a017;
    background: #c8382a;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
    font-size: clamp(11px, 1.8vw, 18px);
    padding: 0 clamp(22px, 4vw, 46px);
    box-shadow:
      0 0 0 4px #0d0d0d,
      0 8px 0 #5a140e,
      0 0 24px rgba(212, 160, 23, 0.82);
    animation: arcade-pulse 900ms steps(2) infinite;
  }

  .start-intro:hover,
  .start-intro:focus-visible {
    background: #d4a017;
    color: #0d0d0d;
    outline: 0;
  }

  @keyframes arcade-pulse {
    50% { transform: translateY(-2px); filter: brightness(1.22); }
  }

  .touch {
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: max(16px, env(safe-area-inset-bottom));
    z-index: 12;
    display: flex;
    justify-content: space-between;
    pointer-events: none;
  }

  .touch button {
    pointer-events: auto;
    min-width: 112px;
    background: rgba(13, 13, 13, 0.58);
    backdrop-filter: blur(4px);
  }

  .pause {
    position: fixed;
    right: 16px;
    bottom: max(82px, calc(env(safe-area-inset-bottom) + 82px));
    z-index: 12;
    pointer-events: auto;
  }
`;
