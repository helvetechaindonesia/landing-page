"use client";

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, Loader2, Type, Settings2, Sparkles } from 'lucide-react';
import { DynamicIcon } from '@/components/ui/dynamic-icon';

interface PageContent {
  id: string;
  page_slug: string;
  section_key: string;
  content_text: string;
  updated_at?: Date | string;
}

const ICON_OPTIONS = [
  'Activity', 'Box', 'Briefcase', 'Cloud', 'Code2', 'Cpu', 'Database', 'Globe',
  'Layers', 'Layout', 'Monitor', 'Network', 'Palette', 'PenTool', 'Rocket',
  'Shield', 'ShoppingBag', 'Smartphone', 'Terminal', 'Zap', 'Gauge', 'Search'
];

export default function ContentEditor() {
  const [contents, setContents] = useState<PageContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    const fetchContents = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('page_contents')
        .select('*')
        .eq('page_slug', activeTab)
        .order('section_key');
      if (data) setContents(data as PageContent[]);
      setLoading(false);
    };
    fetchContents();
  }, [activeTab]);

  const handleChange = (id: string, newVal: string) => {
    setContents(prev => prev.map(item => item.id === id ? { ...item, content_text: newVal } : item));
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from('page_contents')
      .upsert(contents.map(c => ({ ...c, updated_at: new Date() })));

    setSaving(false);
    if (!error) alert("✅ Konten berhasil diperbarui!");
    else alert("❌ Error: " + error.message);
  };

  return (
    <div className="p-8 pb-32 max-w-5xl mx-auto text-white">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <Settings2 className="text-emerald-400" /> Editor Konten
          </h1>
          <p className="text-zinc-400 mt-1.5 text-sm">Kelola narasi dan elemen visual website Helvetecha Anda.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-2xl font-extrabold flex items-center gap-2 shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all duration-300 disabled:opacity-50 cursor-pointer"
        >
          {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
          Simpan Perubahan
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-zinc-900 border border-zinc-800/80 p-1.5 rounded-2xl mb-8 w-fit shadow-md">
        {['home', 'services', 'projects'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-8 py-2.5 rounded-xl font-bold text-sm transition-all capitalize cursor-pointer ${activeTab === tab
                ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/50 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-emerald-400 w-10 h-10" /></div>
      ) : (
        <div className="grid gap-6">
          {contents.map((item) => {
            const isIcon = item.section_key.endsWith('_icon');
            const isLong = item.content_text.length > 60 || item.section_key.includes('desc');

            return (
              <div key={item.id} className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 p-6 rounded-[2rem] shadow-xl hover:border-emerald-500/30 transition-all duration-300">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-3 block">
                  {item.section_key.replace(/_/g, ' ')}
                </label>

                {isIcon ? (
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-zinc-950 rounded-2xl flex items-center justify-center text-emerald-400 border border-zinc-800">
                      <DynamicIcon name={item.content_text} size={28} />
                    </div>
                    <select
                      value={item.content_text}
                      onChange={(e) => handleChange(item.id, e.target.value)}
                      className="flex-1 bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                    >
                      {ICON_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                ) : isLong ? (
                  <textarea
                    value={item.content_text}
                    onChange={(e) => handleChange(item.id, e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 rounded-2xl outline-none focus:border-emerald-500/50 transition-all min-h-[120px] text-sm leading-relaxed"
                  />
                ) : (
                  <div className="relative">
                    <Type size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      type="text"
                      value={item.content_text}
                      onChange={(e) => handleChange(item.id, e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 text-white p-4 pl-12 rounded-2xl outline-none focus:border-emerald-500/50 transition-all font-medium"
                    />
                  </div>
                )}
              </div>
            );
          })}

          {contents.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-zinc-800 rounded-[3rem] bg-zinc-900/10">
              <Sparkles className="mx-auto text-zinc-700 mb-4" size={48} />
              <p className="text-zinc-500 font-medium">Belum ada konten yang terdaftar untuk slug ini.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}