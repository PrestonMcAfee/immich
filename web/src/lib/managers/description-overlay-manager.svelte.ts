import { PersistedLocalStorage } from '#lib/utils/persisted.ts';

export const DESCRIPTION_OVERLAY_LENGTH_RANGE = { min: 10, max: 2000 };
export const DESCRIPTION_OVERLAY_LINES_RANGE = { min: 1, max: 10 };

type Range = { min: number; max: number };

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
const isInRange =
  ({ min, max }: Range) =>
  (value: unknown): value is number =>
    Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

const isLength = isInRange(DESCRIPTION_OVERLAY_LENGTH_RANGE);
const isLines = isInRange(DESCRIPTION_OVERLAY_LINES_RANGE);

class DescriptionOverlayManager {
  #enabled = new PersistedLocalStorage<boolean>('custom-description-overlay-enabled', false, { valid: isBoolean });
  #maxLength = new PersistedLocalStorage<number>('custom-description-overlay-length', 80, { valid: isLength });
  #maxLines = new PersistedLocalStorage<number>('custom-description-overlay-lines', 3, { valid: isLines });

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

  get maxLines() {
    return this.#maxLines.current;
  }

  set maxLines(value: number) {
    const rounded = Math.round(value);
    if (isLines(rounded)) {
      this.#maxLines.current = rounded;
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
