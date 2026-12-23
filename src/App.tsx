import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ProgressProvider } from './lib/progress';
import { Header, BottomNav } from './components/Header';
import { UpdatePrompt } from './components/UpdatePrompt';
import { Home } from './pages/Home';

// Home ships with the first load; every other screen downloads the first time it's opened.
const Session = lazy(() => import('./pages/Session').then((m) => ({ default: m.Session })));
const Progress = lazy(() => import('./pages/Progress').then((m) => ({ default: m.Progress })));
const PassagePage = lazy(() => import('./pages/Passage').then((m) => ({ default: m.PassagePage })));
const SpeakSession = lazy(() => import('./pages/SpeakSession').then((m) => ({ default: m.SpeakSession })));
const Generator = lazy(() => import('./pages/Generator').then((m) => ({ default: m.Generator })));
const Review = lazy(() => import('./pages/Review').then((m) => ({ default: m.Review })));
const Words = lazy(() => import('./pages/Words').then((m) => ({ default: m.Words })));
const ScriptEditor = lazy(() => import('./pages/ScriptEditor').then((m) => ({ default: m.ScriptEditor })));
const A1Path = lazy(() => import('./pages/A1Path').then((m) => ({ default: m.A1Path })));
const A1Practice = lazy(() => import('./pages/A1Practice').then((m) => ({ default: m.A1Practice })));
const Essentials = lazy(() => import('./pages/Essentials').then((m) => ({ default: m.Essentials })));
const A1Checkpoint = lazy(() => import('./pages/A1Path').then((m) => ({ default: m.A1Checkpoint })));
const SkillCheck = lazy(() => import('./pages/SkillCheck').then((m) => ({ default: m.SkillCheck })));
const A2Path = lazy(() => import('./pages/A2Path').then((m) => ({ default: m.A2Path })));
const GrammarLab = lazy(() => import('./pages/GrammarLab').then((m) => ({ default: m.GrammarLab })));
const Practice = lazy(() => import('./pages/Practice'));
const Patterns = lazy(() => import('./pages/Patterns'));
const Learn = lazy(() => import('./pages/Learn'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="shell">
          <Header />
          <main className="container page">
            <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/learn/:view?" element={<Learn />} />
                <Route path="/a1" element={<A1Path />} />
                <Route path="/a1/essentials" element={<Essentials />} />
                <Route path="/a1/practice/:activity" element={<A1Practice />} />
                <Route path="/a1/:unitId" element={<A1Path />} />
                <Route path="/a1/checkpoint" element={<A1Checkpoint />} />
                <Route path="/a1/skills-check" element={<SkillCheck key="a1" level="a1" />} />
                <Route path="/a2" element={<A2Path />} />
                <Route path="/a2/:lessonId" element={<A2Path />} />
                <Route path="/a2/skills-check" element={<SkillCheck key="a2" level="a2" />} />
                <Route path="/grammatik" element={<GrammarLab />} />
                <Route path="/practice/:mode" element={<Practice />} />
                <Route path="/patterns/:patternId?" element={<Patterns />} />
                <Route path="/grammatik/practice" element={<GrammarLab practice />} />
                <Route path="/grammatik/practice/:activity" element={<A1Practice grammar />} />
                <Route path="/grammatik/which" element={<GrammarLab lesson="which" />} />
                <Route path="/grammatik/which/practice" element={<GrammarLab lesson="which" practice />} />
                <Route path="/grammatik/review/:skill" element={<GrammarLab />} />
                <Route path="/thema/:topicId" element={<Session />} />
                <Route path="/thema/:topicId/passage" element={<PassagePage />} />
                <Route path="/thema/:topicId/sprechen" element={<SpeakSession />} />
                <Route path="/wiederholen" element={<Review />} />
                <Route path="/generieren" element={<Generator />} />
                <Route path="/woerter" element={<Words />} />
                <Route path="/skript/neu" element={<ScriptEditor />} />
                <Route path="/skript/:topicId" element={<ScriptEditor />} />
                <Route path="/fortschritt" element={<Progress />} />
              </Routes>
            </Suspense>
          </main>
          <BottomNav />
          <UpdatePrompt />
        </div>
      </HashRouter>
    </ProgressProvider>
  );
}

export default App;
