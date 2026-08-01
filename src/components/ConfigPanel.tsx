import { useState, useEffect, useMemo, useCallback } from 'react';
import type { LanyardData, LanyardResponse } from '../types';
import { ConfigForm } from './ConfigForm';
import { ConfigPreview } from './ConfigPreview';
import { matchActivity } from '../utils';

export const ConfigPanel = () => {
  // Config Panel Form States
  const [formId, setFormId] = useState('');
  const [formFilterMode, setFormFilterMode] = useState<'blacklist' | 'whitelist'>('blacklist');
  const [formBlacklist, setFormBlacklist] = useState<string[]>([]);
  const [formWhitelist, setFormWhitelist] = useState<string[]>([]);
  const [filterInput, setFilterInput] = useState('');
  const [formBgOpacity, setFormBgOpacity] = useState(100);
  const [formUseShadow, setFormUseShadow] = useState(true);
  const [formUseBorder, setFormUseBorder] = useState(true);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [previewTab, setPreviewTab] = useState<'activity' | 'spotify' | 'vscode' | 'idle'>('vscode');
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  
  // Live preview connection data
  const [data, setData] = useState<LanyardData | null>(null);

  // Validate ID input length and set connection id
  useEffect(() => {
    const trimmedId = formId.trim();
    if (!trimmedId) {
      setConnectionError(null);
      setActivePreviewId(null);
      setData(null);
      return;
    }

    if (trimmedId.length < 17) {
      setConnectionError("Discord ID must be 17 to 25 digits long.");
      setActivePreviewId(null);
      setData(null);
    } else {
      setConnectionError(null);
      if (activePreviewId !== trimmedId) {
        setData(null);
        setActivePreviewId(trimmedId);
      }
    }
  }, [formId, activePreviewId]);

  // Connect to preview WebSocket
  useEffect(() => {
    if (!activePreviewId) return;

    let socket: WebSocket;
    let heartbeatInterval: any;

    const connectWebSocket = () => {
      socket = new WebSocket('wss://api.lanyard.rest/socket');

      socket.onmessage = (event) => {
        const response: LanyardResponse = JSON.parse(event.data);

        if (response.op === 1 && 'heartbeat_interval' in response.d) {
          const interval = response.d.heartbeat_interval;
          socket.send(JSON.stringify({ op: 3 }));
          heartbeatInterval = setInterval(() => {
            if (socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({ op: 3 }));
            }
          }, interval);

          socket.send(
            JSON.stringify({
              op: 2,
              d: { subscribe_to_id: activePreviewId },
            })
          );
        }

        if (response.op === 0 && (response.t === 'INIT_STATE' || response.t === 'PRESENCE_UPDATE')) {
          setData(response.d as LanyardData);
        }
      };

      socket.onclose = () => {
        clearInterval(heartbeatInterval);
        setTimeout(connectWebSocket, 5000);
      };

      socket.onerror = (err) => {
        console.error('Preview WebSocket Error:', err);
      };
    };

    connectWebSocket();

    return () => {
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
      clearInterval(heartbeatInterval);
    };
  }, [activePreviewId]);

  // Check activePreviewId via REST API
  useEffect(() => {
    if (!activePreviewId) {
      setConnectionError(null);
      return;
    }

    let isSubscribed = true;

    fetch(`https://api.lanyard.rest/v1/users/${activePreviewId}`)
      .then((res) => res.json())
      .then((resData) => {
        if (!isSubscribed) return;
        if (resData.success === false) {
          setConnectionError("User not found or not registered on Lanyard. Make sure you are in Lanyard's Discord server.");
        } else {
          setConnectionError(null);
        }
      })
      .catch(() => {
        if (!isSubscribed) return;
        setConnectionError("Unable to connect to Lanyard. Please check your network.");
      });

    return () => {
      isSubscribed = false;
    };
  }, [activePreviewId]);

  // Whitelist/blacklist filter check
  const isAllowed = useCallback((activityName: string) => {
    if (formFilterMode === 'blacklist') {
      const isBlacklisted = formBlacklist.some((blocked) => matchActivity(activityName, blocked));
      if (isBlacklisted) return false;
    } else {
      if (formWhitelist.length > 0) {
        return formWhitelist.some((allowed) => matchActivity(activityName, allowed));
      } else {
        return true;
      }
    }
    return true;
  }, [formFilterMode, formBlacklist, formWhitelist]);

  // Extract preview layout presence
  const currentState = useMemo(() => {
    if (!data || !data.activities) {
      return { type: 'idle' as const, activity: null };
    }

    const activeActivities = data.activities.filter(act => act.type !== 4 && isAllowed(act.name));

    // Return first active activity
    if (activeActivities.length > 0) {
      return {
        type: 'active' as const,
        activity: activeActivities[0]
      };
    }

    // Fallback to Idle
    return {
      type: 'idle' as const,
      activity: null
    };
  }, [data, isAllowed]);

  const handleAddFilter = () => {
    const trimmed = filterInput.trim().toLowerCase();
    if (!trimmed) return;
    if (formFilterMode === 'blacklist') {
      if (!formBlacklist.includes(trimmed)) {
        setFormBlacklist([...formBlacklist, trimmed]);
      }
    } else {
      if (!formWhitelist.includes(trimmed)) {
        setFormWhitelist([...formWhitelist, trimmed]);
      }
    }
    setFilterInput('');
  };

  const handleRemoveFilter = (item: string) => {
    if (formFilterMode === 'blacklist') {
      setFormBlacklist(formBlacklist.filter((x) => x !== item));
    } else {
      setFormWhitelist(formWhitelist.filter((x) => x !== item));
    }
  };

  // Generate URL for OBS Browser Source
  const baseUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}`;
  const generatedUrlParts = [];
  if (formId.trim()) generatedUrlParts.push(`id=${formId.trim()}`);
  if (formFilterMode === 'blacklist' && formBlacklist.length > 0) {
    generatedUrlParts.push(`blacklist=${formBlacklist.join(',')}`);
  } else if (formFilterMode === 'whitelist' && formWhitelist.length > 0) {
    generatedUrlParts.push(`whitelist=${formWhitelist.join(',')}`);
  }
  if (formBgOpacity !== 100) generatedUrlParts.push(`bgOpacity=${formBgOpacity}`);
  if (!formUseShadow) generatedUrlParts.push(`shadow=false`);
  if (!formUseBorder) generatedUrlParts.push(`border=false`);

  const generatedUrl = generatedUrlParts.length > 0 
    ? `${baseUrl}?${generatedUrlParts.join('&')}`
    : baseUrl;

  const handleCopyUrl = () => {
    if (!formId.trim()) return;
    navigator.clipboard.writeText(generatedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Rotate preview tabs
  useEffect(() => {
    if (!isAutoRotating) return;

    const tabs: ('activity' | 'spotify' | 'vscode' | 'idle')[] = ['vscode', 'spotify', 'activity', 'idle'];
    const interval = setInterval(() => {
      setPreviewTab((current) => {
        const currentIndex = tabs.indexOf(current);
        const nextIndex = (currentIndex + 1) % tabs.length;
        return tabs[nextIndex];
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoRotating]);

  return (
    <div className="config-screen" style={{ paddingTop: '80px' }}>
      <h1 style={{ 
        fontFamily: 'var(--font-display)', 
        margin: '0 0 12px 0', 
        fontSize: '26px', 
        color: 'var(--accent-color)',
        letterSpacing: '0.05em', 
        textTransform: 'uppercase',
        textAlign: 'center'
      }}>
        Lanyard OBS Widget
      </h1>
      <p style={{ margin: '0 0 40px 0', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center', maxWidth: '500px', marginInline: 'auto' }}>
        An OBS overlay widget that displays your Discord activity, playing music, coding progress, and active games.
      </p>
      
      <div className="dashboard-layout">
        <ConfigForm
          formId={formId}
          setFormId={setFormId}
          formFilterMode={formFilterMode}
          setFormFilterMode={setFormFilterMode}
          formBlacklist={formBlacklist}
          formWhitelist={formWhitelist}
          filterInput={filterInput}
          setFilterInput={setFilterInput}
          formBgOpacity={formBgOpacity}
          setFormBgOpacity={setFormBgOpacity}
          formUseShadow={formUseShadow}
          setFormUseShadow={setFormUseShadow}
          formUseBorder={formUseBorder}
          setFormUseBorder={setFormUseBorder}
          connectionError={connectionError}
          copied={copied}
          generatedUrl={generatedUrl}
          handleAddFilter={handleAddFilter}
          handleRemoveFilter={handleRemoveFilter}
          handleCopyUrl={handleCopyUrl}
        />
        
        <ConfigPreview
          data={data}
          currentState={currentState}
          formBgOpacity={formBgOpacity}
          formUseShadow={formUseShadow}
          formUseBorder={formUseBorder}
          previewTab={previewTab}
          setPreviewTab={setPreviewTab}
          setIsAutoRotating={setIsAutoRotating}
        />
      </div>

      {/* Footer */}
      <div style={{ marginTop: '50px', paddingBottom: '30px', display: 'flex', justifyContent: 'center', width: '100%' }}>
        <a 
          href="https://github.com/adityalf/lanyard-obs-widget" 
          target="_blank" 
          rel="noreferrer"
          style={{
            color: 'var(--text-muted)',
            transition: 'color 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            fontSize: '12px'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-color)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <svg 
            height="18" 
            width="18" 
            viewBox="0 0 16 16" 
            fill="currentColor"
          >
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span>GitHub Repository</span>
        </a>
      </div>
    </div>
  );
};
