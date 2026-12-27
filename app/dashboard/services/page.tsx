"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, Loader2, Layers, Sparkles, Webhook } from 'lucide-react';
import { DynamicIcon } from '@/components/ui/dynamic-icon';

interface PageContent {
  id: string;
  page_slug: string;
  section_key: string;
  content_text: string;
  updated_at?: Date | string;
}

const ICON_OPTIONS = [
  'Activity', 'Box', 'Briefcase', 'Cloud', 'Code2', 'Cpu', 'Database', 'Fingerprint',
  'Globe', 'Layers', 'Lightbulb', 'Lock', 'Monitor', 'Network', 'Palette', 'PenTool',
  'Rocket', 'Server', 'Shield', 'ShoppingBag', 'Smartphone', 'Terminal', 'Zap', 'Gauge'
];

function FormField({ item, onChange }: { item: PageContent, onChange: (id: string, val: string) => void }) {
  const isIcon = item.section_key.endsWith('_icon');
  const isLongText = item.content_text.length > 50 || item.section_key.endsWith('_desc');

  return (
    <div className={`flex flex-col gap-2 ${isLongText && !isIcon ? 'md:col-span-2' : ''}`}>
      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex justify-between">
        <span>{item.section_key.replace(/_/g, ' ')}</span>
        {isIcon && <span className="text-emerald-400 font-mono lowercase">Select Icon</span>}
      </label>

      {isIcon ? (
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-400">
            <DynamicIcon name={item.content_text} size={20} />
          </div>
          <select
            className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl p-4 pl-12 focus:border-emerald-500/50 outline-none transition-all appearance-none cursor-pointer"
            value={item.content_text}
            onChange={(e) => onChange(item.id, e.target.value)}
          >
            {ICON_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      ) : isLongText ? (
        <textarea
          className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl p-4 focus:border-emerald-500/50 outline-none transition-all min-h-[120px] text-sm leading-relaxed"
          value={item.content_text}
          onChange={(e) => onChange(item.id, e.target.value)}
        />
      ) : (
        <input
          type="text"
          className="w-full bg-zinc-950 border border-zinc-800 text-white rounded-xl p-4 focus:border-emerald-500/50 outline-none transition-all font-medium text-sm"
          value={item.content_text}
          onChange={(e) => onChange(item.id, e.target.value)}
        />
      )}
    </div>
  );
}

export default function ServicesDashboard() {
  const [contents, setContents] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchContents = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('page_contents')
        .select('*')
        .eq('page_slug', 'services')
        .order('section_key');

      if (data) setContents(data as PageContent[]);
      setLoading(false);
    };
    fetchContents();
  }, []);

  const handleChange = (id: string, newText: string) => {
    setContents(prev => prev.map(item => item.id === id ? { ...item, content_text: newText } : item));
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from('page_contents')
      .upsert(contents.map(({ id, page_slug, section_key, content_text }) => ({
        id, page_slug, section_key, content_text, updated_at: new Date()
      })));

    setSaving(false);
    if (!error) {
      alert("✅ Konfigurasi Layanan berhasil disinkronisasi!");
    } else {
      alert("❌ Gagal menyimpan: " + error.message);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950">
      <Loader2 className="w-12 h-12 animate-spin text-emerald-500" />
    </div>
  );

  const getGroup = (prefix: string) => contents.filter(c => c.section_key.startsWith(prefix));

  return (
    <div className="p-8 pb-32 max-w-5xl mx-auto text-white">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            CMS Layanan <Sparkles className="text-emerald-400 w-6 h-6" />
          </h1>
          <p className="text-zinc-400 mt-1">Ubah konfigurasi layanan utama Helvetecha secara *real-time*.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 px-6 py-3 rounded-2xl font-extrabold shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all duration-300 fixed bottom-8 right-8 z-50 md:static md:bottom-auto md:right-auto cursor-pointer"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {saving ? 'Synching...' : 'Deploy Changes'}
        </button>
      </header>

      <div className="grid gap-12">
        {/* Header Landing Page Services */}
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-[2rem] p-6 md:p-10 shadow-xl">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-emerald-400 border-b border-zinc-800 pb-4">
            <Layers className="w-6 h-6" /> Header Landing Page
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {getGroup('service_main').map(item => <FormField key={item.id} item={item} onChange={handleChange} />)}
          </div>
        </div>

        {/* List of Services configured via individual panels */}
        <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-[2rem] p-6 md:p-10 shadow-xl">
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-emerald-400 border-b border-zinc-800 pb-4">
            <Webhook className="w-6 h-6" /> Konfigurasi Item Layanan
          </h2>
          <div className="space-y-12">
            {[1, 2, 3, 4, 5, 6].map(num => {
              const groupItems = getGroup(`service_${num}_`);
              if (groupItems.length === 0) return null;

              return (
                <div key={num} className="p-6 border border-zinc-800/60 rounded-2xl bg-zinc-950/30">
                  <h3 className="text-xs font-bold text-zinc-500 mb-6 tracking-widest uppercase">Layanan {num}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {groupItems.map(item => <FormField key={item.id} item={item} onChange={handleChange} />)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
