import type { ChatMessage, LlmConfig } from '../types/game';

const STORAGE_KEY = 'shuren_campus_game_llm_config_v1';

export const DEFAULT_LLM_CONFIG: LlmConfig = {
  provider: 'demo',
  ollamaBaseUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5:7b',
  apiBaseUrl: 'https://api.deepseek.com/v1',
  apiKey: '',
  apiModel: 'deepseek-chat',
  temperature: 0.7,
};

export const CLOUD_PRESETS = [
  {
    name: 'DeepSeek 官方',
    apiBaseUrl: 'https://api.deepseek.com/v1',
    apiModel: 'deepseek-chat',
  },
  {
    name: '阿里云通义千问 (DashScope)',
    apiBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiModel: 'qwen-plus',
  },
  {
    name: '硅基流动 (SiliconFlow)',
    apiBaseUrl: 'https://api.siliconflow.cn/v1',
    apiModel: 'Qwen/Qwen2.5-7B-Instruct',
  },
];

export function loadLlmConfig(): LlmConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LLM_CONFIG;
    return { ...DEFAULT_LLM_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_LLM_CONFIG;
  }
}

export function saveLlmConfig(config: LlmConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

/**
 * 离线智能演示引擎：根据对话上下文与当前关卡场景生成高质量拟真响应，
 * 保证无外网或未启动本地模型时仍可完整体验全部 4 个游戏关卡。
 */
function generateDemoResponse(messages: ChatMessage[]): string {
  const fullText = messages.map((m) => m.content).join('\n');
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || '';

  // 关卡三：学生活动中心 AI 策划与评审（优先匹配，避免策划案正文中的校园地名触发其他分支）
  if (
    fullText.includes('评审团') ||
    fullText.includes('活动策划') ||
    fullText.includes('策划案') ||
    fullText.includes('学生活动中心') ||
    fullText.includes('打分')
  ) {
    if (fullText.includes('评审团') || fullText.includes('评分') || fullText.includes('打分')) {
      return JSON.stringify({
        score: 88,
        comment:
          '方案紧扣浙江树人学院“智慧校园与 AI 创新”主题，预算结构清晰、互动环节有吸引力（AI 打卡与轻量模型体验极具传播力），建议在雨天备选场地预案上再细化一步。',
        highlights: ['主题契合度高', '预算分配合理', '具备全校传播潜力'],
      });
    }
    return [
      '# 🎉 浙江树人学院「AI 创想青春节」活动策划案',
      '',
      '- **活动主题**：智汇树人 · AI 赋能未来校园',
      '- **核心亮点**：',
      '  1. **AIGC 校园明信片工坊**：现场输入关键词生成树人春景与个人数字分身纪念卡。',
      '  2. **大模型 Prompt 挑战赛**：30 分钟限时用 AI 工具完成校园痛点小应用原型。',
      '  3. **树灵集章打卡**：联动图书馆、信息科技实验楼完成任务兑换文创周边。',
      '- **预算分配（总计 3000 元）**：物料与展板 40%（1200 元）、奖品与文创 35%（1050 元）、设备与网络保障 15%（450 元）、应急备用金 10%（300 元）。',
      '- **预期效果**：预计吸引 450+ 名同学现场参与，形成 3 篇校园新媒体爆款推送。',
    ].join('\n');
  }

  // 关卡二：实验楼算力诊断
  if (fullText.includes('算力调度') || fullText.includes('GPU 集群') || fullText.includes('实验楼')) {
    return [
      '### 🔍 信息科技学院算力节点 AI 诊断报告',
      '',
      '1. **负载瓶颈分析**：当前算力分配已纳入实时遥测。若「AI 训练集群」占比过高而「液冷散热冗余」低于 18%，机柜 PUE 将明显升高，建议保持散热冗余在 **20%~28%** 区间。',
      '2. **网络与教学保障**：将「教学科研算力」稳定在 **25%~35%**、「智慧安防与网关」维持在 **15%~22%**，可确保全院上机课与门禁识别零丢包。',
      '3. **优化执行建议**：已生成热迁移指令——将非实时大模型微调任务切至夜间谷电时段，预计可降低 **16.4%** 峰值功耗。',
    ].join('\n');
  }

  // 关卡四：校园微电网与节能决策
  if (fullText.includes('微电网') || fullText.includes('碳中和') || fullText.includes('光伏')) {
    return [
      '### ⚡ 树人绿色微电网 AI 调度建议',
      '',
      '1. **午间光伏消纳**：11:00–15:00 光伏出力达到峰值，建议开启 **「储能优先充电 + 空调预冷」** 策略，将多余绿电存入电池柜。',
      '2. **晚高峰削峰填谷**：18:00–21:00 图书馆与教学楼照明/自习负荷攀升，建议切换为 **「储能放电削峰 + 智能照明调光」**，可减少约 22% 电网购电压力。',
      '3. **碳减排评估**：按当前策略运行，单日可减少碳排放约 **418 kg CO₂**，满足绿色星火徽章认证标准！',
    ].join('\n');
  }

  // 关卡一：图书馆数字人「墨渊」问答
  if (lastUser.includes('密码') || lastUser.includes('线索') || lastUser.includes('提示')) {
    return '我是树人智慧图书馆馆长「墨渊」。关于知识节点的破译线索，我已为你整理好：第一，浙江树人学院创办于 **1984** 年；第二，大语言模型的核心架构是 **Transformer**；第三，本地运行开源大模型常用工具是 **Ollama**。记住这三个关键词，你就能轻松解开终端谜题！';
  }

  if (lastUser.includes('树人') || lastUser.includes('校训') || lastUser.includes('学院')) {
    return '浙江树人学院秉承「崇德重智、树人为本」的校训。智慧图书馆现已接入 AI 检索与语义问答系统，随时为信息科技学院及全校师生提供跨学科知识服务。你可以继续向我提问，或点击右侧「知识密码破译」完成本关挑战！';
  }

  return `你好，新生特派员！我是「树人 AI 校园」智能助手。你刚刚提到：「${lastUser.slice(0, 40)}」。在当前智慧校园节点中，建议结合右侧交互面板的数据与提示完成任务；如需切换真实本地 Ollama 或云端大模型 API，可随时点击右上角「大模型引擎」进行配置。`;
}

export async function callLlm(
  config: LlmConfig,
  messages: ChatMessage[],
  signal?: AbortSignal
): Promise<{ content: string; source: string }> {
  if (config.provider === 'demo') {
    await new Promise((r) => setTimeout(r, 450));
    return {
      content: generateDemoResponse(messages),
      source: '离线智能演示引擎',
    };
  }

  if (config.provider === 'ollama') {
    const base = config.ollamaBaseUrl.replace(/\/+$/, '');
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: config.ollamaModel,
        messages,
        stream: false,
        options: { temperature: config.temperature },
      }),
      signal,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Ollama 请求失败 (${res.status}): ${errText || res.statusText}`);
    }
    const data = await res.json();
    const content = data?.message?.content ?? '';
    return { content, source: `本地 Ollama (${config.ollamaModel})` };
  }

  // OpenAI-compatible cloud API
  if (!config.apiKey.trim()) {
    throw new Error('请先在「大模型引擎配置」中填写云端 API Key，或切换为离线演示模式。');
  }
  const base = config.apiBaseUrl.replace(/\/+$/, '');
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: config.apiModel,
      messages,
      temperature: config.temperature,
    }),
    signal,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`云端 API 请求失败 (${res.status}): ${errText || res.statusText}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content ?? '';
  return { content, source: `云端 API (${config.apiModel})` };
}

export async function testLlmConnection(
  config: LlmConfig
): Promise<{ ok: boolean; message: string; latencyMs?: number }> {
  const start = performance.now();
  try {
    const res = await callLlm(config, [
      { role: 'user', content: '请用一句话回复：连接成功。' },
    ]);
    const latencyMs = Math.round(performance.now() - start);
    return {
      ok: true,
      message: `连接成功！(${res.source}) 响应：${res.content.slice(0, 60)}`,
      latencyMs,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : '连接测试失败',
    };
  }
}
