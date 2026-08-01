import React, { useMemo } from 'react';
import type { LanyardData, Activity } from '../types';
import { Clock } from 'lucide-react';
import { getFallbackIconUrl, getAssetUrl, useActivityProgress, useActivityTimer } from '../utils';

interface ActivityCardProps {
  data: LanyardData;
  activeState: 'active' | 'idle';
  activity: Activity | null;
  bgOpacity?: number;
  useShadow?: boolean;
  useBorder?: boolean;
}

// Activity progress bar using custom hook
const ActivityProgress: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const { progress, currentText, totalText } = useActivityProgress(start, end);

  return (
    <div className="simple-box-progress-container">
      <div className="progress-container" style={{ height: '4px' }}>
        <div className="progress-fill" style={{ width: `${progress}%`, background: 'var(--accent-color)', boxShadow: '0 0 8px var(--accent-glow)' }} />
      </div>
      <div className="progress-timestamps" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', marginTop: '4px', color: '#9ca3af', fontFamily: 'var(--font-mono)' }}>
        <span>{currentText}</span>
        <span>{totalText}</span>
      </div>
    </div>
  );
};

// Activity elapsed timer using custom hook
const ActivityTimer: React.FC<{ start?: number }> = ({ start }) => {
  const elapsed = useActivityTimer(start);

  if (!start) return null;

  return (
    <div className="simple-box-timer" style={{ fontFamily: 'var(--font-mono)' }}>
      <Clock size={11} style={{ color: 'var(--accent-color)' }} />
      <span>{elapsed}</span>
    </div>
  );
};

export const ActivityCard: React.FC<ActivityCardProps> = ({
  data,
  activeState,
  activity,
  bgOpacity = 100,
  useShadow = true,
  useBorder = true
}) => {
  if (!data || !data.discord_user) {
    return null;
  }

  const isOffline = data.discord_status === 'offline';
  const statusDotColor = isOffline ? '#f23f43' : '#23a55a';

  const startTimestamp = activeState === 'idle'
    ? undefined
    : activity?.timestamps?.start;

  const endTimestamp = activeState === 'idle'
    ? undefined
    : activity?.timestamps?.end;

  const hasEnd = !!endTimestamp;

  const displayData = useMemo(() => {
    if (activeState === 'active' && activity) {
      return {
        title: activity.name,
        subtitle: activity.details,
        detail: activity.state,
        largeImage: activity.assets?.large_image 
          ? getAssetUrl(activity.application_id, activity.assets.large_image)
          : getFallbackIconUrl(activity.application_id),
        smallImage: activity.assets?.small_image 
          ? getAssetUrl(activity.application_id, activity.assets.small_image)
          : ''
      };
    }
    
    // Idle
    const avatarUrl = (data.discord_user.avatar?.startsWith('data:') || data.discord_user.avatar?.startsWith('/')) 
      ? data.discord_user.avatar 
      : `https://images.weserv.nl/?url=https://cdn.discordapp.com/avatars/${data.discord_user.id}/${data.discord_user.avatar}.png&w=256&h=256&fit=cover&mask=circle`;
      
    return {
      title: data.discord_user.global_name || data.discord_user.username,
      subtitle: isOffline ? 'Offline' : 'Not doing anything right now.',
      detail: '',
      largeImage: avatarUrl,
      smallImage: ''
    };
  }, [activeState, data, activity, isOffline]);

  const handleLargeImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (activeState === 'idle') {
      (e.target as HTMLImageElement).src = `https://cdn.discordapp.com/embed/avatars/${parseInt(data.discord_user.discriminator || '0') % 5}.png`;
    } else if (activity?.application_id) {
      const fallbackUrl = getFallbackIconUrl(activity.application_id);
      if ((e.target as HTMLImageElement).src !== fallbackUrl) {
        (e.target as HTMLImageElement).src = fallbackUrl;
      }
    }
  };

  // Dynamic card styling passed via CSS variables
  const boxStyle = {
    '--bg-opacity': bgOpacity / 100,
  } as React.CSSProperties;

  const boxClasses = [
    'simple-box',
    !useShadow ? 'no-shadow' : '',
    !useBorder ? 'no-border' : '',
    bgOpacity === 0 ? 'opacity-zero' : ''
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={boxClasses} 
      style={boxStyle}
    >
      {/* Card main row */}
      <div className="simple-box-content">
        
        {/* Avatar/cover image */}
        <div className="simple-box-left">
          
          {/* Cover image */}
          {displayData.largeImage && (
            <div style={{ position: 'relative', width: '64px', height: '64px' }}>
              <img 
                className={displayData.smallImage ? "masked-large-image" : (activeState === 'idle' ? "" : "")}
                src={displayData.largeImage} 
                alt={activity?.assets?.large_text || displayData.title} 
                onError={handleLargeImageError}
                style={{ 
                  width: '64px', 
                  height: '64px', 
                  borderRadius: activeState === 'idle' ? '50%' : '8px', 
                  objectFit: 'cover',
                  WebkitMaskImage: displayData.smallImage 
                    ? 'radial-gradient(circle 14px at calc(100% - 8px) calc(100% - 8px), transparent 14px, black 14.5px)' 
                    : (activeState === 'idle' ? 'radial-gradient(circle 8px at calc(100% - 8px) calc(100% - 8px), transparent 8px, black 8.5px)' : 'none'),
                  maskImage: displayData.smallImage 
                    ? 'radial-gradient(circle 14px at calc(100% - 8px) calc(100% - 8px), transparent 14px, black 14.5px)' 
                    : (activeState === 'idle' ? 'radial-gradient(circle 8px at calc(100% - 8px) calc(100% - 8px), transparent 8px, black 8.5px)' : 'none')
                }}
              />
              {displayData.smallImage && (
                <img 
                  src={displayData.smallImage} 
                  alt={activity?.assets?.small_text || `${displayData.title} badge`} 
                  onError={(e) => {
                    if (activity?.application_id) {
                      (e.target as HTMLImageElement).src = getFallbackIconUrl(activity.application_id);
                    }
                  }}
                  style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                />
              )}
              {activeState === 'idle' && (
                <div 
                  style={{ 
                    position: 'absolute', bottom: '2px', right: '2px', 
                    width: '12px', height: '12px', borderRadius: '50%', 
                    backgroundColor: statusDotColor 
                  }}
                />
              )}
            </div>
          )}
        </div>

        {/* Info text */}
        <div className="simple-box-right">
          
          <h3 className="simple-box-title">{displayData.title}</h3>
          {displayData.subtitle && (
            <p 
              className="simple-box-detail"
              style={isOffline && activeState === 'idle' ? { color: '#f23f43', fontWeight: 'bold' } : undefined}
            >
              {displayData.subtitle}
            </p>
          )}
          {displayData.detail && <p className="simple-box-state">{displayData.detail}</p>}

          {/* Session timer */}
          {startTimestamp && !hasEnd && (
            <ActivityTimer start={startTimestamp} />
          )}

        </div>
      </div>

      {/* Bottom progress bar */}
      {startTimestamp && endTimestamp && (
        <ActivityProgress 
          start={startTimestamp} 
          end={endTimestamp} 
        />
      )}
    </div>
  );
};
