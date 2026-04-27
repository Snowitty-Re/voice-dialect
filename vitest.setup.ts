import '@testing-library/jest-dom/vitest';
import { beforeEach, vi } from 'vitest';

let blobUrlCounter = 0;

Object.assign(URL, {
  createObjectURL: vi.fn(() => {
    blobUrlCounter += 1;
    return `blob:demo-audio-${blobUrlCounter}`;
  }),
  revokeObjectURL: vi.fn(),
});

beforeEach(() => {
  blobUrlCounter = 0;
  vi.mocked(URL.createObjectURL).mockClear();
  vi.mocked(URL.revokeObjectURL).mockClear();
});
