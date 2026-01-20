import { useState, useRef, useEffect } from 'react';
import './VideoPreview.css';

const ASPECT_RATIOS = {
  '1:1': { width: 1080, height: 1080 },
  '16:9': { width: 1920, height: 1080 },
  '9:16': { width: 1080, height: 1920 }
};

const THEMES = {
  dark: {
    name: 'Dark Mode',
    background: '#0f0f23',
    primary: '#646cff',
    secondary: '#8b5cf6',
    text: '#ffffff',
    accent: '#10b981'
  },
  light: {
    name: 'Light Mode',
    background: '#f8fafc',
    primary: '#3b82f6',
    secondary: '#6366f1',
    text: '#1e293b',
    accent: '#059669'
  },
  gradient: {
    name: 'Gradient',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    primary: '#ffffff',
    secondary: '#fbbf24',
    text: '#ffffff',
    accent: '#34d399'
  },
  creai: {
    name: 'CRE AI Studio',
    background: '#1a1a2e',
    primary: '#00d4ff',
    secondary: '#7c3aed',
    text: '#ffffff',
    accent: '#f59e0b'
  }
};

export default function VideoPreview({ content, format, audioBlob }) {
  const canvasRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [selectedTheme, setSelectedTheme] = useState('creai');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportedVideoUrl, setExportedVideoUrl] = useState(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);

  const aspectRatio = format?.aspectRatio || '1:1';
  const dimensions = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['1:1'];
  const theme = THEMES[selectedTheme];

  // Preview dimensions (scaled down for display)
  const previewScale = 0.35;
  const previewWidth = dimensions.width * previewScale;
  const previewHeight = dimensions.height * previewScale;

  useEffect(() => {
    if (content && previewCanvasRef.current) {
      drawFrame(previewCanvasRef.current, 0, previewScale);
    }
  }, [content, selectedTheme, dimensions]);

  const drawFrame = (canvas, timeMs, scale = 1) => {
    if (!canvas || !content) return;

    const ctx = canvas.getContext('2d');
    const w = dimensions.width * scale;
    const h = dimensions.height * scale;

    canvas.width = w;
    canvas.height = h;

    // Draw background
    if (theme.background.includes('gradient')) {
      const gradient = ctx.createLinearGradient(0, 0, w, h);
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = theme.background;
    }
    ctx.fillRect(0, 0, w, h);

    // Add subtle grid pattern
    ctx.strokeStyle = `${theme.primary}15`;
    ctx.lineWidth = 1 * scale;
    for (let i = 0; i < w; i += 50 * scale) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
    }
    for (let i = 0; i < h; i += 50 * scale) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    // Calculate current section based on time
    let elapsed = 0;
    let sectionIndex = 0;
    const sections = content.sections || [];

    for (let i = 0; i < sections.length; i++) {
      const sectionDuration = (sections[i].duration || 10) * 1000;
      if (timeMs < elapsed + sectionDuration) {
        sectionIndex = i;
        break;
      }
      elapsed += sectionDuration;
      if (i === sections.length - 1) sectionIndex = i;
    }

    const section = sections[sectionIndex] || { name: 'Preview', script: 'Your content here', textOverlay: 'AI Video' };
    const sectionProgress = sections[sectionIndex]
      ? (timeMs - elapsed) / ((sections[sectionIndex].duration || 10) * 1000)
      : 0;

    // Draw decorative elements
    drawDecorations(ctx, w, h, scale, timeMs, theme);

    // Draw header bar
    const headerHeight = 80 * scale;
    ctx.fillStyle = `${theme.primary}20`;
    ctx.fillRect(0, 0, w, headerHeight);

    // Draw "CRE AI Studio" branding
    ctx.font = `bold ${24 * scale}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.fillText('CRE AI Studio', 30 * scale, 50 * scale);

    // Draw section indicator
    ctx.font = `${18 * scale}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = theme.text;
    ctx.textAlign = 'right';
    ctx.fillText(`${sectionIndex + 1}/${sections.length}`, w - 30 * scale, 50 * scale);

    // Draw main title
    ctx.font = `bold ${48 * scale}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = theme.text;
    ctx.textAlign = 'center';
    const title = content.title || 'AI Video';
    const truncatedTitle = title.length > 40 ? title.slice(0, 37) + '...' : title;
    ctx.fillText(truncatedTitle, w / 2, headerHeight + 80 * scale);

    // Draw current section name with animated underline
    ctx.font = `bold ${36 * scale}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = theme.primary;
    ctx.fillText(section.name, w / 2, h / 2 - 60 * scale);

    // Draw underline
    const textWidth = ctx.measureText(section.name).width;
    const underlineWidth = textWidth * Math.min(sectionProgress * 2, 1);
    ctx.fillStyle = theme.secondary;
    ctx.fillRect(w / 2 - underlineWidth / 2, h / 2 - 40 * scale, underlineWidth, 4 * scale);

    // Draw script text (wrapped)
    ctx.font = `${24 * scale}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = theme.text;
    const lines = wrapText(ctx, section.script, w - 100 * scale);
    lines.forEach((line, i) => {
      if (i < 4) { // Limit to 4 lines
        ctx.fillText(line, w / 2, h / 2 + (i * 35 * scale));
      }
    });

    // Draw text overlay pill
    const pillY = h - 150 * scale;
    const pillText = section.textOverlay || section.name;
    const pillWidth = ctx.measureText(pillText).width + 40 * scale;
    ctx.fillStyle = theme.primary;
    roundRect(ctx, w / 2 - pillWidth / 2, pillY - 20 * scale, pillWidth, 45 * scale, 22 * scale);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${20 * scale}px Inter, system-ui, sans-serif`;
    ctx.fillText(pillText, w / 2, pillY + 8 * scale);

    // Draw progress bar at bottom
    const progressBarY = h - 40 * scale;
    ctx.fillStyle = `${theme.text}30`;
    ctx.fillRect(30 * scale, progressBarY, w - 60 * scale, 8 * scale);

    const totalDuration = sections.reduce((acc, s) => acc + (s.duration || 10) * 1000, 0);
    const progress = totalDuration > 0 ? timeMs / totalDuration : 0;
    ctx.fillStyle = theme.accent;
    ctx.fillRect(30 * scale, progressBarY, (w - 60 * scale) * Math.min(progress, 1), 8 * scale);
  };

  const drawDecorations = (ctx, w, h, scale, timeMs, theme) => {
    // Animated circles
    const t = timeMs / 1000;

    ctx.globalAlpha = 0.1;
    ctx.fillStyle = theme.primary;
    ctx.beginPath();
    ctx.arc(w * 0.1 + Math.sin(t) * 20, h * 0.3 + Math.cos(t) * 20, 100 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = theme.secondary;
    ctx.beginPath();
    ctx.arc(w * 0.9 + Math.cos(t) * 30, h * 0.7 + Math.sin(t) * 30, 80 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
  };

  const wrapText = (ctx, text, maxWidth) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + word + ' ';
      if (ctx.measureText(testLine).width > maxWidth && currentLine) {
        lines.push(currentLine.trim());
        currentLine = word + ' ';
      } else {
        currentLine = testLine;
      }
    });
    if (currentLine) lines.push(currentLine.trim());
    return lines;
  };

  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const playPreview = () => {
    if (!content) return;
    setIsPlaying(true);
    startTimeRef.current = performance.now();

    const totalDuration = content.sections.reduce((acc, s) => acc + (s.duration || 10) * 1000, 0);

    const animate = (timestamp) => {
      const elapsed = timestamp - startTimeRef.current;

      if (elapsed >= totalDuration) {
        setIsPlaying(false);
        drawFrame(previewCanvasRef.current, 0, previewScale);
        return;
      }

      drawFrame(previewCanvasRef.current, elapsed, previewScale);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  const stopPreview = () => {
    setIsPlaying(false);
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    drawFrame(previewCanvasRef.current, 0, previewScale);
  };

  const exportVideo = async () => {
    if (!content) return;

    setIsExporting(true);
    setExportProgress(0);

    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    const stream = canvas.captureStream(30);

    // Add audio track if available
    if (audioBlob) {
      try {
        const audioContext = new AudioContext();
        const audioBuffer = await audioBlob.arrayBuffer();
        const decodedAudio = await audioContext.decodeAudioData(audioBuffer);
        const source = audioContext.createMediaStreamDestination();
        const bufferSource = audioContext.createBufferSource();
        bufferSource.buffer = decodedAudio;
        bufferSource.connect(source);
        bufferSource.start();
        source.stream.getAudioTracks().forEach(track => stream.addTrack(track));
      } catch (e) {
        console.log('Could not add audio track:', e);
      }
    }

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 5000000
    });

    const chunks = [];
    mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setExportedVideoUrl(url);
      setIsExporting(false);
      setExportProgress(100);
    };

    mediaRecorder.start();

    const totalDuration = content.sections.reduce((acc, s) => acc + (s.duration || 10) * 1000, 0);
    const startTime = performance.now();

    const renderFrame = (timestamp) => {
      const elapsed = timestamp - startTime;
      const progress = Math.min((elapsed / totalDuration) * 100, 100);
      setExportProgress(progress);

      if (elapsed >= totalDuration) {
        mediaRecorder.stop();
        return;
      }

      drawFrame(canvas, elapsed, 1);
      requestAnimationFrame(renderFrame);
    };

    requestAnimationFrame(renderFrame);
  };

  const downloadVideo = () => {
    if (!exportedVideoUrl) return;

    const a = document.createElement('a');
    a.href = exportedVideoUrl;
    a.download = `${content?.title || 'ai-video'}-${format?.name || 'video'}.webm`;
    a.click();
  };

  if (!content) {
    return (
      <div className="video-preview empty">
        <div className="empty-state">
          <span className="empty-icon">🎬</span>
          <h3>No Content Yet</h3>
          <p>Generate content to see a preview of your video</p>
        </div>
      </div>
    );
  }

  return (
    <div className="video-preview">
      <div className="preview-header">
        <h3>Video Preview</h3>
        <div className="theme-selector">
          {Object.entries(THEMES).map(([key, t]) => (
            <button
              key={key}
              className={`theme-btn ${selectedTheme === key ? 'active' : ''}`}
              onClick={() => setSelectedTheme(key)}
              style={{ background: t.background.includes('gradient') ? t.background : t.background }}
            >
              <span style={{ color: t.text }}>{t.name.charAt(0)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="preview-container" style={{ width: previewWidth, height: previewHeight }}>
        <canvas
          ref={previewCanvasRef}
          className="preview-canvas"
        />

        <div className="preview-controls">
          {!isPlaying ? (
            <button className="play-btn" onClick={playPreview}>
              ▶ Play Preview
            </button>
          ) : (
            <button className="stop-btn" onClick={stopPreview}>
              ⏹ Stop
            </button>
          )}
        </div>
      </div>

      <div className="format-info">
        <span>Format: {format?.name || 'LinkedIn'}</span>
        <span>Aspect Ratio: {aspectRatio}</span>
        <span>Resolution: {dimensions.width}x{dimensions.height}</span>
      </div>

      <div className="export-section">
        {!exportedVideoUrl ? (
          <button
            className="export-btn"
            onClick={exportVideo}
            disabled={isExporting}
          >
            {isExporting ? (
              <>
                <span className="spinner"></span>
                Exporting... {Math.round(exportProgress)}%
              </>
            ) : (
              <>
                📹 Export Video
              </>
            )}
          </button>
        ) : (
          <div className="export-complete">
            <p>✅ Video exported successfully!</p>
            <div className="export-actions">
              <button className="download-btn" onClick={downloadVideo}>
                ⬇️ Download Video
              </button>
              <button className="new-export-btn" onClick={() => setExportedVideoUrl(null)}>
                🔄 Export Again
              </button>
            </div>
            <video
              src={exportedVideoUrl}
              controls
              className="exported-video"
              style={{ maxWidth: previewWidth }}
            />
          </div>
        )}

        {isExporting && (
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${exportProgress}%` }}></div>
          </div>
        )}
      </div>
    </div>
  );
}
