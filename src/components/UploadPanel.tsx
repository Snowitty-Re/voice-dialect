type UploadPanelProps = {
  onFileSelect: (file: File) => void;
  errorMessage: string | null;
};

export function UploadPanel({ onFileSelect, errorMessage }: UploadPanelProps) {
  return (
    <section className="panel upload-panel">
      <div className="panel-heading">
        <p className="section-kicker">音频输入</p>
        <h2>上传一段方言片段</h2>
      </div>
      <label className="upload-dropzone" htmlFor="audio-upload">
        <input
          id="audio-upload"
          className="sr-only"
          type="file"
          accept="audio/mp3,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg"
          aria-label="上传方言音频"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              onFileSelect(file);
            }
          }}
        />
        <span className="upload-badge">Drop / Select</span>
        <strong>拖拽音频到此处，或点击选择本地文件</strong>
        <span>支持 MP3、WAV、M4A、OGG，建议 30 秒以内语音片段。</span>
      </label>
      {errorMessage ? <p className="inline-error">{errorMessage}</p> : null}
    </section>
  );
}
