import { useState, useEffect } from 'react';

// Format milliseconds into hh:mm:ss / mm:ss
export const formatTime = (ms: number, forceHours: boolean = false): string => {
  if (ms < 0) ms = 0;
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (forceHours || hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

// Calculate and format elapsed time from a start timestamp to now
export const formatElapsedTime = (start: number): string => {
  const diff = Date.now() - start;
  const sec = Math.floor(diff / 1000);
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = sec % 60;

  const parts = [];
  if (hrs > 0) {
    parts.push(hrs.toString().padStart(2, '0'));
  }
  parts.push(mins.toString().padStart(2, '0'));
  parts.push(secs.toString().padStart(2, '0'));
  return parts.join(':');
};

// Get the fallback application icon URL from dcdn
export const getFallbackIconUrl = (appId?: string): string => {
  return appId ? `https://dcdn.dstn.to/app-icons/${appId}.png?size=256` : '';
};

// Format Discord/Spotify asset URLs into fetchable CDN links
export const getAssetUrl = (appId?: string, assetId?: string): string => {
  if (assetId?.startsWith('data:') || assetId?.startsWith('/') || assetId?.startsWith('http')) {
    return assetId;
  }
  if (!assetId && appId) {
    return getFallbackIconUrl(appId);
  }
  if (!assetId) return '';
  if (assetId.startsWith('spotify:')) {
    return `https://i.scdn.co/image/${assetId.replace('spotify:', '')}`;
  }
  if (assetId.startsWith('mp:external')) {
    return `https://media.discordapp.net/${assetId.substring(3)}`;
  }
  if (appId) {
    return `https://cdn.discordapp.com/app-assets/${appId}/${assetId}.png`;
  }
  return '';
};

// Matches activity name using substring search
export const matchActivity = (activityName: string, query: string): boolean => {
  const name = activityName.toLowerCase().trim();
  const q = query.toLowerCase().trim();

  return name.includes(q);
};

// Custom Hook to manage progress calculation state
export const useActivityProgress = (start: number, end: number) => {
  const [progress, setProgress] = useState(0);
  const [currentText, setCurrentText] = useState('00:00');
  const [totalText, setTotalText] = useState('00:00');

  useEffect(() => {
    const duration = end - start;
    const isLongDuration = duration >= 3600000;

    setTotalText(formatTime(duration, isLongDuration));

    const update = () => {
      let elapsed = Date.now() - start;
      if (elapsed >= duration && duration > 0) {
        elapsed = elapsed % duration;
      }
      setProgress(Math.min(100, Math.max(0, (elapsed / duration) * 100)));
      setCurrentText(formatTime(elapsed, isLongDuration));
    };

    update();
    const interval = setInterval(update, 500);
    return () => clearInterval(interval);
  }, [start, end]);

  return { progress, currentText, totalText };
};

// Custom Hook to manage timer calculation state
export const useActivityTimer = (start?: number) => {
  const [elapsed, setElapsed] = useState('00:00');

  useEffect(() => {
    if (!start) return;
    const update = () => {
      setElapsed(formatElapsedTime(start));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [start]);

  return elapsed;
};
