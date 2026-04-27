import '@testing-library/jest-dom/vitest';
import { beforeEach, vi } from 'vitest';

let blobUrlCounter = 0;

const defaultCreateObjectURL = () => {
  blobUrlCounter += 1;
  return `blob:demo-audio-${blobUrlCounter}`;
};

Object.assign(URL, {
  createObjectURL: vi.fn(defaultCreateObjectURL),
  revokeObjectURL: vi.fn(),
});

beforeEach(() => {
  blobUrlCounter = 0;
  vi.mocked(URL.createObjectURL).mockReset();
  vi.mocked(URL.createObjectURL).mockImplementation(defaultCreateObjectURL);
  vi.mocked(URL.revokeObjectURL).mockClear();
});
