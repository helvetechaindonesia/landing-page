"use client";

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useProjects, Project } from '@/hooks/useProjects';
import { Save, Loader2, Plus, Trash2, Link as LinkIcon, PlusCircle, MinusCircle, CheckCircle2, Globe, Navigation, Target, Sparkles as SparklesIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { DynamicIcon } from '@/components/ui/dynamic-icon';
import { uploadProjectImage } from '@/lib/storage';

const ICON_OPTIONS = [
   'Activity', 'Box', 'Briefcase', 'Cloud', 'Code2', 'Cpu', 'Database', 'Fingerprint',
   'Globe', 'Layers', 'Lightbulb', 'Lock', 'Monitor', 'Network', 'Palette', 'PenTool',
   'Rocket', 'Server', 'Shield', 'ShoppingBag', 'Smartphone', 'Terminal', 'Zap', 'Gauge', 'Search', 'Code', 'Layout'
];

interface PageContent {
   id: string;
   page_slug: string;
   section_key: string;
   content_text: string;
   updated_at?: Date | string;
}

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

function FocusConfigPanel() {
   const [contents, setContents] = useState<PageContent[]>([]);
   const [loading, setLoading] = useState(true);
   const [saving, setSaving] = useState(false);

   useEffect(() => {
      const fetchContents = async () => {
         setLoading(true);
         const { data } = await supabase
            .from('page_contents')
            .select('*')
            .eq('page_slug', 'projects')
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
         alert("✅ Konfigurasi Fokus & Keahlian berhasil disinkronisasi!");
      } else {
         alert("❌ Gagal menyimpan: " + error.message);
      }
   };

   if (loading) return (
      <div className="h-full flex items-center justify-center border border-dashed border-zinc-800 rounded-3xl min-h-[50vh] bg-zinc-900/10">
         <Loader2 className="w-12 h-12 animate-spin text-emerald-400" />
      </div>
   );

   const getGroup = (prefix: string) => contents.filter(c => c.section_key.startsWith(prefix));

   return (
      <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-[2rem] p-6 md:p-10 shadow-xl animate-in fade-in slide-in-from-right-8 duration-500 w-full text-white">
         <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
            <h2 className="text-2xl font-bold flex items-center gap-3">
               <SparklesIcon className="w-6 h-6 text-emerald-400" /> Konfigurasi Fokus & Keahlian
            </h2>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 font-bold text-sm text-zinc-950 bg-emerald-500 rounded-xl hover:bg-emerald-600 flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/10">
               {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Simpan Konfigurasi
            </button>
         </div>

         <div className="grid gap-12">
            <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-6">
               <h2 className="text-sm font-bold mb-6 flex items-center gap-3 text-emerald-400 uppercase tracking-widest">
                  <Target className="w-4 h-4" /> Header Section
               </h2>
               <div className="grid grid-cols-1 gap-6">
                  {getGroup('focus_main').map(item => <FormField key={item.id} item={item} onChange={handleChange} />)}
               </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-6">
               <h2 className="text-sm font-bold mb-6 flex items-center gap-3 text-emerald-400 uppercase tracking-widest">
                  <Navigation className="w-4 h-4" /> 4 Pilar Keahlian
               </h2>
               <div className="space-y-8">
                  {[1, 2, 3, 4].map(num => {
                     const groupItems = getGroup(`focus_${num}_`);
                     if (groupItems.length === 0) return null;
                     return (
                        <div key={num} className="p-4 border border-zinc-800/80 rounded-xl bg-zinc-900/40">
                           <h3 className="text-xs font-bold text-zinc-500 mb-4 tracking-widest uppercase border-b border-zinc-800 pb-2">Pilar {num}</h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {groupItems.map(item => <FormField key={item.id} item={item} onChange={handleChange} />)}
                           </div>
                        </div>
                     )
                  })}
               </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-6">
               <h2 className="text-sm font-bold mb-6 flex items-center gap-3 text-emerald-400 uppercase tracking-widest">
                  <Navigation className="w-4 h-4" /> Tahapan Kerja (Workflow)
               </h2>
               <div className="space-y-8">
                  {[1, 2, 3, 4].map(num => {
                     const groupItems = getGroup(`wf_${num}_`);
                     if (groupItems.length === 0) return null;
                     return (
                        <div key={num} className="p-4 border border-zinc-800/80 rounded-xl bg-zinc-900/40">
                           <h3 className="text-xs font-bold text-zinc-500 mb-4 tracking-widest uppercase border-b border-zinc-800 pb-2">Langkah {num}</h3>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

export default function ProjectsDashboard() {
   const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'config'>('active');
   const { projects, loading } = useProjects(activeTab === 'config' ? undefined : activeTab);
   const [editingId, setEditingId] = useState<string | null>(null);

   // Local state for the project currently being edited
   const [formData, setFormData] = useState<Partial<Project>>({});
   const [saving, setSaving] = useState(false);
   const [selectedFile, setSelectedFile] = useState<File | null>(null);
   const fileInputRef = useRef<HTMLInputElement>(null);

   const filteredProjects = projects.filter(p => p.category === activeTab);

   const handleCreateNew = () => {
      setEditingId('new');
      setFormData({
         category: 'active',
         brand_name: '',
         project_name: 'New Project',
         description: '',
         investor: '',
         targets: [''],
         progress: 0,
         logo_url: '',
         current_status: '',
         lifecycle_status: 'Progressive'
      });
   };

   const handleEdit = (proj: Project) => {
      setEditingId(proj.id);
      setFormData({ ...proj });
   };

   const handleCancel = () => {
      setEditingId(null);
      setFormData({});
      setSelectedFile(null);
   };

   const updateField = <K extends keyof Project,>(field: K, val: Project[K]) => {
      setFormData(prev => ({ ...prev, [field]: val }));
      // If user is manually typing URL, clear the selected file
      if (field === 'logo_url') setSelectedFile(null);
   };

   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
         const file = e.target.files[0];
         if (file.size > 2 * 1024 * 1024) {
            alert("Ukuran file terlalu besar! Maksimal 2MB.");
            return;
         }
         setSelectedFile(file);
         // Create local preview
         updateField('logo_url', URL.createObjectURL(file));
      }
   };

   const updateTarget = (index: number, val: string) => {
      const newTargets = [...(formData.targets || [])];
      newTargets[index] = val;
      updateField('targets', newTargets);
   };

   const addTarget = () => {
      updateField('targets', [...(formData.targets || []), '']);
   };

   const removeTarget = (index: number) => {
      const newTargets = [...(formData.targets || [])];
      newTargets.splice(index, 1);
      updateField('targets', newTargets);
   };

   const handleSave = async () => {
      if (!formData.project_name || !formData.brand_name) {
         alert("Nama Merk dan Nama Proyek wajib diisi!");
         return;
      }

      setSaving(true);
      let errorObj = null;
      let finalLogoUrl = formData.logo_url;

      try {
         if (selectedFile) {
            finalLogoUrl = await uploadProjectImage(selectedFile);
         }

         if (editingId === 'new') {
            const { id: _id, ...dataToInsert } = formData;
            void _id;
            const { error } = await supabase.from('projects').insert([{
               ...dataToInsert,
               logo_url: finalLogoUrl
            }]);
            errorObj = error;
         } else {
            const { error } = await supabase.from('projects').update({
               category: formData.category,
               brand_name: formData.brand_name,
               project_name: formData.project_name,
               description: formData.description,
               investor: formData.investor,
               targets: formData.targets,
               progress: formData.progress,
               logo_url: finalLogoUrl,
               current_status: formData.current_status,
               lifecycle_status: formData.lifecycle_status,
               updated_at: new Date()
            }).eq('id', editingId);
            errorObj = error;
         }
      } catch (err: unknown) {
         errorObj = { message: err instanceof Error ? err.message : String(err) };
      }

      setSaving(false);
      if (!errorObj) {
         alert("✅ Proyek berhasil disimpan!");
         handleCancel();
      } else {
         alert("❌ Gagal menyimpan proyek: " + errorObj.message);
      }
   };

   const handleDelete = async (id: string, name: string) => {
      if (confirm(`Yakin ingin MENGHAPUS permanen proyek "${name}"?`)) {
         const { error } = await supabase.from('projects').delete().eq('id', id);
         if (error) alert("Gagal menghapus: " + error.message);
         if (editingId === id) handleCancel();
      }
   };

   if (loading && projects.length === 0) {
      return (
         <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white">
            <Loader2 className="w-12 h-12 animate-spin text-emerald-450" />
         </div>
      );
   }

   return (
      <div className="p-8 pb-32 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-start relative text-white">

         {/* Left List Area */}
         <div className="w-full lg:w-1/3 flex flex-col gap-6 sticky top-8 shrink-0">
            <div>
               <h1 className="text-3xl font-black tracking-tight mb-2">Manajemen Proyek</h1>
               <p className="text-zinc-400 text-sm">Katalog portofolio mahakarya Helvetecha.</p>
            </div>

            <div className="flex bg-zinc-900 border border-zinc-800/80 rounded-xl p-1 w-full shadow-md">
               <button
                  onClick={() => { setActiveTab('active'); handleCancel(); }}
                  className={`flex-1 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${activeTab === 'active' ? 'bg-zinc-800 text-emerald-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
               >
                  Proyek Aktif
               </button>
               <button
                  onClick={() => { setActiveTab('completed'); handleCancel(); }}
                  className={`flex-1 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${activeTab === 'completed' ? 'bg-zinc-800 text-emerald-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
               >
                  Selesai (Done)
               </button>
               <button
                  onClick={() => { setActiveTab('config'); handleCancel(); }}
                  className={`flex-1 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${activeTab === 'config' ? 'bg-zinc-800 text-emerald-400 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
               >
                  Fokus & Area
               </button>
            </div>

            <div className="flex flex-col gap-3">
               {activeTab === 'active' && (
                  <button
                     onClick={handleCreateNew}
                     className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-500 font-bold hover:border-emerald-500/50 hover:text-emerald-400 hover:bg-emerald-500/5 transition-all duration-300 cursor-pointer"
                  >
                     <Plus className="w-5 h-5" /> Buat Proyek Baru
                  </button>
               )}

               <div className="max-h-[60vh] overflow-y-auto flex flex-col gap-3 pr-2 scrollbar-thin">
                  {filteredProjects.map(p => (
                     <div
                        key={p.id}
                        onClick={() => handleEdit(p)}
                        className={`p-4 rounded-2xl border-2 cursor-pointer relative group transition-all duration-300 ${editingId === p.id
                           ? 'border-emerald-500 bg-emerald-500/10'
                           : 'border-zinc-800 bg-zinc-900/30 hover:border-emerald-500/30'
                           }`}
                     >
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-zinc-950 border border-zinc-800 rounded-lg overflow-hidden relative shrink-0">
                              {p.logo_url ? (
                                 <Image src={p.logo_url} alt="Logo" fill className="object-cover" />
                              ) : (
                                 <div className="w-full h-full flex items-center justify-center text-xs text-zinc-650">No Img</div>
                              )}
                           </div>
                           <div className="overflow-hidden">
                              <h4 className="font-bold text-white truncate text-sm">{p.project_name}</h4>
                              <div className="flex items-center gap-2 mt-0.5">
                                 <p className="text-xs text-zinc-500 truncate">{p.brand_name}</p>
                                 {!p.investor && (
                                    <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-tight">Need Investor</span>
                                 )}
                              </div>
                           </div>
                        </div>
                        {/* Delete overlay button */}
                        <button
                           onClick={(e) => { e.stopPropagation(); handleDelete(p.id, p.project_name); }}
                           className="absolute top-4 right-4 text-rose-400 opacity-0 group-hover:opacity-100 hover:text-rose-600 transition-all p-1.5 bg-zinc-950/80 rounded-md backdrop-blur border border-zinc-800 cursor-pointer"
                        >
                           <Trash2 className="w-4 h-4" />
                        </button>
                        {activeTab === 'active' && (
                           <div className="w-full h-1 bg-zinc-950 border border-zinc-850 mt-4 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${p.progress}%` }} />
                           </div>
                        )}
                     </div>
                  ))}
               </div>
               {activeTab === 'config' && (
                  <div className="mt-2 p-5 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
                     <h4 className="font-bold text-emerald-400 mb-1.5 text-sm">Mode Konfigurasi Induk</h4>
                     <p className="text-xs text-zinc-400 leading-relaxed">Anda sedang mengubah metadata pendukung untuk laman Proyek (Fokus Kinerja & Alur Pemesanan).</p>
                  </div>
               )}
            </div>
         </div>

         {/* Right Canvas / Editor */}
         <div className="w-full lg:w-2/3 flex-grow">
            {activeTab !== 'config' && editingId ? (
               <div className="bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-[2rem] p-6 md:p-10 shadow-xl animate-in fade-in slide-in-from-right-8 duration-500 text-white">
                  <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
                     <h2 className="text-xl font-bold flex items-center gap-3">
                        {editingId === 'new' ? '✨ Entri Proyek Baru' : '✏️ Edit Metadata Proyek'}
                     </h2>
                     <div className="flex gap-2">
                        <button onClick={handleCancel} className="px-4 py-2 font-bold text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700/50 border border-zinc-700/50 rounded-xl cursor-pointer transition-colors">
                           Batal
                        </button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 font-bold text-xs text-zinc-950 bg-emerald-500 rounded-xl hover:bg-emerald-600 flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/10">
                           {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Simpan
                        </button>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                     <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Brand / Client Name</label>
                        <input type="text" value={formData.brand_name || ''} onChange={e => updateField('brand_name', e.target.value)} className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 text-white outline-none focus:border-emerald-500/50 transition-all font-medium text-sm" placeholder="Ex: PT Supra Boga" />
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Project Name</label>
                        <input type="text" value={formData.project_name || ''} onChange={e => updateField('project_name', e.target.value)} className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 text-white outline-none focus:border-emerald-500/50 transition-all font-medium text-sm" placeholder="Ex: Supply Chain ERP" />
                     </div>
                     <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Tipe Proyek & Kolaborasi</label>
                        <select
                           value={formData.lifecycle_status || 'Progressive'}
                           onChange={e => {
                              const val = e.target.value as Project['lifecycle_status'];
                              updateField('lifecycle_status', val);
                              updateField('category', val === 'Released' ? 'completed' : 'active');
                           }}
                           className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 text-white outline-none focus:border-emerald-500/50 transition-all cursor-pointer text-sm"
                        >
                           <option value="Progressive">✨ Progressive Development (Active)</option>
                           <option value="Maintenance">🛠️ Maintenance Mode (Subscription)</option>
                           <option value="Released">✅ Released / Handover (Archive)</option>
                        </select>
                     </div>

                     <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Investor / Sponsor</label>
                        <input type="text" value={formData.investor || ''} onChange={e => updateField('investor', e.target.value)} className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 text-white outline-none focus:border-emerald-500/50 transition-all font-medium text-sm" placeholder="Ex: Internal R&D" />
                     </div>

                     <div className="flex flex-col gap-2 md:row-span-2">
                        <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                           <span className="flex items-center gap-2"><LinkIcon className="w-3 h-3" /> Image (Logo/Visual)</span>
                           <span className="text-[10px] text-zinc-550 normal-case italic">Upload or paste URL</span>
                        </label>
                        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 h-full flex flex-col items-center justify-center gap-4 relative overflow-hidden group">
                           {formData.logo_url ? (
                              <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-zinc-800 shadow-sm shrink-0">
                                 <Image src={formData.logo_url} alt="Preview" fill className="object-cover" />
                              </div>
                           ) : (
                              <div className="text-xs text-zinc-600">No Image Selected</div>
                           )}

                           <div className="flex gap-2 w-full relative z-10">
                              <input type="text" value={formData.logo_url || ''} onChange={e => updateField('logo_url', e.target.value)} className="flex-1 p-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white outline-none focus:border-emerald-500/50 text-xs font-medium" placeholder="URL Gambar..." />
                              <button
                                 type="button"
                                 onClick={() => fileInputRef.current?.click()}
                                 className="px-4 py-2 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 rounded-lg text-[10px] font-bold transition-colors shrink-0 cursor-pointer"
                              >
                                 Upload File
                              </button>
                              <input
                                 type="file"
                                 ref={fileInputRef}
                                 onChange={handleFileChange}
                                 className="hidden"
                                 accept="image/*"
                              />
                           </div>
                        </div>
                     </div>

                     {activeTab === 'active' && (
                        <div className="flex flex-col gap-2 md:col-span-2 bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/20">
                           <label className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex justify-between mb-2">
                              <span>Quick Status Update (Latest News)</span>
                           </label>
                           <input
                              type="text"
                              value={formData.current_status || ''}
                              onChange={e => updateField('current_status', e.target.value)}
                              className="w-full p-4 rounded-xl border border-zinc-800 bg-zinc-950 text-white outline-none focus:border-emerald-500/50 transition-all font-medium text-sm"
                              placeholder="Contoh: Tahap desain UI selesai, lanjut ke backend..."
                           />
                           <div className="mt-4">
                              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex justify-between mb-2">
                                 <span>Progress ({formData.progress || 0}%)</span>
                              </label>
                              <input type="range" min="0" max="100" value={formData.progress || 0} onChange={e => updateField('progress', parseInt(e.target.value))} className="w-full accent-emerald-500 cursor-pointer" />
                           </div>
                        </div>
                     )}
                  </div>

                  <div className="flex flex-col gap-2 mb-8">
                     <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Deskripsi Eksekutif</label>
                     <textarea value={formData.description || ''} onChange={e => updateField('description', e.target.value)} className="p-4 rounded-xl border border-zinc-800 bg-zinc-950 text-white outline-none focus:border-emerald-500/50 transition-all min-h-[100px] text-sm leading-relaxed" placeholder="Penjelasan singkat proyek..." />
                  </div>

                  <div className="border border-zinc-800 rounded-2xl p-6 bg-zinc-950">
                     <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Milestone / Target / Pencapaian
                     </h3>
                     <div className="space-y-3">
                        {(formData.targets || []).map((t, i) => (
                           <div key={i} className="flex gap-2 items-center">
                              <input type="text" value={t} onChange={e => updateTarget(i, e.target.value)} className="flex-1 p-3 rounded-lg border border-zinc-800 bg-zinc-900 text-white outline-none focus:border-emerald-500/50 text-xs font-medium" placeholder="Contoh: Implementasi Payment Gateway" />
                              <button onClick={() => removeTarget(i)} className="p-3 text-rose-400 hover:bg-rose-500/10 hover:text-rose-600 rounded-lg transition-all cursor-pointer">
                                 <MinusCircle className="w-5 h-5" />
                              </button>
                           </div>
                        ))}
                        <button onClick={addTarget} className="flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 py-2 cursor-pointer">
                           <PlusCircle className="w-4 h-4" /> Tambah Poin Baru
                        </button>
                     </div>
                  </div>

               </div>
            ) : activeTab !== 'config' ? (
               <div className="h-full flex flex-col items-center justify-center p-12 text-zinc-500 border border-dashed border-zinc-800 rounded-3xl min-h-[50vh] bg-zinc-900/10">
                  <Globe className="w-16 h-16 mb-4 text-zinc-700" />
                  <p className="text-lg font-medium text-zinc-400">Pilih salah satu proyek di samping untuk diedit</p>
                  <p className="text-xs text-zinc-500 mt-1">Atau klik {'"Buat Proyek Baru"'} untuk menambah data.</p>
               </div>
            ) : null}

            {activeTab === 'config' && <FocusConfigPanel />}
         </div>

      </div>
   );
}
