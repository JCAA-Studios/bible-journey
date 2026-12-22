import type { Progress } from '../utils/progress';
import { books } from '../data/books';

interface BadgesProps {
  progress: Progress;
  onClose: () => void;
}

export function Badges({ progress, onClose }: BadgesProps) {
  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
      <h2>🏅 Badge Collection</h2>
      <p>Finish a whole book to earn its badge!</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px', marginTop: '20px' }}>
        {books.map(book => {
          const earned = progress.badges.includes(book.id);
          return (
            <div key={book.id} style={{
              width: '120px',
              height: '140px',
              border: `4px solid ${earned ? book.color : '#ccc'}`,
              borderRadius: '12px',
              padding: '10px',
              background: earned ? '#f0fff0' : '#f5f5f5',
              opacity: earned ? 1 : 0.6,
            }}>
              <div style={{ fontSize: '40px' }}>{earned ? '📖' : '🔒'}</div>
              <strong>{book.name}</strong>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>
                {earned ? 'Earned!' : 'Not yet'}
              </div>
            </div>
          );
        })}
      </div>
      <button onClick={onClose} style={{ marginTop: '20px', padding: '10px 20px', background: '#2196F3', color: 'white', border: 'none', borderRadius: '8px' }}>
        Back to Map
      </button>
    </div>
  );
}
