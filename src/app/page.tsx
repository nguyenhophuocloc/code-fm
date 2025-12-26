import { Metadata } from 'next';
import SoundMixer from '../components/SoundMixer';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'CodeFM | High-Fidelity Audio Laboratory',
  description:
    'Professional ambient sound layering system for deep work and coding.',
};

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] text-white px-6 py-12 md:px-12 md:py-20">
      <div className="max-w-6xl mx-auto flex flex-col min-h-[calc(100vh-160px)]">
        <div className="flex-grow flex flex-col items-center">
          <header className="mb-12 text-center">
            <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase bg-gradient-to-b from-white to-zinc-600 bg-clip-text text-transparent">
              <Link href={'/'}>CODE.FM</Link>
            </h1>
            <p className="mono text-[10px] text-zinc-600 uppercase tracking-[0.4em] mt-2 italic font-medium">
              Audio Layering System
            </p>
          </header>

          <SoundMixer />
        </div>

        <footer className="mt-32 pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 w-full">
          {/* Left side: Logo & Identity */}
          <Link className="group flex items-center gap-4" href="/">
            <div className="w-12 h-12 relative rounded-full overflow-hidden bg-zinc-900 flex items-center justify-center transition-all duration-500 border border-transparent group-hover:border-blue-500/50">
              <Image
                alt="Loc Logo"
                loading="lazy"
                width="40"
                height="40"
                className="group-hover:rotate-12 transition-transform duration-300 z-10"
                src="/images/L_logo.png"
              />
              <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors duration-500"></div>
            </div>

            <div className="flex flex-col">
              <span className="text-white font-bold tracking-tighter text-sm uppercase">
                nguyenhophuocloc
              </span>
              <span className="text-[10px] text-zinc-600 font-medium tracking-[0.2em] uppercase">
                Code FM
              </span>
            </div>
          </Link>

          {/* Right side: Copyright & Slogan */}
          <div className="flex flex-col md:items-end gap-2 text-center md:text-right">
            <p className="text-zinc-500 text-[12px] font-medium tracking-tight">
              © {new Date().getFullYear()}
              <span className="mx-2 text-zinc-800">/</span>
              <span className="text-zinc-300">Crafted with ❤️</span>
            </p>

            <div className="flex items-center gap-3 md:justify-end">
              <div className="h-[1px] w-8 bg-zinc-800 hidden md:block"></div>
              <p className="text-[9px] text-zinc-600 font-mono tracking-[0.3em] uppercase">
                <Link
                  href="#"
                  className="text-zinc-400 hover:text-white transition-colors underline decoration-zinc-800 underline-offset-4"
                >
                  VIEW ALL LAB PROJECTS
                </Link>
              </p>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
