export interface DiscordUser {
  id: string;
  username: string;
  avatar: string;
  discriminator: string;
  global_name: string | null;
}

export interface Spotify {
  timestamps: {
    start: number;
    end: number;
  };
  song: string;
  artist: string;
  album_art_url: string;
}

export interface Activity {
  type: number;
  state?: string;
  name: string;
  id: string;
  emoji?: {
    name: string;
    id?: string;
    animated?: boolean;
  };
  created_at: number;
  timestamps?: {
    start?: number;
    end?: number;
  };
  details?: string;
  assets?: {
    large_image?: string;
    large_text?: string;
    small_image?: string;
    small_text?: string;
  };
  application_id?: string;
}

export interface LanyardData {
  spotify: Spotify | null;
  listening_to_spotify: boolean;
  discord_user: DiscordUser;
  discord_status: 'online' | 'idle' | 'dnd' | 'offline';
  activities: Activity[];
}

export interface LanyardResponse {
  op: number;
  t?: string;
  d: LanyardData | { heartbeat_interval: number };
}
