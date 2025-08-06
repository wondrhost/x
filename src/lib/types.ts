
export interface Creation {
  id: string;
  type: 'image' | 'video';
  dataUrl?: string; // Optional now for processing state
  prompt: string;
  timestamp: string; // ISO 8601 date string
  style?: string;
  aspectRatio?: string;
  quality?: string;
  duration?: number;
  status?: 'completed' | 'processing' | 'failed'; // For async operations
  operationId?: string; // To track video generation
}

export interface CreditPlan {
    id: string;
    credits: number;
    price: number;
    popular?: boolean;
}
