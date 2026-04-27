type AudioPreviewProps = {
  file: File;
  audioUrl: string;
  onAnalyze: () => void;
  disabled: boolean;
};

function formatBytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function AudioPreview({
  file,
  audioUrl,
  onAnalyze,
  disabled,
}: AudioPreviewProps) {
  return (
    <section className="panel preview-panel">
      <div className="panel-heading">
        <p className="section-kicker">文件预览</p>
        <h2>已接收待分析样本</h2>
      </div>
      <dl className="file-meta">
        <div>
          <dt>文件名</dt>
          <dd>{file.name}</dd>
        </div>
        <div>
          <dt>文件大小</dt>
          <dd>{formatBytes(file.size)}</dd>
        </div>
        <div>
          <dt>文件格式</dt>
          <dd>{file.type || '未知格式'}</dd>
        </div>
      </dl>
      <audio className="audio-player" controls src={audioUrl}>
        浏览器不支持音频播放。
      </audio>
      <button
        className="primary-button"
        type="button"
        onClick={onAnalyze}
        disabled={disabled}
      >
        开始分析
      </button>
    </section>
  );
}
