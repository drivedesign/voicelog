import { StructuredSummary } from '../types';

const CLAUDE_ENDPOINT = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-haiku-4-5-20251001';

const SYSTEM_PROMPT = `あなたは音声メモを整理するAIアシスタントです。
入力された文字起こしテキストを分析し、必ずJSON形式のみで回答してください。
前置きや説明文は一切不要です。JSONのみを返してください。`;

const USER_PROMPT_TEMPLATE = (transcript: string) => `
以下の音声メモを分析して、JSONのみで回答してください：

${transcript}

必ず以下の形式で回答してください：
{
  "title": "15文字以内のタイトル",
  "summary": "3行以内の要約",
  "tags": ["タグ1", "タグ2"],
  "actionItems": ["アクション1", "アクション2"],
  "category": "アイデア"
}

categoryは「アイデア」「会議」「通話後」「タスク」「雑談」のいずれかを選択。
tagsは最大3つ、actionItemsは最大3つ。
`;

const FALLBACK_SUMMARY: StructuredSummary = {
  title: '音声メモ',
  summary: '要約の生成に失敗しました。',
  tags: [],
  actionItems: [],
  category: '雑談',
};

export async function summarizeTranscript(
  transcript: string,
): Promise<StructuredSummary> {
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_KEY;
  if (!apiKey) throw new Error('Anthropic API key not configured');

  const response = await fetch(CLAUDE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: USER_PROMPT_TEMPLATE(transcript) }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status}`);
  }

  const data = await response.json();
  const rawText: string = data.content?.[0]?.text ?? '';

  try {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return FALLBACK_SUMMARY;
    const parsed = JSON.parse(jsonMatch[0]) as StructuredSummary;
    return {
      title: parsed.title?.slice(0, 15) ?? FALLBACK_SUMMARY.title,
      summary: parsed.summary ?? FALLBACK_SUMMARY.summary,
      tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 3) : [],
      actionItems: Array.isArray(parsed.actionItems)
        ? parsed.actionItems.slice(0, 3)
        : [],
      category: parsed.category ?? FALLBACK_SUMMARY.category,
    };
  } catch {
    return FALLBACK_SUMMARY;
  }
}
