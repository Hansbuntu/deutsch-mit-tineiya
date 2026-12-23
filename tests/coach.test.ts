import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { dialogues } from '../src/data/a1Practice';
import { courseAudio, stages } from '../src/data/course';
import { checkAdvice, skillCheckSteps, skillEvidence, type SkillCheckRun } from '../src/data/skillCheck';
import { productionAudio, productionTask } from '../src/data/production';
import { followUpAudio, followUps } from '../src/data/followUps';
import { situations, weeklyAudio } from '../src/data/transfer';
import { checkReply, correction } from '../src/lib/patternAnswer';
import { advancePlan, emptyTutor, finishStage, levelOf, planLesson, recordMiss, weeklyTask, weekOf, type Tutor } from '../src/lib/tutor';
import { audioKeyForText } from '../src/lib/text';

const today = '2026-12-23';
const a1 = {lessons:{}};

test('feedback names the first mismatch without changing the grading rules',()=>{
  assert.match(correction('Heute lerne ich Deutsch.', 'Heute ich lerne Deutsch.'),/before the subject/);
  assert.match(correction('Ich heiße Tom.', 'Ich heißen Tom.'),/infinitive/);
  assert.match(correction('Kommst du heute?', 'Du kommst heute?'),/yes\/no/);
  assert.match(correction('Ich gebe dem Mann Geld.', 'Ich gebe den Mann Geld.'),/recipient/);
  assert.match(correction('Ich fahre mit dem Bus.', 'Ich fahre mit den Bus.'), /dative/);
  assert.match(correction('Ich stehe um sechs auf.', 'Ich stehe um sechs.'), /prefix/);
  assert.match(correction('Ich komme, weil ich Zeit habe.', 'Ich komme, weil ich habe Zeit.'), /connector/);
  assert.match(correction('Ich kaufe Brot.', 'Ich kaufe.'), /Brot/);
  assert.match(correction('Ich kaufe Brot.', 'Ich kaufe Brot auch.'), /extra/);
});

test('weekly tasks stay stable across reloads, prefer familiar topics, and rotate once each Monday',()=>{
  assert.equal(weekOf('2027-01-03'),'2026-12-28');
  assert.equal(weekOf('2027-01-04'),'2027-01-04');
  for (const level of ['a1','a2'] as const) {
    let tutor:Tutor = {...emptyTutor,skills:{order:finishStage(undefined,today,true),past:finishStage(undefined,today,true)}};
    const seen = new Set<string>();
    for(let i=0;i<13;i++){
      const date = new Date(Date.UTC(2026,11,21+7*i)).toISOString().slice(0,10);
      const round=weeklyTask(tutor,level,date);
      if (!i) assert.equal(round.id,level==='a1'?'order':'past');
      assert.equal(levelOf(round.id),level);
      assert.equal(round.mode,i%2?'read':'listen');
      assert.ok(!seen.has(round.id));
      seen.add(round.id);
      tutor = JSON.parse(JSON.stringify({...tutor,weekly:{[level]:{...round,understood:false,independent:true}}}));
      assert.equal(weeklyTask(tutor,level,date).understood,false);
      assert.equal(weeklyTask(tutor,level,date).independent,true);
    }
  }
});

test('fresh challenges, follow-ups and probes have usable models and local audio',()=>{
  for (const id of stages) {
    const task = situations[id];
    assert.equal(new Set([...task.others,task.correct]).size,3);
    assert.ok(!courseAudio.includes(task.message));
    assert.ok(checkReply(task.reply,task.reply[2]).correct);
  }
  assert.equal(followUps.length,dialogues.length);
  for (const pair of followUps) {
    assert.equal(new Set(pair.map(p=>p.question)).size,2);
    for (const turn of pair) for (const answer of turn.reply.slice(2)) assert.ok(checkReply(turn.reply,answer).correct);
  }
  for (const level of ['a1','a2'] as const) for (const version of [0,1] as const) for (const skill of ['write','speak'] as const) {
    const probe=productionTask(level,version,skill);
    assert.equal(levelOf(probe.stage),level);
    assert.ok(checkReply(probe.reply,probe.reply[2]).correct);
  }
  for(const text of [...weeklyAudio,...followUpAudio,...productionAudio]) assert.ok(existsSync('public/audio/'+audioKeyForText(text)+'.mp3'),text);
});

test('skills cannot compensate for one another or count a self-check as a verified phrase',()=>{
  const clean:SkillCheckRun = {finishedISO:today,version:0,results:Object.fromEntries(skillCheckSteps.map(k=>[k,[true,true]])),
    samples:{speak:{mode:'mic',matched:true},write:{mode:'typed',matched:true}}};
  const second:SkillCheckRun = {...clean,version:1,finishedISO:'2026-12-24',previous:clean};
  assert.equal(checkAdvice(clean).consistent,false);
  assert.equal(checkAdvice(second).consistent,true);
  assert.equal(checkAdvice({...second,finishedISO:today}).consistent,false);
  assert.equal(checkAdvice({...second,version:0}).consistent,false);
  assert.deepEqual(checkAdvice({...second,results:{...clean.results,read:[false,true]}}).focus,['read']);
  assert.equal(skillEvidence({...clean,samples:undefined},'speak'),'self');
  assert.equal(skillEvidence({...clean,samples:{write:{mode:'typed',matched:true,revised:true}}},'write'),'practise');
  assert.equal(checkAdvice({...second,samples:{speak:{mode:'self',matched:false}}}).consistent,false);
});

test('skills checks adapt one existing step, rotate assisted skills and preserve the level boundary',()=>{
  const learner:Tutor = {...emptyTutor,focus:{a1:['listen','speak'],a2:['write']}};
  const plan=planLesson(learner,a1,{},today,5);
  assert.equal(plan.steps.length,planLesson(emptyTutor,a1,{},today,5).steps.length);
  const cursor=plan.steps.findIndex(s=>s.focus==='listen');
  assert.ok(cursor>0);
  const active={...learner,plan:{...plan,cursor}};
  assert.deepEqual(advancePlan(active,today,false).focus?.a1,['speak']);
  assert.deepEqual(advancePlan(active,today,true).focus?.a1,['speak','listen']);
  assert.ok(planLesson(learner,{...a1,passedISO:today},{},today,15).steps.some(s=>s.focus==='write'));
  const struggling=recordMiss(learner,{stage:'order',group:'Grammar',prompt:'Today',given:'Ich',answer:'Heute',why:'Time first'},today);
  assert.equal(planLesson(struggling,a1,{},today,5).steps.find(s=>s.kind==='guide')?.id,'order');
});
