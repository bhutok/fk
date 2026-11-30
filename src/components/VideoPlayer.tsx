'use client';

import { useEffect, useRef, useState } from 'react';

interface StreamItem {
  url: string;
  type: string;
  quality?: string;
  server?: string;
  headers?: Record<string, string>;
}

interface VideoPlayerProps {
  streams: StreamItem[];
  title?: string;
}

export default function VideoPlayer({ streams, title }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<unknown>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const currentStream = streams[selectedIndex];

  const isEmbed = (s: StreamItem) =>
    s.type === 'iframe' || s.type === 'embed' || s.url?.startsWith('http') && !s.url?.endsWith('.m3u8') && !s.url?.endsWith('.mp4') && s.type !== 'hls' && s.type !== 'mp4';

  useEffect(() => {
    if (!currentStream) return;
    setError(null);

    const isHls = currentStream.type === 'hls' || currentStream.url?.includes('.m3u8');
    const isMp4 = currentStream.type === 'mp4' || currentStream.url?.endsWith('.mp4');

    if (isEmbed(currentStream)) return; // iframe handled below

    const video = videoRef.current;
    if (!video) return;

    // Cleanup previous HLS instance
    if (hlsRef.current) {
      (hlsRef.current as { destroy: () => void }).destroy();
      hlsRef.current = null;
    }

    if (isHls) {
      import('hls.js').then(({ default: Hls }) => {
        if (!Hls.isSupported()) {
          video.src = currentStream.url;
          video.play().catch(() => {});
          return;
        }
        const hls = new Hls({
          xhrSetup: (xhr: XMLHttpRequest) => {
            if (currentStream.headers) {
              Object.entries(currentStream.headers).forEach(([k, v]) => {
                try { xhr.setRequestHeader(k, v); } catch {}
              });
            }
          },
        });
        hls.loadSource(currentStream.url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); });
        hls.on(Hls.Events.ERROR, (_: unknown, data: { fatal: boolean; type: string }) => {
          if (data.fatal) setError(`HLS error: ${data.type}`);
        });
        hlsRef.current = hls;
      });
    } else if (isMp4) {
      video.src = currentStream.url;
      video.play().catch(() => {});
    } else {
      video.src = currentStream.url;
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        (hlsRef.current as { destroy: () => void }).destroy();
        hlsRef.current = null;
      }
    };
  }, [currentStream, selectedIndex]);

  if (!streams.length) {
    return (
      <div className="w-full aspect-video bg-black flex items-center justify-center rounded-lg">
        <p className="text-netflix-gray text-sm">No streams available</p>
      </div>
    );
  }

  const isCurrentEmbed = currentStream && isEmbed(currentStream);

  return (
    <div className="w-full">
      {/* Player area */}
      <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
            <div className="text-center px-4">
              <p className="text-red-400 text-sm mb-2">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-xs text-netflix-gray underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {isCurrentEmbed ? (
          <iframe
            src={currentStream.url}
            className="absolute inset-0 w-full h-full"
            allowFullScreen
            allow="autoplay; fullscreen"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            title={title || 'Video player'}
          />
        ) : (
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full"
            controls
            playsInline
            title={title}
          />
        )}
      </div>

      {/* Stream selector */}
      {streams.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {streams.map((s, i) => (
            <button
              key={i}
              onClick={() => setSelectedIndex(i)}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                i === selectedIndex
                  ? 'bg-netflix-red text-white'
                  : 'bg-netflix-card-bg text-netflix-light-gray hover:bg-netflix-hover-bg'
              }`}
            >
              {s.server || s.quality || (s.type === 'hls' ? 'HLS' : s.type === 'mp4' ? 'MP4' : 'Embed')} {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
