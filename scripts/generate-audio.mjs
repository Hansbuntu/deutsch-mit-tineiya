// Pre-generates one MP3 per unique word/sentence spoken by the app's sound
// buttons, using Microsoft's free neural TTS (the same engine behind Edge's
// "Read aloud" — no API key, no account). Run this whenever new cards are
// added: `npm run generate-audio`. Already-generated files are skipped, so
// it's safe (and fast) to re-run after adding just a few cards.
//
// Output goes to public/audio/<hash>.mp3, where <hash> is
// audioKeyForText(spokenText) from src/lib/text.ts — the same function the
// running app uses to look up which clip to play, so the mapping never
// needs a separate manifest file.

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

import { allCards } from '../src/data/cards.ts';
import { a1AudioTexts } from '../src/data/a1Course.ts';
import { patternAudio } from '../src/data/patterns.ts';
import { courseAudio } from '../src/data/course.ts';
import { labAudio } from '../src/data/language.ts';
import { readerAudio } from '../src/data/reader.ts';
import { weeklyAudio } from '../src/data/transfer.ts';
import { followUpAudio } from '../src/data/followUps.ts';
import { productionAudio } from '../src/data/production.ts';
import { pastByVerb } from '../src/data/verbPast.ts';
import { dictationLines } from '../src/data/dictation.ts';
import { a1PracticeAudio } from '../src/data/a1Practice.ts';
import { extendedPracticeAudio } from '../src/data/extendedPractice.ts';
import { skillCheckAudio } from '../src/data/skillCheck.ts';
import { essentialsAudioTexts } from '../src/data/essentials.ts';
import { timeAudioTexts } from '../src/data/clockTimes.ts';
import { everydayNumberAudio } from '../src/data/everydayNumbers.ts';
import { a2Lessons, makingPlansReply } from '../src/data/a2Lessons.ts';
import { speakableText, audioKeyForText } from '../src/lib/text.ts';
import { sentenceOf } from '../src/lib/practice.ts';

const VOICE = 'de-DE-KatjaNeural';
const CONCURRENCY = 6;
const MAX_ATTEMPTS = 3;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, '..', 'public', 'audio');
mkdirSync(outDir, { recursive: true });

// Two things can be spoken per card: the headword/infinitive/sentence
// (speakableText — what the flashcard's own sound button plays) and, for
// cards with an `example`, the full German example sentence (what the
// practice generator's sound button plays in sentence mode). Both need a
// pre-generated clip.
const uniqueTexts = new Map(); // key -> text
for (const card of allCards) {
  const text = speakableText(card).trim();
  if (text) uniqueTexts.set(audioKeyForText(text), text);

  const sentence = sentenceOf(card);
  if (sentence?.de.trim()) uniqueTexts.set(audioKeyForText(sentence.de), sentence.de.trim());
}
for (const text of a1AudioTexts) uniqueTexts.set(audioKeyForText(text), text);
for (const text of patternAudio) uniqueTexts.set(audioKeyForText(text), text);
for (const text of courseAudio) uniqueTexts.set(audioKeyForText(text), text);
for (const text of [...labAudio,...readerAudio]) uniqueTexts.set(audioKeyForText(text), text);
for (const text of [...weeklyAudio,...followUpAudio,...productionAudio]) uniqueTexts.set(audioKeyForText(text), text);
for (const {example} of Object.values(pastByVerb)) uniqueTexts.set(audioKeyForText(example.de), example.de);
for (const { de } of Object.values(dictationLines).flat()) uniqueTexts.set(audioKeyForText(de), de);
for (const text of a1PracticeAudio.keys()) uniqueTexts.set(audioKeyForText(text), text);
for (const text of [...extendedPracticeAudio, ...skillCheckAudio]) uniqueTexts.set(audioKeyForText(text), text);
for (const text of essentialsAudioTexts) uniqueTexts.set(audioKeyForText(text), text);
for (const text of timeAudioTexts) uniqueTexts.set(audioKeyForText(text), text);
for (const text of everydayNumberAudio) uniqueTexts.set(audioKeyForText(text), text);
for (const lesson of Object.values(a2Lessons)) {
  const text = lesson.listen.german;
  uniqueTexts.set(audioKeyForText(text), text);
}
uniqueTexts.set(audioKeyForText(makingPlansReply.german), makingPlansReply.german);

const jobs = [...uniqueTexts.entries()].filter(([key]) => !existsSync(path.join(outDir, `${key}.mp3`)));

console.log(`${uniqueTexts.size} unique clips needed, ${jobs.length} missing — generating...`);

async function generateOne(text) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = await tts.toStream(text);
  const chunks = [];
  for await (const chunk of audioStream) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function worker(queue, failures) {
  while (queue.length > 0) {
    const [key, text] = queue.shift();
    let lastErr;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const buf = await generateOne(text);
        writeFileSync(path.join(outDir, `${key}.mp3`), buf);
        process.stdout.write('.');
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        await new Promise((r) => setTimeout(r, 300 * attempt));
      }
    }
    if (lastErr) {
      failures.push({ key, text, error: String(lastErr) });
      process.stdout.write('x');
    }
  }
}

const queue = [...jobs];
const failures = [];
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker(queue, failures)));

console.log(`\nDone. ${jobs.length - failures.length}/${jobs.length} generated.`);
if (failures.length > 0) {
  console.log(`${failures.length} failed:`);
  for (const f of failures) console.log(`  "${f.text}" (${f.key}): ${f.error}`);
  process.exitCode = 1;
}
