import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Send,
  Volume2,
  VolumeX,
  Lock,
  Unlock,
  HelpCircle,
  Loader2,
  Sparkles,
  Award,
} from 'lucide-react';
import type { ChatMessage, LlmConfig } from '../../types/game';
import { callLlm } from '../../services/llmService';
import { LIBRARY_PUZZLES } from '../../data/gameData';

interface LibraryLevelProps {
  llmConfig: LlmConfig;
  isCompleted: boolean;
  onComplete: () => void;
  onBack: () => void;
}

const SYSTEM_PROMPT = `你是浙江树人学院智慧图书馆的 AI 虚拟数字人馆长「墨渊」。
你的性格温文尔雅、博学幽默，熟悉浙江树人学院（创办于1984年，校训“崇德重智、树人为本”）、人工智能与大模型（Transformer 架构、Ollama 本地部署）知识。
当学生玩家向你询问密码线索或校园知识时，请用简洁生动的中文回答（每次 80~150 字左右），并在合适时机给出知识密码线索（1984年、Transformer、Ollama）。`;

export function LibraryLevel({ llmConfig, isCompleted, onComplete, onBack }: LibraryLevelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        '欢迎来到浙江树人学院智慧图书馆！我是数字人馆长「墨渊」。右侧终端有 3 道知识密码锁，你可以直接作答，也可以随时向我提问获取线索（例如问我“密码线索是什么？”）。',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showHintId, setShowHintId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text: string) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[*#`]/g, ''));
    utter.lang = 'zh-CN';
    utter.rate = 1.05;
    window.speechSynthesis.speak(utter);
  };

  const handleSend = async (presetText?: string) => {
    const text = (presetText ?? input).trim();
    if (!text || loading) return;
    if (!presetText) setInput('');

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await callLlm(llmConfig, [{ role: 'system', content: SYSTEM_PROMPT }, ...nextMessages]);
      const reply = res.content || '馆长正在检索馆藏索引，请稍后再试。';
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
      speak(reply);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '调用大模型失败';
      setMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${msg}` }]);
    } finally {
      setLoading(false);
    }
  };

  const solvedCount = LIBRARY_PUZZLES.filter(
    (p) => selectedAnswers[p.id] === p.answerIndex
  ).length;
  const allSolved = solvedCount === LIBRARY_PUZZLES.length;

  return (
    <div className="space-y-4">
      {/* Level Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-700/70 bg-slate-900/90 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            返回校园地图
          </button>
          <div>
            <h2 className="text-base font-bold text-white">第一关：智慧图书馆 · AI 馆长问答与知识迷宫</h2>
            <p className="text-xs text-slate-400">与 AIGC 数字人「墨渊」对话并破译 3 道密码锁</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (ttsEnabled) window.speechSynthesis?.cancel();
              setTtsEnabled(!ttsEnabled);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              ttsEnabled
                ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
            }`}
          >
            {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            语音播报：{ttsEnabled ? '开' : '关'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Digital Human NPC + Chat */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-700/70 bg-slate-900/90 overflow-hidden shadow-xl h-[560px]">
          {/* NPC Banner */}
          <div className="flex items-center gap-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-cyan-950/30 to-slate-900 p-4">
            <div className="relative shrink-0">
              <img
                src="/assets/npc-librarian.jpg"
                alt="AI 图书馆长 墨渊"
                className="h-20 w-20 rounded-2xl object-cover border-2 border-cyan-400/60 shadow-lg shadow-cyan-500/20"
              />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-slate-900" />
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">馆长 · 墨渊</span>
                <span className="rounded-full bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                  AIGC 数字人
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                树人智慧图书馆 AI 守护者 · 支持多轮语义问答与中文语音播报
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['密码线索是什么？', '介绍浙江树人学院', '什么是 Transformer？'].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] text-cyan-200 hover:border-cyan-400/60 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-sm'
                      : 'border border-slate-700/80 bg-slate-800/90 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs text-cyan-300">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  墨渊正在思考回复...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-slate-950/60 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="向馆长墨渊提问（如：请给我密码线索）..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition"
            >
              <Send className="h-4 w-4" />
              发送
            </button>
          </form>
        </div>

        {/* Right: 3 Knowledge Puzzle Locks */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5 shadow-xl">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                <h3 className="font-bold text-white">知识密码破译终端</h3>
              </div>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-mono text-cyan-300">
                已解锁 {solvedCount} / {LIBRARY_PUZZLES.length}
              </span>
            </div>

            <div className="space-y-3">
              {LIBRARY_PUZZLES.map((puzzle) => {
                const chosen = selectedAnswers[puzzle.id];
                const isRight = chosen === puzzle.answerIndex;
                return (
                  <div
                    key={puzzle.id}
                    className={`rounded-xl border p-3.5 transition ${
                      isRight
                        ? 'border-emerald-500/50 bg-emerald-950/20'
                        : 'border-slate-800 bg-slate-950/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                        {isRight ? (
                          <Unlock className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Lock className="h-4 w-4 text-amber-400 shrink-0" />
                        )}
                        <span>{puzzle.question}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowHintId(showHintId === puzzle.id ? null : puzzle.id)}
                        className="text-slate-400 hover:text-cyan-300 shrink-0"
                        title="查看提示"
                      >
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    </div>

                    {showHintId === puzzle.id && (
                      <p className="mb-2.5 rounded-lg bg-cyan-950/40 border border-cyan-500/20 px-2.5 py-1.5 text-[11px] text-cyan-200">
                        提示：{puzzle.hint}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {puzzle.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const btnStyle = isSelected
                          ? oIdx === puzzle.answerIndex
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-500';
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [puzzle.id]: oIdx }))
                            }
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium text-left transition ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={!allSolved}
            onClick={onComplete}
            className={`mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              allSolved
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Award className="h-4 w-4" />
            {isCompleted
              ? '已获得「博学星火徽章」（点击返回地图）'
              : allSolved
                ? '破译成功！领取「博学星火徽章」'
                : `请先解开全部 3 道密码锁 (${solvedCount}/3)`}
          </button>
        </div>
      </div>
    </div>
  );
}
