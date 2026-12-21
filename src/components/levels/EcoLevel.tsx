import { useMemo, useState } from 'react';
import { ArrowLeft, Leaf, Sparkles, Loader2, Award, Zap } from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BASE_ECO_CURVE } from '../../data/gameData';
import type { LlmConfig } from '../../types/game';
import { callLlm } from '../../services/llmService';
import { SimpleMarkdown } from '../SimpleMarkdown';

interface EcoLevelProps {
  llmConfig: LlmConfig;
  isCompleted: boolean;
  onComplete: () => void;
  onBack: () => void;
}

export function EcoLevel({ llmConfig, isCompleted, onComplete, onBack }: EcoLevelProps) {
  const [noonChargeKw, setNoonChargeKw] = useState(80);
  const [eveningDischargeKw, setEveningDischargeKw] = useState(90);
  const [hvacSavePct, setHvacSavePct] = useState(12);
  const [advisorReport, setAdvisorReport] = useState('');
  const [loading, setLoading] = useState(false);

  const sim = useMemo(() => {
    const data = BASE_ECO_CURVE.map((pt) => {
      let adjustedLoad = Math.round(pt.baseLoadKw * (1 - hvacSavePct / 100));
      if (pt.hour === '12:00' || pt.hour === '15:00') {
        adjustedLoad += noonChargeKw;
      }
      if (pt.hour === '18:00' || pt.hour === '21:00') {
        adjustedLoad = Math.max(80, adjustedLoad - eveningDischargeKw);
      }
      const netLoadKw = adjustedLoad - pt.solarKw;
      return {
        hour: pt.hour,
        solarKw: pt.solarKw,
        adjustedLoad,
        netLoadKw,
      };
    });

    const peakGridKw = Math.max(...data.map((d) => d.netLoadKw));
    const carbonReducedKg = Math.round(
      noonChargeKw * 1.1 + eveningDischargeKw * 1.45 + hvacSavePct * 11.5
    );
    const isTargetMet = carbonReducedKg >= 350 && peakGridKw <= 390;
    return { data, peakGridKw, carbonReducedKg, isTargetMet };
  }, [noonChargeKw, eveningDischargeKw, hvacSavePct]);

  const handleConsultAi = async () => {
    setLoading(true);
    try {
      const prompt = `你是浙江树人学院「校园生态微电网」AI 能源顾问。
玩家当前制定的绿色调度策略如下：
- 午间储能充电功率：${noonChargeKw} kW
- 晚高峰储能放电削峰：${eveningDischargeKw} kW
- AI 空调/照明节能比例：${hvacSavePct}%
实时仿真结果：峰值电网净负荷 = ${sim.peakGridKw} kW（目标 ≤ 390 kW），单日碳减排量 = ${sim.carbonReducedKg} kg CO₂（目标 ≥ 350 kg）。
请结合微电网光伏与负荷曲线，给出 120 字以内的低碳运营点评与建议。`;
      const res = await callLlm(llmConfig, [{ role: 'user', content: prompt }]);
      setAdvisorReport(res.content);
    } catch (err) {
      setAdvisorReport(`⚠️ 顾问连线失败：${err instanceof Error ? err.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  const canComplete = sim.isTargetMet && advisorReport.length > 0;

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
            <h2 className="text-base font-bold text-white">第四关：校园生态微电网 · 绿电经营与碳中和决策</h2>
            <p className="text-xs text-slate-400">优化储能充放与节能策略，达成碳减排 ≥ 350 kg 与峰值负荷 ≤ 390 kW</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Recharts Microgrid Visualization */}
        <div className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">单日碳减排量 (目标 ≥ 350 kg)</div>
              <div className={`mt-1 text-2xl font-bold font-mono ${sim.carbonReducedKg >= 350 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {sim.carbonReducedKg} kg CO₂
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="text-xs text-slate-400">晚高峰电网净负荷 (目标 ≤ 390 kW)</div>
              <div className={`mt-1 text-2xl font-bold font-mono ${sim.peakGridKw <= 390 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {sim.peakGridKw} kW
              </div>
            </div>
          </div>

          <div className="h-64 w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={sim.data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="solarKw"
                  name="光伏发电 (kW)"
                  fill="#10b981"
                  fillOpacity={0.22}
                  stroke="#34d399"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="adjustedLoad"
                  name="校园总负荷 (kW)"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="netLoadKw"
                  name="电网净负荷 (kW)"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* 3 Strategy Sliders */}
          <div className="space-y-2.5">
            {[
              {
                label: '午间储能充电功率 (kW)',
                val: noonChargeKw,
                set: setNoonChargeKw,
                min: 20,
                max: 200,
                unit: 'kW',
              },
              {
                label: '晚高峰储能放电削峰 (kW)',
                val: eveningDischargeKw,
                set: setEveningDischargeKw,
                min: 20,
                max: 200,
                unit: 'kW',
              },
              {
                label: 'AI 空调与照明节能比例 (%)',
                val: hvacSavePct,
                set: setHvacSavePct,
                min: 5,
                max: 30,
                unit: '%',
              },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-2.5">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-200 font-medium">{s.label}</span>
                  <span className="font-mono text-emerald-300 font-bold">
                    {s.val} {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  value={s.val}
                  onChange={(e) => s.set(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: AI Energy Advisor */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
              <Leaf className="h-4 w-4" />
              AI 校园能源顾问决策分析
            </div>

            <button
              type="button"
              onClick={handleConsultAi}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 disabled:opacity-60 transition"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              呼叫 AI 能源顾问生成低碳报告
            </button>

            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 min-h-[260px] max-h-[320px] overflow-y-auto">
              {advisorReport ? (
                <SimpleMarkdown content={advisorReport} />
              ) : (
                <div className="flex flex-col items-center justify-center h-52 text-slate-500 gap-2">
                  <Zap className="h-7 w-7 opacity-50" />
                  <span>调整左侧绿电策略使双指标变绿，并呼叫 AI 顾问评估</span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={!canComplete}
            onClick={onComplete}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              canComplete
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Award className="h-4 w-4" />
            {isCompleted
              ? '已获得「绿能星火徽章」（点击返回地图）'
              : canComplete
                ? '零碳达标！领取「绿能星火徽章」'
                : '满足碳减排/削峰目标并完成 AI 评估后通关'}
          </button>
        </div>
      </div>
    </div>
  );
}
