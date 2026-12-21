import { useState } from 'react';
import { Award, Cpu, RotateCcw, Sparkles, GraduationCap } from 'lucide-react';
import type { GameState, LevelId, LlmConfig } from './types/game';
import { LEVELS } from './data/gameData';
import { loadLlmConfig, saveLlmConfig } from './services/llmService';
import { LlmConfigModal } from './components/LlmConfigModal';
import { CampusMapHub } from './components/CampusMapHub';
import { LibraryLevel } from './components/levels/LibraryLevel';
import { LabLevel } from './components/levels/LabLevel';
import { ActivityLevel } from './components/levels/ActivityLevel';
import { EcoLevel } from './components/levels/EcoLevel';

export default function App() {
  const [llmConfig, setLlmConfig] = useState<LlmConfig>(() => loadLlmConfig());
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  const [gameState, setGameState] = useState<GameState>({
    completedLevels: [],
    activeLevel: null,
    score: 0,
    playerPos: { x: 50, y: 50 },
    soundEnabled: true,
  });

  const handleSaveConfig = (next: LlmConfig) => {
    setLlmConfig(next);
    saveLlmConfig(next);
  };

  const handleSelectLevel = (levelId: LevelId, targetPos: { x: number; y: number }) => {
    setGameState((prev) => ({
      ...prev,
      playerPos: targetPos,
      activeLevel: levelId,
    }));
  };

  const handleCompleteLevel = (levelId: LevelId) => {
    setGameState((prev) => {
      const already = prev.completedLevels.includes(levelId);
      return {
        ...prev,
        completedLevels: already ? prev.completedLevels : [...prev.completedLevels, levelId],
        score: already ? prev.score : prev.score + 250,
        activeLevel: null,
      };
    });
  };

  const handleResetGame = () => {
    setGameState({
      completedLevels: [],
      activeLevel: null,
      score: 0,
      playerPos: { x: 50, y: 50 },
      soundEnabled: true,
    });
  };

  const providerLabel =
    llmConfig.provider === 'demo'
      ? '离线智能演示'
      : llmConfig.provider === 'ollama'
        ? `Ollama (${llmConfig.ollamaModel})`
        : `云端 API (${llmConfig.apiModel})`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Game HUD Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  树人 AI 校园：星火守护者
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                  浙江树人学院《人工智能》大作业
                </span>
              </div>
              <p className="text-xs text-slate-400">
                智慧校园交互式闯关游戏 · AIGC 资产 + 本地/云端大模型双引擎
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Progress Badges */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs">
              <Award className="h-4 w-4 text-amber-400" />
              <span className="text-slate-300">
                星火徽章：<strong className="text-white font-mono">{gameState.completedLevels.length}/{LEVELS.length}</strong>
              </span>
              <span className="text-slate-600">|</span>
              <span className="font-mono font-bold text-cyan-300">{gameState.score} XP</span>
            </div>

            {/* LLM Engine Button */}
            <button
              type="button"
              onClick={() => setIsConfigOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
            >
              <Cpu className="h-4 w-4 text-cyan-400" />
              <span>引擎：{providerLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleResetGame}
              title="重置闯关进度"
              className="rounded-xl border border-slate-800 bg-slate-900 p-2 text-slate-400 hover:text-white hover:border-slate-700 transition"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
        {gameState.activeLevel === null && (
          <CampusMapHub
            completedLevels={gameState.completedLevels}
            playerPos={gameState.playerPos}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {gameState.activeLevel === 'library' && (
          <LibraryLevel
            llmConfig={llmConfig}
            isCompleted={gameState.completedLevels.includes('library')}
            onComplete={() => handleCompleteLevel('library')}
            onBack={() => setGameState((p) => ({ ...p, activeLevel: null }))}
          />
        )}

        {gameState.activeLevel === 'lab' && (
          <LabLevel
            llmConfig={llmConfig}
            isCompleted={gameState.completedLevels.includes('lab')}
            onComplete={() => handleCompleteLevel('lab')}
            onBack={() => setGameState((p) => ({ ...p, activeLevel: null }))}
          />
        )}

        {gameState.activeLevel === 'activity' && (
          <ActivityLevel
            llmConfig={llmConfig}
            isCompleted={gameState.completedLevels.includes('activity')}
            onComplete={() => handleCompleteLevel('activity')}
            onBack={() => setGameState((p) => ({ ...p, activeLevel: null }))}
          />
        )}

        {gameState.activeLevel === 'eco' && (
          <EcoLevel
            llmConfig={llmConfig}
            isCompleted={gameState.completedLevels.includes('eco')}
            onComplete={() => handleCompleteLevel('eco')}
            onBack={() => setGameState((p) => ({ ...p, activeLevel: null }))}
          />
        )}
      </main>

      <LlmConfigModal
        isOpen={isConfigOpen}
        config={llmConfig}
        onSave={handleSaveConfig}
        onClose={() => setIsConfigOpen(false)}
      />
    </div>
  );
}
