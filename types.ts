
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

export type Language = 'en' | 'hi' | 'mr';

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}
