export function isCodingQuestion(text: string | undefined | null): { result: boolean; reason?: string } {
  if (!text) return { result: false, reason: 'empty' };
  const t = String(text).toLowerCase();

  // Common coding keywords and patterns
  const keywords = [
    'code', 'bug', 'error', 'stack trace', 'compile', 'run', 'function', 'def ', 'class ', 'interface',
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'rust', 'go ', 'php', 'sql', 'query',
    'react', 'next', 'node', 'express', 'npm', 'yarn', 'tailwind', 'html', 'css', 'docker', 'kubernetes',
    'how do i', 'how to', 'implement', 'algorithm', 'leetcode', 'ds a', 'dsa', 'solution', 'solve', 'example',
  ];

  for (const k of keywords) {
    if (t.includes(k)) return { result: true, reason: `keyword:${k}` };
  }

  // Look for code fences or inline code indicators
  if (/```|<code>|\bconsole\.log\b|=>|->|\bvar\b|\blet\b|\bconst\b/.test(t)) {
    return { result: true, reason: 'code-pattern' };
  }

  // Short heuristic: question that mentions programming concepts
  if (t.includes('error') || t.includes('exception')) return { result: true, reason: 'error-mention' };

  return { result: false, reason: 'no-coding-keywords' };
}

export default isCodingQuestion;
