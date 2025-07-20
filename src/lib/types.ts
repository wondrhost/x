
export interface Creation {
  id: string;
  type: 'image' | 'video';
  dataUrl?: string; // Optional now for processing state
  prompt: string;
  timestamp: string; // ISO 8601 date string
  style?: string;
  resolution?: string;
  duration?: number;
  status?: 'completed' | 'processing' | 'failed'; // For async operations
  operationId?: string; // To track video generation
}
