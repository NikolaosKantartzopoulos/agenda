export const LLM_JSON_CODE_BLOCK_INSTRUCTION =
    'Return valid JSON in one fenced Markdown code block. Start with ```json and end with ```. Put no text outside the block.';

export const LLM_RESPONSE_CODE_BLOCK_INSTRUCTION =
    'Put the entire response in one fenced Markdown code block for one-click copying. Use a language tag matching the requested format, or text for prose. Put no text outside the block.';

export function parseLlmJson(text: string): unknown {
    const trimmed = text.trim();
    const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return JSON.parse(fenced ? fenced[1] : trimmed);
}
