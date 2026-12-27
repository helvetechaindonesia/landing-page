import Image from 'next/image';
import Link from 'next/link';

const projects = [
  {
    title: 'Aura Commerce Ecosystem',
    category: 'Sistem Terintegrasi',
    desc: 'Pengembangan arsitektur e-commerce multi-vendor dengan sistem analitik real-time.',
    image: '/images/proj_aura.png'
  },
  {
    title: 'Nexus Data Dashboard',
    category: 'Pusat Data',
    desc: 'Pembuatan dashboard analitik internal perusahaan dengan visualisasi data eksperimental.',
    image: '/images/proj_nexus.png'
  },
  {
    title: 'Epsilon Marketing Campaign',
    category: 'Strategi Pemasaran',
    desc: 'Kampanye digital interaktif dengan gamifikasi yang berhasil meningkatkan retensi pengguna.',
    image: '/images/proj_epsilon.png'
  }
];

export default function ProjectsSection() {
  return (
    <section id="projects" className="bg-zinc-950 relative overflow-hidden h-screen md:h-auto">
      
      {/* 1. DESKTOP ONLY: 3-Column Grid */}
      <div className="hidden md:block py-24 relative z-10 max-w-7xl mx-auto px-6 text-center">
        {/* Background ambient lighting */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />

        <h2 className="text-xs font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-2">Kapasitas Proyek</h2>
        <p className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-16">
          Eksperimen yang <span className="text-emerald-400">Berhasil</span>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {projects.map((project, index) => (
            <div key={index} className="group relative bg-zinc-900/30 border border-zinc-850 rounded-[2.5rem] overflow-hidden hover:border-emerald-500/30 hover:bg-zinc-900/50 transition-all duration-500 shadow-2xl">
              <div className="relative h-64 w-full bg-zinc-950 overflow-hidden border-b border-zinc-850">
                {/* Fallback pattern/gradient if image is missing */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 to-zinc-900 opacity-60" />
                <Image 
                  src={project.image} 
                  alt={project.title} 
                  fill 
                  className="object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                />
              </div>
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 text-[10px] font-bold tracking-wider uppercase rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {project.category}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">{project.title}</h3>
                <p className="text-sm text-zinc-400 mb-6 leading-relaxed">{project.desc}</p>
                <Link href="#" className="inline-flex items-center text-sm font-semibold text-emerald-400 hover:text-emerald-300 gap-2 group-hover:translate-x-1 transition-all duration-300">
                  Lihat Studi Kasus 
                  <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. MOBILE ONLY: 2-Column 2-Row Grid Layout (Same as Partnership page, Scroll-Proof & High Legibility) */}
      <div 
        className="md:hidden flex flex-col justify-between h-full w-full relative z-10 px-6 pt-16 pb-8 overflow-hidden select-none"
      >
        {/* Compact Header */}
        <div className="text-center pt-1 shrink-0">
          <h2 className="text-[9px] font-semibold tracking-[0.25em] uppercase text-emerald-400 mb-0.5">Kapasitas Proyek</h2>
          <p className="text-lg font-bold tracking-tight text-white">
            Eksperimen yang <span className="text-emerald-400">Berhasil</span>
          </p>
        </div>

        {/* 2-Column 2-Row Grid Container (Perfect fit on mobile screen) */}
        <div className="w-full flex-grow flex items-center justify-center mt-4 mb-auto">
          <div className="grid grid-cols-2 gap-3.5 w-full max-w-sm mx-auto">
            {projects.map((project, index) => (
              <div 
                key={index}
                className="rounded-[1.5rem] overflow-hidden border border-zinc-800 bg-zinc-900/30 backdrop-blur-md flex flex-col h-[185px] justify-between shadow-lg"
              >
                {/* Thumbnail image */}
                <div className="relative h-[42%] w-full bg-zinc-950 overflow-hidden border-b border-zinc-850">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 to-zinc-900 opacity-55" />
                  <Image 
                    src={project.image} 
                    alt={project.title} 
                    fill 
                    className="object-cover opacity-75"
                  />
                </div>

                {/* Details */}
                <div className="p-3 flex flex-col justify-between flex-grow text-left">
                  <div>
                    <span className="inline-block px-1.5 py-0.5 text-[7.5px] font-bold tracking-wider uppercase rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-1">
                      {project.category.split(' ')[0]}
                    </span>
                    <h3 className="text-[11.5px] font-bold text-white leading-tight line-clamp-1">{project.title}</h3>
                    <p className="text-[9.5px] text-zinc-400 leading-snug line-clamp-2 mt-0.5">{project.desc}</p>
                  </div>
                  
                  <Link href="#" className="inline-flex items-center text-[9px] font-semibold text-emerald-400 hover:text-emerald-300 gap-1 mt-1">
                    Detail Case 
                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                    </svg>
                  </Link>
                </div>
              </div>
            ))}

            {/* Premium 4th slot placeholder (Just like in Partnership page) */}
            <div className="rounded-[1.5rem] border border-zinc-800/40 bg-zinc-900/10 backdrop-blur-md flex flex-col items-center justify-center p-3 text-center h-[185px] opacity-40">
              <span className="text-zinc-600 text-[10px] font-bold tracking-wider uppercase">Proyek Berikutnya</span>
            </div>
          </div>
        </div>

        {/* Small Bottom Pagination Guide / Dots (Static single page indicators for visual consistency) */}
        <div className="flex justify-center items-center gap-2 mt-4 shrink-0">
          <div className="h-1.5 rounded-full bg-emerald-400 w-5" />
        </div>

      </div>
    </section>
  );
}

