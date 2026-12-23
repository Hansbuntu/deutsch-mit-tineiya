import { normalizeText } from './voice';
import type { Reply } from '../data/patterns';

const articles = /^(der|den|dem|das|die|ein|eine|einen|einem|einer|mein|meinen|meine|meinem|meiner|kein|keinen|keine|keinem)$/;
const prefixes = /^(auf|an|ab|ein|aus|mit|zu|zurueck)$/;

/** Explain only contrasts observable in the exercise and its accepted models. */
export function correction(model: string, input: string) {
  const expected = words(model);
  const given = words(input);
  let i = 0;
  while (i < expected.length && expected[i] === given[i]) i++;
  const display = (s:string) => s.trim().replace(/[.,!?]/g,'').split(/\s+/);
  const target = expected[i];
  const wrong = given[i];
  const shown = display(model)[i] ?? target;
  if (!target) return 'The model ends earlier. Check the extra words at the end.';
  if (prefixes.test(target) && i === expected.length-1) return 'The separated prefix “' + shown + '” belongs at the end.';
  if (expected[i] === given[i+1] && !expected.slice(i+1).includes(wrong)) {
    return 'Remove the extra word before “' + shown + '”.';
  }
  if (given.indexOf(target,i+1) > i) {
    if (expected.slice(0,i).some(w => ['weil','dass','wenn','obwohl'].includes(w))) {
      return 'Check the word order after the connector. Keep the conjugated verb at the end of that clause.';
    }
    if (['ich','du','er','sie','wir','ihr'].includes(wrong) && expected[i+1] === wrong) {
      if (!i && model.endsWith('?')) return 'Start this yes/no question with the verb “' + shown + '”, then the subject.';
      return 'Move “' + shown + '” before the subject here. The opening phrase already fills the first position.';
    }
    return 'Move “' + shown + '” to position ' + (i+1) + ' in this version.';
  }
  if (!wrong || expected[i+1] === wrong) return 'The model needs “' + shown + '” ' +
    (i ? 'after “' + (display(model)[i-1] ?? expected[i-1]) + '”.' : 'at the start.');
  if (articles.test(target) && articles.test(wrong)) {
    const prep = expected[i-1];
    if (target === 'dem' && ['bringe','gebe','schicke'].includes(prep)) {
      return 'Use “dem” for the person receiving something. The recipient takes the dative.';
    }
    const reason = ['mit','bei','nach','von','zu','aus'].includes(prep) ? '“' + prep + '” takes the dative.' :
      'Check the noun’s gender, number and role.';
    return 'Use “' + shown + '” here. ' + reason;
  }
  const similar = wrong.slice(0,3) === target.slice(0,3);
  if (similar && i === 1 && expected[0] === 'ich' && target.endsWith('e') && wrong === target + 'n') {
    return 'With ich, use “' + shown + '” here. Drop the final n from the infinitive.';
  }
  return (similar ? 'Check the ending or spelling' : 'Check word ' + (i+1)) + '. The model uses “' + shown + '” here.';
}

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
