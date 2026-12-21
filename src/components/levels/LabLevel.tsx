import { useMemo, useState } from 'react';
import { ArrowLeft, Cpu, Activity, Sparkles, Loader2, Award, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { LabAllocation, LlmConfig } from '../../types/game';
import { callLlm } from '../../services/llmService';
import { SimpleMarkdown } from '../SimpleMarkdown';

interface LabLevelProps {
  llmConfig: LlmConfig;
  isCompleted: boolean;
  onComplete: () => void;
  onBack: () => void;
}

export function LabLevel({ llmConfig, isCompleted, onComplete, onBack }: LabLevelProps) {
  const [alloc, setAlloc] = useState<LabAllocation>({
    teaching: 20,
    gpuCluster: 52,
    security: 18,
    cooling: 10,
  });
  const [diagnosis, setDiagnosis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const metrics = useMemo(() => {
    const total = alloc.teaching + alloc.gpuCluster + alloc.security + alloc.cooling;
    const totalPenalty = Math.abs(total - 100) * 0.015;
    // Ideal balance: cooling >= 20, teaching >= 25, security >= 15, gpuCluster <= 40
    const coolingDeficit = Math.max(0, 20 - alloc.cooling);
    const teachingDeficit = Math.max(0, 25 - alloc.teaching);
    const securityDeficit = Math.max(0, 15 - alloc.security);
    const gpuOverload = Math.max(0, alloc.gpuCluster - 42);

    const pue = Number((1.18 + coolingDeficit * 0.025 + gpuOverload * 0.012 + totalPenalty).toFixed(2));
    const latencyMs = Math.round(24 + teachingDeficit * 1.8 + securityDeficit * 2.1 + gpuOverload * 0.9 + Math.abs(total - 100));
    const health = Math.max(
      10,
      Math.min(100, Math.round(100 - coolingDeficit * 2.5 - teachingDeficit * 1.8 - securityDeficit * 2 - gpuOverload * 1.2 - Math.abs(total - 100) * 1.5))
    );

    const isHealthy = total === 100 && pue <= 1.32 && latencyMs <= 45 && health >= 85;
    return { total, pue, latencyMs, health, isHealthy };
  }, [alloc]);

  const handleDiagnose = async () => {
    setLoading(true);
    try {
      const prompt = `你是浙江树人学院信息科技学院实验楼的 AI 运维助手「小芯」。
当前服务器集群算力调度配额（总计 ${metrics.total}%）：
- 教学科研算力：${alloc.teaching}%
- AI 训练 GPU 集群：${alloc.gpuCluster}%
- 智慧安防与网关：${alloc.security}%
- 液冷散热冗余：${alloc.cooling}%
实时遥测指标：机房 PUE = ${metrics.pue}（目标 ≤ 1.32），推理延迟 = ${metrics.latencyMs}ms（目标 ≤ 45ms），节点健康度 = ${metrics.health}%（目标 ≥ 85%）。
请给出简明专业的中文故障诊断与算力调优建议（120字以内）。`;

      const res = await callLlm(llmConfig, [{ role: 'user', content: prompt }]);
      setDiagnosis(res.content);
    } catch (err) {
      setDiagnosis(`⚠️ 诊断请求失败：${err instanceof Error ? err.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  const canComplete = metrics.isHealthy && diagnosis.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/70 bg-slate-900/90 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            返回校园地图
          </button>
          <div>
            <h2 className="text-base font-bold text-white">第二关：信息科技实验楼 · 算力调度与 AI 故障诊断</h2>
            <p className="text-xs text-slate-400">调整四大集群配额（总计 100%）使指标达标，并调用 AI 生成诊断报告</p>
          </div>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            metrics.isHealthy
              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
          }`}
        >
          {metrics.isHealthy ? '集群状态：绿色稳定' : '集群状态：待调优'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Lab Scene + Sliders */}
        <div className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl">
          <div className="relative h-40 rounded-xl overflow-hidden border border-slate-700/80">
            <img
              src="/assets/scene-lab.jpg"
              alt="信息科技学院人工智能实验室"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
              <div>
                <div className="text-xs font-semibold text-indigo-300">信息科技学院 · 智算中心</div>
                <div className="text-sm font-bold text-white">机房算力配额控制台</div>
              </div>
              <div className="text-xs font-mono rounded-lg bg-slate-950/85 border border-slate-700 px-2.5 py-1 text-slate-200">
                总配额：<span className={metrics.total === 100 ? 'text-emerald-400' : 'text-rose-400'}>{metrics.total}%</span> / 100%
              </div>
            </div>
          </div>

          {/* 3 Live Telemetry Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-xs text-slate-400">机房 PUE (≤ 1.32)</div>
              <div className={`mt-1 text-xl font-bold font-mono ${metrics.pue <= 1.32 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {metrics.pue}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-xs text-slate-400">推理延迟 (≤ 45ms)</div>
              <div className={`mt-1 text-xl font-bold font-mono ${metrics.latencyMs <= 45 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {metrics.latencyMs} ms
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-xs text-slate-400">节点健康度 (≥ 85%)</div>
              <div className={`mt-1 text-xl font-bold font-mono ${metrics.health >= 85 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {metrics.health}%
              </div>
            </div>
          </div>

          {/* 4 Allocation Sliders */}
          <div className="space-y-3 pt-1">
            {[
              { key: 'teaching' as const, label: '教学科研算力（推荐 25%~35%）', color: 'accent-cyan-400' },
              { key: 'gpuCluster' as const, label: 'AI 训练 GPU 集群（推荐 25%~40%）', color: 'accent-indigo-400' },
              { key: 'security' as const, label: '智慧安防与网关（推荐 15%~22%）', color: 'accent-amber-400' },
              { key: 'cooling' as const, label: '液冷散热冗余（推荐 20%~28%）', color: 'accent-emerald-400' },
            ].map((item) => (
              <div key={item.key} className="rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-2.5">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-200">{item.label}</span>
                  <span className="font-mono font-bold text-cyan-300">{alloc[item.key]}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={65}
                  value={alloc[item.key]}
                  onChange={(e) => setAlloc({ ...alloc, [item.key]: Number(e.target.value) })}
                  className={`w-full ${item.color}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: NPC Xiao Xin + AI Diagnosis */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3.5">
              <img
                src="/assets/npc-engineer.jpg"
                alt="AI 算力助手 小芯"
                className="h-16 w-16 rounded-xl object-cover border-2 border-indigo-400/60 shrink-0"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">算力助手 · 小芯</span>
                  <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] text-indigo-300">
                    AIGC 工程师
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  调节左侧滑块使总配额等于 100% 且 3 项指标全部变绿，再点击下方按钮让我为你生成 AI 诊断报告！
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDiagnose}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60 transition"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              调用大模型生成算力诊断报告
            </button>

            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 min-h-[210px] max-h-[260px] overflow-y-auto">
              {diagnosis ? (
                <SimpleMarkdown content={diagnosis} />
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-slate-500 gap-2">
                  <Cpu className="h-7 w-7 opacity-50" />
                  <span>尚未运行诊断，请点击上方按钮调用大模型分析当前配额</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                {metrics.isHealthy ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                )}
                <span className={metrics.isHealthy ? 'text-emerald-300' : 'text-slate-400'}>
                  条件 1：总配额 = 100% 且 PUE / 延迟 / 健康度达标
                </span>
              </div>
              <div className="flex items-center gap-2">
                {diagnosis ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Activity className="h-4 w-4 text-slate-500" />
                )}
                <span className={diagnosis ? 'text-emerald-300' : 'text-slate-400'}>
                  条件 2：完成一次大模型故障诊断分析
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!canComplete}
            onClick={onComplete}
            className={`mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              canComplete
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Award className="h-4 w-4" />
            {isCompleted
              ? '已获得「智算星火徽章」（点击返回地图）'
              : canComplete
                ? '调优达标！领取「智算星火徽章」'
                : '满足上述两个条件后即可通关'}
          </button>
        </div>
      </div>
    </div>
  );
}
