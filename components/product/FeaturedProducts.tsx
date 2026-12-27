import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Package, Zap, Layers, Database } from 'lucide-react';

const productsData = [
  {
    id: 1,
    title: "Aura Commerce UI",
    description: "Template e-commerce headless siap pakai dengan integrasi keranjang belanja real-time.",
    price: "Rp 2.500.000",
    icon: Zap,
    image: "/images/prod_ecommerce.png"
  },
  {
    id: 2,
    title: "Nexus Admin Dashboard",
    description: "Dashboard analitik dengan komponen UI/UX eksperimental dan visualisasi data interaktif.",
    price: "Rp 3.200.000",
    icon: Layers,
    image: "/images/prod_dashboard.png"
  },
  {
    id: 3,
    title: "Epsilon DB Boilerplate",
    description: "Setup backend siap pakai dengan arsitektur scalable dan middleware keamanan.",
    price: "Rp 4.000.000",
    icon: Database,
    image: "/images/prod_db.png"
  }
];

export default function FeaturedProducts() {
  return (
    <section className="py-16 lg:py-24 bg-white border-t border-stone-200">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 lg:mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-sm text-emerald-700 mb-6">
              <Package size={16} />
              <span>Digital Assets</span>
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 mb-4 tracking-tight">Produk Pilihan</h2>
            <p className="text-stone-600 max-w-2xl text-base sm:text-lg leading-relaxed">
              Akselerasi proyekmu dengan boilerplate dan komponen premium berstandar industri tertinggi dari Helvetecha.
            </p>
          </div>
          <Link href="/product" className="inline-flex items-center gap-2 text-emerald-700 font-semibold hover:text-emerald-800 transition-colors group pb-2">
            Lihat Semua Produk 
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {productsData.map((product) => (
            <Link href="/product" key={product.id} className="group bg-stone-50 rounded-[2rem] p-4 border border-stone-200 hover:border-emerald-300/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col h-full relative overflow-hidden">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden mb-6 bg-stone-200 mask-image">
                <Image 
                  src={product.image} 
                  alt={product.title} 
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover scale-105 group-hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              
              <div className="px-4 pb-4 px-2 flex flex-col flex-grow relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 bg-white border border-stone-200 rounded-xl flex items-center justify-center text-stone-500 group-hover:bg-emerald-600 group-hover:text-white transition-colors shadow-sm transform group-hover:rotate-6">
                    <product.icon size={20} />
                  </div>
                  <div className="font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-sm border border-emerald-100">{product.price}</div>
                </div>
                
                <h3 className="text-xl font-bold text-stone-900 mb-2 group-hover:text-emerald-800 transition-colors">{product.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed flex-grow">{product.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}