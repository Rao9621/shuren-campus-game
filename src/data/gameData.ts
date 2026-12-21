import type { EcoHourPoint, LevelInfo } from '../types/game';

export const LEVELS: LevelInfo[] = [
  {
    id: 'library',
    order: 1,
    title: '第一关：智慧图书馆',
    subtitle: 'AI 馆长问答与知识迷宫',
    location: '树人智慧图书馆',
    badgeName: '博学星火徽章',
    description: '与 AIGC 数字人馆长「墨渊」语音/文字对话获取线索，破译 3 道校园与 AI 知识密码锁。',
    mapPos: { x: 24, y: 28 },
    accentColor: 'cyan',
  },
  {
    id: 'lab',
    order: 2,
    title: '第二关：信息科技实验楼',
    subtitle: '算力调度与 AI 故障诊断',
    location: '信息科技学院实验楼',
    badgeName: '智算星火徽章',
    description: '平衡四大集群算力配额，将机房 PUE 与延迟降至绿色阈值，并生成 AI 运维诊断报告。',
    mapPos: { x: 75, y: 26 },
    accentColor: 'indigo',
  },
  {
    id: 'activity',
    order: 3,
    title: '第三关：学生活动中心',
    subtitle: 'AI 活动策划与评审团挑战',
    location: '学生活动中心广场',
    badgeName: '创想星火徽章',
    description: '调用大模型生成校园科技节策划案与宣传文案，接受 AI 学生会评审团打分（≥80 分通关）。',
    mapPos: { x: 26, y: 74 },
    accentColor: 'amber',
  },
  {
    id: 'eco',
    order: 4,
    title: '第四关：校园生态微电网',
    subtitle: '绿电经营与碳中和决策',
    location: '光伏生态微电网公园',
    badgeName: '绿能星火徽章',
    description: '依据分时光伏与负荷曲线制定储能充放策略，携手 AI 能源顾问达成校园零碳目标。',
    mapPos: { x: 74, y: 73 },
    accentColor: 'emerald',
  },
];

export interface LibraryPuzzle {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  hint: string;
}

export const LIBRARY_PUZZLES: LibraryPuzzle[] = [
  {
    id: 'p1',
    question: '密码锁 #1：浙江树人学院创办于哪一年？',
    options: ['1984 年', '1992 年', '2001 年', '1978 年'],
    answerIndex: 0,
    hint: '可向数字人馆长「墨渊」询问“密码线索”获取准确年份。',
  },
  {
    id: 'p2',
    question: '密码锁 #2：现代大语言模型（如 GPT / Qwen / DeepSeek）最核心的基础神经网络架构是？',
    options: ['CNN 卷积网络', 'Transformer 架构', 'SVM 支持向量机', 'K-Means 聚类'],
    answerIndex: 1,
    hint: '2017 年 Google 提出的注意力机制架构。',
  },
  {
    id: 'p3',
    question: '密码锁 #3：在个人电脑本地一键部署并运行开源大模型的常用工具是？',
    options: ['Ollama', 'Photoshop', 'Nginx', 'MySQL'],
    answerIndex: 0,
    hint: '本系统右上角「大模型引擎配置」中也集成了它！',
  },
];

export const BASE_ECO_CURVE: EcoHourPoint[] = [
  { hour: '06:00', solarKw: 15, baseLoadKw: 180, netLoadKw: 165 },
  { hour: '09:00', solarKw: 210, baseLoadKw: 420, netLoadKw: 210 },
  { hour: '12:00', solarKw: 480, baseLoadKw: 390, netLoadKw: -90 },
  { hour: '15:00', solarKw: 410, baseLoadKw: 450, netLoadKw: 40 },
  { hour: '18:00', solarKw: 95, baseLoadKw: 560, netLoadKw: 465 },
  { hour: '21:00', solarKw: 0, baseLoadKw: 490, netLoadKw: 490 },
  { hour: '00:00', solarKw: 0, baseLoadKw: 210, netLoadKw: 210 },
];
