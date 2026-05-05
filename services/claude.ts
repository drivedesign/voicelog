import { StructuredSummary } from '../types';

const GEMINI_MODEL = 'gemini-1.5-flash';

const PROMPT_TEMPLATE = (transcript: string) => `
あなたは音声メモを整理するAIアシスタントです。
以下の音声メモを分析して、JSONのみで回答してください。前置きや説明文は不要です。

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
  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) throw new Error('Gemini API key not configured');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT_TEMPLATE(transcript) }] }],
      generationConfig: { maxOutputTokens: 512, temperature: 0.2 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  const rawText: string =
    data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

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
