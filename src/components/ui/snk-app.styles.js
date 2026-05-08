import { css } from 'lit';

export const appStyles = css`
  :host {
    --snk-pixel-font: "Press Start 2P", "Lucida Console", "Courier New", monospace;
    --snk-ui-font: var(--snk-pixel-font);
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
    display: grid;
    grid-template-areas: "stack";
    background: #000;
    overflow: hidden;
  }

  .intro-media,
  .intro-content {
    grid-area: stack;
  }

  .intro-media {
    position: relative;
    overflow: hidden;
    background: #000;
  }

  .intro-media video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    image-rendering: crisp-edges;
    image-rendering: pixelated;
    -ms-interpolation-mode: nearest-neighbor;
  }

  .intro::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.22) 0 2px, transparent 2px 6px),
      linear-gradient(90deg, rgba(0, 0, 0, 0.82), rgba(0, 0, 0, 0.08) 48%, rgba(0, 0, 0, 0.54)),
      linear-gradient(180deg, rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.8));
    pointer-events: none;
  }

  .intro-content {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-areas: "stack";
    grid-template-columns: minmax(0, 1fr);
    min-height: 100vh;
    padding: clamp(18px, 4vw, 64px);
  }

  .intro-title {
    grid-area: stack;
    align-self: start;
    justify-self: center;
    z-index: 2;
    max-width: min(1280px, 94vw);
    margin-top: clamp(28px, 7vh, 88px);
    text-align: center;
  }

  .intro-actions {
    grid-area: stack;
    align-self: center;
    justify-self: center;
    z-index: 3;
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-items: center;
    transform: translateY(-6vh);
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

  .result-overlay {
    overflow: hidden;
  }

  .start-transition-screen {
    position: fixed;
    inset: 0;
    z-index: 45;
    background: #000;
    pointer-events: all;
    animation: start-fade-black 720ms steps(8, end) both;
  }

  .start-transition-screen::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.04) 0 2px, transparent 2px 7px);
    opacity: 0.42;
  }

  .victory-sequence {
    position: fixed;
    inset: 0;
    z-index: 50;
    overflow: hidden;
    display: grid;
    place-items: center;
    background: #000;
  }

  .victory-intro-screen {
    animation: victory-black-in 420ms steps(4, end) both;
  }

  .victory-intro-screen::before {
    content: "";
    position: absolute;
    inset: 0;
    background:
      repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.04) 0 2px, transparent 2px 6px),
      linear-gradient(90deg, rgba(200, 56, 42, 0.22), transparent 38%, rgba(212, 160, 23, 0.16));
    opacity: 0;
    animation: victory-scan 1800ms steps(5, end) 320ms forwards;
  }

  .victory-word {
    position: relative;
    z-index: 1;
    display: flex;
    gap: clamp(4px, 1.1vw, 14px);
    font-family: var(--snk-pixel-font);
    font-size: clamp(28px, 9.6vw, 118px);
    line-height: 1;
    color: #f5f2eb;
    text-transform: uppercase;
    text-shadow:
      3px 0 #0d0d0d,
      0 3px #0d0d0d,
      5px 5px #c8382a,
      8px 8px #d4a017;
  }

  .victory-word span {
    display: inline-block;
    opacity: 0;
    transform: translateY(18px) scale(0.92);
    animation: victory-letter 780ms steps(5, end) forwards;
    animation-delay: calc(var(--i) * 82ms + 460ms);
  }

  .victory-video-screen {
    background: #000;
  }

  .victory-video {
    position: relative;
    z-index: 1;
    width: min(92vw, 1100px);
    height: min(76vh, 620px);
    border: 3px solid rgba(245, 242, 235, 0.86);
    background: #000;
    box-shadow:
      0 0 0 5px #0d0d0d,
      0 0 24px rgba(212, 160, 23, 0.34);
    object-fit: contain;
    image-rendering: pixelated;
  }

  .victory-video-screen::after {
    content: none;
  }

  .skip-hint,
  .audio-hint {
    position: fixed;
    z-index: 2;
    right: max(14px, env(safe-area-inset-right));
    bottom: max(14px, env(safe-area-inset-bottom));
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 38px;
    padding: 0 12px;
    border: 2px solid rgba(245, 242, 235, 0.88);
    background: rgba(13, 13, 13, 0.82);
    color: #f5f2eb;
    font: 800 11px/1 var(--snk-ui-font);
    text-transform: uppercase;
  }

  .audio-hint {
    right: auto;
    left: max(14px, env(safe-area-inset-left));
    border-color: #d4a017;
    cursor: pointer;
  }

  kbd {
    border: 2px solid #d4a017;
    background: #111;
    color: #d4a017;
    padding: 5px 7px;
    font: inherit;
  }

  .victory-outro-screen {
    animation: victory-outro 850ms steps(6, end) both;
  }

  @keyframes victory-black-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes victory-scan {
    45% { opacity: 1; }
    100% { opacity: 0.44; }
  }

  @keyframes victory-letter {
    60% {
      opacity: 1;
      transform: translateY(-5px) scale(1.06);
      filter: brightness(1.24);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
      filter: brightness(1);
    }
  }

  @keyframes victory-outro {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes start-fade-black {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .menu {
    position: relative;
    z-index: 1;
    width: min(680px, 100%);
  }

  .lobby-overlay {
    place-items: center;
    align-items: center;
    padding: clamp(16px, 3vw, 36px);
    overflow: auto;
    background:
      repeating-linear-gradient(0deg, rgba(245, 242, 235, 0.035) 0 2px, transparent 2px 7px),
      linear-gradient(90deg, rgba(0, 0, 0, 0.86), rgba(13, 13, 13, 0.48) 48%, rgba(0, 0, 0, 0.82)),
      linear-gradient(180deg, rgba(13, 13, 13, 0.72), rgba(0, 0, 0, 0.92));
  }

  .lobby-overlay::before {
    content: "";
    position: fixed;
    inset: 0;
    border: 4px solid rgba(212, 160, 23, 0.18);
    box-shadow: inset 0 0 0 4px rgba(13, 13, 13, 0.82);
    pointer-events: none;
  }

  .lobby-shell {
    box-sizing: border-box;
    width: min(1000px, 90vw);
    max-height: calc(100vh - 32px);
    overflow: auto;
    display: grid;
    gap: clamp(24px, 3vw, 32px);
    padding: clamp(18px, 3vw, 34px);
    border: 3px solid #6f5730;
    background:
      linear-gradient(180deg, rgba(25, 21, 18, 0.94), rgba(7, 7, 7, 0.9)),
      rgba(13, 13, 13, 0.9);
    box-shadow:
      inset 5px 5px 0 rgba(245, 242, 235, 0.07),
      inset -6px -6px 0 rgba(0, 0, 0, 0.72),
      0 0 0 4px #0d0d0d,
      0 10px 0 #050505,
      0 0 34px rgba(212, 160, 23, 0.18);
    font-family: var(--snk-pixel-font);
    scrollbar-color: #d4a017 #111;
    scrollbar-width: thin;
  }

  .lobby-block {
    min-width: 0;
  }

  .lobby-header {
    display: grid;
    justify-items: center;
    gap: 18px;
    text-align: center;
  }

  .lobby-header .game-title {
    margin: 0;
    max-width: 100%;
    font-size: clamp(20px, 3.6vw, 52px);
    line-height: 0.96;
    gap: 10px;
  }

  .lobby-header .title-line {
    justify-content: center;
    flex-wrap: nowrap;
    white-space: nowrap;
  }

  .lobby-header .title-gap {
    flex: 0 0 0.42em;
  }

  .lobby-intro {
    max-width: 820px;
    margin: 0;
    color: rgba(245, 242, 235, 0.84);
    font-family: var(--snk-pixel-font);
    font-size: clamp(8px, 1.05vw, 12px);
    line-height: 1.85;
    text-transform: none;
  }

  .lobby-dashboard {
    display: grid;
    grid-template-columns:
      minmax(300px, 1.18fr)
      minmax(180px, 0.72fr)
      minmax(340px, 1.35fr);
    align-items: stretch;
    gap: clamp(24px, 3.2vw, 36px);
  }

  .dashboard-panel {
    min-width: 0;
    min-height: 88px;
    margin: 0;
    border: 3px solid #d4a017;
    background:
      linear-gradient(180deg, rgba(18, 18, 18, 0.94), rgba(5, 5, 5, 0.92));
    box-shadow:
      inset 4px 4px 0 rgba(245, 242, 235, 0.08),
      inset -5px -5px 0 rgba(0, 0, 0, 0.84),
      0 0 0 3px #050505,
      0 7px 0 #020202;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
    text-transform: uppercase;
  }

  .dashboard-label,
  .block-heading span,
  .block-heading small {
    color: #d4a017;
    font-family: var(--snk-pixel-font);
    font-size: 10px;
    line-height: 1.4;
  }

  .lobby-dashboard .session-banner {
    display: grid;
    grid-template-columns: 1fr;
    align-content: center;
    gap: 14px;
    width: auto;
    padding: 17px 18px;
  }

  .session-content {
    display: grid;
    grid-template-columns: minmax(150px, 1fr) auto;
    align-items: center;
    gap: 24px;
  }

  .lobby-dashboard .session-name {
    min-width: 150px;
    color: #75d6ff;
    font-family: var(--snk-pixel-font);
    font-size: clamp(10px, 0.95vw, 13px);
    line-height: 1.4;
    white-space: nowrap;
    text-shadow:
      2px 0 0 #0d0d0d,
      0 2px 0 #0d0d0d;
  }

  .mini-button {
    min-height: 42px;
    min-width: 70px;
    padding: 0 12px;
    border: 3px solid #d4a017;
    background: #050505;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
    font-size: 8px;
    box-shadow:
      inset 3px 3px 0 #242424,
      inset -4px -4px 0 #000,
      0 0 0 3px #0d0d0d,
      0 5px 0 #000;
  }

  .mini-button:active {
    transform: translateY(4px);
    box-shadow:
      inset 2px 2px 0 #000,
      0 0 0 3px #0d0d0d,
      0 1px 0 #000;
  }

  .lobby-dashboard .coin-banner {
    display: grid;
    place-items: center;
    gap: 8px;
    padding: 14px 18px;
    border-color: #d4a017;
    box-shadow:
      inset 4px 4px 0 rgba(245, 242, 235, 0.1),
      inset -5px -5px 0 rgba(0, 0, 0, 0.84),
      0 0 0 3px #050505,
      0 7px 0 #020202,
      0 0 18px rgba(212, 160, 23, 0.22);
  }

  .lobby-dashboard .coin-banner strong {
    color: #d4a017;
    font-size: clamp(20px, 2.7vw, 32px);
    line-height: 1;
  }

  .difficulty-panel {
    display: grid;
    align-content: center;
    gap: 14px;
    padding: 16px 18px;
  }

  .difficulty-panel > span {
    justify-self: end;
  }

  .lobby-dashboard .difficulty {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    width: 100%;
    margin: 0;
    border: 0;
    background: transparent;
  }

  .lobby-dashboard .difficulty button {
    min-height: 42px;
    min-width: 0;
    border: 2px solid #8a877f;
    background: #050505;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
    box-shadow:
      inset 3px 3px 0 #242424,
      inset -3px -3px 0 #000,
      0 0 0 2px #0d0d0d;
    font-size: clamp(7px, 0.72vw, 10px);
    line-height: 1.2;
    padding: 0 7px;
  }

  .lobby-dashboard .difficulty button.selected {
    border-color: #f5f2eb;
    background: #d4a017;
    color: #0d0d0d;
    transform: translateY(2px);
    box-shadow:
      inset 4px 4px 0 #8f6500,
      inset -2px -2px 0 #ffe089,
      0 0 0 2px #0d0d0d;
  }

  .lobby-shop {
    display: grid;
    gap: 20px;
  }

  .block-heading {
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid rgba(212, 160, 23, 0.62);
  }

  .block-heading span {
    color: #f5f2eb;
    font-size: clamp(12px, 1.35vw, 16px);
    text-transform: uppercase;
    text-shadow:
      2px 0 0 #0d0d0d,
      0 2px 0 #0d0d0d,
      3px 3px 0 #8f1c12;
  }

  .block-heading small {
    text-align: right;
    text-transform: uppercase;
  }

  .lobby-actions {
    justify-content: center;
    align-items: center;
    gap: clamp(18px, 3vw, 30px);
    padding-top: 4px;
  }

  .lobby-start {
    min-width: min(260px, 100%);
    min-height: 64px;
    border: 4px solid #d4a017;
    background: #c8382a;
    color: #f5f2eb;
    font-size: clamp(11px, 1.25vw, 15px);
    box-shadow:
      inset 4px 4px 0 #ff7658,
      inset -5px -5px 0 #8f1c12,
      0 0 0 4px #0d0d0d,
      0 8px 0 #5a140e,
      0 12px 0 #000;
  }

  .lobby-start:hover,
  .lobby-start:focus-visible {
    border-color: #f5f2eb;
    filter: brightness(1.12);
  }

  .lobby-start:active {
    transform: translateY(4px);
    box-shadow:
      inset 3px 3px 0 #8f1c12,
      inset -2px -2px 0 #ff7658,
      0 0 0 4px #0d0d0d,
      0 3px 0 #5a140e,
      0 5px 0 #000;
  }

  .lobby-ranking {
    min-width: min(210px, 100%);
    min-height: 58px;
    border: 3px solid #8a877f;
    background: #050505;
    color: #f5f2eb;
    box-shadow:
      inset 3px 3px 0 #242424,
      inset -4px -4px 0 #000,
      0 0 0 3px #0d0d0d,
      0 6px 0 #000;
  }

  .lobby-ranking:active {
    transform: translateY(4px);
    box-shadow:
      inset 2px 2px 0 #000,
      0 0 0 3px #0d0d0d,
      0 2px 0 #000;
  }

  @media (max-width: 900px) {
    .lobby-dashboard {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
    }

    .difficulty-panel > span {
      justify-self: start;
    }

    .session-content {
      grid-template-columns: minmax(150px, 1fr) auto;
    }

    .lobby-dashboard .difficulty {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 620px) {
    .lobby-overlay {
      padding: 14px;
      align-items: start;
    }

    .lobby-shell {
      max-height: none;
      gap: 24px;
      padding: 18px;
    }

    .lobby-dashboard .difficulty {
      grid-template-columns: 1fr;
    }

    .session-content {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    .mini-button {
      justify-self: start;
    }

    .block-heading,
    .lobby-actions {
      align-items: stretch;
      flex-direction: column;
    }

    .block-heading small {
      text-align: left;
    }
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
    font-size: clamp(20px, 4.7vw, 64px);
    line-height: 1.08;
  }

  .title-line {
    display: flex;
    flex-wrap: wrap;
    gap: 0.08em;
  }

  .intro-title .title-line {
    justify-content: center;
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
      -3px 0 0 #0d0d0d,
      3px 0 0 #0d0d0d,
      0 -3px 0 #0d0d0d,
      0 3px 0 #0d0d0d,
      -3px -3px 0 #0d0d0d,
      3px -3px 0 #0d0d0d,
      -3px 3px 0 #0d0d0d,
      3px 3px 0 #0d0d0d,
      5px 5px 0 #c8382a,
      8px 8px 0 #d4a017,
      11px 11px 0 #0d0d0d;
  }

  .title-line:first-child .title-letter {
    color: #f0522f;
    text-shadow:
      -3px 0 0 #0d0d0d,
      3px 0 0 #0d0d0d,
      0 -3px 0 #0d0d0d,
      0 3px 0 #0d0d0d,
      -3px -3px 0 #0d0d0d,
      3px -3px 0 #0d0d0d,
      -3px 3px 0 #0d0d0d,
      3px 3px 0 #0d0d0d,
      5px 5px 0 #d4a017,
      8px 8px 0 #8f1c12,
      11px 11px 0 #0d0d0d;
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
    border-radius: 0;
    background: #111;
    color: #f5f2eb;
    cursor: pointer;
    font: 800 14px/1 var(--snk-ui-font);
    text-transform: uppercase;
    padding: 0 18px;
  }

  button:focus {
    outline: 0;
  }

  button:focus-visible {
    outline: 0;
    box-shadow:
      0 0 0 2px #0d0d0d,
      0 0 0 5px #d4a017;
  }

  button.primary {
    background: #c8382a;
  }

  .start-intro {
    min-height: 68px;
    min-width: min(330px, 78vw);
    border: 4px solid #0d0d0d;
    border-radius: 0;
    border-color: #d4a017;
    background: #c8382a;
    color: #f5f2eb;
    font-family: var(--snk-pixel-font);
    font-size: clamp(11px, 1.8vw, 18px);
    line-height: 1.12;
    padding: 0 clamp(20px, 4vw, 48px);
    box-shadow:
      inset 4px 4px 0 #ff7658,
      inset -5px -5px 0 #8f1c12,
      0 0 0 4px #0d0d0d,
      0 8px 0 #5a140e,
      0 12px 0 #000,
      0 0 0 8px rgba(212, 160, 23, 0.28);
    animation: arcade-pulse 900ms steps(2) infinite;
  }

  .start-intro:hover,
  .start-intro:focus-visible {
    background: #d4a017;
    color: #0d0d0d;
    outline: 0;
    box-shadow:
      inset 4px 4px 0 #ffe089,
      inset -5px -5px 0 #9c6b00,
      0 0 0 4px #0d0d0d,
      0 8px 0 #5a140e,
      0 12px 0 #000,
      0 0 0 8px #f5f2eb;
    animation: arcade-focus 520ms steps(2, end) infinite;
  }

  .start-intro:active {
    animation: none;
    transform: translateY(6px);
    box-shadow:
      inset 2px 2px 0 #8f1c12,
      inset -2px -2px 0 #ff7658,
      0 0 0 4px #0d0d0d,
      0 2px 0 #5a140e,
      0 4px 0 #000,
      0 0 0 8px rgba(212, 160, 23, 0.34);
  }

  .arcade-secondary {
    min-height: 44px;
    border: 3px solid #f5f2eb;
    border-radius: 0;
    background: #111;
    color: #d4a017;
    box-shadow:
      inset 3px 3px 0 #313131,
      inset -3px -3px 0 #000,
      0 0 0 3px #0d0d0d,
      0 5px 0 #000;
  }

  .arcade-secondary:active {
    transform: translateY(4px);
    box-shadow:
      inset 2px 2px 0 #000,
      0 0 0 3px #0d0d0d,
      0 1px 0 #000;
  }

  @keyframes arcade-pulse {
    50% { transform: translateY(-2px); filter: brightness(1.22); }
  }

  @keyframes arcade-focus {
    50% { border-color: #f5f2eb; }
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
