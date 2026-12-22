import { useState, useEffect } from 'react';
import { Map } from './components/Map';
import { Level } from './components/Level';
import { Badges } from './components/Badges';
import { books } from './data/books';
import { loadProgress, saveProgress, type Progress } from './utils/progress';

type Screen = 'map' | 'level' | 'badges';

function App() {
  const [screen, setScreen] = useState<Screen>('map');
  const [progress, setProgress] = useState<Progress>(loadProgress());
  const [currentBookId, setCurrentBookId] = useState<string>('');
  const [currentChapterNum, setCurrentChapterNum] = useState<number>(0);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleSelectLevel = (bookId: string, chapter: number) => {
    setCurrentBookId(bookId);
    setCurrentChapterNum(chapter);
    setScreen('level');
  };

  const handleProgressUpdate = (newProgress: Progress) => {
    setProgress(newProgress);
  };

  const currentChapter = books
    .find(b => b.id === currentBookId)
    ?.chapters.find(c => c.number === currentChapterNum);

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', minHeight: '100vh', background: '#fafafa' }}>
      <header style={{ background: '#2E7D32', color: 'white', padding: '16px', textAlign: 'center' }}>
        <h1 style={{ margin: 0 }}>Bible Journey</h1>
        <p style={{ margin: '4px 0 0' }}>Walk through the Catholic Bible • Genesis • Phase 1</p>
      </header>

      <nav style={{ padding: '10px', textAlign: 'center', background: '#e8f5e9' }}>
        <button onClick={() => setScreen('map')} style={navBtn}>Map</button>
        <button onClick={() => setScreen('badges')} style={navBtn}>Badges</button>
        <span style={{ marginLeft: '20px', color: '#555' }}>
          Progress saved on this device
        </span>
      </nav>

      <main style={{ padding: '16px' }}>
        {screen === 'map' && (
          <Map progress={progress} onSelectLevel={handleSelectLevel} />
        )}
        {screen === 'level' && currentChapter && (
          <Level
            bookId={currentBookId}
            chapter={currentChapter}
            progress={progress}
            onProgressUpdate={handleProgressUpdate}
            onBack={() => setScreen('map')}
          />
        )}
        {screen === 'badges' && (
          <Badges progress={progress} onClose={() => setScreen('map')} />
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: '20px', color: '#777', fontSize: '14px' }}>
        Original kid-friendly retellings • No copyrighted translations • Embeddable web app
      </footer>
    </div>
  );
}

const navBtn: React.CSSProperties = {
  margin: '0 8px',
  padding: '8px 16px',
  background: '#4CAF50',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
};

export default App;
