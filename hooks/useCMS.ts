import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface CMSContent {
  id: string;
  page_slug: string;
  section_key: string;
  content_text: string;
}

export function useCMS(pageSlug: string) {
  const [contents, setContents] = useState<CMSContent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInitial = async () => {
      setLoading(true);
      const { data } = await supabase.from('page_contents').select('*').eq('page_slug', pageSlug);
      if (data) setContents(data as CMSContent[]);
      setLoading(false);
    };

    fetchInitial();

    // Membuat identifier channel yang benar-benar random agar tiap komponen punya jalurnya sendiri
    const uniqueChannelId = `cms-sync-${pageSlug}-${Math.random().toString(36).substring(7)}`;
    const channel = supabase.channel(uniqueChannelId);

    channel.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'page_contents', filter: `page_slug=eq.${pageSlug}` },
      () => {
        // Refresh background silently
        fetchInitial();
      }
    ).subscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [pageSlug]);

  const getVal = (key: string, defaultText: string) => {
    return contents.find((item) => item.section_key === key)?.content_text || defaultText;
  };

  return { contents, getVal, loading };
}
