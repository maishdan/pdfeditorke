import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Users,
  ChevronRight,
  ShieldCheck,
  Globe,
  Home,
  ArrowRight,
  Zap,
  Target,
  Rocket,
  Shield
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-900 font-black relative overflow-hidden">
      <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />

      <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-xl">
         <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate({ to: "/" })}>
            <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
               <img src="/pdf editor.png" alt="Logo" className="h-10 w-auto" />
            </div>
            <div className="flex flex-col">
               <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">About Platform</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/tools" })}>Explore Tools</Button>
         </div>
      </header>

      <main className="relative z-10 pt-40 pb-32">
         <div className="max-w-7xl mx-auto px-6 space-y-24">
            <section className="grid lg:grid-cols-2 gap-20 items-center">
               <div className="space-y-10">
                  <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Platform Genesis</Badge>
                  <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase">
                     SIMPLE <br />
                     <span className="text-brand">POWERFUL</span> <br />
                     PRIVATE
                  </h1>
                  <p className="text-xl text-slate-600 font-black uppercase tracking-tight border-l-8 border-brand pl-8">
                     PDF Editor is a professional document utility platform built to provide high-performance document manipulation tools with a core focus on user privacy and speed.
                  </p>
               </div>
               <div className="relative group">
                  <Card className="rounded-none border-4 border-slate-900 bg-slate-900 p-12 shadow-[20px_20px_0_0_rgba(220,38,38,1)] tech-corner tech-corner-tl">
                     <div className="scanline opacity-20"></div>
                     <div className="space-y-8">
                        <div className="flex items-center gap-6">
                           <div className="h-12 w-12 border-2 border-brand flex items-center justify-center text-brand"><Target className="h-6 w-6" /></div>
                           <h3 className="text-2xl font-black uppercase text-white">Our Mission</h3>
                        </div>
                        <p className="text-sm text-slate-400 font-black uppercase tracking-widest leading-relaxed">
                           To democratize advanced PDF editing and AI-powered document synthesis, making industrial-grade tools accessible to students, professionals, and businesses worldwide.
                        </p>
                     </div>
                  </Card>
               </div>
            </section>

            <section className="grid md:grid-cols-3 gap-8">
               {[
                  { title: "Local Processing", icon: Shield, desc: "We believe your documents belong to you. Our architecture processes files locally in your browser whenever possible." },
                  { title: "Global Accessibility", icon: Globe, desc: "Built for every device. Access your workspace from a desktop in New York or a smartphone in Nairobi." },
                  { title: "Rapid Innovation", icon: Rocket, desc: "Continuously integrating neural models and AI vision to automate the most complex document tasks." }
               ].map((item, i) => (
                  <div key={i} className="p-10 border-2 border-slate-100 tech-corner tech-corner-tr hover:border-brand transition-all group">
                     <div className="h-14 w-14 bg-slate-900 flex items-center justify-center mb-8 group-hover:bg-brand transition-colors text-white">
                        <item.icon className="h-6 w-6" />
                     </div>
                     <h3 className="text-xl font-black uppercase tracking-tight mb-4">{item.title}</h3>
                     <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed">{item.desc}</p>
                  </div>
               ))}
            </section>

            <section className="bg-slate-950 p-16 text-center space-y-10 relative overflow-hidden">
               <div className="absolute inset-0 tech-grid opacity-10" />
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter relative z-10">Driven by Document Intelligence</h2>
               <p className="text-slate-400 font-black uppercase tracking-[0.2em] max-w-3xl mx-auto relative z-10">
                  Developed by My World Africa, our platform is at the forefront of document manipulation technology, providing secure and efficient workflows for the modern digital era.
               </p>
               <Button className="bg-brand text-white font-black rounded-none h-16 px-12 uppercase tracking-widest relative z-10 shadow-2xl" onClick={() => navigate({ to: "/tools" })}>Launch Workspace</Button>
            </section>
         </div>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Secure Infrastructure Active.</span>
      </footer>
    </div>
  );
}
