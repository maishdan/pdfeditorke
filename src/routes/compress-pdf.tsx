import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Zap,
  Check,
  ChevronRight,
  ShieldCheck,
  Maximize2,
  Plus,
  Download,
  Info,
  Lock,
  Globe,
  Smartphone,
  Laptop,
  ArrowRight,
  TrendingDown,
  Droplets,
  Sun,
  Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/compress-pdf")({
  component: CompressPdfLanding,
});

function CompressPdfLanding() {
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
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/tools/compress" })}>Optimize Now</Button>
         </div>
      </header>

      <main className="relative z-10 pt-20">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/", search: { view: "tools" } })}>PDF Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">Compress PDF</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Optimization Unit</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  COMPRESS <br />
                  <span className="text-brand">PDF ONLINE</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  Drastically reduce document payload size while maintaining high-fidelity structural integrity. Optimized for email and secure transmission.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/tools/compress" })}>
                     <Zap className="mr-3 h-5 w-5" /> Start Compression
                  </Button>
               </div>
            </div>

            {/* UI Mockup "Screenshot" */}
            <div className="relative group">
               <div className="absolute -inset-4 bg-brand opacity-10 blur-2xl transition-opacity group-hover:opacity-20" />
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative tech-corner tech-corner-tl tech-corner-br">
                  <div className="scanline opacity-10"></div>
                  <div className="bg-slate-950 p-4 border-b-2 border-slate-900 flex items-center justify-between">
                     <span className="text-[8px] text-slate-500 uppercase tracking-[0.5em]">LUMA_OPTIMIZATION_NODE</span>
                  </div>
                  <div className="p-10 bg-slate-900 space-y-10">
                     <div className="space-y-4">
                        <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
                           <span>Payload_Size</span>
                           <span className="text-white">25.4 MB</span>
                        </div>
                        <div className="h-4 bg-slate-800 border border-slate-700 relative overflow-hidden">
                           <div className="absolute inset-y-0 left-0 w-3/4 bg-brand shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
                        </div>
                     </div>
                     <div className="flex items-center justify-center gap-10">
                        <div className="text-center space-y-2">
                           <div className="h-12 w-12 border-2 border-brand bg-brand/5 flex items-center justify-center mx-auto">
                              <TrendingDown className="h-6 w-6 text-brand" />
                           </div>
                           <p className="text-[8px] font-black text-white uppercase tracking-widest">74% Reduction</p>
                        </div>
                        <ArrowRight className="h-6 w-6 text-slate-700" />
                        <div className="text-center space-y-2">
                           <div className="h-12 w-12 border-2 border-emerald-500 bg-emerald-500/5 flex items-center justify-center mx-auto">
                              <Check className="h-6 w-6 text-emerald-500" />
                           </div>
                           <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">6.2 MB Final</p>
                        </div>
                     </div>
                  </div>
               </Card>
            </div>
         </section>

         {/* Capabilities Section */}
         <section className="bg-slate-950 py-32 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-20 border-b-8 border-brand inline-block px-6 pb-2">Industrial Optimization</h2>
               <div className="grid md:grid-cols-3 gap-8">
                  {[
                     { title: "Dynamic Resampling", icon: Droplets, desc: "Intelligently downsample high-resolution images to 150 DPI for optimal web viewing." },
                     { title: "Artifact Scrubbing", icon: Lock, desc: "Remove unused metadata, font hints, and legacy objects that bloat file size." },
                     { title: "Luma Balancing", icon: Sun, desc: "Balance luminance and chromatic data to ensure text remains crisp at lower file sizes." }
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

         {/* How to Use */}
         <section className="py-32 bg-white relative">
            <div className="max-w-4xl mx-auto px-6">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 mb-20 border-l-8 border-brand pl-8">Optimization Protocol</h2>
               <div className="space-y-12">
                  {[
                     { step: "01", title: "Stream Ingress", desc: "Upload the heavy PDF document into our secure optimization engine." },
                     { step: "02", title: "Protocol Selection", desc: "Choose between Basic, Recommended, or Extreme compression levels." },
                     { step: "03", title: "Luma Processing", desc: "Our engine executes the optimization algorithm, scrubbing all redundant data." },
                     { step: "04", title: "Asset Retrieval", desc: "Download your newly optimized, fast-loading document instantly." }
                  ].map((s, i) => (
                     <div key={i} className="flex gap-10 items-start group">
                        <div className="text-5xl font-black text-slate-100 group-hover:text-brand/20 transition-colors duration-500">{s.step}</div>
                        <div className="pt-2">
                           <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 mb-2">{s.title}</h3>
                           <p className="text-sm font-black text-slate-500 uppercase tracking-widest">{s.desc}</p>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>

         {/* FAQ Section */}
         <section className="py-32 bg-slate-50 relative">
            <div className="absolute inset-0 tech-grid opacity-5" />
            <div className="max-w-3xl mx-auto px-6 relative z-10">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 mb-16 text-center">Compression Analytics FAQ</h2>
               <Accordion type="single" collapsible className="space-y-4">
                  {[
                     { q: "Will I lose text quality after compression?", a: "No. Our engine uses vector preservation technology to ensure all text remains perfectly sharp." },
                     { q: "What is the best level for email attachments?", a: "The 'Recommended' protocol is designed specifically for standard email payload limits." },
                     { q: "Is the optimization process secure?", a: "All data is processed in a high-security buffer and purged upon sequence completion." },
                     { q: "Can I compress multiple files at once?", a: "Yes. Our pro suite supports batch optimization for entire document archives." }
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
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-relaxed">Advanced stream optimization and data decimation for high-speed document delivery.</p>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-brand">Capabilities</h4>
                  <ul className="space-y-3 text-[10px] font-black uppercase tracking-widest text-slate-600">
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/merge-pdf" })}>Merge_PDF</li>
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/split-pdf" })}>Split_PDF</li>
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/compress-pdf" })}>Compress_PDF</li>
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/sign-pdf" })}>Sign_PDF</li>
                  </ul>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-brand">Legal_Unit</h4>
                  <ul className="space-y-3 text-[10px] font-black uppercase tracking-widest text-slate-600">
                     <li>Privacy_Protocol</li>
                     <li>Terms_Of_State</li>
                     <li>Cookie_Directives</li>
                  </ul>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-brand">Transmission</h4>
                  <div className="flex gap-2">
                     <input className="flex h-10 w-full bg-white px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 rounded-none border-2 border-slate-100 h-10 text-[9px] font-black" placeholder="SYSTEM_MAIL" />
                     <Button className="bg-slate-900 rounded-none h-10 w-10 p-0"><ArrowRight className="h-4 w-4" /></Button>
                  </div>
               </div>
            </div>
            <div className="border-t-2 border-slate-100 pt-12 flex flex-col md:flex-row justify-between items-center gap-6">
               <div className="flex flex-col items-center md:items-start">
                  <span className="text-sm font-black tracking-tighter">SECURE_DOCUMENT_INFRASTRUCTURE</span>
                  <span className="text-[8px] text-brand font-black uppercase tracking-[0.4em] mt-1">powered_by_my_world_africa</span>
               </div>
               <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400">© 2026 PDF Editor Kenya. Optimization Node Active.</p>
            </div>
         </div>
      </footer>
    </div>
  );
}
