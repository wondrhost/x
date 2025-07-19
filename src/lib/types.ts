export interface Creation {
  id: string;
  userId: string;
  type: 'image' | 'video';
  imageUrl: string;
  storagePath: string;
  prompt: string;
  timestamp: any; // Firestore timestamp
  style?: string;
  resolution?: string;
}
