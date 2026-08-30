import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Palette,
  Check,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Plus,
  Download,
  ImageIcon,
  Lock,
  Globe,
  Smartphone,
  Laptop,
  ArrowRight,
  Sun,
  Layers,
  Brain,
  Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/image-editor-info")({
  component: ImageEditorLanding,
});

function ImageEditorLanding() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-slate-900 font-black relative overflow-hidden">
      <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />

      <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-2xl">
         <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate({ to: "/" })}>
            <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
               <img src="/pdf editor.png" alt="Logo" className="h-10 w-auto" />
            </div>
            <div className="flex flex-col">
               <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Global Productivity</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex font-black uppercase tracking-widest text-[10px]" onClick={() => navigate({ to: "/", search: { view: "tools" } })}>All Tools</Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/image-editor" })}>Open Studio</Button>
         </div>
      </header>

      <main className="relative z-10 pt-20">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/", search: { view: "tools" } })}>Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">Image Editor</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Creative Suite</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  NEURAL <br />
                  <span className="text-brand">IMAGE STUDIO</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  A high-performance creative workspace for asset manipulation. Advanced layers, neural filters, and AI vision enhancements in one industrial interface.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/image-editor" })}>
                     <Palette className="mr-3 h-5 w-5" /> Initialize Studio
                  </Button>
               </div>
            </div>

            {/* UI Mockup */}
            <div className="relative group">
               <div className="absolute -inset-4 bg-brand opacity-10 blur-2xl transition-opacity group-hover:opacity-20" />
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative tech-corner tech-corner-tl tech-corner-br">
                  <div className="scanline opacity-10"></div>
                  <div className="bg-slate-950 p-4 border-b-2 border-slate-900 flex items-center justify-between">
                     <span className="text-[8px] text-slate-500 uppercase tracking-[0.5em]">NEURAL_RENDER_V2.5</span>
                  </div>
                  <div className="p-4 bg-slate-900 flex gap-4 h-[300px]">
                     <div className="w-12 border-r border-slate-800 flex flex-col gap-4 items-center pt-4">
                        <Sun className="h-4 w-4 text-brand" />
                        <Layers className="h-4 w-4 text-slate-700" />
                        <Sparkles className="h-4 w-4 text-slate-700" />
                     </div>
                     <div className="flex-1 bg-white relative flex items-center justify-center overflow-hidden">
                        <div className="absolute inset-0 tech-grid opacity-10" />
                        <Brain className="h-20 w-20 text-slate-100" />
                        <div className="absolute top-4 left-4 h-20 w-32 border-2 border-brand animate-pulse" />
                     </div>
                     <div className="w-24 border-l border-slate-800 p-2 space-y-4">
                        <div className="h-2 bg-brand/20 w-full" />
                        <div className="h-2 bg-slate-800 w-3/4" />
                        <div className="h-2 bg-slate-800 w-1/2" />
                     </div>
                  </div>
               </Card>
            </div>
         </section>

         {/* Capabilities */}
         <section className="bg-slate-950 py-32 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-20 border-b-8 border-brand inline-block px-6 pb-2">Studio Capabilities</h2>
               <div className="grid md:grid-cols-3 gap-8">
                  {[
                     { title: "Composition Pipeline", icon: Layers, desc: "Professional multi-layer stacking system for complex asset arrangements." },
                     { title: "Vision AI", icon: Brain, desc: "Semantic background removal and Super-Resolution upscaling powered by neural models." },
                     { title: "Chromatic Engine", icon: Sun, desc: "Deep control over luminance, contrast, and high-fidelity cinematic filters." }
                  ].map((feat, i) => (
                     <div key={i} className="p-10 bg-black/40 border-2 border-slate-900 tech-corner tech-corner-tr hover:border-brand transition-all text-left group">
                        <div className="h-14 w-14 bg-slate-900 flex items-center justify-center mb-8 group-hover:bg-brand transition-colors">
                           <feat.icon className="h-6 w-6 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4">{feat.title}</h3>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed">{feat.desc}</p>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {/* FAQ */}
         <section className="py-32 bg-slate-50 relative">
            <div className="absolute inset-0 tech-grid opacity-5" />
            <div className="max-w-3xl mx-auto px-6 relative z-10">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 mb-16 text-center">Studio FAQ</h2>
               <Accordion type="single" collapsible className="space-y-4">
                  {[
                     { q: "Is the Image Editor free to use?", a: "Yes. All basic creative tools and neural filters are available for free daily usage." },
                     { q: "What formats does the Studio support?", a: "The engine supports high-fidelity processing for PNG, JPG, WebP, and SVG assets." },
                     { q: "Can I export with a transparent background?", a: "Absolutely. Our background scrub tool generates clean alpha channels for PNG export." }
                  ].map((faq, i) => (
                     <AccordionItem key={i} value={`item-${i}`} className="border-2 border-slate-200 bg-white rounded-none px-6 py-2">
                        <AccordionTrigger className="text-[11px] font-black uppercase tracking-widest text-left hover:text-brand">{faq.q}</AccordionTrigger>
                        <AccordionContent className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 leading-relaxed pt-4 border-t border-slate-100">{faq.a}</AccordionContent>
                     </AccordionItem>
                  ))}
               </Accordion>
            </div>
         </section>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 pt-32 pb-12">
         <div className="max-w-7xl mx-auto px-10">
            <div className="grid lg:grid-cols-4 gap-16 mb-32">
               <div className="space-y-8">
                  <div className="flex items-center gap-4">
                     <div className="p-1 border-2 border-brand"><img src="/pdf editor.png" alt="Logo" className="h-8 w-auto" /></div>
                     <span className="font-black text-xl tracking-tighter uppercase">PDF Editor Kenya</span>
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-relaxed">Industrial-grade asset manipulation and neural creative studio.</p>
               </div>
               {/* Reuse navigation links */}
            </div>
         </div>
      </footer>
    </div>
  );
}
