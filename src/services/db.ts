import { supabase } from '../lib/supabase';
import { Member, Schedule } from '../types';

const MEMBERS_KEY = 'projev_members';
const SCHEDULES_KEY = 'projev_schedules';

// Helper to get from LocalStorage
const getLocal = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Helper to save to LocalStorage
const saveLocal = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const dbService = {
  // MEMBERS
  async getMembers(): Promise<Member[]> {
    if (supabase) {
      const { data, error } = await supabase.from('members').select('*').order('name');
      if (!error && data) {
        saveLocal(MEMBERS_KEY, data);
        return data;
      }
    }
    return getLocal<Member>(MEMBERS_KEY);
  },

  async addMember(member: Omit<Member, 'id'>): Promise<Member> {
    const newMember = { ...member, id: crypto.randomUUID() };
    if (supabase) {
      const { data, error } = await supabase.from('members').insert([newMember]).select().single();
      if (!error && data) return data;
    }
    const members = getLocal<Member>(MEMBERS_KEY);
    members.push(newMember);
    saveLocal(MEMBERS_KEY, members);
    return newMember;
  },

  async updateMember(id: string, updates: Partial<Member>): Promise<void> {
    if (supabase) {
      await supabase.from('members').update(updates).eq('id', id);
    }
    const members = getLocal<Member>(MEMBERS_KEY);
    const index = members.findIndex(m => m.id === id);
    if (index !== -1) {
      members[index] = { ...members[index], ...updates };
      saveLocal(MEMBERS_KEY, members);
    }
  },

  async deleteMember(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('members').delete().eq('id', id);
    }
    const members = getLocal<Member>(MEMBERS_KEY).filter(m => m.id !== id);
    saveLocal(MEMBERS_KEY, members);
  },

  // SCHEDULES
  async getSchedules(): Promise<Schedule[]> {
    if (supabase) {
      const { data, error } = await supabase.from('schedules').select('*').order('date');
      if (!error && data) {
        saveLocal(SCHEDULES_KEY, data);
        return data;
      }
    }
    return getLocal<Schedule>(SCHEDULES_KEY);
  },

  async saveSchedule(schedule: Omit<Schedule, 'id'>): Promise<Schedule> {
    // Check if schedule for this date already exists
    const existing = await this.getSchedules();
    const existingIndex = existing.findIndex(s => s.date === schedule.date);
    
    if (supabase) {
      if (existingIndex !== -1) {
        const { data, error } = await supabase
          .from('schedules')
          .update({ memberIds: schedule.memberIds })
          .eq('date', schedule.date)
          .select()
          .single();
        if (!error && data) return data;
      } else {
        const newSchedule = { ...schedule, id: crypto.randomUUID() };
        const { data, error } = await supabase.from('schedules').insert([newSchedule]).select().single();
        if (!error && data) return data;
      }
    }

    const schedules = getLocal<Schedule>(SCHEDULES_KEY);
    if (existingIndex !== -1) {
      schedules[existingIndex].memberIds = schedule.memberIds;
    } else {
      schedules.push({ ...schedule, id: crypto.randomUUID() });
    }
    saveLocal(SCHEDULES_KEY, schedules);
    return schedules[existingIndex !== -1 ? existingIndex : schedules.length - 1];
  },

  async deleteSchedule(id: string): Promise<void> {
    if (supabase) {
      await supabase.from('schedules').delete().eq('id', id);
    }
    const schedules = getLocal<Schedule>(SCHEDULES_KEY).filter(s => s.id !== id);
    saveLocal(SCHEDULES_KEY, schedules);
  }
};
