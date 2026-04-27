# Dialect Comparison Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page React demo where a user uploads a local audio clip, watches a staged “analysis” flow, and receives a probability-based fine-grained dialect-region result with a pie chart.

**Architecture:** A Vite + React + TypeScript SPA keeps all state in the browser. Upload validation, demo-result generation, analysis timing, and result presentation are split into focused modules so the fake data flow can later be swapped for a real API without changing the UI contract.

**Tech Stack:** Vite, React, TypeScript, Vitest, Testing Library, Recharts, plain CSS

---

## File Structure

- Create `package.json`
  - Declares runtime dependencies, dev dependencies, and scripts for dev, build, and tests.
- Create `tsconfig.json`
  - Enables strict TypeScript, React JSX transform, and source/test compilation.
- Create `vite.config.ts`
  - Configures React plugin, Vitest environment, and setup file.
- Create `vitest.setup.ts`
  - Adds Testing Library matchers and browser API stubs used by component tests.
- Create `index.html`
  - Bootstraps the SPA root node.
- Create `src/main.tsx`
  - Mounts the React app.
- Create `src/styles.css`
  - Holds the full visual system, layout, motion, and responsive rules.
- Create `src/App.tsx`
  - Owns app state, upload flow, analysis timing, and final result rendering.
- Create `src/types/dialect.ts`
  - Defines the shared data contracts for candidates and generated analysis results.
- Create `src/data/demoScenarios.ts`
  - Stores preset scenario payloads for different dialect clusters.
- Create `src/lib/generateDemoAnalysis.ts`
  - Selects and normalizes one demo scenario for display.
- Create `src/lib/fileValidation.ts`
  - Validates MIME type and file size before analysis starts.
- Create `src/components/UploadPanel.tsx`
  - Handles file selection UI, drag/drop affordance, and constraints copy.
- Create `src/components/AudioPreview.tsx`
  - Shows uploaded file metadata and browser audio preview.
- Create `src/components/AnalysisProgress.tsx`
  - Shows the staged analysis timeline and progress meter.
- Create `src/components/ResultSummary.tsx`
  - Shows top candidate, probability, cluster summary, and summary copy.
- Create `src/components/RegionPieChart.tsx`
  - Renders the pie chart for top candidate distribution.
- Create `src/components/CandidateList.tsx`
  - Lists the fine-grained candidates with color swatches and probability labels.
- Create `src/components/SignalTags.tsx`
  - Renders acoustic-signal chips and the disclaimer.
- Create `src/__tests__/app-shell.test.tsx`
  - Verifies the initial hero screen and disabled CTA.
- Create `src/__tests__/generateDemoAnalysis.test.ts`
  - Verifies demo result structure, probability ranges, and total sum.
- Create `src/__tests__/fileValidation.test.ts`
  - Verifies upload validation logic for supported/unsupported files.
- Create `src/__tests__/App.flow.test.tsx`
  - Verifies the upload → analyze → results → reset flow.

## Task 1: Scaffold the App Shell and Test Harness

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `vitest.setup.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`
- Create: `src/__tests__/app-shell.test.tsx`

- [ ] **Step 1: Write the failing shell test and test/runtime config**

```json
{
  "name": "voice-dialect",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "recharts": "^2.15.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.3.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/react": "^19.1.3",
    "@types/react-dom": "^19.1.2",
    "@vitejs/plugin-react": "^5.0.0",
    "jsdom": "^26.1.0",
    "typescript": "^5.8.3",
    "vite": "^6.3.5",
    "vitest": "^3.1.2"
  }
}
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "types": ["vitest/globals", "@testing-library/jest-dom", "vite/client"]
  },
  "include": ["src", "vite.config.ts", "vitest.setup.ts"]
}
```

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
});
```

```ts
import '@testing-library/jest-dom/vitest';
```

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>方言口音大致区域比对</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```tsx
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App shell', () => {
  it('renders the hero copy and disabled analysis button before upload', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: '方言口音大致区域比对' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('上传一段方言片段，获得概率化地域候选'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '开始分析' }),
    ).toBeDisabled();
  });
});
```

- [ ] **Step 2: Install dependencies**

Run: `pnpm install`  
Expected: lockfile created and install exits with code 0.

- [ ] **Step 3: Run the shell test to verify it fails**

Run: `pnpm exec vitest run src/__tests__/app-shell.test.tsx`  
Expected: FAIL because `src/App.tsx` does not exist yet or does not render the expected heading/button.

- [ ] **Step 4: Write the minimal app shell implementation**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

```tsx
export default function App() {
  return (
    <main className="app-shell">
      <section className="hero-card">
        <p className="eyebrow">Dialect Probability Demo</p>
        <h1>方言口音大致区域比对</h1>
        <p className="hero-copy">上传一段方言片段，获得概率化地域候选</p>
        <p className="hero-note">
          仅供演示，不构成严谨语言学结论或地域精准判定。
        </p>
        <div className="hero-actions">
          <button className="primary-button" type="button" disabled>
            开始分析
          </button>
        </div>
      </section>
    </main>
  );
}
```

```css
:root {
  color-scheme: dark;
  --page-bg: #0d1620;
  --panel-bg: rgba(255, 248, 238, 0.94);
  --panel-text: #12202d;
  --muted-text: #536170;
  --accent: #c76a3f;
  --accent-soft: rgba(199, 106, 63, 0.12);
  --border: rgba(18, 32, 45, 0.12);
  --shadow: 0 24px 70px rgba(5, 9, 13, 0.35);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  font-family: "IBM Plex Sans", "PingFang SC", "Helvetica Neue", sans-serif;
  background:
    radial-gradient(circle at top left, rgba(220, 128, 83, 0.18), transparent 32%),
    radial-gradient(circle at 80% 20%, rgba(129, 174, 198, 0.2), transparent 24%),
    linear-gradient(160deg, #0d1620, #152739 45%, #10293d);
  color: #f5efe7;
}

#root {
  min-height: 100vh;
}

.app-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 20px 56px;
}

.hero-card {
  width: min(720px, 100%);
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 32px;
  background: linear-gradient(180deg, rgba(11, 21, 31, 0.82), rgba(12, 26, 38, 0.96));
  box-shadow: var(--shadow);
  backdrop-filter: blur(18px);
}

.eyebrow {
  margin: 0 0 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(255, 240, 224, 0.72);
  font-size: 12px;
}

.hero-card h1 {
  margin: 0;
  font-family: "Noto Serif SC", "Songti SC", serif;
  font-size: clamp(36px, 6vw, 60px);
  line-height: 1.05;
}

.hero-copy {
  margin: 18px 0 10px;
  max-width: 34rem;
  font-size: 18px;
  line-height: 1.7;
}

.hero-note {
  margin: 0;
  color: rgba(245, 239, 231, 0.74);
  line-height: 1.7;
}

.hero-actions {
  margin-top: 28px;
}

.primary-button {
  border: 0;
  border-radius: 999px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 700;
  color: #fefbf5;
  background: var(--accent);
}

.primary-button:disabled {
  cursor: not-allowed;
  opacity: 0.42;
}
```

- [ ] **Step 5: Run the shell test to verify it passes**

Run: `pnpm exec vitest run src/__tests__/app-shell.test.tsx`  
Expected: PASS with 1 test passed.

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json vite.config.ts vitest.setup.ts index.html src/main.tsx src/App.tsx src/styles.css src/__tests__/app-shell.test.tsx pnpm-lock.yaml
git commit -m "chore: scaffold dialect demo shell"
```

## Task 2: Add the Demo Analysis Data Model

**Files:**
- Create: `src/types/dialect.ts`
- Create: `src/data/demoScenarios.ts`
- Create: `src/lib/generateDemoAnalysis.ts`
- Create: `src/__tests__/generateDemoAnalysis.test.ts`

- [ ] **Step 1: Write the failing analysis-generation test**

```ts
import { describe, expect, it } from 'vitest';
import { generateDemoAnalysis } from '../lib/generateDemoAnalysis';

describe('generateDemoAnalysis', () => {
  it('returns five candidates whose probability sum is exactly 100', () => {
    const result = generateDemoAnalysis(0);
    const total = result.candidates.reduce(
      (sum, candidate) => sum + candidate.probability,
      0,
    );

    expect(result.topCandidate.label).toBe('四川省成都市双流区');
    expect(result.candidates).toHaveLength(5);
    expect(total).toBe(100);
  });

  it('keeps probabilities in a realistic demo range', () => {
    const result = generateDemoAnalysis(1);

    for (const candidate of result.candidates) {
      expect(candidate.probability).toBeGreaterThanOrEqual(8);
      expect(candidate.probability).toBeLessThanOrEqual(28);
    }
  });
});
```

- [ ] **Step 2: Run the generator test to verify it fails**

Run: `pnpm exec vitest run src/__tests__/generateDemoAnalysis.test.ts`  
Expected: FAIL because the generator module and types do not exist yet.

- [ ] **Step 3: Write the minimal analysis data implementation**

```ts
export type DialectCandidate = {
  label: string;
  probability: number;
  description: string;
  color: string;
};

export type DialectAnalysisResult = {
  topCandidate: DialectCandidate;
  candidates: DialectCandidate[];
  clusterSummary: string;
  summary: string;
  signals: string[];
  disclaimer: string;
};
```

```ts
import type { DialectAnalysisResult } from '../types/dialect';

export const demoScenarios: DialectAnalysisResult[] = [
  {
    topCandidate: {
      label: '四川省成都市双流区',
      probability: 24,
      description: '候选结果在成渝交界语音带中最靠近成都平原一侧。',
      color: '#c76a3f',
    },
    candidates: [
      {
        label: '四川省成都市双流区',
        probability: 24,
        description: '声调走向偏平缓，尾音收束较短。',
        color: '#c76a3f',
      },
      {
        label: '重庆市荣昌区',
        probability: 22,
        description: '高相似候选，整体语流速度接近。',
        color: '#d8874d',
      },
      {
        label: '四川省内江市东兴区',
        probability: 20,
        description: '卷舌感弱，停顿位置相似。',
        color: '#e09b65',
      },
      {
        label: '四川省资阳市乐至县',
        probability: 18,
        description: '部分韵尾处理与主候选接近。',
        color: '#e7b485',
      },
      {
        label: '重庆市大足区龙岗街道',
        probability: 16,
        description: '语调起伏区间相近，但稳定性略低。',
        color: '#f0d1b1',
      },
    ],
    clusterSummary: '高概率候选主要聚集在川东至渝西口音带。',
    summary:
      '这段样本更接近西南官话成渝交界一线的表达方式，但分布仍然呈现多个相邻县区共同聚集的特征。',
    signals: ['语调上扬明显', '鼻音偏重', '部分声母弱化'],
    disclaimer:
      '该结果为演示型概率推断，仅用于展示地域口音候选分布，不代表精确籍贯、常住地或严格语言学判定。',
  },
  {
    topCandidate: {
      label: '福建省泉州市晋江市陈埭镇',
      probability: 23,
      description: '候选结果在闽南沿海音色中最接近晋江一带。',
      color: '#c76a3f',
    },
    candidates: [
      {
        label: '福建省泉州市晋江市陈埭镇',
        probability: 23,
        description: '句尾收音和音节密度最接近。',
        color: '#c76a3f',
      },
      {
        label: '福建省厦门市同安区',
        probability: 21,
        description: '韵腹明亮度接近。',
        color: '#d8874d',
      },
      {
        label: '福建省漳州市龙海区',
        probability: 20,
        description: '局部语调起伏相似。',
        color: '#e09b65',
      },
      {
        label: '广东省汕头市澄海区',
        probability: 19,
        description: '海陆交互口音带中存在近似特征。',
        color: '#e7b485',
      },
      {
        label: '福建省泉州市南安市水头镇',
        probability: 17,
        description: '连读节奏有相似之处。',
        color: '#f0d1b1',
      },
    ],
    clusterSummary: '高概率候选主要集中在闽南沿海及相邻潮汕区域。',
    summary:
      '样本整体更接近闽南沿海口音群，但多个候选点位于相邻海岸带，说明其区域特征具有连片相似性。',
    signals: ['连读密度较高', '尾音收束清晰', '句内节奏偏紧'],
    disclaimer:
      '该结果为演示型概率推断，仅用于展示地域口音候选分布，不代表精确籍贯、常住地或严格语言学判定。',
  },
  {
    topCandidate: {
      label: '湖南省长沙市望城区',
      probability: 22,
      description: '候选点集中在长株潭与湘北过渡区域。',
      color: '#c76a3f',
    },
    candidates: [
      {
        label: '湖南省长沙市望城区',
        probability: 22,
        description: '整体语调走势最为接近。',
        color: '#c76a3f',
      },
      {
        label: '湖南省岳阳市湘阴县',
        probability: 21,
        description: '声母释放强度相近。',
        color: '#d8874d',
      },
      {
        label: '湖北省咸宁市嘉鱼县',
        probability: 20,
        description: '句中停顿分布接近。',
        color: '#e09b65',
      },
      {
        label: '湖南省株洲市醴陵市',
        probability: 19,
        description: '局部韵母张力相似。',
        color: '#e7b485',
      },
      {
        label: '湖南省长沙市宁乡市',
        probability: 18,
        description: '整体节奏落点相近。',
        color: '#f0d1b1',
      },
    ],
    clusterSummary: '高概率候选主要位于湘北至鄂南过渡区域。',
    summary:
      '这段样本呈现出较明显的两湖交界口音特征，主候选与周边县市形成连续分布，而不是单点命中。',
    signals: ['句内停顿均匀', '齿龈音偏强', '尾段延长明显'],
    disclaimer:
      '该结果为演示型概率推断，仅用于展示地域口音候选分布，不代表精确籍贯、常住地或严格语言学判定。',
  },
];
```

```ts
import { demoScenarios } from '../data/demoScenarios';
import type { DialectAnalysisResult } from '../types/dialect';

export function generateDemoAnalysis(seed?: number): DialectAnalysisResult {
  const index =
    typeof seed === 'number'
      ? Math.abs(seed) % demoScenarios.length
      : Math.floor(Math.random() * demoScenarios.length);

  return demoScenarios[index];
}
```

- [ ] **Step 4: Run the generator test to verify it passes**

Run: `pnpm exec vitest run src/__tests__/generateDemoAnalysis.test.ts`  
Expected: PASS with both tests green.

- [ ] **Step 5: Run the shell test to confirm no regression**

Run: `pnpm exec vitest run src/__tests__/app-shell.test.tsx src/__tests__/generateDemoAnalysis.test.ts`  
Expected: PASS with 3 tests passed.

- [ ] **Step 6: Commit**

```bash
git add src/types/dialect.ts src/data/demoScenarios.ts src/lib/generateDemoAnalysis.ts src/__tests__/generateDemoAnalysis.test.ts
git commit -m "feat: add demo dialect analysis data"
```

## Task 3: Add File Validation Rules

**Files:**
- Create: `src/lib/fileValidation.ts`
- Create: `src/__tests__/fileValidation.test.ts`

- [ ] **Step 1: Write the failing file-validation test**

```ts
import { describe, expect, it } from 'vitest';
import { validateAudioFile } from '../lib/fileValidation';

describe('validateAudioFile', () => {
  it('accepts supported audio files up to 12 MB', () => {
    const file = new File(['demo'], 'dialect.mp3', { type: 'audio/mpeg' });

    expect(validateAudioFile(file)).toEqual({ ok: true });
  });

  it('rejects unsupported file types', () => {
    const file = new File(['demo'], 'notes.txt', { type: 'text/plain' });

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
```

- [ ] **Step 2: Run the file-validation test to verify it fails**

Run: `pnpm exec vitest run src/__tests__/fileValidation.test.ts`  
Expected: FAIL because the validation module does not exist yet.

- [ ] **Step 3: Write the minimal validation utility**

```ts
const MAX_AUDIO_BYTES = 12 * 1024 * 1024;
const SUPPORTED_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
]);

type ValidationResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
    };

export function validateAudioFile(file: File): ValidationResult {
  if (!SUPPORTED_TYPES.has(file.type)) {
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
```

- [ ] **Step 4: Run the file-validation test to verify it passes**

Run: `pnpm exec vitest run src/__tests__/fileValidation.test.ts`  
Expected: PASS with 3 tests passed.

- [ ] **Step 5: Run all existing tests**

Run: `pnpm exec vitest run src/__tests__/app-shell.test.tsx src/__tests__/generateDemoAnalysis.test.ts src/__tests__/fileValidation.test.ts`  
Expected: PASS with all tests green.

- [ ] **Step 6: Commit**

```bash
git add src/lib/fileValidation.ts src/__tests__/fileValidation.test.ts
git commit -m "feat: add upload validation rules"
```

## Task 4: Build the Upload, Preview, and Analysis Flow

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Modify: `vitest.setup.ts`
- Create: `src/components/UploadPanel.tsx`
- Create: `src/components/AudioPreview.tsx`
- Create: `src/components/AnalysisProgress.tsx`
- Create: `src/__tests__/App.flow.test.tsx`

- [ ] **Step 1: Write the failing flow test**

```tsx
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('App flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('uploads a valid file and finishes a staged analysis', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    const file = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    await user.upload(screen.getByLabelText('上传方言音频'), file);

    expect(screen.getByText('sample.mp3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '开始分析' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: '开始分析' }));

    expect(screen.getByText('声学特征提取')).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(3600);
    });

    expect(screen.getByText('最可能接近')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '重新上传，再测一次' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the flow test to verify it fails**

Run: `pnpm exec vitest run src/__tests__/App.flow.test.tsx`  
Expected: FAIL because the upload field, preview state, and analysis stages do not exist yet.

- [ ] **Step 3: Implement the upload, preview, and staged-analysis flow**

```ts
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

vi.stubGlobal('URL', {
  createObjectURL: vi.fn(() => 'blob:demo-audio'),
  revokeObjectURL: vi.fn(),
});
```

```tsx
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
```

```tsx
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
      <button className="primary-button" type="button" onClick={onAnalyze} disabled={disabled}>
        开始分析
      </button>
    </section>
  );
}
```

```tsx
const STAGES = ['声学特征提取', '口音模式比对', '生成候选分布'] as const;

type AnalysisProgressProps = {
  stageIndex: number;
};

export function AnalysisProgress({ stageIndex }: AnalysisProgressProps) {
  const progress = ((stageIndex + 1) / STAGES.length) * 100;

  return (
    <section className="panel progress-panel">
      <div className="panel-heading">
        <p className="section-kicker">分析进程</p>
        <h2>{STAGES[stageIndex]}</h2>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-value" style={{ width: `${progress}%` }} />
      </div>
      <ol className="stage-list">
        {STAGES.map((stage, index) => (
          <li
            key={stage}
            className={index <= stageIndex ? 'stage-item is-active' : 'stage-item'}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{stage}</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}
```

```tsx
import { useEffect, useMemo, useState } from 'react';
import { AnalysisProgress } from './components/AnalysisProgress';
import { AudioPreview } from './components/AudioPreview';
import { UploadPanel } from './components/UploadPanel';
import { validateAudioFile } from './lib/fileValidation';
import { generateDemoAnalysis } from './lib/generateDemoAnalysis';
import type { DialectAnalysisResult } from './types/dialect';

const ANALYSIS_STAGE_INTERVAL = 1200;
const TOTAL_STAGE_COUNT = 3;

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
        setAnalysis(generateDemoAnalysis());
        setIsAnalyzing(false);
      }, ANALYSIS_STAGE_INTERVAL * TOTAL_STAGE_COUNT),
    ];

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [isAnalyzing]);

  const readyToAnalyze = useMemo(
    () => Boolean(selectedFile && audioUrl && !isAnalyzing),
    [audioUrl, isAnalyzing, selectedFile],
  );

  const handleFileSelect = (file: File) => {
    const validation = validateAudioFile(file);

    if (!validation.ok) {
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

    setAnalysis(null);
    setStageIndex(0);
    setIsAnalyzing(true);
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
        <UploadPanel onFileSelect={handleFileSelect} errorMessage={errorMessage} />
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
            <button className="primary-button" type="button" disabled>
              开始分析
            </button>
          </section>
        )}
      </section>

      {isAnalyzing ? <AnalysisProgress stageIndex={stageIndex} /> : null}
      {analysis ? <section className="panel result-shell-note">分析已完成，结果卡片将在下一任务接入。</section> : null}
    </main>
  );
}
```

```css
.app-shell {
  max-width: 1180px;
  margin: 0 auto;
  min-height: 100vh;
  padding: 32px 20px 56px;
}

.app-grid {
  display: grid;
  gap: 20px;
  margin-top: 24px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.panel {
  border-radius: 28px;
  padding: 28px;
  background: var(--panel-bg);
  color: var(--panel-text);
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
}

.panel-heading h2 {
  margin: 4px 0 0;
  font-size: 28px;
}

.section-kicker {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted-text);
}

.upload-dropzone {
  margin-top: 20px;
  min-height: 240px;
  border-radius: 24px;
  border: 1px dashed rgba(18, 32, 45, 0.18);
  display: grid;
  place-items: center;
  gap: 12px;
  padding: 24px;
  background:
    radial-gradient(circle at top, rgba(199, 106, 63, 0.12), transparent 30%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.9), rgba(244, 236, 229, 0.8));
  text-align: center;
  cursor: pointer;
}

.upload-badge {
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 12px;
  font-weight: 700;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.inline-error {
  margin: 14px 0 0;
  color: #9f2f13;
  font-weight: 600;
}

.file-meta {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 20px 0;
}

.file-meta dt {
  font-size: 12px;
  text-transform: uppercase;
  color: var(--muted-text);
  letter-spacing: 0.08em;
}

.file-meta dd {
  margin: 8px 0 0;
  font-weight: 600;
}

.audio-player {
  width: 100%;
  margin-bottom: 18px;
}

.panel-empty {
  display: grid;
  align-content: center;
  gap: 18px;
  min-height: 360px;
}

.progress-panel {
  margin-top: 20px;
}

.progress-track {
  margin-top: 18px;
  height: 12px;
  border-radius: 999px;
  background: rgba(18, 32, 45, 0.08);
  overflow: hidden;
}

.progress-value {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--accent), #e7b485);
  transition: width 360ms ease;
}

.stage-list {
  list-style: none;
  padding: 0;
  margin: 20px 0 0;
  display: grid;
  gap: 12px;
}

.stage-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(18, 32, 45, 0.05);
  color: var(--muted-text);
}

.stage-item.is-active {
  background: rgba(199, 106, 63, 0.12);
  color: var(--panel-text);
}

.result-shell-note {
  margin-top: 20px;
}

@media (max-width: 860px) {
  .app-grid,
  .file-meta {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 4: Run the flow test to verify it passes**

Run: `pnpm exec vitest run src/__tests__/App.flow.test.tsx`  
Expected: PASS with the staged analysis flow completing after the timers advance.

- [ ] **Step 5: Run the complete suite**

Run: `pnpm exec vitest run`  
Expected: PASS with the shell, generator, validation, and flow tests all green.

- [ ] **Step 6: Commit**

```bash
git add vitest.setup.ts src/App.tsx src/styles.css src/components/UploadPanel.tsx src/components/AudioPreview.tsx src/components/AnalysisProgress.tsx src/__tests__/App.flow.test.tsx
git commit -m "feat: add upload and staged analysis flow"
```

## Task 5: Render the Result Views and Pie Chart

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/components/ResultSummary.tsx`
- Create: `src/components/RegionPieChart.tsx`
- Create: `src/components/CandidateList.tsx`
- Create: `src/components/SignalTags.tsx`
- Modify: `src/__tests__/App.flow.test.tsx`

- [ ] **Step 1: Extend the flow test to assert real result content**

```tsx
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('App flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });

  it('uploads, analyzes, and renders the top candidate breakdown', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    const file = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    await user.upload(screen.getByLabelText('上传方言音频'), file);
    await user.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      vi.advanceTimersByTime(3600);
    });

    expect(screen.getByText('最可能接近')).toBeInTheDocument();
    expect(screen.getByText('四川省成都市双流区')).toBeInTheDocument();
    expect(screen.getByText('概率参考 24%')).toBeInTheDocument();
    expect(screen.getByTestId('region-pie-chart')).toBeInTheDocument();
    expect(screen.getByText('高概率候选主要聚集在川东至渝西口音带。')).toBeInTheDocument();
    expect(screen.getByText('语调上扬明显')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the updated flow test to verify it fails**

Run: `pnpm exec vitest run src/__tests__/App.flow.test.tsx`  
Expected: FAIL because the app still renders the interim analysis note instead of the real result cards.

- [ ] **Step 3: Implement the result presentation components**

```tsx
import type { DialectAnalysisResult } from '../types/dialect';

type ResultSummaryProps = {
  analysis: DialectAnalysisResult;
};

export function ResultSummary({ analysis }: ResultSummaryProps) {
  return (
    <section className="panel summary-panel">
      <p className="section-kicker">主判断</p>
      <p className="summary-label">最可能接近</p>
      <h2>{analysis.topCandidate.label}</h2>
      <p className="summary-probability">概率参考 {analysis.topCandidate.probability}%</p>
      <p className="summary-cluster">{analysis.clusterSummary}</p>
      <p className="summary-copy">{analysis.summary}</p>
    </section>
  );
}
```

```tsx
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { DialectCandidate } from '../types/dialect';

type RegionPieChartProps = {
  candidates: DialectCandidate[];
};

export function RegionPieChart({ candidates }: RegionPieChartProps) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <p className="section-kicker">候选分布</p>
        <h2>Top 5 地点概率饼图</h2>
      </div>
      <div className="chart-shell" data-testid="region-pie-chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={candidates}
              dataKey="probability"
              nameKey="label"
              innerRadius={72}
              outerRadius={108}
              paddingAngle={3}
            >
              {candidates.map((candidate) => (
                <Cell key={candidate.label} fill={candidate.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => [`${value}%`, '概率参考']} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
```

```tsx
import type { DialectCandidate } from '../types/dialect';

type CandidateListProps = {
  candidates: DialectCandidate[];
};

export function CandidateList({ candidates }: CandidateListProps) {
  return (
    <section className="panel candidate-panel">
      <div className="panel-heading">
        <p className="section-kicker">细粒度候选</p>
        <h2>可能区域列表</h2>
      </div>
      <ul className="candidate-list">
        {candidates.map((candidate) => (
          <li className="candidate-item" key={candidate.label}>
            <div className="candidate-title">
              <span
                className="candidate-dot"
                style={{ backgroundColor: candidate.color }}
                aria-hidden="true"
              />
              <strong>{candidate.label}</strong>
            </div>
            <span className="candidate-probability">{candidate.probability}%</span>
            <p>{candidate.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

```tsx
type SignalTagsProps = {
  signals: string[];
  disclaimer: string;
};

export function SignalTags({ signals, disclaimer }: SignalTagsProps) {
  return (
    <section className="panel signal-panel">
      <div className="panel-heading">
        <p className="section-kicker">识别依据</p>
        <h2>概率判断说明</h2>
      </div>
      <div className="signal-list">
        {signals.map((signal) => (
          <span className="signal-chip" key={signal}>
            {signal}
          </span>
        ))}
      </div>
      <p className="disclaimer-copy">{disclaimer}</p>
    </section>
  );
}
```

```tsx
import { useEffect, useMemo, useState } from 'react';
import { AnalysisProgress } from './components/AnalysisProgress';
import { AudioPreview } from './components/AudioPreview';
import { CandidateList } from './components/CandidateList';
import { RegionPieChart } from './components/RegionPieChart';
import { ResultSummary } from './components/ResultSummary';
import { SignalTags } from './components/SignalTags';
import { UploadPanel } from './components/UploadPanel';
import { validateAudioFile } from './lib/fileValidation';
import { generateDemoAnalysis } from './lib/generateDemoAnalysis';
import type { DialectAnalysisResult } from './types/dialect';

const ANALYSIS_STAGE_INTERVAL = 1200;
const TOTAL_STAGE_COUNT = 3;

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
        setAnalysis(generateDemoAnalysis());
        setIsAnalyzing(false);
      }, ANALYSIS_STAGE_INTERVAL * TOTAL_STAGE_COUNT),
    ];

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [isAnalyzing]);

  const readyToAnalyze = useMemo(
    () => Boolean(selectedFile && audioUrl && !isAnalyzing),
    [audioUrl, isAnalyzing, selectedFile],
  );

  const handleFileSelect = (file: File) => {
    const validation = validateAudioFile(file);

    if (!validation.ok) {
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

    setAnalysis(null);
    setStageIndex(0);
    setIsAnalyzing(true);
  };

  const handleReset = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setSelectedFile(null);
    setAudioUrl(null);
    setStageIndex(0);
    setIsAnalyzing(false);
    setErrorMessage(null);
    setAnalysis(null);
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
        <UploadPanel onFileSelect={handleFileSelect} errorMessage={errorMessage} />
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
            <button className="primary-button" type="button" disabled>
              开始分析
            </button>
          </section>
        )}
      </section>

      {isAnalyzing ? <AnalysisProgress stageIndex={stageIndex} /> : null}

      {analysis ? (
        <>
          <section className="result-grid">
            <ResultSummary analysis={analysis} />
            <RegionPieChart candidates={analysis.candidates} />
          </section>
          <section className="result-grid result-grid-bottom">
            <CandidateList candidates={analysis.candidates} />
            <SignalTags signals={analysis.signals} disclaimer={analysis.disclaimer} />
          </section>
          <div className="reset-row">
            <button className="secondary-button" type="button" onClick={handleReset}>
              重新上传，再测一次
            </button>
          </div>
        </>
      ) : null}
    </main>
  );
}
```

```css
.result-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 20px;
  margin-top: 20px;
}

.result-grid-bottom {
  grid-template-columns: 1fr 0.9fr;
}

.summary-panel h2 {
  margin: 10px 0 0;
  font-family: "Noto Serif SC", "Songti SC", serif;
  font-size: clamp(30px, 4vw, 42px);
  line-height: 1.2;
}

.summary-label {
  margin: 18px 0 0;
  color: var(--muted-text);
}

.summary-probability {
  margin: 12px 0 0;
  color: var(--accent);
  font-size: 20px;
  font-weight: 700;
}

.summary-cluster,
.summary-copy {
  line-height: 1.8;
}

.chart-shell {
  height: 320px;
  margin-top: 20px;
}

.candidate-list {
  list-style: none;
  margin: 20px 0 0;
  padding: 0;
  display: grid;
  gap: 14px;
}

.candidate-item {
  padding: 18px;
  border-radius: 18px;
  background: rgba(18, 32, 45, 0.04);
}

.candidate-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.candidate-dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  flex-shrink: 0;
}

.candidate-probability {
  display: inline-block;
  margin-top: 10px;
  color: var(--accent);
  font-weight: 700;
}

.candidate-item p {
  margin: 10px 0 0;
  color: var(--muted-text);
  line-height: 1.7;
}

.signal-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.signal-chip {
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(199, 106, 63, 0.12);
  color: var(--panel-text);
  font-weight: 600;
}

.disclaimer-copy {
  margin: 18px 0 0;
  color: var(--muted-text);
  line-height: 1.8;
}

.secondary-button {
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 700;
  color: #f5efe7;
  background: rgba(255, 255, 255, 0.05);
}

.reset-row {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

@media (max-width: 860px) {
  .result-grid,
  .result-grid-bottom {
    grid-template-columns: 1fr;
  }

  .chart-shell {
    height: 280px;
  }
}
```

- [ ] **Step 4: Run the updated flow test to verify it passes**

Run: `pnpm exec vitest run src/__tests__/App.flow.test.tsx`  
Expected: PASS with the real result cards and pie chart rendered.

- [ ] **Step 5: Run the full test suite**

Run: `pnpm exec vitest run`  
Expected: PASS with all tests green.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx src/styles.css src/components/ResultSummary.tsx src/components/RegionPieChart.tsx src/components/CandidateList.tsx src/components/SignalTags.tsx src/__tests__/App.flow.test.tsx
git commit -m "feat: render dialect result presentation"
```

## Task 6: Finish Error States, Reset Flow, and Production Verification

**Files:**
- Modify: `src/__tests__/App.flow.test.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Extend the flow test with error and reset coverage**

```tsx
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

describe('App flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });

  it('shows upload errors, renders results, and resets cleanly', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: '开始分析' })[0]);
    expect(screen.getByText('请先选择音频文件，再开始分析。')).toBeInTheDocument();

    const invalidFile = new File(['demo'], 'notes.txt', { type: 'text/plain' });
    await user.upload(screen.getByLabelText('上传方言音频'), invalidFile);
    expect(screen.getByText('请上传 MP3、WAV、M4A 或 OGG 音频文件。')).toBeInTheDocument();

    const validFile = new File(['voice'], 'sample.mp3', { type: 'audio/mpeg' });
    await user.upload(screen.getByLabelText('上传方言音频'), validFile);
    await user.click(screen.getByRole('button', { name: '开始分析' }));

    await act(async () => {
      vi.advanceTimersByTime(3600);
    });

    await user.click(screen.getByRole('button', { name: '重新上传，再测一次' }));

    expect(screen.queryByText('四川省成都市双流区')).not.toBeInTheDocument();
    expect(screen.getByText('上传后将在这里显示文件信息、音频预览和分析入口。')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the updated flow test to verify it fails**

Run: `pnpm exec vitest run src/__tests__/App.flow.test.tsx`  
Expected: FAIL because the empty-state button is disabled and the current layout does not surface an enabled “开始分析” action before upload, and the reset polish is incomplete.

- [ ] **Step 3: Implement the final flow polish**

```tsx
import { useEffect, useMemo, useState } from 'react';
import { AnalysisProgress } from './components/AnalysisProgress';
import { AudioPreview } from './components/AudioPreview';
import { CandidateList } from './components/CandidateList';
import { RegionPieChart } from './components/RegionPieChart';
import { ResultSummary } from './components/ResultSummary';
import { SignalTags } from './components/SignalTags';
import { UploadPanel } from './components/UploadPanel';
import { validateAudioFile } from './lib/fileValidation';
import { generateDemoAnalysis } from './lib/generateDemoAnalysis';
import type { DialectAnalysisResult } from './types/dialect';

const ANALYSIS_STAGE_INTERVAL = 1200;
const TOTAL_STAGE_COUNT = 3;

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
        setAnalysis(generateDemoAnalysis());
        setIsAnalyzing(false);
      }, ANALYSIS_STAGE_INTERVAL * TOTAL_STAGE_COUNT),
    ];

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [isAnalyzing]);

  const readyToAnalyze = useMemo(
    () => Boolean(selectedFile && audioUrl && !isAnalyzing),
    [audioUrl, isAnalyzing, selectedFile],
  );

  const resetState = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setSelectedFile(null);
    setAudioUrl(null);
    setStageIndex(0);
    setIsAnalyzing(false);
    setAnalysis(null);
  };

  const handleFileSelect = (file: File) => {
    const validation = validateAudioFile(file);

    if (!validation.ok) {
      setErrorMessage(validation.message);
      return;
    }

    resetState();
    setErrorMessage(null);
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
    resetState();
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
        <UploadPanel onFileSelect={handleFileSelect} errorMessage={errorMessage} />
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
            <button className="primary-button" type="button" onClick={handleAnalyze}>
              开始分析
            </button>
          </section>
        )}
      </section>

      {isAnalyzing ? <AnalysisProgress stageIndex={stageIndex} /> : null}

      {analysis ? (
        <>
          <section className="result-grid">
            <ResultSummary analysis={analysis} />
            <RegionPieChart candidates={analysis.candidates} />
          </section>
          <section className="result-grid result-grid-bottom">
            <CandidateList candidates={analysis.candidates} />
            <SignalTags signals={analysis.signals} disclaimer={analysis.disclaimer} />
          </section>
          <div className="reset-row">
            <button className="secondary-button" type="button" onClick={handleReset}>
              重新上传，再测一次
            </button>
          </div>
        </>
      ) : null}
    </main>
  );
}
```

```css
.primary-button,
.secondary-button,
.upload-dropzone {
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    opacity 180ms ease;
}

.primary-button:not(:disabled):hover,
.secondary-button:hover,
.upload-dropzone:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 26px rgba(10, 14, 18, 0.14);
}

.hero-card,
.panel,
.result-grid,
.reset-row {
  animation: rise-in 420ms ease both;
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

- [ ] **Step 4: Run the updated flow test to verify it passes**

Run: `pnpm exec vitest run src/__tests__/App.flow.test.tsx`  
Expected: PASS with the pre-upload error, invalid-file error, successful analysis, and reset behavior all covered.

- [ ] **Step 5: Run production verification**

Run: `pnpm exec vitest run && pnpm build`  
Expected: all tests PASS and Vite build completes with a generated `dist/` directory.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx src/styles.css src/__tests__/App.flow.test.tsx
git commit -m "feat: finalize dialect demo flow polish"
```
