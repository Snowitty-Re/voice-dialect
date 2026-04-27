import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

Object.assign(URL, {
  createObjectURL: vi.fn(() => 'blob:demo-audio'),
  revokeObjectURL: vi.fn(),
});
