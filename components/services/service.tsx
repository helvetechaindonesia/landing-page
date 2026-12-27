"use client";

import React from 'react';
import { useCMS } from '@/hooks/useCMS';
import { DynamicIcon } from '@/components/ui/dynamic-icon';
import { Loader2 } from 'lucide-react';

export default function ServicesList() {
  const { getVal, loading } = useCMS('services');

  const services = [
    {
      title: getVal('service_1_title', 'Web Development'),
      description: getVal('service_1_desc', 'Membangun aplikasi web responsif dan skalabel menggunakan teknologi modern.'),
      icon: getVal('service_1_icon', 'Monitor'),
      color: "from-blue-500 to-cyan-500",
      bgLight: "bg-blue-50",
      iconColor: "text-blue-600"
    },
    {
      title: getVal('service_2_title', 'Mobile Apps'),
      description: getVal('service_2_desc', 'Pengembangan aplikasi native maupun cross-platform untuk iOS dan Android.'),
      icon: getVal('service_2_icon', 'Smartphone'),
      color: "from-purple-500 to-pink-500",
      bgLight: "bg-purple-50",
      iconColor: "text-purple-600"
    },
    {
      title: getVal('service_3_title', 'UI/UX Design'),
      description: getVal('service_3_desc', 'Desain sistem antarmuka yang intuitif, indah, dan berpusat pada pengalaman pengguna.'),
      icon: getVal('service_3_icon', 'Palette'),
      color: "from-orange-500 to-red-500",
      bgLight: "bg-orange-50",
      iconColor: "text-orange-600"
    },
    {
      title: getVal('service_4_title', 'Backend & API'),
      description: getVal('service_4_desc', 'Arsitektur server yang tangguh, integrasi database, dan pembuatan REST/GraphQL API.'),
      icon: getVal('service_4_icon', 'Database'),
      color: "from-emerald-500 to-teal-500",
      bgLight: "bg-emerald-50",
      iconColor: "text-emerald-600"
    },
    {
      title: getVal('service_5_title', 'Custom Software'),
      description: getVal('service_5_desc', 'Solusi perangkat lunak khusus yang dirancang untuk menjawab tantangan bisnis Anda.'),
      icon: getVal('service_5_icon', 'Code2'),
      color: "from-indigo-500 to-blue-500",
      bgLight: "bg-indigo-50",
      iconColor: "text-indigo-600"
    },
    {
      title: getVal('service_6_title', 'Performance Optimization'),
      description: getVal('service_6_desc', 'Audit dan optimasi kode untuk memastikan aplikasi Anda berjalan dengan sangat cepat.'),
      icon: getVal('service_6_icon', 'Gauge'),
      color: "from-rose-500 to-pink-500",
      bgLight: "bg-rose-50",
      iconColor: "text-rose-600"
    }
  ];

  return (
    <section className="py-24 bg-white dark:bg-neutral-950 min-h-screen">
      <div className="container px-4 mx-auto transition-all duration-300">
        <div className="text-center max-w-3xl mx-auto mb-20 relative">
          {loading && <Loader2 className="w-6 h-6 animate-spin text-stone-300 absolute -top-10 left-1/2 -translate-x-1/2" />}
          <h2 className={`text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-neutral-900 to-neutral-500 dark:from-white dark:to-neutral-500 tracking-tight mb-6 ${!loading ? "animate-pulse" : ""}`}>
            Layanan Kami
          </h2>
          <p className="text-lg text-neutral-600 dark:text-neutral-400">
            Kami menawarkan berbagai layanan teknis terpadu untuk mendongkrak performa bisnis Anda di era digital.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, idx) => (
            <div 
              key={idx} 
              className="group relative bg-neutral-50 dark:bg-neutral-900/50 p-8 rounded-3xl border border-neutral-100 dark:border-neutral-800 hover:border-transparent transition-all duration-500 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-neutral-900/10 dark:hover:shadow-black/50"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${service.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500 -z-10`} />
              
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-500 ${service.bgLight} dark:bg-neutral-800 group-hover:bg-transparent`}>
                {/* Dynamically Render the Icon */}
                <DynamicIcon name={service.icon} className={`w-8 h-8 ${service.iconColor} group-hover:scale-110 transition-transform duration-500`} />
              </div>

              <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-neutral-900 group-hover:to-neutral-600 dark:group-hover:from-white dark:group-hover:to-neutral-400">
                {service.title}
              </h3>
              
              <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {service.description}
              </p>

              {/* Accent Bottom Line */}
              <div className={`absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r ${service.color} group-hover:w-full transition-all duration-700`} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
