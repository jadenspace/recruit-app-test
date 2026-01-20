import { supabase } from '../lib/supabase';
import { SystemSetting } from '../types/database';

export const systemService = {
  // Get a system setting by key
  async getSetting(key: string): Promise<string | null> {
    const { data, error } = await supabase
      .from('system_settings')
      .select('setting_value')
      .eq('setting_key', key)
      .single();

    if (error) {
      console.error('Error fetching setting:', error);
      return null;
    }
    return data?.setting_value || null;
  },

  // Get result announcement date
  async getResultAnnouncementDate(): Promise<Date | null> {
    const value = await this.getSetting('result_announcement_date');
    if (!value) return null;
    
    try {
      return new Date(value);
    } catch {
      return null;
    }
  },

  // Update a system setting
  async updateSetting(key: string, value: string, userId: string): Promise<SystemSetting> {
    const { data, error } = await supabase
      .from('system_settings')
      .upsert({
        setting_key: key,
        setting_value: value,
        updated_by: userId,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Update result announcement date
  async updateResultAnnouncementDate(date: Date, userId: string): Promise<void> {
    await this.updateSetting('result_announcement_date', date.toISOString(), userId);
  },

  // Check if results can be viewed
  async canViewResults(): Promise<boolean> {
    const announcementDate = await this.getResultAnnouncementDate();
    if (!announcementDate) return false;
    
    return new Date() >= announcementDate;
  },
};
