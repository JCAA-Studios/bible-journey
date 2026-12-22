import { useEffect, useRef, useState } from 'react';
import { books } from '../data/books';
import type { Progress } from '../utils/progress';
import { getLevelKey } from '../utils/progress';

interface MapProps {
  progress: Progress;
  onSelectLevel: (bookId: string, chapter: number) => void;
}

export function Map({ progress, onSelectLevel }: MapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const book = books[0]; // Genesis for Phase 1
  const chapters = book.chapters;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      draw();
    };

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      // Background gradient - warm desert to green
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#87CEEB');
      bg.addColorStop(0.3, '#F4A460');
      bg.addColorStop(0.6, '#DEB887');
      bg.addColorStop(1, '#8FBC8F');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Winding path
      ctx.strokeStyle = '#D2691E';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const points = generatePath(w, h, chapters.length);
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();

      // Landmarks labels
      ctx.font = 'bold 16px Arial';
      ctx.fillStyle = '#333';
      ctx.fillText('Eden', 50, 80);
      ctx.fillText('Ark', w * 0.3, h * 0.4);
      ctx.fillText('Desert', w * 0.55, h * 0.6);
      ctx.fillText('Egypt', w * 0.8, h * 0.8);

      // Level nodes
      chapters.forEach((ch, idx) => {
        const p = points[idx];
        const key = getLevelKey(book.id, ch.number);
        const prog = progress.levels[key];
        const isCompleted = prog?.completed;
        const isUnlocked = idx === 0 || progress.levels[getLevelKey(book.id, chapters[idx - 1].number)]?.completed;
        const isPlayable = ch.number <= 10; // Only first 10 fully ready

        ctx.beginPath();
        ctx.arc(p.x, p.y, isPlayable ? 22 : 16, 0, Math.PI * 2);
        if (isCompleted) {
          ctx.fillStyle = '#4CAF50';
        } else if (isUnlocked && isPlayable) {
          ctx.fillStyle = '#FFD700';
        } else {
          ctx.fillStyle = '#999';
        }
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Number
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch.number.toString(), p.x, p.y);

        // Stars if completed
        if (isCompleted && prog.stars > 0) {
          ctx.font = '12px Arial';
          ctx.fillText('★'.repeat(prog.stars), p.x, p.y + 28);
        }

        if (hovered === idx) {
          ctx.fillStyle = 'rgba(0,0,0,0.7)';
          ctx.fillRect(p.x - 60, p.y - 50, 120, 30);
          ctx.fillStyle = '#fff';
          ctx.font = '12px Arial';
          ctx.fillText(ch.title, p.x, p.y - 35);
        }
      });
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [progress, hovered]);

  const generatePath = (w: number, h: number, count: number) => {
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      // Winding sine wave path
      const x = 80 + t * (w - 160);
      const y = h * 0.5 + Math.sin(t * Math.PI * 4) * (h * 0.3) + Math.cos(t * Math.PI * 2) * 40;
      points.push({ x, y });
    }
    return points;
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const points = generatePath(canvas.offsetWidth, canvas.offsetHeight, chapters.length);
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const dist = Math.hypot(x - p.x, y - p.y);
      if (dist < 25) {
        const ch = chapters[i];
        const prevCompleted = i === 0 || progress.levels[getLevelKey(book.id, chapters[i - 1].number)]?.completed;
        if (ch.number <= 10 && prevCompleted) {
          onSelectLevel(book.id, ch.number);
        } else if (ch.number > 10) {
          alert('More chapters coming soon! Complete the first 10 to see the structure.');
        } else {
          alert('Complete the previous chapter first!');
        }
        break;
      }
    }
  };

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const points = generatePath(canvas.offsetWidth, canvas.offsetHeight, chapters.length);
    let found: number | null = null;
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (Math.hypot(x - p.x, y - p.y) < 25) {
        found = i;
        break;
      }
    }
    setHovered(found);
  };

  return (
    <div style={{ width: '100%', height: '70vh', position: 'relative' }}>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onMouseMove={handleMove}
        style={{ width: '100%', height: '100%', cursor: 'pointer', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
      />
      <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(255,255,255,0.9)', padding: '8px 12px', borderRadius: '8px' }}>
        <strong>Genesis Journey</strong><br />
        Click a golden circle to play<br />
        Green = completed
      </div>
    </div>
  );
}
