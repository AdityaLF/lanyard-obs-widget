import React, { useMemo } from 'react';
import type { LanyardData } from '../types';
import { ActivityCard } from './ActivityCard';
import { 
  mockUser, 
  mockSpotify, 
  mockVSCode, 
  mockGame 
} from '../mockData';

interface ConfigPreviewProps {
  data: LanyardData | null;
  currentState: {
    type: 'active' | 'idle';
    activity: any;
  };
  formBgOpacity: number;
  formUseShadow: boolean;
  formUseBorder: boolean;
  previewTab: 'activity' | 'spotify' | 'vscode' | 'idle';
  setPreviewTab: (tab: 'activity' | 'spotify' | 'vscode' | 'idle') => void;
  setIsAutoRotating: (val: boolean) => void;
}

export const ConfigPreview: React.FC<ConfigPreviewProps> = ({
  data,
  currentState,
  formBgOpacity,
  formUseShadow,
  formUseBorder,
  previewTab,
  setPreviewTab,
  setIsAutoRotating
}) => {
  // Mock data for preview tabs
  const activeMockData = useMemo(() => {
    if (previewTab === 'idle') {
      return {
        data: {
          discord_user: mockUser,
          discord_status: 'online',
          activities: []
        } as any,
        activeState: 'idle' as const,
        activity: null
      };
    }
    if (previewTab === 'spotify') {
      const mockSpotifyActivity = {
        name: 'Spotify',
        type: 2,
        details: mockSpotify.song,
        state: `by ${mockSpotify.artist}`,
        timestamps: mockSpotify.timestamps,
        assets: {
          large_image: mockSpotify.coverUrl
        }
      };
      return {
        data: {
          discord_user: mockUser,
          discord_status: 'online',
          activities: [mockSpotifyActivity]
        } as any,
        activeState: 'active' as const,
        activity: mockSpotifyActivity as any
      };
    }
    if (previewTab === 'vscode') {
      return {
        data: {
          discord_user: mockUser,
          discord_status: 'online',
          activities: [mockVSCode]
        } as any,
        activeState: 'active' as const,
        activity: mockVSCode as any
      };
    }
    return {
      data: {
        discord_user: mockUser,
        discord_status: 'online',
        activities: [mockGame]
      } as any,
      activeState: 'active' as const,
      activity: mockGame as any
    };
  }, [previewTab]);

  return (
    <div className="dashboard-preview layout-box">
      <div className="dashboard-preview-title">Preview</div>
      
      <div 
        style={{
          position: 'relative',
          padding: '6px 20px 10px 20px',
          borderRadius: '24px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        {data && data.discord_user ? (
          <ActivityCard
            data={data}
            activeState={currentState.type}
            activity={currentState.activity || null}
            bgOpacity={formBgOpacity}
            useShadow={formUseShadow}
            useBorder={formUseBorder}
          />
        ) : (
          <ActivityCard
            data={activeMockData.data}
            activeState={activeMockData.activeState}
            activity={activeMockData.activity}
            bgOpacity={formBgOpacity}
            useShadow={formUseShadow}
            useBorder={formUseBorder}
          />
        )}
      </div>

      {!data && (
        <div style={{ display: 'flex', gap: '6px', margin: '10px 0 12px 0', flexWrap: 'wrap', justifyContent: 'center' }}>
          {(['vscode', 'spotify', 'activity', 'idle'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setPreviewTab(tab);
                setIsAutoRotating(false);
              }}
              className={`dashboard-preview-tab ${previewTab === tab ? 'active' : ''}`}
            >
              {tab === 'activity' ? 'game' : tab}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
