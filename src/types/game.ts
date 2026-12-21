export type LlmProviderType = 'demo' | 'ollama' | 'openai-compatible';

export interface LlmConfig {
  provider: LlmProviderType;
  ollamaBaseUrl: string;
  ollamaModel: string;
  apiBaseUrl: string;
  apiKey: string;
  apiModel: string;
  temperature: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export type LevelId = 'library' | 'lab' | 'activity' | 'eco';

export interface LevelInfo {
  id: LevelId;
  order: number;
  title: string;
  subtitle: string;
  location: string;
  badgeName: string;
  description: string;
  mapPos: { x: number; y: number };
  accentColor: 'cyan' | 'indigo' | 'amber' | 'emerald';
}

export interface GameState {
  completedLevels: LevelId[];
  activeLevel: LevelId | null;
  score: number;
  playerPos: { x: number; y: number };
  soundEnabled: boolean;
}

export interface LabAllocation {
  teaching: number;   // 教学科研算力 (%)
  gpuCluster: number; // AI 训练集群 (%)
  security: number;   // 智慧安防与网关 (%)
  cooling: number;    // 液冷散热冗余 (%)
}

export interface EcoHourPoint {
  hour: string;
  solarKw: number;
  baseLoadKw: number;
  netLoadKw: number;
}
