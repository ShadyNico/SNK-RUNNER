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
    right: 18px;
    bottom: max(18px, env(safe-area-inset-bottom));
    z-index: 1;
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
