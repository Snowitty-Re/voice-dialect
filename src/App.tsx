import { useEffect, useMemo, useState } from 'react';
import { AnalysisProgress } from './components/AnalysisProgress';
import { AudioPreview } from './components/AudioPreview';
import { CandidateList } from './components/CandidateList';
import { RegionPieChart } from './components/RegionPieChart';
import { ResultSummary } from './components/ResultSummary';
import { SignalTags } from './components/SignalTags';
import { UploadPanel } from './components/UploadPanel';
import { generateDemoAnalysis } from './lib/generateDemoAnalysis';
import { validateAudioFile } from './lib/fileValidation';
import type { DialectAnalysisResult } from './types/dialect';

const ANALYSIS_STAGE_INTERVAL = 1200;
const TOTAL_STAGE_COUNT = 3;
const DISPLAY_CANDIDATE_LIMIT = 5;

function getFileAnalysisSeed(file: File) {
  const metadata = `${file.name}:${file.size}:${file.type}`;
  let hash = 0;

  for (const character of metadata) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return hash;
}

function normalizeAnalysisForDisplay(
  rawAnalysis: DialectAnalysisResult,
): DialectAnalysisResult {
  const sortedCandidates = [...rawAnalysis.candidates]
    .sort((left, right) => right.probability - left.probability)
    .slice(0, DISPLAY_CANDIDATE_LIMIT);
  const highestProbabilityCandidate = sortedCandidates[0];

  if (!highestProbabilityCandidate) {
    return {
      ...rawAnalysis,
      candidates: sortedCandidates,
    };
  }

  return {
    ...rawAnalysis,
    candidates: sortedCandidates,
    topCandidate: {
      ...rawAnalysis.topCandidate,
      label: highestProbabilityCandidate.label,
      probability: highestProbabilityCandidate.probability,
      color: highestProbabilityCandidate.color,
    },
  };
}

export default function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DialectAnalysisResult | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!isAnalyzing) {
      return;
    }

    const timers = [
      window.setTimeout(() => setStageIndex(1), ANALYSIS_STAGE_INTERVAL),
      window.setTimeout(() => setStageIndex(2), ANALYSIS_STAGE_INTERVAL * 2),
      window.setTimeout(() => {
        setAnalysis(generateDemoAnalysis(selectedFile ? getFileAnalysisSeed(selectedFile) : undefined));
        setIsAnalyzing(false);
      }, ANALYSIS_STAGE_INTERVAL * TOTAL_STAGE_COUNT),
    ];

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [isAnalyzing, selectedFile]);

  const readyToAnalyze = useMemo(
    () => Boolean(selectedFile && audioUrl && !isAnalyzing),
    [audioUrl, isAnalyzing, selectedFile],
  );
  const displayAnalysis = useMemo(
    () => (analysis ? normalizeAnalysisForDisplay(analysis) : null),
    [analysis],
  );

  const clearPreviewState = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setSelectedFile(null);
    setAudioUrl(null);
    setAnalysis(null);
    setStageIndex(0);
    setIsAnalyzing(false);
  };

  const handleFileSelect = (file: File) => {
    if (isAnalyzing) {
      return;
    }

    const validation = validateAudioFile(file);

    if (!validation.ok) {
      clearPreviewState();
      setErrorMessage(validation.message);
      return;
    }

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setErrorMessage(null);
    setAnalysis(null);
    setStageIndex(0);
    setSelectedFile(file);
    setAudioUrl(URL.createObjectURL(file));
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      setErrorMessage('请先选择音频文件，再开始分析。');
      return;
    }

    setErrorMessage(null);
    setAnalysis(null);
    setStageIndex(0);
    setIsAnalyzing(true);
  };

  const handleReset = () => {
    clearPreviewState();
    setErrorMessage(null);
  };

  return (
    <main className="app-shell">
      <section className="hero-card">
        <p className="eyebrow">Dialect Probability Demo</p>
        <h1>方言口音大致区域比对</h1>
        <p className="hero-copy">上传一段方言片段，获得概率化地域候选</p>
        <p className="hero-note">
          仅供演示，不构成严谨语言学结论或地域精准判定。
        </p>
      </section>

      <section className="app-grid">
        <UploadPanel
          onFileSelect={handleFileSelect}
          errorMessage={errorMessage}
          disabled={isAnalyzing}
        />
        {selectedFile && audioUrl ? (
          <AudioPreview
            file={selectedFile}
            audioUrl={audioUrl}
            onAnalyze={handleAnalyze}
            disabled={!readyToAnalyze}
          />
        ) : (
          <section className="panel preview-panel panel-empty">
            <p>上传后将在这里显示文件信息、音频预览和分析入口。</p>
            <button
              className="primary-button"
              type="button"
              onClick={handleAnalyze}
            >
              开始分析
            </button>
          </section>
        )}
      </section>

      {isAnalyzing ? <AnalysisProgress stageIndex={stageIndex} /> : null}
      {displayAnalysis ? (
        <>
          <section className="result-grid">
            <ResultSummary analysis={displayAnalysis} />
            <RegionPieChart candidates={displayAnalysis.candidates} />
          </section>
          <section className="result-grid result-grid-bottom">
            <CandidateList candidates={displayAnalysis.candidates} />
            <SignalTags
              signals={displayAnalysis.signals}
              disclaimer={displayAnalysis.disclaimer}
            />
          </section>
          <div className="reset-row">
            <button
              className="secondary-button"
              type="button"
              onClick={handleReset}
            >
              重新上传，再测一次
            </button>
          </div>
        </>
      ) : null}
    </main>
  );
}
