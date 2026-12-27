"use client";

import { Sparkles, Loader2 } from 'lucide-react';
import { useCMS } from '@/hooks/useCMS';
import { DynamicIcon } from '@/components/ui/dynamic-icon';

export default function ProjectTypes() {
  const { getVal, loading } = useCMS('projects');

  if (loading) {
     return <div className="py-24 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-emerald-500" /></div>;
  }

  const projectTypes = [
    { title: getVal('focus_1_title', ''), desc: getVal('focus_1_desc', ''), iconName: getVal('focus_1_icon', 'Layout') },
    { title: getVal('focus_2_title', ''), desc: getVal('focus_2_desc', ''), iconName: getVal('focus_2_icon', 'Layout') },
    { title: getVal('focus_3_title', ''), desc: getVal('focus_3_desc', ''), iconName: getVal('focus_3_icon', 'Layout') },
    { title: getVal('focus_4_title', ''), desc: getVal('focus_4_desc', ''), iconName: getVal('focus_4_icon', 'Layout') },
  ].filter(pt => pt.title);

  const workflows = [
    { step: "01", title: getVal('wf_1_title', ''), desc: getVal('wf_1_desc', ''), iconName: getVal('wf_1_icon', 'Search') },
    { step: "02", title: getVal('wf_2_title', ''), desc: getVal('wf_2_desc', ''), iconName: getVal('wf_2_icon', 'Search') },
    { step: "03", title: getVal('wf_3_title', ''), desc: getVal('wf_3_desc', ''), iconName: getVal('wf_3_icon', 'Search') },
    { step: "04", title: getVal('wf_4_title', ''), desc: getVal('wf_4_desc', ''), iconName: getVal('wf_4_icon', 'Search') },
  ].filter(wf => wf.title);

  return (
    <section className="w-full bg-white dark:bg-neutral-900 border-t border-stone-200 dark:border-neutral-800 transition-colors">
      <div className="container mx-auto px-4 sm:px-6 pt-16 pb-10 lg:pt-24 lg:pb-12">
        <div className="mb-12 lg:mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 dark:bg-neutral-800 border border-stone-200 dark:border-neutral-700 text-sm text-emerald-700 dark:text-emerald-400 mb-6">
            <Sparkles size={16} />
            <span>Workflow & Expertise</span>
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 dark:text-white mb-4 sm:mb-6 tracking-tight">
             {getVal('focus_main_title', 'Fokus & Eksekusi')}
          </h2>
          <p className="text-stone-600 dark:text-stone-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed px-4">
             {getVal('focus_main_desc', 'Sistem manajemen proyek kelas atas.')}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Kolom Kiri: Tipe Proyek */}
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white mb-6 sm:mb-8 flex items-center gap-3">
              <span className="w-2 h-8 bg-emerald-500 rounded-full"></span>
              Area Keahlian
            </h3>
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              {projectTypes.map((pt, i) => (
                <div key={i} className="group p-5 sm:p-6 bg-stone-50 dark:bg-neutral-950 border border-stone-200 dark:border-neutral-800 rounded-3xl hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 dark:from-emerald-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <div className="relative z-10">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white dark:bg-neutral-900 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 border border-stone-100 dark:border-neutral-700 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 group-hover:scale-110 transition-all duration-300 shadow-sm">
                      <DynamicIcon name={pt.iconName} className="text-emerald-600 dark:text-emerald-400" size={26} />
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-white mb-2 sm:mb-3 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">{pt.title}</h4>
                    <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{pt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Workflow */}
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-white mb-6 sm:mb-8 flex items-center gap-3">
              <span className="w-2 h-8 bg-emerald-500 rounded-full"></span>
              Cara Kerja Kami
            </h3>
            <div className="relative border-l-2 border-stone-100 dark:border-neutral-800 ml-4 sm:ml-6 space-y-8 pb-4">
              {workflows.map((wf, i) => (
                <div key={i} className="relative pl-8 sm:pl-10 group cursor-default">
                  {/* Timeline Node */}
                  <div className="absolute -left-6 sm:-left-7 top-0 w-12 h-12 sm:w-14 sm:h-14 bg-white dark:bg-neutral-900 border-4 border-stone-50 dark:border-neutral-950 text-stone-400 dark:text-stone-500 rounded-2xl flex items-center justify-center font-bold text-base sm:text-lg group-hover:border-emerald-100 dark:group-hover:border-emerald-900 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/50 group-hover:-translate-y-1 transition-all duration-300 shadow-sm">
                    {wf.step}
                  </div>
                  {/* Content Card */}
                  <div className="bg-stone-50 dark:bg-neutral-950 border border-stone-100 dark:border-neutral-800 p-5 sm:p-6 rounded-3xl group-hover:border-emerald-200 dark:group-hover:border-emerald-700 group-hover:bg-white dark:group-hover:bg-neutral-900 group-hover:shadow-lg transition-all duration-300 -mt-2">
                    <h4 className="text-base sm:text-lg font-bold text-stone-900 dark:text-white mb-2 group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors flex items-center gap-2">
                      <DynamicIcon name={wf.iconName} size={18} className="text-emerald-600/70 dark:text-emerald-400/70 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
                      {wf.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{wf.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}