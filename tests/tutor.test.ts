import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { A1_UNIT_IDS, A1_UNITS } from '../src/data/a1Course';
import { A2_LESSON_IDS } from '../src/data/a2Lessons';
import { a1HomePick, EMPTY_A1_PROGRESS } from '../src/lib/a1Course';
import { dialogues } from '../src/data/a1Practice';
import { courseAudio, curriculum, plain, stages } from '../src/data/course';
import { audioKeyForText } from '../src/lib/text';
import { alternateChecks, checkSet, nextSkillCheckStep, recordSkillCheck, skillCheckSteps, type SkillCheckRun } from '../src/data/skillCheck';
import {
  advancePlan, correctMiss, dueStages, emptyTutor, finishStage, levelOf, levelStages, missKey,
  nextMistake, planLesson, recordMiss, replyIndex, revealMiss, statusOf, type Tutor,
} from '../src/lib/tutor';

const today = '2026-12-31';
const tomorrow = '2027-01-01';
const unlocked = { lessons: {}, passedISO: today };

test('the learning map links all lessons to three transformations and two distinct replies', () => {
  assert.equal(levelStages('a1').length, 13);
  assert.equal(levelStages('a2').length, 13);
  assert.deepEqual(new Set(stages.map(id => curriculum[id].lesson)), new Set([...A1_UNIT_IDS, ...A2_LESSON_IDS]));
  for (const stage of Object.values(curriculum)) {
    assert.equal(new Set(stage.forms.map(([,de]) => plain(de))).size, 3);
    assert.equal(stage.replies.length, 2);
    assert.notEqual(stage.replies[0][2], stage.replies[1][2]);
    for (const [,de] of stage.forms) assert.equal(de.split('*').length % 2, 1);
  }
  for (const text of courseAudio) assert.ok(existsSync('public/audio/' + audioKeyForText(text) + '.mp3'), text);
});

test('timed plans stay in level, make progress, and support resume after a reload', () => {
  for (const a1 of [EMPTY_A1_PROGRESS, unlocked]) {
    for (const minutes of [5,15,30] as const) {
      const plan = planLesson(emptyTutor, a1, {}, today, minutes);
      assert.equal(plan.steps.filter(s => s.kind === 'guide').length, minutes === 30 ? 2 : 1);
      assert.ok(plan.steps.every(s => levelOf(s.id) === (a1.passedISO ? 'a2' : 'a1')));
      assert.ok(plan.steps.some(s => s.kind === 'apply'));
      assert.equal(plan.steps.some(s => s.kind === 'talk'), minutes !== 5);
      let tutor: Tutor = { ...emptyTutor, plan };
      for (const step of plan.steps) {
        assert.deepEqual(tutor.plan?.steps[tutor.plan.cursor], step);
        if (step.kind === 'talk') assert.ok(dialogues[step.index!]);
        tutor = JSON.parse(JSON.stringify(advancePlan(tutor, today, false)));
      }
      assert.equal(tutor.lastSession, today);
      assert.equal(Object.keys(tutor.skills).length, minutes === 30 ? 2 : 1);
      assert.notEqual(planLesson(tutor,a1,{},today,minutes).steps[0].id, plan.steps[0].id);
    }
  }
});

test('a completed A1 path still offers the checkpoint while a daily lesson can revisit knowledge', () => {
  const lessons = Object.fromEntries(A1_UNIT_IDS.map(id => [id,A1_UNITS[id].questions.length]));
  assert.equal(a1HomePick({ lessons }).to, '/a1/checkpoint');
  assert.ok(planLesson(emptyTutor, { lessons }, {}, today, 30).steps.every(s => levelOf(s.id) === 'a1'));
});

test('retrying does not inflate confidence, and a due recall precedes new content', () => {
  const first = finishStage(undefined,today,true);
  assert.equal(statusOf(first), 'Practised');
  assert.equal(finishStage(first,today,true), first);
  assert.equal(replyIndex(first,today),0);
  assert.equal(replyIndex(finishStage(first,today,false),tomorrow),1);
  const tutor = { ...emptyTutor, skills: { sounds: first, cases: first } };
  assert.deepEqual(dueStages(tutor,tomorrow,false), ['sounds']);
  const plan = planLesson(tutor,EMPTY_A1_PROGRESS,{},tomorrow,15);
  assert.deepEqual(plan.steps[0], {kind:'recall',id:'sounds',index:1});
  const helped = advancePlan({ ...tutor, plan }, tomorrow, true);
  assert.equal(statusOf(helped.skills.sounds), 'Needs practice');
  const independent = advancePlan({ ...tutor, plan }, tomorrow, false).skills.sounds!;
  assert.equal(independent.next,'2027-01-04');
  assert.equal(statusOf(finishStage(independent,independent.next,true)), 'Confident');
});

test('recurring errors get priority and leave the notebook after delayed recall', () => {
  const miss = { group: 'Grammar', prompt: 'mit ___ Bus', given: 'den', answer: 'dem', why: 'Use dative.' };
  let tutor = recordMiss(emptyTutor,miss,today);
  tutor = recordMiss(tutor,miss,today);
  assert.equal(tutor.mistakes.length,1);
  assert.equal(nextMistake(tutor,today)?.count,2);
  assert.equal(planLesson(tutor, EMPTY_A1_PROGRESS, {}, today, 5).steps[0].kind, 'warmup');
  tutor = correctMiss(tutor,missKey(miss),today,true);
  assert.equal(nextMistake(tutor,today),undefined);
  const peeked = revealMiss(tutor, missKey(miss), tomorrow);
  assert.equal(correctMiss(peeked,missKey(miss),tomorrow,true).mistakes.length,1);
  assert.equal(correctMiss(tutor,missKey(miss),tomorrow,false).mistakes.length,1);
  assert.equal(correctMiss(tutor,missKey(miss),tomorrow,true).mistakes.length,0);
});

test('older assessment results remain finished and alternate checks include grammar and vocabulary', () => {
  assert.equal(nextSkillCheckStep({finishedISO:today,results:{read:[true,false]}}),undefined);
  for (const level of ['a1','a2'] as const) {
    let run: SkillCheckRun = {version:1,results:{},previous:{finishedISO:today,results:{read:[true,false]}}};
    for (const skill of skillCheckSteps) {
      const task = checkSet(level,run)[skill];
      assert.equal(task,alternateChecks[level][skill]);
      const result = ('questions' in task ? task.questions : task.goals).map(()=>true);
      run = recordSkillCheck(run,level,skill,result,tomorrow)!;
    }
    assert.equal(run.finishedISO,tomorrow);
    assert.equal(run.previous?.finishedISO,today);
    assert.equal(Object.keys(run.results).length,6);
  }
});
