import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { extendedPracticeAudio } from '../src/data/extendedPractice';
import { nextSkillCheckStep, recordSkillCheck, skillCheckAudio, skillChecks, skillCheckSteps, type SkillCheckRun } from '../src/data/skillCheck';
import { audioKeyForText } from '../src/lib/text';

test('The diagnostic saves four skills in order and can resume independently at each level', () => {
  for (const level of ['a1', 'a2'] as const) {
    let run: SkillCheckRun | undefined;
    assert.equal(nextSkillCheckStep(run), 'listen');
    assert.equal(recordSkillCheck(run, level, 'speak', [true, true, true], '2026-12-10'), undefined);
    for (const step of skillCheckSteps) {
      assert.equal(nextSkillCheckStep(run), step);
      const task = skillChecks[level][step];
      const length = 'questions' in task ? task.questions.length : task.goals.length;
      assert.equal(recordSkillCheck(run, level, step, [], '2026-12-10'), run);
      run = recordSkillCheck(run, level, step, Array.from({ length }, (_, index) => index === 0), '2026-12-10');
      assert.ok(run?.results[step]);
      run = JSON.parse(JSON.stringify(run)) as SkillCheckRun;
    }
    assert.equal(nextSkillCheckStep(run), undefined);
    assert.equal(run?.finishedISO, '2026-12-10');
  }
});

test('All extended practice and four-skill check audio is bundled', () => {
  for (const line of [...extendedPracticeAudio, ...skillCheckAudio]) {
    assert.ok(existsSync(new URL(`../public/audio/${audioKeyForText(line)}.mp3`, import.meta.url)), line);
  }
});
