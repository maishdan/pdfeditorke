import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  RotateCw,
  ChevronRight,
  ShieldCheck,
  LayoutGrid,
  Download,
  Home,
  ArrowRight,
  Zap,
  Globe,
  RefreshCw,
  CheckCircle2,
  MousePointer2
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/rotate-pdf")({
  component: RotatePdfLanding,
});

function RotatePdfLanding() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Workspace Unit</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex font-black uppercase tracking-widest text-[10px]" onClick={() => navigate({ to: "/tools" })}>All Tools</Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>Rotate Now</Button>
         </div>
      </header>

      <main className="relative z-10 pt-20">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/tools" })}>PDF Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">Rotate PDF</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-left">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Orientation Unit</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  ROTATE <br />
                  <span className="text-brand">PDF PAGES</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  Fix document orientation with a single click. Rotate individual pages or the entire document by 90, 180, or 270 degrees with vector-perfect accuracy.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>
                     Select PDF File
                  </Button>
               </div>
            </div>

            <div className="relative group">
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative bg-slate-50 p-10 flex flex-col items-center gap-8">
                  <div className="scanline opacity-10"></div>
                  <div className="flex gap-6">
                     <div className="h-40 w-32 border-2 border-slate-200 bg-white flex items-center justify-center relative shadow-md">
                        <div className="h-1 w-1/2 bg-slate-100 rounded-full mb-10" />
                        <div className="absolute top-2 right-2 h-6 w-6 bg-brand flex items-center justify-center text-white"><RotateCw className="h-3 w-3" /></div>
                     </div>
                     <div className="h-40 w-32 border-2 border-brand bg-brand/5 flex items-center justify-center relative shadow-lg rotate-90 transition-transform duration-500">
                        <div className="h-1 w-1/2 bg-brand/20 rounded-full mb-10" />
                        <CheckCircle2 className="absolute top-2 right-2 h-6 w-6 text-brand" />
                     </div>
                  </div>
                  <div className="h-10 w-48 border-2 border-slate-900 bg-white flex items-center justify-center text-[10px] font-black uppercase tracking-[0.2em] gap-3">
                     <RefreshCw className="h-4 w-4 animate-spin-slow" /> Orientation_Balanced
                  </div>
               </Card>
            </div>
         </section>

         <section className="bg-slate-950 py-32 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-20 border-b-8 border-brand inline-block px-6 pb-2">Workspace Protocols</h2>
               <div className="grid md:grid-cols-3 gap-8 text-left">
                  {[
                     { title: "Individual frames", icon: MousePointer2, desc: "Select and rotate specific pages without affecting the rest of the document stream." },
                     { title: "Bulk Rotation", icon: LayoutGrid, desc: "Initialize a global orientation protocol to rotate every page in the archive simultaneously." },
                     { title: "Lossless Export", icon: Zap, desc: "Rotation is handled in the metadata layer, ensuring zero degradation of document quality." }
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
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">How to Rotate PDF Pages</h2>
               <div className="grid gap-12">
                  {[
                     { step: "01", title: "Stream Ingress", desc: "Upload the PDF document that requires orientation correction." },
                     { step: "02", title: "Frame Selection", desc: "Hover over the page thumbnails to see the individual rotation controls." },
                     { step: "03", title: "Initialize Rotation", desc: "Click the rotate icon to shift the frame by 90-degree increments." },
                     { step: "04", title: "Archive Commit", desc: "Click Save Orientation and download your corrected PDF file." }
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
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 mb-16 text-center">Engine FAQ</h2>
               <Accordion type="single" collapsible className="space-y-4">
                  {[
                     { q: "Can I rotate just one page?", a: "Yes. Our visual grid allows you to apply rotation to single frames or all frames at once." },
                     { q: "Will rotation affect my text?", a: "No. The text layer remains perfectly searchable and selectable even after orientation changes." },
                     { q: "Is the tool permanently changing my file?", a: "The changes are applied to a copy of your file. Your original document remains safe on your device." },
                     { q: "Does it work for scanned documents?", a: "Absolutely. It's the perfect tool for fixing documents that were scanned upside down or sideways." }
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
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Orientation Node Active.</span>
         </div>
      </footer>
    </div>
  );
}
