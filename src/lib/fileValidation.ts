export const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

const SUPPORTED_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
]);

const SUPPORTED_EXTENSIONS = new Set(['.mp3', '.wav', '.m4a', '.ogg']);

type ValidationResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
    };

function hasSupportedAudioExtension(fileName: string) {
  const extensionStart = fileName.lastIndexOf('.');

  if (extensionStart === -1) {
    return false;
  }

  return SUPPORTED_EXTENSIONS.has(fileName.slice(extensionStart).toLowerCase());
}

export function validateAudioFile(file: File): ValidationResult {
  const hasSupportedType = SUPPORTED_TYPES.has(file.type);
  const hasMissingType = file.type === '';

  if (!hasSupportedType && (!hasMissingType || !hasSupportedAudioExtension(file.name))) {
    return {
      ok: false,
      message: '请上传 MP3、WAV、M4A 或 OGG 音频文件。',
    };
  }

  if (file.size > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      message: '音频文件需小于 12MB，便于现场演示快速处理。',
    };
  }

  return { ok: true };
}
