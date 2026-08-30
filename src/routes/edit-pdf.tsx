import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  FileEdit,
  ChevronRight,
  ShieldCheck,
  Type,
  ImageIcon,
  Shapes,
  PenTool,
  Home,
  ArrowRight,
  Zap,
  Globe,
  Smartphone,
  Laptop
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/edit-pdf")({
  component: EditPdfLanding,
});

function EditPdfLanding() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Document Hub</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex font-black uppercase tracking-widest text-[10px]" onClick={() => navigate({ to: "/tools" })}>All Tools</Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>Edit Now</Button>
         </div>
      </header>

      <main className="relative z-10 pt-20">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/tools" })}>PDF Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">Edit PDF</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-left">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Creative Node</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  EDIT PDF <br />
                  <span className="text-brand">ONLINE FREE</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  Add text, images, shapes, and annotations directly in your browser. Professional-grade document manipulation with zero software installation.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>
                     Start Editing
                  </Button>
                  <p className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-widest sm:ml-4">
                     <ShieldCheck className="h-4 w-4 text-emerald-500" /> Private Session Encrypted
                  </p>
               </div>
            </div>

            <div className="relative group">
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative tech-corner tech-corner-tl tech-corner-br bg-white">
                  <div className="scanline opacity-10"></div>
                  <div className="p-10 space-y-8">
                     <div className="h-4 bg-slate-900 w-1/3" />
                     <div className="h-32 border-2 border-brand border-dashed flex items-center justify-center relative">
                        <span className="text-[10px] font-black uppercase text-brand">Edit_Element_Active</span>
                        <div className="absolute -top-3 -left-3 h-6 w-6 bg-brand flex items-center justify-center text-white"><Type className="h-3 w-3" /></div>
                     </div>
                     <div className="space-y-3">
                        <div className="h-2 bg-slate-100 w-full" />
                        <div className="h-2 bg-slate-100 w-full" />
                        <div className="h-2 bg-slate-100 w-3/4" />
                     </div>
                     <div className="flex gap-4">
                        <div className="h-10 w-10 border-2 border-slate-900 flex items-center justify-center"><ImageIcon className="h-4 w-4" /></div>
                        <div className="h-10 w-10 border-2 border-slate-900 flex items-center justify-center"><Shapes className="h-4 w-4" /></div>
                        <div className="h-10 w-10 border-2 border-slate-900 flex items-center justify-center"><PenTool className="h-4 w-4" /></div>
                     </div>
                  </div>
               </Card>
            </div>
         </section>

         <section className="bg-slate-950 py-32 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10" />
            <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-20 border-b-8 border-brand inline-block px-6 pb-2">Editing Protocols</h2>
               <div className="grid md:grid-cols-3 gap-8 text-left">
                  {[
                     { title: "Text Integration", icon: Type, desc: "Insert new text blocks or edit existing content with full font-weight control." },
                     { title: "Visual Assets", icon: ImageIcon, desc: "Embed raster images (PNG, JPG) and vector graphics directly into document layers." },
                     { title: "Industrial Annotations", icon: PenTool, desc: "Highlight, underline, or strike-through critical data points with precision." }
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
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">How to Edit a PDF Online</h2>
               <div className="grid gap-12">
                  {[
                     { step: "01", title: "Document Ingress", desc: "Upload your PDF file to the secure editing workspace." },
                     { step: "02", title: "Interface Selection", desc: "Choose a tool from the sidebar: Text, Image, Shape, or Drawing." },
                     { step: "03", title: "Asset Manipulation", desc: "Click on the document to add content or select existing items to modify." },
                     { step: "04", title: "Final Commit", desc: "Export and download your finalized document instantly." }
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
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 mb-16 text-center">Frequently Asked Questions</h2>
               <Accordion type="single" collapsible className="space-y-4">
                  {[
                     { q: "Is the PDF Editor truly free?", a: "Yes. Our standard editing tools and neural features are available for free daily usage without registration." },
                     { q: "Can I edit existing text in the PDF?", a: "Yes, our engine allows you to select and modify text blocks if the document structure allows for vector manipulation." },
                     { q: "Will my file have a watermark?", a: "No. Free users get high-quality exports without intrusive watermarks." },
                     { q: "Is it safe to edit sensitive files?", a: "Absolutely. All processing occurs in your browser's local cache. Files are never stored on our servers." }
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
                     <span className="font-black text-xl tracking-tighter uppercase">PDF Editor</span>
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-relaxed">High-performance document manipulation and neural studio.</p>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-brand">Capabilities</h4>
                  <ul className="space-y-3 text-[10px] font-black uppercase tracking-widest text-slate-600">
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/edit-pdf" })}>Edit_PDF</li>
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/merge-pdf" })}>Merge_PDF</li>
                     <li className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/split-pdf" })}>Split_PDF</li>
                  </ul>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-brand">Legal</h4>
                  <ul className="space-y-3 text-[10px] font-black uppercase tracking-widest text-slate-600">
                     <li className="hover:text-brand cursor-pointer">Privacy_Policy</li>
                     <li className="hover:text-brand cursor-pointer">Terms_Of_State</li>
                  </ul>
               </div>
               <div className="space-y-6">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-brand">Transmission</h4>
                  <div className="flex gap-2">
                     <input className="flex h-10 w-full bg-white px-3 py-2 text-sm rounded-none border-2 border-slate-100 h-10 text-[9px] font-black uppercase" placeholder="SYSTEM_MAIL" />
                     <Button className="bg-slate-900 rounded-none h-10 w-10 p-0"><ArrowRight className="h-4 w-4" /></Button>
                  </div>
               </div>
            </div>
         </div>
      </footer>
    </div>
  );
}
