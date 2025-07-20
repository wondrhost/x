
export interface Creation {
  id: string;
  type: 'image' | 'video';
  dataUrl: string;
  prompt: string;
  timestamp: string; // ISO 8601 date string
  style?: string;
  resolution?: string;
  duration?: number;
}
