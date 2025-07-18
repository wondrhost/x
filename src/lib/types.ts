export interface Creation {
  id: string;
  type: 'image' | 'video';
  dataUrl: string;
  prompt: string;
  timestamp: number;
}
