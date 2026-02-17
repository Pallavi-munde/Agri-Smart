
export enum UserRole {
  ADMIN = 'ADMIN',
  FARMER = 'FARMER'
}

export enum ApplicationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: ApplicationStatus;
  farmLocation?: string;
  phone?: string;
  cropType?: string;
  landSize?: number; // in Acres
  joinedDate?: string;
}

export interface SensorData {
  timestamp: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  moisture: number;
  temperature: number;
}

export interface Campaign {
  id: string;
  farmerId: string;
  farmerName: string;
  title: string;
  description: string;
  imageUrl?: string;
  timestamp: string;
  likes: number;
}

export interface IoTDevice {
  id: string;
  name: string;
  type: 'Soil Probe' | 'Weather Station' | 'Irrigation Controller';
  status: 'Active' | 'Offline' | 'Syncing';
  lastSeen: string;
  battery: number;
  data: Partial<SensorData>;
  history?: Partial<SensorData>[];
}

export type Language = 'en' | 'hi' | 'mr';

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}
