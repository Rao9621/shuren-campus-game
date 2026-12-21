import { useState } from 'react';
import { ArrowLeft, Sparkles, Download, Award, Loader2, CheckCircle2, PartyPopper } from 'lucide-react';
import type { LlmConfig } from '../../types/game';
import { callLlm } from '../../services/llmService';
import { SimpleMarkdown } from '../SimpleMarkdown';

interface ActivityLevelProps {
  llmConfig: LlmConfig;
  isCompleted: boolean;
  onComplete: () => void;
  onBack: () => void;
}

const THEMES = ['AI 创想青春科技节', '浙江树人学院黑客松挑战赛', '智慧校园数字人文艺术展'];
const BUDGETS = ['2000 元（精简高效）', '3000 元（标准社团）', '5000 元（校级重点）'];

export function ActivityLevel({ llmConfig, isCompleted, onComplete, onBack }: ActivityLevelProps) {
  const [theme, setTheme] = useState(THEMES[0]);
  const [budget, setBudget] = useState(BUDGETS[1]);
  const [customIdea, setCustomIdea] = useState('增加 AIGC 校园明信片现场打印与树灵集章打卡互动');
  const [planMd, setPlanMd] = useState('');
  const [generating, setGenerating] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [reviewResult, setReviewResult] = useState<{ score: number; comment: string } | null>(null);

  const handleGeneratePlan = async () => {
    setGenerating(true);
    setReviewResult(null);
    try {
      const prompt = `请你作为浙江树人学院学生活动中心 AI 策划助手，为以下活动生成一份结构化的 Markdown 策划案（包含活动主题、核心亮点、预算分配表、预期效果，260字左右）：
- 活动名称：${theme}
- 预算规模：${budget}
- 特色创意：${customIdea}`;
      const res = await callLlm(llmConfig, [{ role: 'user', content: prompt }]);
      setPlanMd(res.content);
    } catch (err) {
      setPlanMd(`⚠️ 生成失败：${err instanceof Error ? err.message : '未知错误'}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleReviewPlan = async () => {
    if (!planMd.trim()) return;
    setReviewing(true);
    try {
      const prompt = `请你扮演「浙江树人学院学生会活动评审团」，对以下活动策划案进行打分（0-100分）并给出简短评语。
请尽量返回 JSON 格式：{"score": 88, "comment": "你的评语"}。
策划案内容：
${planMd}`;
      const res = await callLlm(llmConfig, [{ role: 'user', content: prompt }]);
      const raw = res.content;
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          const score = Math.min(100, Math.max(60, Number(parsed.score) || 85));
          setReviewResult({ score, comment: String(parsed.comment || raw) });
          return;
        } catch {
          // fallback below
        }
      }
      const numMatch = raw.match(/(\d{2,3})\s*分/);
      const score = numMatch ? Math.min(100, Math.max(60, Number(numMatch[1]))) : 86;
      setReviewResult({ score, comment: raw });
    } catch (err) {
      setReviewResult({
        score: 0,
        comment: `⚠️ 评审失败：${err instanceof Error ? err.message : '未知错误'}`,
      });
    } finally {
      setReviewing(false);
    }
  };

  const handleExportMd = () => {
    if (!planMd) return;
    const blob = new Blob([planMd], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${theme}-策划案.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const passed = (reviewResult?.score ?? 0) >= 80;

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
            <h2 className="text-base font-bold text-white">第三关：学生活动中心 · AI 活动策划与评审挑战</h2>
            <p className="text-xs text-slate-400">调用大模型生成活动策划案，提交 AI 评审团打分 ≥ 80 分即可通关</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Planner Controls */}
        <div className="lg:col-span-5 space-y-4 rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
            <PartyPopper className="h-4 w-4" />
            活动参数配置
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">选择活动主题</label>
            <div className="space-y-2">
              {THEMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                    theme === t
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">活动预算规模</label>
            <div className="grid grid-cols-3 gap-2">
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={`rounded-xl border px-2 py-2 text-[11px] font-medium transition ${
                    budget === b
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {b.split('（')[0]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">补充你的创意点子</label>
            <textarea
              rows={3}
              value={customIdea}
              onChange={(e) => setCustomIdea(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleGeneratePlan}
            disabled={generating}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 disabled:opacity-60 transition"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            一键生成 AI 活动策划案
          </button>
        </div>

        {/* Right: Generated Proposal & Jury Review */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm">AI 生成策划案预览 (Markdown)</h3>
            <button
              type="button"
              disabled={!planMd}
              onClick={handleExportMd}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-40 transition"
            >
              <Download className="h-3.5 w-3.5" />
              导出 .md
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4 h-56 overflow-y-auto">
            {planMd ? (
              <SimpleMarkdown content={planMd} />
            ) : (
              <p className="text-xs text-slate-500">请先在左侧配置参数并点击「一键生成 AI 活动策划案」...</p>
            )}
          </div>

          {reviewResult && (
            <div
              className={`rounded-xl border p-4 ${
                passed
                  ? 'border-emerald-500/40 bg-emerald-950/25'
                  : 'border-amber-500/40 bg-amber-950/25'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className={`h-4 w-4 ${passed ? 'text-emerald-400' : 'text-amber-400'}`} />
                  AI 学生会评审团打分结果
                </span>
                <span className={`text-lg font-extrabold font-mono ${passed ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {reviewResult.score} / 100 分
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{reviewResult.comment}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={!planMd || reviewing}
              onClick={handleReviewPlan}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-sm font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-40 transition"
            >
              {reviewing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              提交 AI 评审团打分
            </button>

            <button
              type="button"
              disabled={!passed}
              onClick={onComplete}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                passed
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <Award className="h-4 w-4" />
              {isCompleted
                ? '已获得「创想星火徽章」'
                : passed
                  ? '评审通过！领取徽章'
                  : '评审 ≥ 80 分后解锁'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
