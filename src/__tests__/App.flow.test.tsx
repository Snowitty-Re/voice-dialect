import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('App flow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('uploads a valid file and finishes a staged analysis', async () => {
    render(<App />);

    const file = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    fireEvent.change(screen.getByLabelText('上传方言音频'), {
      target: { files: [file] },
    });

    expect(screen.getByText('sample.mp3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '开始分析' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    expect(screen.getAllByText('声学特征提取').length).toBeGreaterThan(0);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    expect(screen.getByText('最可能接近')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '重新上传，再测一次' }),
    ).toBeInTheDocument();
  });
});
