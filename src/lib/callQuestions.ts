// Draws the questions the CRM's free call asks, by their kind, and reads the answers back as it wants them.
export interface CallQuestion {
  id: string; text: string; question_type: string; required: boolean; options: string[] | null; placeholder: string | null;
}
export interface QuestionWords { yes: string; no: string }

const el = (tag: string, props: Record<string, unknown> = {}, ...kids: Node[]): HTMLElement => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids);
  return node;
};

const INPUT: Record<string, Partial<HTMLInputElement>> = {
  phone: { type: 'tel', autocomplete: 'tel', pattern: '[0-9+\\(\\) .\\-]{7,20}' },
  linkedin: { type: 'url', pattern: 'https?://([A-Za-z]+\\.)?linkedin\\.com/.*', placeholder: 'https://www.linkedin.com/in/…' },
  url: { type: 'url' },
  company: { type: 'text', autocomplete: 'organization' },
};

export function drawQuestion(q: CallQuestion, words: QuestionWords, lang: string): HTMLElement {
  const name = q.id;
  const type = q.question_type;
  const label = q.required ? `${q.text} *` : q.text;

  if (['select', 'range', 'yes_no', 'multi_select'].includes(type)) {
    // The CRM takes a Yes/No only as "Yes" or "No", whatever the page's language.
    const options = type === 'yes_no' ? [['Yes', words.yes], ['No', words.no]] : (q.options || []).map((o) => [o, o]);
    const many = type === 'multi_select';
    return el('fieldset', { className: 'field' }, el('legend', { textContent: label }),
      el('div', { className: 'chips' }, ...options.map(([value, text]) => el('label', { className: 'chip' },
        el('input', { type: many ? 'checkbox' : 'radio', name, value, required: q.required && !many }), el('span', { textContent: text })))));
  }
  if (type === 'checkbox' || type === 'terms') {
    return el('label', { className: 'tick' },
      el('input', { type: 'checkbox', name, value: type === 'terms' ? 'Agreed' : 'Yes', required: q.required }), el('span', { textContent: label }));
  }
  if (type === 'birthday') {
    const month = new Intl.DateTimeFormat(lang, { month: 'long' });
    const pick = (part: string, options: [string, string][]) => el('select', { name: `${name}:${part}`, required: q.required },
      el('option', { value: '', textContent: '—' }), ...options.map(([value, text]) => el('option', { value, textContent: text })));
    return el('fieldset', { className: 'field' }, el('legend', { textContent: label }), el('div', { className: 'chips' },
      pick('d', Array.from({ length: 31 }, (_, i) => [String(i + 1), String(i + 1)])),
      pick('m', Array.from({ length: 12 }, (_, i) => [String(i + 1), month.format(new Date(2026, i, 1))]))));
  }
  const input = type === 'long_text'
    ? el('textarea', { name, rows: 3, required: q.required, placeholder: q.placeholder || '' })
    : el('input', { type: 'text', name, required: q.required, ...INPUT[type], ...(q.placeholder && { placeholder: q.placeholder }) });
  return el('label', { className: 'field' }, el('span', { textContent: label }), input);
}

// { [questionId]: answer }, blanks left out.
export function readAnswers(box: HTMLElement, questions: CallQuestion[]): Record<string, string | string[]> {
  const fields = [...box.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')];
  const picked = (name: string) => fields
    .filter((f) => f.name === name && (!(f instanceof HTMLInputElement) || !['radio', 'checkbox'].includes(f.type) || f.checked))
    .map((f) => f.value.trim()).filter(Boolean);
  const answers: Record<string, string | string[]> = {};
  for (const q of questions) {
    if (q.question_type === 'birthday') {
      const [month] = picked(`${q.id}:m`);
      const [day] = picked(`${q.id}:d`);
      if (month && day) answers[q.id] = `${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      continue;
    }
    const values = picked(q.id);
    if (values.length) answers[q.id] = q.question_type === 'multi_select' ? values : values[0];
  }
  return answers;
}
