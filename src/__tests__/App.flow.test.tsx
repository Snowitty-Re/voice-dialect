import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('App flow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    cleanup();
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

  it('allows selecting the same file again after reset', async () => {
    render(<App />);

    const input = screen.getByLabelText('上传方言音频');
    const file = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });

    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    fireEvent.click(screen.getByRole('button', { name: '重新上传，再测一次' }));
    expect(screen.queryByText('sample.mp3')).not.toBeInTheDocument();

    fireEvent.change(input, { target: { files: [file] } });

    expect(screen.getByText('sample.mp3')).toBeInTheDocument();
  });

  it('does not accept replacement uploads while analysis is running', () => {
    render(<App />);

    const firstFile = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    const secondFile = new File(['voice-2'], 'replacement.mp3', { type: 'audio/mpeg' });
    const input = screen.getByLabelText('上传方言音频');

    fireEvent.change(input, { target: { files: [firstFile] } });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    expect(input).toBeDisabled();

    fireEvent.change(input, { target: { files: [secondFile] } });

    expect(screen.getByText('sample.mp3')).toBeInTheDocument();
    expect(screen.queryByText('replacement.mp3')).not.toBeInTheDocument();
  });

  it('clears previous preview state when an invalid upload is rejected', () => {
    render(<App />);

    const validFile = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    const invalidFile = new File(['notes'], 'notes.txt', { type: 'text/plain' });
    const input = screen.getByLabelText('上传方言音频');

    fireEvent.change(input, { target: { files: [validFile] } });
    expect(screen.getByText('sample.mp3')).toBeInTheDocument();

    fireEvent.change(input, { target: { files: [invalidFile] } });

    expect(screen.queryByText('sample.mp3')).not.toBeInTheDocument();
    expect(
      screen.getByText('请上传 MP3、WAV、M4A 或 OGG 音频文件。'),
    ).toBeInTheDocument();
  });

  it('preserves the global URL constructor while stubbing blob helpers', () => {
    expect(URL.prototype).toBeDefined();
    expect(URL.createObjectURL(new Blob())).toBe('blob:demo-audio');
  });

  it('clears the completed interim result shell when a new valid file is uploaded', async () => {
    render(<App />);

    const firstFile = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    const secondFile = new File(['voice-2'], 'replacement.mp3', { type: 'audio/mpeg' });
    const input = screen.getByLabelText('上传方言音频');

    fireEvent.change(input, { target: { files: [firstFile] } });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    expect(screen.getByText('最可能接近')).toBeInTheDocument();

    fireEvent.change(input, { target: { files: [secondFile] } });

    expect(screen.queryByText('最可能接近')).not.toBeInTheDocument();
    expect(screen.getByText('replacement.mp3')).toBeInTheDocument();
  });
});
