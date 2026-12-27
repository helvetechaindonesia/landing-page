import Link from 'next/link';
import { ArrowLeft, ArrowRight, Package, Zap, Layers, Database, Sparkles, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/layout/navbar';

// Data dummy produk
const productsData = [
  {
    id: 1,
    title: "Aura Commerce UI",
    description: "Template e-commerce headless siap pakai dengan integrasi keranjang belanja real-time dan optimasi SEO tingkat dewa.",
    price: "Rp 2.500.000",
    icon: Zap,
    features: ["Next.js App Router", "Tailwind CSS", "Zustand State", "Framer Motion"]
  },
  {
    id: 2,
    title: "Nexus Admin Dashboard",
    description: "Dashboard analitik dengan komponen UI/UX eksperimental, visualisasi data interaktif, dan dark mode otomatis.",
    price: "Rp 3.200.000",
    icon: Layers,
    features: ["React Query", "Recharts", "Supabase Auth", "Shadcn UI"]
  },
  {
    id: 3,
    title: "Epsilon DB Boilerplate",
    description: "Setup backend dan database siap pakai dengan arsitektur scalable, lengkap dengan API routes dan middleware keamanan.",
    price: "Rp 4.000.000",
    icon: Database,
    features: ["PostgreSQL", "Prisma ORM", "NextAuth.js", "Redis Caching"]
  }
];

export default function ProductPage() {
  return (
    <main className="min-h-screen bg-stone-50 text-stone-900 font-sans overflow-x-hidden relative">
      
      <Navbar />

      {/* Header Section Halaman */}
      <section className="relative pt-32 pb-16 lg:pt-40 lg:pb-20 border-b border-stone-200 bg-white overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-100/40 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="container mx-auto px-4 sm:px-6 relative z-10 text-center">
          
          {/* Tombol Escape / Kembali */}
          <div className="flex justify-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-stone-200 text-sm font-medium text-stone-600 hover:text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50 hover:shadow-md transition-all group">
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Kembali ke Home
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-sm text-emerald-700 mb-6">
            <Package size={16} />
            <span>Digital Assets & Boilerplates</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-900 mb-6">
            Ekosistem <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">Produk</span>
          </h1>
          <p className="max-w-2xl mx-auto text-base sm:text-lg text-stone-600 leading-relaxed">
            Akselerasi pengembangan proyekmu dengan aset digital, boilerplate, dan komponen eksperimental premium dari Helvetecha.
          </p>
        </div>
      </section>

      {/* Product Grid Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-3 gap-8">
            {productsData.map((product) => (
              <div key={product.id} className="group bg-white rounded-3xl p-8 border border-stone-200 hover:border-emerald-300 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none">
                  <product.icon size={120} />
                </div>
                
                <div className="w-14 h-14 bg-stone-50 border border-stone-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-50 group-hover:border-emerald-200 transition-colors">
                  <product.icon className="text-emerald-600" size={28} />
                </div>
                
                <h2 className="text-2xl font-bold text-stone-900 mb-3 group-hover:text-emerald-800 transition-colors">{product.title}</h2>
                <p className="text-stone-600 mb-6 leading-relaxed flex-grow">{product.description}</p>
                
                <div className="space-y-3 mb-8">
                  {product.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-stone-600">
                      <CheckCircle2 size={16} className="text-emerald-500" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-6 border-t border-stone-100 flex items-center justify-between">
                  <span className="font-bold text-lg text-stone-900">{product.price}</span>
                  <button className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 group-hover:bg-emerald-50 px-4 py-2 rounded-lg transition-colors">
                    Detail <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}