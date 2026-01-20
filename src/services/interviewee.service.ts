import { supabase } from '../lib/supabase';
import { Interviewee } from '../types/database';

export const intervieweeService = {
  // Get interviewee by access token
  async getByToken(token: string): Promise<Interviewee | null> {
    const { data, error } = await supabase
      .from('interviewees')
      .select('*')
      .eq('access_token', token)
      .single();

    if (error) {
      console.error('Error fetching interviewee:', error);
      return null;
    }
    return data;
  },

  // Get all interviewees (for admins)
  async getAll(): Promise<Interviewee[]> {
    const { data, error } = await supabase
      .from('interviewees')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Get interviewee by ID
  async getById(id: string): Promise<Interviewee | null> {
    const { data, error } = await supabase
      .from('interviewees')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching interviewee:', error);
      return null;
    }
    return data;
  },

  // Update interviewee status
  async updateStatus(id: string, status: 'pending' | 'submitted' | 'evaluated'): Promise<void> {
    const { error } = await supabase
      .from('interviewees')
      .update({ status })
      .eq('id', id);

    if (error) throw error;
  },

  // Update interviewee result
  async updateResult(id: string, result: 'pass' | 'fail'): Promise<void> {
    const { error } = await supabase
      .from('interviewees')
      .update({ result, status: 'evaluated' })
      .eq('id', id);

    if (error) throw error;
  },

  // Get statistics
  async getStatistics() {
    const { data, error } = await supabase.from('interviewees').select('status, result');

    if (error) throw error;

    const stats = {
      total: data.length,
      pending: data.filter((i) => i.status === 'pending').length,
      submitted: data.filter((i) => i.status === 'submitted').length,
      evaluated: data.filter((i) => i.status === 'evaluated').length,
      passed: data.filter((i) => i.result === 'pass').length,
      failed: data.filter((i) => i.result === 'fail').length,
    };

    return stats;
  },
};
