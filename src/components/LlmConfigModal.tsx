import { useState } from 'react';
import { CheckCircle2, Cpu, Cloud, Sparkles, X, AlertCircle, Loader2 } from 'lucide-react';
import type { LlmConfig, LlmProviderType } from '../types/game';
import { CLOUD_PRESETS, testLlmConnection } from '../services/llmService';

interface LlmConfigModalProps {
  isOpen: boolean;
  config: LlmConfig;
  onSave: (config: LlmConfig) => void;
  onClose: () => void;
}

export function LlmConfigModal({ isOpen, config, onSave, onClose }: LlmConfigModalProps) {
  const [draft, setDraft] = useState<LlmConfig>(config);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string; latencyMs?: number } | null>(null);

  if (!isOpen) return null;

  const setProvider = (provider: LlmProviderType) => {
    setDraft((prev) => ({ ...prev, provider }));
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testLlmConnection(draft);
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">大模型引擎配置</h2>
              <p className="text-xs text-slate-400">支持本地 Ollama、云端 OpenAI 兼容 API 与离线演示模式</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Provider Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setProvider('demo')}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition ${
                draft.provider === 'demo'
                  ? 'border-cyan-400 bg-cyan-500/10 text-white'
                  : 'border-slate-700/70 bg-slate-800/40 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Sparkles className="h-5 w-5 text-cyan-400" />
              <div className="font-semibold text-sm">离线智能演示</div>
              <div className="text-xs text-slate-400">无需密钥，内置关卡剧情与诊断响应</div>
            </button>

            <button
              type="button"
              onClick={() => setProvider('ollama')}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition ${
                draft.provider === 'ollama'
                  ? 'border-emerald-400 bg-emerald-500/10 text-white'
                  : 'border-slate-700/70 bg-slate-800/40 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Cpu className="h-5 w-5 text-emerald-400" />
              <div className="font-semibold text-sm">本地 Ollama</div>
              <div className="text-xs text-slate-400">调用本机私有模型，零费用离线推理</div>
            </button>

            <button
              type="button"
              onClick={() => setProvider('openai-compatible')}
              className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition ${
                draft.provider === 'openai-compatible'
                  ? 'border-indigo-400 bg-indigo-500/10 text-white'
                  : 'border-slate-700/70 bg-slate-800/40 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Cloud className="h-5 w-5 text-indigo-400" />
              <div className="font-semibold text-sm">云端大模型 API</div>
              <div className="text-xs text-slate-400">DeepSeek / 通义千问 / 硅基流动等</div>
            </button>
          </div>

          {draft.provider === 'ollama' && (
            <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Ollama 服务地址</label>
                  <input
                    type="text"
                    value={draft.ollamaBaseUrl}
                    onChange={(e) => setDraft({ ...draft, ollamaBaseUrl: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    placeholder="http://localhost:11434"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">本地模型名称</label>
                  <input
                    type="text"
                    value={draft.ollamaModel}
                    onChange={(e) => setDraft({ ...draft, ollamaModel: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    placeholder="qwen2.5:7b"
                  />
                </div>
              </div>
              <p className="text-xs text-emerald-300/80 leading-relaxed">
                提示：若浏览器直连 Ollama 遇到 CORS 跨域拦截，请在终端设置环境变量{' '}
                <code className="rounded bg-slate-900 px-1.5 py-0.5 text-emerald-300">OLLAMA_ORIGINS=*</code> 后重启 Ollama。
              </p>
            </div>
          )}

          {draft.provider === 'openai-compatible' && (
            <div className="space-y-4 rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs text-slate-400 self-center">快速预设：</span>
                {CLOUD_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        apiBaseUrl: preset.apiBaseUrl,
                        apiModel: preset.apiModel,
                      })
                    }
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs text-indigo-200 hover:bg-indigo-500/25 transition"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">API Base URL</label>
                  <input
                    type="text"
                    value={draft.apiBaseUrl}
                    onChange={(e) => setDraft({ ...draft, apiBaseUrl: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    placeholder="https://api.deepseek.com/v1"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">模型名称 (Model)</label>
                  <input
                    type="text"
                    value={draft.apiModel}
                    onChange={(e) => setDraft({ ...draft, apiModel: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    placeholder="deepseek-chat"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">API Key</label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  placeholder="sk-..."
                />
              </div>
            </div>
          )}

          {/* Temperature */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3">
            <div>
              <div className="text-sm font-medium text-slate-200">采样温度 (Temperature)</div>
              <div className="text-xs text-slate-400">较低值更严谨，较高值更有创意</div>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={1.2}
                step={0.1}
                value={draft.temperature}
                onChange={(e) => setDraft({ ...draft, temperature: parseFloat(e.target.value) })}
                className="w-28 accent-cyan-400"
              />
              <span className="w-8 text-right font-mono text-sm text-cyan-300">{draft.temperature.toFixed(1)}</span>
            </div>
          </div>

          {testResult && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                testResult.ok
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              )}
              <div className="leading-relaxed">
                {testResult.message}
                {testResult.latencyMs !== undefined && (
                  <span className="ml-2 text-emerald-400 font-mono">({testResult.latencyMs} ms)</span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900/90 px-6 py-4">
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition"
          >
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            测试连接
          </button>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 hover:brightness-110 transition"
            >
              保存并应用
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
