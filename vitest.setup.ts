import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

vi.stubGlobal('URL', {
  createObjectURL: vi.fn(() => 'blob:demo-audio'),
  revokeObjectURL: vi.fn(),
});
