"use client";

import { Activity, Clock, Terminal, ArrowUpRight, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useProjects } from '@/hooks/useProjects';

export default function ActiveProjects() {
  const { projects, loading } = useProjects();

  const activeProjects = projects.filter(p => !p.lifecycle_status || p.lifecycle_status === 'Progressive' || p.lifecycle_status === 'Maintenance');
  const completedProjects = projects.filter(p => p.lifecycle_status === 'Released');

  return (
    <section className="w-full bg-stone-50 dark:bg-neutral-950 border-t border-stone-200 dark:border-neutral-800 pt-10 pb-16 lg:pt-12 lg:pb-24 transition-colors">
      <div className="container mx-auto px-4 sm:px-6">

        {loading && projects.length === 0 ? (
          <div className="flex justify-center items-center py-24">
            <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
          </div>
        ) : (
          <>
            {/* === ACTIVE PROJECTS SECTION === */}
            {activeProjects.length > 0 && (
              <div className="mb-24">
                <div className="mb-12 lg:mb-16 text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 dark:bg-neutral-800 border border-stone-200 dark:border-neutral-700 text-sm text-emerald-700 dark:text-emerald-400 mb-6">
                    <Activity size={16} />
                    <span>Live Workspace</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 dark:text-white mb-4 tracking-tight">Proyek Aktif</h2>
                  <p className="text-stone-600 dark:text-stone-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed px-4">
                    Mengintip ke dalam dapur lab kami. Berikut adalah *preview* eksklusif dari beberapa komoditas dan proyek klien rahasia yang sedang tayang.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {activeProjects.map((project) => (
                    <div key={project.id} className="group bg-white dark:bg-neutral-900 rounded-[2rem] border border-stone-200 dark:border-neutral-800 hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col h-full">

                      <div className="relative w-full h-56 lg:h-64 overflow-hidden bg-stone-900 flex items-center justify-center">
                        {project.logo_url ? (
                          <Image
                            src={project.logo_url}
                            alt={project.project_name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                          />
                        ) : (
                          <div className="text-stone-700 font-medium">No Image</div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />

                        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-900/50 backdrop-blur-md text-white text-[10px] font-bold border border-white/10 uppercase tracking-widest">
                            {project.lifecycle_status === 'Maintenance' ? (
                              <span className="flex items-center gap-1.5 text-emerald-300">
                                <Terminal size={12} /> ON SUBSCRIPTION
                              </span>
                            ) : (
                              <span className="flex items-center gap-1.5">
                                <Clock size={12} /> ACTIVE PROGRESS
                              </span>
                            )}
                          </div>
                          <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-white transform group-hover:bg-emerald-500 group-hover:border-emerald-400 group-hover:rotate-45 transition-all duration-300">
                            <ArrowUpRight size={16} />
                          </div>
                        </div>

                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-emerald-300 transition-colors drop-shadow-md pb-1">{project.project_name}</h3>
                          <p className="text-xs text-white/70 font-medium uppercase tracking-widest">{project.brand_name}</p>
                        </div>
                      </div>

                      <div className="p-6 sm:p-8 flex-grow flex flex-col">
                        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6 flex-grow">{project.description}</p>

                        <div className="pt-6 border-t border-stone-100 dark:border-neutral-800 mt-auto">
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Progress</span>
                            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{project.progress}%</span>
                          </div>
                          <div className="w-full bg-stone-100 dark:bg-neutral-800 rounded-full h-1.5 mb-6 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-1.5 rounded-full transition-all duration-1000"
                              style={{ width: `${project.progress}%` }}
                            ></div>
                          </div>

                          {project.current_status && (
                            <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl">
                              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-widest mb-1">
                                <Activity size={12} className="animate-pulse" /> Latest Update
                              </div>
                              <p className="text-sm text-stone-700 dark:text-stone-300 font-medium italic">&ldquo;{project.current_status}&rdquo;</p>
                            </div>
                          )}

                          <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-1 flex items-center justify-between">
                                <span>Pencapaian Utama</span>
                                {project.investor ? (
                                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 normal-case font-medium">
                                    <Terminal size={12} /> Powered by {project.investor}
                                  </span>
                                ) : (
                                  <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 normal-case font-bold animate-pulse">
                                    <Activity size={12} /> Mencari Investor
                                  </span>
                                )}
                              </span>
                              {project.targets?.map((target: string, i: number) => (
                                <div key={i} className="flex gap-2 items-start text-sm text-stone-600 dark:text-stone-400">
                                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                  <span className="leading-tight">{target}</span>
                                </div>
                              ))}
                            </div>

                            {!project.investor && (
                              <a
                                href={`https://wa.me/6281931315944?text=${encodeURIComponent(`Halo Helvetecha! Saya berminat untuk menjadi investor pada proyek "${project.project_name}". Bisa minta detail lebih lanjut?`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] active:scale-95 group/btn"
                              >
                                <Sparkles size={18} className="group-hover/btn:rotate-12 transition-transform" />
                                Daftar Investor Proyek
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === COMPLETED PROJECTS SECTION === */}
            {completedProjects.length > 0 && (
              <div>
                <div className="mb-12 lg:mb-16 text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 dark:bg-neutral-800 border border-stone-200 dark:border-neutral-700 text-sm text-stone-600 dark:text-stone-400 mb-6">
                    <CheckCircle2 size={16} />
                    <span>Archive</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 dark:text-white mb-4 tracking-tight">Karya Selesai</h2>
                  <p className="text-stone-600 dark:text-stone-400 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed px-4">
                    Mahakarya digital yang berhasil kami tuntaskan dan di- *deploy* sukses ke tangan investor dan public.
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {completedProjects.map((project) => (
                    <div key={project.id} className="group bg-white dark:bg-neutral-900 rounded-[2rem] border border-stone-200 dark:border-neutral-800 hover:border-stone-400 dark:hover:border-stone-500 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col h-full grayscale hover:grayscale-0">

                      <div className="relative w-full h-48 overflow-hidden bg-stone-900 flex items-center justify-center">
                        {project.logo_url ? (
                          <Image
                            src={project.logo_url}
                            alt={project.project_name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                          />
                        ) : (
                          <div className="text-stone-700 font-medium">No Image</div>
                        )}
                        <div className="absolute inset-0 bg-stone-900/60 group-hover:bg-stone-900/40 transition-colors duration-500" />

                        <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-900/50 backdrop-blur-md text-white text-[10px] font-bold border border-white/10 uppercase tracking-widest">
                            <CheckCircle2 size={14} className="text-emerald-400" /> RELEASED / HANDOVER
                          </div>
                        </div>

                        <div className="absolute bottom-4 left-4 right-4">
                          <h3 className="text-xl font-bold text-white mb-1 drop-shadow-md pb-1">{project.project_name}</h3>
                          <p className="text-xs text-white/70 font-medium uppercase tracking-widest">{project.brand_name}</p>
                        </div>
                      </div>

                      <div className="p-6 sm:p-8 flex-grow flex flex-col">
                        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed mb-6 flex-grow">{project.description}</p>

                        <div className="pt-6 border-t border-stone-100 dark:border-neutral-800 mt-auto">
                          <div className="flex flex-col gap-2">
                            <span className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-1 items-center flex gap-2">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Target Berhasil Terpenuhi
                            </span>
                            {project.targets?.slice(0, 3).map((target: string, i: number) => (
                              <div key={i} className="flex gap-2 items-start text-sm text-stone-600 dark:text-stone-400 line-through decoration-stone-300">
                                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-stone-300 shrink-0" />
                                <span className="leading-tight">{target}</span>
                              </div>
                            ))}
                            {project.targets?.length > 3 && (
                              <div className="text-xs text-emerald-600 font-bold mt-2">+{project.targets.length - 3} pencapaian lainnya</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

      </div>
    </section>
  );
}