import { PersistedLocalStorage } from '#lib/utils/persisted.ts';

export const DESCRIPTION_OVERLAY_MIN_LENGTH = 10;
export const DESCRIPTION_OVERLAY_MAX_LENGTH = 500;
const DESCRIPTION_OVERLAY_DEFAULT_LENGTH = 80;

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
const isLength = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= DESCRIPTION_OVERLAY_MIN_LENGTH &&
  (value as number) <= DESCRIPTION_OVERLAY_MAX_LENGTH;

class DescriptionOverlayManager {
  #enabled = new PersistedLocalStorage<boolean>('custom-description-overlay-enabled', false, { valid: isBoolean });
  #maxLength = new PersistedLocalStorage<number>(
    'custom-description-overlay-length',
    DESCRIPTION_OVERLAY_DEFAULT_LENGTH,
    { valid: isLength },
  );

  get enabled() {
    return this.#enabled.current;
  }

  set enabled(value: boolean) {
    this.#enabled.current = value;
  }

  get maxLength() {
    return this.#maxLength.current;
  }

  set maxLength(value: number) {
    const rounded = Math.round(value);
    if (isLength(rounded)) {
      this.#maxLength.current = rounded;
    }
  }

  truncate(description: string) {
    const text = description.trim().replaceAll(/\s+/g, ' ');
    if (text.length <= this.maxLength) {
      return text;
    }
    return text.slice(0, this.maxLength).trimEnd() + '…';
  }
}

export const descriptionOverlayManager = new DescriptionOverlayManager();
