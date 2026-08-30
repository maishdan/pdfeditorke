import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Brain,
  ChevronRight,
  ShieldCheck,
  Scan,
  FileSearch,
  FileText,
  Home,
  ArrowRight,
  Zap,
  Globe,
  Smartphone,
  Laptop,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/ocr-pdf")({
  component: OcrPdfLanding,
});

function OcrPdfLanding() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Intelligence Hub</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex font-black uppercase tracking-widest text-[10px]" onClick={() => navigate({ to: "/tools" })}>All Tools</Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>Start OCR</Button>
         </div>
      </header>

      <main className="relative z-10 pt-20">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/tools" })}>PDF Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">OCR PDF</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-left">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Neural Vision Unit</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  OCR PDF <br />
                  <span className="text-brand">SEARCHABLE</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  Convert scanned PDFs and images into searchable, selectable, and editable documents. High-fidelity optical character recognition for 100+ languages.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>
                     Select Scanned PDF
                  </Button>
               </div>
            </div>

            <div className="relative group">
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative bg-slate-900 p-10 space-y-6">
                  <div className="scanline opacity-20"></div>
                  <div className="bg-white/5 p-6 border-2 border-slate-800 space-y-4">
                     <div className="flex items-center gap-2 text-brand animate-pulse">
                        <Sparkles className="h-4 w-4" />
                        <span className="text-[8px] font-black uppercase">Identifying_Characters...</span>
                     </div>
                     <div className="space-y-2 opacity-40">
                        <div className="h-1 bg-slate-700 w-full" />
                        <div className="h-1 bg-slate-700 w-full" />
                        <div className="h-1 bg-slate-700 w-3/4" />
                     </div>
                  </div>
                  <div className="flex items-center justify-between text-white border-t-2 border-slate-800 pt-6">
                     <div className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                        <span className="text-[10px] font-black uppercase">OCR_Ready</span>
                     </div>
                     <div className="h-8 w-24 bg-brand shadow-lg" />
                  </div>
               </Card>
            </div>
         </section>

         <section className="bg-slate-950 py-32 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-20 border-b-8 border-brand inline-block px-6 pb-2">Intelligence Protocols</h2>
               <div className="grid md:grid-cols-3 gap-8 text-left">
                  {[
                     { title: "Neural Recognition", icon: Brain, desc: "Powered by deep-learning models to recognize complex fonts and handwritten annotations." },
                     { title: "Multi-Language", icon: Globe, desc: "Simultaneous detection for over 100 languages including Latin, Cyrillic, and Arabic scripts." },
                     { title: "Vector Extraction", icon: FileSearch, desc: "Converts pixel data into high-resolution vector text for perfect selection and copying." }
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

         <section className="py-32 bg-white">
            <div className="max-w-4xl mx-auto px-6 text-center space-y-12">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">How to OCR a PDF Document</h2>
               <div className="grid gap-12">
                  {[
                     { step: "01", title: "Scan Ingress", desc: "Upload the scanned PDF or image asset into the intelligence workspace." },
                     { step: "02", title: "Neural Analysis", desc: "Our vision model scans every pixel to identify alphanumeric patterns." },
                     { step: "03", title: "Text Synthesis", desc: "The engine creates a searchable text layer exactly on top of the original image." },
                     { step: "04", title: "Archive Export", desc: "Download your new searchable PDF. Text can now be selected, copied, and searched." }
                  ].map((s, i) => (
                     <div key={i} className="flex gap-10 items-start text-left group">
                        <div className="text-5xl font-black text-slate-100 group-hover:text-brand/20 transition-colors">{s.step}</div>
                        <div className="pt-2">
                           <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 mb-2">{s.title}</h3>
                           <p className="text-sm font-black text-slate-500 uppercase tracking-widest">{s.desc}</p>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         <section className="py-32 bg-slate-50 relative">
            <div className="max-w-3xl mx-auto px-6 relative z-10">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 mb-16 text-center">OCR Intelligence FAQ</h2>
               <Accordion type="single" collapsible className="space-y-4">
                  {[
                     { q: "What is the accuracy rate?", a: "Our neural engine typically achieves over 99% accuracy for high-quality scans and printed text." },
                     { q: "Can it recognize handwriting?", a: "Yes, the model is trained on diverse handwriting datasets for basic cursive and printed notes." },
                     { q: "Will OCR increase file size?", a: "The text layer adds minimal payload size, usually less than 1% of the original document weight." },
                     { q: "Is OCR processing private?", a: "All neural identification happens within a secure session buffer and data is purged after processing." }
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
         <div className="max-w-7xl mx-auto px-10 text-center">
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Neural Vision Node Active.</span>
         </div>
      </footer>
    </div>
  );
}
