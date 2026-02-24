
export interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  role: string;
  gender: 'Masculino' | 'Feminino';
  clothingType: string;
  needsUniform: boolean;
  createdAt?: string;
}

export interface Schedule {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  memberIds: string[];
  createdAt?: string;
}

export type ViewType = 'dashboard' | 'members' | 'scales' | 'calendar' | 'control';
