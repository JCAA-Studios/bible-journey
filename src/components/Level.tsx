import { useState, useEffect } from 'react';
import type { Chapter } from '../data/books';
import type { Progress } from '../utils/progress';
import { updateLevelProgress, saveProgress } from '../utils/progress';

interface LevelProps {
  bookId: string;
  chapter: Chapter;
  progress: Progress;
  onProgressUpdate: (newProgress: Progress) => void;
  onBack: () => void;
}

export function Level({ bookId, chapter, progress, onProgressUpdate, onBack }: LevelProps) {
  const [mode, setMode] = useState<'menu' | 'read' | 'listen' | 'play'>('menu');
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [submitted, setSubmitted] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (mode === 'listen' && !speaking) {
      speakText(chapter.retelling);
    }
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [mode]);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech not supported in this browser.');
    }
  };

  const stopSpeak = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const handleAnswer = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    const newAnswers = [...answers];
    newAnswers[qIdx] = optIdx;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (answers.some(a => a === null)) {
      alert('Please answer all questions.');
      return;
    }
    let correct = 0;
    answers.forEach((ans, i) => {
      if (ans === chapter.questions[i].correctIndex) correct++;
    });
    setCorrectCount(correct);
    setSubmitted(true);

    const passed = correct >= 2;
    if (passed) {
      const newProg = updateLevelProgress(progress, bookId, chapter.number, correct);
      saveProgress(newProg);
      onProgressUpdate(newProg);
    }
  };

  const handleRetry = () => {
    setAnswers([null, null, null]);
    setSubmitted(false);
    setCorrectCount(0);
  };

  const encouragement = () => {
    if (correctCount === 3) return 'Amazing! Perfect score! You really know this story. 🌟🌟🌟';
    if (correctCount === 2) return 'Great job! You passed. Keep going on your journey! 🌟🌟';
    return 'Good try! You can try again anytime. The story is waiting for you. 🌟';
  };

  if (mode === 'menu') {
    return (
      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <h2>Genesis {chapter.number}: {chapter.title}</h2>
        {chapter.landmark && <p style={{ color: '#666' }}>Landmark: {chapter.landmark}</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
          <button onClick={() => setMode('read')} style={btnStyle}>📖 Read the Story</button>
          <button onClick={() => setMode('listen')} style={btnStyle}>🔊 Listen</button>
          <button onClick={() => setMode('play')} style={btnStyle}>🎮 Play Quiz</button>
          <button onClick={onBack} style={{ ...btnStyle, background: '#999' }}>← Back to Map</button>
        </div>
      </div>
    );
  }

  if (mode === 'read') {
    return (
      <div style={{ padding: '20px', maxWidth: '700px', margin: '0 auto' }}>
        <h2>📖 {chapter.title}</h2>
        <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, fontSize: '18px' }}>{chapter.retelling}</p>
        <button onClick={() => setMode('menu')} style={btnStyle}>Back</button>
      </div>
    );
  }

  if (mode === 'listen') {
    return (
      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <h2>🔊 Listening to {chapter.title}</h2>
        <p>{speaking ? 'Playing...' : 'Ready'}</p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
          <button onClick={() => speakText(chapter.retelling)} style={btnStyle} disabled={speaking}>Play</button>
          <button onClick={stopSpeak} style={btnStyle}>Stop</button>
          <button onClick={() => setMode('menu')} style={btnStyle}>Back</button>
        </div>
      </div>
    );
  }

  // Play mode
  return (
    <div style={{ padding: '20px', maxWidth: '700px', margin: '0 auto' }}>
      <h2>🎮 Quiz: {chapter.title}</h2>
      {chapter.questions.map((q, qIdx) => (
        <div key={qIdx} style={{ marginBottom: '20px', padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
          <p><strong>{qIdx + 1}. {q.question}</strong></p>
          {q.options.map((opt, optIdx) => {
            const selected = answers[qIdx] === optIdx;
            const isCorrect = submitted && optIdx === q.correctIndex;
            const isWrong = submitted && selected && optIdx !== q.correctIndex;
            return (
              <label key={optIdx} style={{ display: 'block', margin: '8px 0', cursor: submitted ? 'default' : 'pointer',
                background: isCorrect ? '#c8e6c9' : isWrong ? '#ffcdd2' : selected ? '#e3f2fd' : 'transparent',
                padding: '8px', borderRadius: '4px' }}>
                <input
                  type="radio"
                  name={`q${qIdx}`}
                  checked={selected}
                  onChange={() => handleAnswer(qIdx, optIdx)}
                  disabled={submitted}
                /> {opt}
              </label>
            );
          })}
        </div>
      ))}
      {!submitted ? (
        <button onClick={handleSubmit} style={btnStyle}>Submit Answers</button>
      ) : (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <h3>You got {correctCount} out of 3 correct!</h3>
          <p style={{ fontSize: '18px', color: correctCount >= 2 ? '#4CAF50' : '#FF9800' }}>{encouragement()}</p>
          {correctCount < 2 && <p>You need at least 2 correct to complete this chapter. Try again!</p>}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '16px' }}>
            <button onClick={handleRetry} style={btnStyle}>Try Again</button>
            <button onClick={onBack} style={btnStyle}>Back to Map</button>
          </div>
        </div>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: '12px 20px',
  fontSize: '16px',
  background: '#2196F3',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  margin: '4px',
};
