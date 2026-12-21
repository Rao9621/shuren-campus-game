import { useState } from 'react';
import {
  BookOpen,
  Cpu,
  PartyPopper,
  Leaf,
  CheckCircle2,
  Play,
  Compass,
  Award,
  Sparkles,
} from 'lucide-react';
import { LEVELS } from '../data/gameData';
import type { LevelId, LevelInfo } from '../types/game';

interface CampusMapHubProps {
  completedLevels: LevelId[];
  playerPos: { x: number; y: number };
  onSelectLevel: (levelId: LevelId, targetPos: { x: number; y: number }) => void;
}

const ICON_MAP: Record<LevelId, typeof BookOpen> = {
  library: BookOpen,
  lab: Cpu,
  activity: PartyPopper,
  eco: Leaf,
};

const COLOR_STYLES: Record<
  LevelInfo['accentColor'],
  { ring: string; bg: string; border: string; text: string; glow: string }
> = {
  cyan: {
    ring: 'border-cyan-400/60',
    bg: 'bg-cyan-500/20',
    border: 'border-cyan-400',
    text: 'text-cyan-300',
    glow: 'shadow-cyan-500/40',
  },
  indigo: {
    ring: 'border-indigo-400/60',
    bg: 'bg-indigo-500/20',
    border: 'border-indigo-400',
    text: 'text-indigo-300',
    glow: 'shadow-indigo-500/40',
  },
  amber: {
    ring: 'border-amber-400/60',
    bg: 'bg-amber-500/20',
    border: 'border-amber-400',
    text: 'text-amber-300',
    glow: 'shadow-amber-500/40',
  },
  emerald: {
    ring: 'border-emerald-400/60',
    bg: 'bg-emerald-500/20',
    border: 'border-emerald-400',
    text: 'text-emerald-300',
    glow: 'shadow-emerald-500/40',
  },
};

export function CampusMapHub({ completedLevels, playerPos, onSelectLevel }: CampusMapHubProps) {
  const [focusedId, setFocusedId] = useState<LevelId>('library');
  const focusedLevel = LEVELS.find((l) => l.id === focusedId) ?? LEVELS[0];
  const allDone = completedLevels.length === LEVELS.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Interactive 2.5D Campus Map */}
      <div className="lg:col-span-8 relative rounded-2xl border border-slate-700/70 bg-slate-900/90 overflow-hidden shadow-2xl min-h-[440px]">
        <img
          src="/assets/campus-map.jpg"
          alt="浙江树人学院智慧校园游戏地图"
          className="h-full w-full object-cover opacity-90 select-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-slate-950/35 pointer-events-none" />

        {/* Top-left Map Legend */}
        <div className="absolute top-4 left-4 flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-950/80 backdrop-blur-md px-3.5 py-2 text-xs text-slate-200">
          <Compass className="h-4 w-4 text-cyan-400" />
          <span>点击地图上的校园地标，派遣「新生特派员」前往挑战关卡</span>
        </div>

        {/* Player Avatar Token */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-700 ease-out pointer-events-none"
          style={{ left: `${playerPos.x}%`, top: `${playerPos.y}%` }}
        >
          <div className="animate-float-slow flex flex-col items-center">
            <div className="rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 p-1 shadow-lg shadow-cyan-500/50 ring-2 ring-white">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-950 text-xs font-bold text-cyan-300">
                我
              </div>
            </div>
            <span className="mt-1 rounded-md bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200 border border-cyan-500/40 whitespace-nowrap">
              特派员
            </span>
          </div>
        </div>

        {/* 4 Interactive Level Nodes */}
        {LEVELS.map((level) => {
          const Icon = ICON_MAP[level.id];
          const done = completedLevels.includes(level.id);
          const isFocused = focusedId === level.id;
          const style = COLOR_STYLES[level.accentColor];

          return (
            <button
              key={level.id}
              type="button"
              onClick={() => setFocusedId(level.id)}
              onDoubleClick={() => onSelectLevel(level.id, level.mapPos)}
              style={{ left: `${level.mapPos.x}%`, top: `${level.mapPos.y}%` }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center focus:outline-none`}
            >
              <div className="relative">
                {!done && (
                  <span
                    className={`animate-pulse-ring absolute inset-0 rounded-2xl border-2 ${style.ring}`}
                  />
                )}
                <div
                  className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 backdrop-blur-md transition-transform duration-200 group-hover:scale-110 shadow-xl ${
                    done
                      ? 'border-emerald-400 bg-emerald-500/30 text-emerald-200 shadow-emerald-500/30'
                      : isFocused
                        ? `${style.border} ${style.bg} text-white ${style.glow} scale-110`
                        : 'border-slate-500/70 bg-slate-900/80 text-slate-200'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  {done && (
                    <CheckCircle2 className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-slate-950 text-emerald-400" />
                  )}
                </div>
              </div>
              <div
                className={`mt-2 rounded-lg border px-2.5 py-1 text-xs font-semibold backdrop-blur-md shadow-md transition ${
                  isFocused
                    ? 'border-cyan-400/70 bg-slate-950/95 text-white'
                    : 'border-slate-700/80 bg-slate-950/80 text-slate-200'
                }`}
              >
                {level.order}. {level.location}
              </div>
            </button>
          );
        })}

        {/* Bottom Victory Banner when all 4 badges collected */}
        {allDone && (
          <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/50 bg-emerald-950/90 backdrop-blur-md px-4 py-3 text-sm text-emerald-100 shadow-xl">
            <div className="flex items-center gap-2.5">
              <Award className="h-5 w-5 text-amber-400 shrink-0" />
              <span>
                <strong>恭喜通关！</strong> 你已集齐全部 4 枚「树人星火徽章」，成功恢复智慧校园中枢稳定！
              </span>
            </div>
            <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              可随时重玩任意关卡
            </span>
          </div>
        )}
      </div>

      {/* Right Mission Briefing & Quick Launch Panel */}
      <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              当前选中节点 · 第 {focusedLevel.order} 关
            </span>
            {completedLevels.includes(focusedLevel.id) ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                已通关
              </span>
            ) : (
              <span className="text-xs text-amber-300 font-medium">待修复</span>
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">{focusedLevel.title}</h2>
            <p className="text-sm text-cyan-300/90 mt-0.5">{focusedLevel.subtitle}</p>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{focusedLevel.description}</p>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-2">
            <div className="text-xs font-medium text-slate-400">通关奖励</div>
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-2 font-semibold text-amber-300">
                <Award className="h-4 w-4" />
                {focusedLevel.badgeName}
              </span>
              <span className="font-mono text-xs text-cyan-300">+250 XP</span>
            </div>
          </div>

          {/* All 4 Levels Quick Switcher */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-medium text-slate-400">全部校园关卡</div>
            <div className="grid grid-cols-2 gap-2">
              {LEVELS.map((lvl) => {
                const done = completedLevels.includes(lvl.id);
                const active = lvl.id === focusedId;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setFocusedId(lvl.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate font-medium">
                      {lvl.order}. {lvl.location.replace('树人', '').replace('信息科技学院', '')}
                    </span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectLevel(focusedLevel.id, focusedLevel.mapPos)}
          className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 transition"
        >
          <Play className="h-4 w-4 fill-current" />
          进入 {focusedLevel.location}
        </button>
      </div>
    </div>
  );
}
