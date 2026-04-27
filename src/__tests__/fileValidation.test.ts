import { describe, expect, it } from 'vitest';
import { MAX_AUDIO_BYTES, validateAudioFile } from '../lib/fileValidation';

describe('validateAudioFile', () => {
  it('accepts supported audio files up to 12 MB', () => {
    const file = new File(['demo'], 'dialect.mp3', { type: 'audio/mpeg' });

    expect(validateAudioFile(file)).toEqual({ ok: true });
  });

  it('accepts files exactly at the 12 MB boundary', () => {
    const file = new File([new Uint8Array(MAX_AUDIO_BYTES)], 'exact.wav', {
      type: 'audio/wav',
    });

    expect(validateAudioFile(file)).toEqual({ ok: true });
  });

  it('accepts supported extensions when the MIME type is empty', () => {
    const file = new File(['demo'], 'dialect.ogg', { type: '' });

    expect(validateAudioFile(file)).toEqual({ ok: true });
  });

  it('rejects unsupported file types', () => {
    const file = new File(['demo'], 'notes.txt', { type: 'text/plain' });

    expect(validateAudioFile(file)).toEqual({
      ok: false,
      message: '请上传 MP3、WAV、M4A 或 OGG 音频文件。',
    });
  });

  it('rejects incompatible MIME types even when the extension looks supported', () => {
    const file = new File(['demo'], 'fake.mp3', { type: 'text/plain' });

    expect(validateAudioFile(file)).toEqual({
      ok: false,
      message: '请上传 MP3、WAV、M4A 或 OGG 音频文件。',
    });
  });

  it('rejects files over 12 MB', () => {
    const file = new File([new Uint8Array(12 * 1024 * 1024 + 1)], 'long.wav', {
      type: 'audio/wav',
    });

    expect(validateAudioFile(file)).toEqual({
      ok: false,
      message: '音频文件需小于 12MB，便于现场演示快速处理。',
    });
  });
});
