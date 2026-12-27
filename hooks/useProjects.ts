import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export type Project = {
  id: string;
  category: 'active' | 'completed';
  brand_name: string;
  project_name: string;
  description: string;
  investor: string;
  targets: string[];
  progress: number;
  logo_url: string;
  current_status?: string;
  lifecycle_status: 'Progressive' | 'Maintenance' | 'Released';
};

export function useProjects(categoryFilter?: 'active' | 'completed') {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      let query = supabase.from('projects').select('*').order('created_at', { ascending: false });

      if (categoryFilter) {
        query = query.eq('category', categoryFilter);
      }

      const { data } = await query;

      if (data) {
        setProjects(data as Project[]);
      }
      setLoading(false);
    };

    fetchProjects();

    const uniqueChannelId = `projects-sync-${categoryFilter || 'all'}-${Math.random().toString(36).substring(7)}`;
    const channel = supabase.channel(uniqueChannelId);

    channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'projects',
        ...(categoryFilter ? { filter: `category=eq.${categoryFilter}` } : {})
      },
      () => {
        fetchProjects();
      }
    ).subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [categoryFilter]);

  return { projects, loading, setProjects };
}
