import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  ChevronRight,
  Scissors,
  EyeOff,
  Home,
  ArrowRight,
  Zap,
  Globe,
  Ban,
  Lock
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/redact-pdf")({
  component: RedactPdfLanding,
});

function RedactPdfLanding() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Security Suite</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex font-black uppercase tracking-widest text-[10px]" onClick={() => navigate({ to: "/tools" })}>All Tools</Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>Redact Now</Button>
         </div>
      </header>

      <main className="relative z-10 pt-40 pb-32">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/tools" })}>PDF Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">Redact PDF</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-left">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Privacy Protocol</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  REDACT <br />
                  <span className="text-brand">SENSITIVE INFO</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  Permanently remove sensitive text or images from your PDF files. Our redaction engine decimate data from the document stream to ensure it can never be recovered.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>
                     Start Redacting
                  </Button>
               </div>
            </div>

            <div className="relative group">
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative bg-white p-12 space-y-6">
                  <div className="scanline opacity-10"></div>
                  <div className="space-y-4">
                     <div className="h-4 bg-slate-900 w-1/3" />
                     <div className="h-8 bg-black w-full shadow-lg relative flex items-center justify-center">
                        <span className="text-[8px] font-black text-white uppercase tracking-[0.5em]">CONFIDENTIAL</span>
                     </div>
                     <div className="h-4 bg-slate-100 w-full" />
                     <div className="h-8 bg-black w-2/3 shadow-lg" />
                  </div>
                  <div className="pt-6 border-t-2 border-slate-100 flex items-center gap-3 text-brand">
                     <Ban className="h-5 w-5" />
                     <span className="text-[10px] font-black uppercase tracking-widest">Data_Purged_Secure</span>
                  </div>
               </Card>
            </div>
         </section>

         <section className="bg-slate-950 py-32 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-20 border-b-8 border-brand inline-block px-6 pb-2">Industrial Protection</h2>
               <div className="grid md:grid-cols-3 gap-8 text-left">
                  {[
                     { title: "Volatile Purging", icon: Zap, desc: "Information is scrubbed from document layers, ensuring that redacted text cannot be discovered via searching." },
                     { title: "Area Masking", icon: Ban, desc: "Draw black blocks over images or entire sections of the document to mask visual data permanently." },
                     { title: "Metadata Cleaning", icon: ShieldCheck, desc: "Automatically removes document metadata and hidden XML data that might leak sensitive info." }
                  ].map((feat, i) => (
                     <div key={i} className="p-10 bg-black/40 border-2 border-slate-900 tech-corner tech-corner-tr hover:border-brand transition-all group">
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
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Information Security Node Active.</span>
      </footer>
    </div>
  );
}
