import { normalizeText } from './voice';
import type { Reply } from '../data/patterns';

// Allow a keyboard without German keys. Keep endings, negation and word order strict.
function words(text: string) {
  return normalizeText(text).replaceAll('ß', 'ss').replaceAll('ü', 'ue')
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').split(' ');
}

export function checkReply([, , ...models]: Reply, input: string) {
  const answer = words(input);
  let prefix = 0;
  let closest = models[0];
  for (const model of models) {
    const target = words(model);
    let i = 0;
    while (i < target.length && answer[i] === target[i]) i++;
    if (i === target.length && i === answer.length) return { correct: true, model, prefix: i };
    if (i > prefix) {
      closest = model;
      prefix = i;
    }
  }
  const expected = words(closest);
  const position = prefix + 1;
  const hint = prefix === expected.length ? 'The model ends before word ' + position + '.' :
    prefix === answer.length ? 'Your start matches. What comes next?' :
    answer.indexOf(expected[prefix], prefix + 1) !== -1 ?
      'The word for position ' + position + ' is already in your reply, a little later.' :
    expected[prefix].slice(0, 3) === answer[prefix].slice(0, 3) ?
      'Check the ending of word ' + position + '.' :
      'Compare word ' + position + ' with the pattern.';
  return { correct: false, model: closest, prefix, hint };
}
