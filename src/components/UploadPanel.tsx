type UploadPanelProps = {
  onFileSelect: (file: File) => void;
  errorMessage: string | null;
  disabled: boolean;
};

export function UploadPanel({
  onFileSelect,
  errorMessage,
  disabled,
}: UploadPanelProps) {
  const handleFile = (file: File | null | undefined) => {
    if (disabled || !file) {
      return;
    }

    onFileSelect(file);
  };

  return (
    <section className="panel upload-panel">
      <div className="panel-heading">
        <p className="section-kicker">音频输入</p>
        <h2>上传一段方言片段</h2>
      </div>
      <label
        className="upload-dropzone"
        htmlFor="audio-upload"
        onDragOver={(event) => {
          event.preventDefault();

          if (disabled) {
            return;
          }
        }}
        onDrop={(event) => {
          event.preventDefault();

          if (disabled) {
            return;
          }

          handleFile(event.dataTransfer.files?.[0]);
        }}
      >
        <input
          id="audio-upload"
          className="sr-only"
          type="file"
          accept="audio/mp3,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/ogg,.mp3,.wav,.m4a,.ogg"
          aria-label="上传方言音频"
          disabled={disabled}
          onChange={(event) => {
            if (disabled) {
              event.currentTarget.value = '';
              return;
            }

            handleFile(event.target.files?.[0]);
            event.currentTarget.value = '';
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
