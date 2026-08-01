import { useState, useEffect, useMemo, useCallback } from 'react';
import type { LanyardData, LanyardResponse } from './types';
import { ActivityCard } from './components/ActivityCard';
import { ConfigPanel } from './components/ConfigPanel';
import { matchActivity } from './utils';

export default function App() {
  // Parse configurations from URL search params
  const urlConfigs = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      discordId: params.get('id'),
      whitelist: params.get('whitelist')?.toLowerCase().split(',').filter(Boolean) || [],
      blacklist: params.get('blacklist')?.toLowerCase().split(',').filter(Boolean) || [],
      bgOpacity: parseInt(params.get('bgOpacity') || '100', 10),
      useShadow: params.get('shadow') !== 'false',
      useBorder: params.get('border') !== 'false'
    };
  }, []);

  const { discordId, whitelist, blacklist, bgOpacity, useShadow, useBorder } = urlConfigs;

  // State for live overlay connection
  const [data, setData] = useState<LanyardData | null>(null);
  const [obsError, setObsError] = useState<string | null>(null);

  // Lock body scroll
  useEffect(() => {
    if (discordId) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [discordId]);

  // Connect WebSocket
  useEffect(() => {
    if (!discordId) return;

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
              d: { subscribe_to_id: discordId },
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
        console.error('WebSocket Error:', err);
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
  }, [discordId]);

  useEffect(() => {
    if (discordId) {
      fetch(`https://api.lanyard.rest/v1/users/${discordId}`)
        .then((res) => res.json())
        .then((resData) => {
          if (resData.success === false) {
            setObsError("Lanyard User Not Found. Make sure your Discord ID is correct and you are in the Lanyard Discord server.");
          }
        })
        .catch(() => {});
    }
  }, [discordId]);

  // Whitelist/blacklist filter check
  const isAllowed = useCallback((activityName: string) => {
    const isBlacklisted = blacklist.some((blocked) => matchActivity(activityName, blocked));
    if (isBlacklisted) return false;

    if (whitelist.length > 0 && whitelist[0] !== '') {
      return whitelist.some((allowed) => matchActivity(activityName, allowed));
    }
    return true;
  }, [blacklist, whitelist]);

  // Calculate current active presence state/activity for overlay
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

  // Render configuration dashboard if NO ID is provided in URL
  if (!discordId) {
    return <ConfigPanel />;
  }

  // Render error page if the ID is wrong
  if (obsError) {
    return (
      <div className="loading-screen" style={{ color: '#ef4444', padding: '24px' }}>
        <span style={{ fontSize: '13px', fontWeight: 'bold', textAlign: 'center', lineHeight: '1.5' }}>
          {obsError}
        </span>
      </div>
    );
  }

  // Loading state
  if (!data) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <span className="loading-text">Connecting Lanyard...</span>
      </div>
    );
  }

  return (
    <div className="widget-container">
      <div style={{ zoom: 1.5, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityCard
          data={data}
          activeState={currentState.type}
          activity={currentState.activity || null}
          bgOpacity={bgOpacity}
          useShadow={useShadow}
          useBorder={useBorder}
        />
      </div>
    </div>
  );
}
