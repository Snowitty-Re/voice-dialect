import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import * as analysisModule from '../lib/generateDemoAnalysis';
import { demoScenarios } from '../data/demoScenarios';

describe('App flow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('uploads, analyzes, and renders the top candidate breakdown', async () => {
    vi.spyOn(analysisModule, 'generateDemoAnalysis').mockReturnValue(demoScenarios[0]);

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
      screen.getByRole('heading', { name: '四川省成都市双流区' }),
    ).toBeInTheDocument();
    expect(screen.getByText('概率参考 24%')).toBeInTheDocument();
    expect(screen.getByTestId('region-pie-chart')).toBeInTheDocument();
    expect(
      screen.getByText('高概率候选主要聚集在川东至渝西口音带。'),
    ).toBeInTheDocument();
    expect(screen.getByText('语调上扬明显')).toBeInTheDocument();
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
    expect(URL.createObjectURL(new Blob())).toBe('blob:demo-audio-1');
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

  it('accepts a valid file dropped onto the upload surface', () => {
    render(<App />);

    const file = new File(['voice'], 'dropped.mp3', { type: 'audio/mpeg' });
    fireEvent.drop(screen.getByText('拖拽音频到此处，或点击选择本地文件'), {
      dataTransfer: {
        files: [file],
      },
    });

    expect(screen.getByText('dropped.mp3')).toBeInTheDocument();
  });

  it('uses a fresh blob URL for each valid upload', () => {
    render(<App />);

    const firstFile = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    const secondFile = new File(['voice-2'], 'replacement.mp3', { type: 'audio/mpeg' });
    const input = screen.getByLabelText('上传方言音频');

    fireEvent.change(input, { target: { files: [firstFile] } });
    fireEvent.change(input, { target: { files: [secondFile] } });
    const secondAudio = document.querySelector('audio');

    expect(URL.createObjectURL).toHaveBeenNthCalledWith(1, firstFile);
    expect(URL.createObjectURL).toHaveBeenNthCalledWith(2, secondFile);
    expect(secondAudio).toHaveAttribute('src', 'blob:demo-audio-2');
  });

  it('prevents default drop behavior while disabled and keeps the current file', () => {
    render(<App />);

    const firstFile = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    const secondFile = new File(['voice-2'], 'replacement.mp3', { type: 'audio/mpeg' });
    const uploadSurface = screen.getByText('拖拽音频到此处，或点击选择本地文件');

    fireEvent.change(screen.getByLabelText('上传方言音频'), {
      target: { files: [firstFile] },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    const dropEvent = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(dropEvent, 'dataTransfer', {
      value: { files: [secondFile] },
    });

    const defaultPreventedBeforeDispatch = dropEvent.defaultPrevented;
    uploadSurface.dispatchEvent(dropEvent);

    expect(defaultPreventedBeforeDispatch).toBe(false);
    expect(dropEvent.defaultPrevented).toBe(true);
    expect(screen.getByText('sample.mp3')).toBeInTheDocument();
    expect(screen.queryByText('replacement.mp3')).not.toBeInTheDocument();
  });

  it('restores the default blob helper behavior before each test', () => {
    const firstUrl = URL.createObjectURL(new Blob());

    vi.mocked(URL.createObjectURL).mockImplementation(() => 'blob:overridden');

    expect(firstUrl).toBe('blob:demo-audio-1');
  });

  it('exposes both MIME and extension forms in the upload accept attribute', () => {
    render(<App />);

    expect(screen.getByLabelText('上传方言音频')).toHaveAttribute(
      'accept',
      'audio/mp3,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.wav,.m4a,.ogg',
    );
  });

  it('uses the same derived seed when analyzing the same uploaded file again', async () => {
    const generateDemoAnalysisSpy = vi.spyOn(analysisModule, 'generateDemoAnalysis');

    render(<App />);

    const file = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    const input = screen.getByLabelText('上传方言音频');

    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    fireEvent.click(screen.getByRole('button', { name: '重新上传，再测一次' }));
    fireEvent.change(input, { target: { files: [file] } });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    expect(generateDemoAnalysisSpy).toHaveBeenCalledTimes(2);
    expect(generateDemoAnalysisSpy.mock.calls[0][0]).toBe(generateDemoAnalysisSpy.mock.calls[1][0]);
  });

  it('normalizes analysis presentation to the highest-probability top five candidates', async () => {
    vi.spyOn(analysisModule, 'generateDemoAnalysis').mockReturnValue({
      ...demoScenarios[0],
      topCandidate: {
        ...demoScenarios[0].topCandidate,
        label: '旧的摘要候选',
        probability: 12,
        color: '#111111',
      },
      candidates: [
        {
          label: '第五候选',
          probability: 11,
          color: '#555555',
          description: '第五名',
        },
        {
          label: '第六候选',
          probability: 9,
          color: '#666666',
          description: '第六名',
        },
        {
          label: '最高候选',
          probability: 30,
          color: '#101010',
          description: '最高',
        },
        {
          label: '第三候选',
          probability: 18,
          color: '#333333',
          description: '第三名',
        },
        {
          label: '第二候选',
          probability: 22,
          color: '#222222',
          description: '第二名',
        },
        {
          label: '第四候选',
          probability: 10,
          color: '#444444',
          description: '第四名',
        },
      ],
    });

    render(<App />);

    const file = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    fireEvent.change(screen.getByLabelText('上传方言音频'), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    expect(
      screen.getByRole('heading', { name: '最高候选' }),
    ).toBeInTheDocument();
    expect(screen.getByText('概率参考 30%')).toBeInTheDocument();
    expect(screen.queryByText('旧的摘要候选')).not.toBeInTheDocument();
    expect(screen.queryByText('第六候选')).not.toBeInTheDocument();
    expect(screen.getByText('第五候选')).toBeInTheDocument();
  });

  it('surfaces pre-upload and invalid-upload errors, then resets to the empty preview state', async () => {
    vi.spyOn(analysisModule, 'generateDemoAnalysis').mockReturnValue(demoScenarios[0]);

    render(<App />);

    fireEvent.click(screen.getAllByRole('button', { name: '开始分析' })[0]);

    expect(
      screen.getByText('请先选择音频文件，再开始分析。'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('上传方言音频'), {
      target: { files: [new File(['bad'], 'bad.txt', { type: 'text/plain' })] },
    });

    expect(
      screen.getByText('请上传 MP3、WAV、M4A 或 OGG 音频文件。'),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('上传方言音频'), {
      target: { files: [new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' })] },
    });
    fireEvent.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    expect(screen.getByText('最可能接近')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '重新上传，再测一次' }));

    expect(screen.queryByText('最可能接近')).not.toBeInTheDocument();
    expect(
      screen.getByText('上传后将在这里显示文件信息、音频预览和分析入口。'),
    ).toBeInTheDocument();
  });
});
