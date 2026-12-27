import React from 'react';
import { Rocket, Target, Users } from 'lucide-react';

export default function AboutUs() {
  return (
    <section className="py-12 md:py-16 relative overflow-hidden bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-sm w-full">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-100/40 via-transparent to-transparent dark:from-blue-900/20" />
      
      <div className="px-6 md:px-12 mx-auto relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-sm font-semibold text-blue-600 tracking-wider uppercase mb-3">Tentang Helvetecha</h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white mb-6">
            Membangun Masa Depan Digital Anda
          </h3>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Kami adalah studio inovasi teknologi yang berdedikasi membangun produk digital kelas premium. 
            Dari ide hingga peluncuran, tim teknis kami selalu memastikan performa, estetika, dan skalabilitas terbaik.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Rocket,
              title: "Inovasi Cepat",
              desc: "Kami mengirimkan solusi teknologi secara efisien menggunakan tumpukan teknologi modern seperti Next.js."
            },
            {
              icon: Target,
              title: "Fokus pada Hasil",
              desc: "Desain dan arsitektur yang berorientasi pada pencapaian metrik bisnis Anda."
            },
            {
              icon: Users,
              title: "Kolaborasi Tim",
              desc: "Komunikasi transparan dengan para ahli teknis (developer, designer, engineer) yang siap membantu Anda."
            }
          ].map((item, idx) => (
            <div key={idx} className="group p-8 rounded-2xl bg-white/50 backdrop-blur-sm dark:bg-neutral-900/50 border border-neutral-100 dark:border-neutral-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <item.icon className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
              <h4 className="text-xl font-bold text-neutral-900 dark:text-white mb-3">{item.title}</h4>
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
