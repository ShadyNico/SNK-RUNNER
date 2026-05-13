import { InputEvents } from './game-constants.js';

function isEditableEvent(event) {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [event.target];

  return path.some((target) => {
    if (!(target instanceof Element)) return false;
    const tagName = target.tagName.toLowerCase();
    return tagName === 'input'
      || tagName === 'textarea'
      || tagName === 'select'
      || target.isContentEditable;
  });
}

class InputHandler extends EventTarget {
  #startX = 0;
  #startY = 0;
  #isEnabled = false;

  enable() {
    if (this.#isEnabled) return;
    this.#isEnabled = true;
    window.addEventListener('keydown', this.#onKeyDown);
    window.addEventListener('touchstart', this.#onTouchStart, { passive: false });
    window.addEventListener('touchend', this.#onTouchEnd, { passive: false });
  }

  disable() {
    this.#isEnabled = false;
    window.removeEventListener('keydown', this.#onKeyDown);
    window.removeEventListener('touchstart', this.#onTouchStart);
    window.removeEventListener('touchend', this.#onTouchEnd);
  }

  #onKeyDown = (event) => {
    if (event.defaultPrevented || isEditableEvent(event)) return;

    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'w'].includes(key)) this.#emit(InputEvents.JUMP, event);
    if (['d', 'z', 'x', 'arrowright'].includes(key)) this.#emit(InputEvents.DASH, event);
    if (key === 'escape' || key === 'p') this.#emit(InputEvents.PAUSE, event);
  };

  #onTouchStart = (event) => {
    if (event.defaultPrevented || isEditableEvent(event)) return;

    const touch = event.changedTouches[0];
    this.#startX = touch.clientX;
    this.#startY = touch.clientY;
    event.preventDefault();
  };

  #onTouchEnd = (event) => {
    if (event.defaultPrevented || isEditableEvent(event)) return;

    const touch = event.changedTouches[0];
    const deltaY = this.#startY - touch.clientY;
    const isSwipeUp = deltaY > 40;
    const isLeftTap = touch.clientX < window.innerWidth / 2;
    this.dispatchEvent(new CustomEvent(isSwipeUp || isLeftTap ? InputEvents.JUMP : InputEvents.DASH));
    event.preventDefault();
  };

  #emit(type, event) {
    event.preventDefault();
    this.dispatchEvent(new CustomEvent(type));
  }
}

export const inputHandler = new InputHandler();
export { InputEvents };
