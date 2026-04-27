import type { DialectAnalysisResult, DialectCandidate } from '../types/dialect';

type ScenarioDefinition = Omit<DialectAnalysisResult, 'topCandidate'> & {
  candidates: [DialectCandidate, ...DialectCandidate[]];
  topCandidateDescription: string;
};

function getTopCandidate(candidates: ScenarioDefinition['candidates']) {
  return candidates.reduce((highest, candidate) =>
    candidate.probability > highest.probability ? candidate : highest,
  );
}

function createScenario(
  scenario: ScenarioDefinition,
): DialectAnalysisResult {
  const { topCandidateDescription, ...analysisResult } = scenario;
  const winningCandidate = getTopCandidate(analysisResult.candidates);

  return {
    ...analysisResult,
    topCandidate: {
      ...winningCandidate,
      description: topCandidateDescription,
    },
  };
}

export const demoScenarios: DialectAnalysisResult[] = [
  createScenario({
    topCandidateDescription: '候选结果在成渝交界语音带中最靠近成都平原一侧。',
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
  }),
  createScenario({
    topCandidateDescription: '候选结果在闽南沿海音色中最接近晋江一带。',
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
  }),
  createScenario({
    topCandidateDescription: '候选点集中在长株潭与湘北过渡区域。',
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
  }),
];
