import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Unlock,
  ChevronRight,
  ShieldCheck,
  Key,
  UnlockIcon,
  Home,
  ArrowRight,
  Zap,
  Globe,
  Lock
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/unlock-pdf")({
  component: UnlockPdfLanding,
});

function UnlockPdfLanding() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Security Node</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button variant="ghost" className="hidden md:inline-flex font-black uppercase tracking-widest text-[10px]" onClick={() => navigate({ to: "/tools" })}>All Tools</Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>Unlock Now</Button>
         </div>
      </header>

      <main className="relative z-10 pt-40 pb-32">
         <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center gap-3 text-[10px] uppercase tracking-widest text-slate-400">
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/" })}>Home</span>
            <ChevronRight className="h-3 w-3" />
            <span className="hover:text-brand cursor-pointer" onClick={() => navigate({ to: "/tools" })}>PDF Tools</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-900">Unlock PDF</span>
         </nav>

         <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10 text-left">
               <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Access Protocol</Badge>
               <h1 className="text-7xl sm:text-8xl font-black tracking-tighter leading-[0.8] uppercase text-slate-900">
                  UNLOCK <br />
                  <span className="text-brand">PDF PASSWORDS</span>
               </h1>
               <p className="text-xl text-slate-600 leading-tight border-l-8 border-brand pl-8 uppercase tracking-tight">
                  Remove password security and encryption from your PDF documents instantly. Gain full access to locked documents with our high-speed decryption engine.
               </p>
               <div className="flex flex-col sm:flex-row gap-4">
                  <Button className="h-16 px-10 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-r-8 border-brand shadow-2xl" onClick={() => navigate({ to: "/", search: { view: "upload" } })}>
                     Select Locked PDF
                  </Button>
               </div>
            </div>

            <div className="relative group">
               <Card className="rounded-none border-4 border-slate-900 shadow-[30px_30px_0_0_rgba(220,38,38,1)] overflow-hidden relative bg-slate-900 p-16 text-center space-y-8">
                  <div className="scanline opacity-20"></div>
                  <div className="flex justify-center items-center gap-10">
                     <div className="h-16 w-16 border-2 border-slate-700 flex items-center justify-center text-slate-500 opacity-50">
                        <Lock className="h-8 w-8" />
                     </div>
                     <ArrowRight className="h-6 w-6 text-brand animate-pulse" />
                     <div className="h-20 w-20 border-4 border-brand rounded-full flex items-center justify-center bg-brand/5 shadow-[0_0_30px_rgba(220,38,38,0.3)]">
                        <Unlock className="h-10 w-10 text-brand" />
                     </div>
                  </div>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em]">Decryption_Node_Active</p>
               </Card>
            </div>
         </section>

         <section className="py-32 bg-slate-50 relative">
            <div className="max-w-4xl mx-auto px-6 space-y-12">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 text-center">How to Unlock a PDF</h2>
               <div className="grid gap-12">
                  {[
                     { step: "01", title: "Document Upload", desc: "Upload the password-protected PDF document into the decryption workspace." },
                     { step: "02", title: "Authentication", desc: "Enter the correct password for the document (if required for decryption)." },
                     { step: "03", title: "Execute Unlock", desc: "The engine removes the security layer and re-renders the document stream." },
                     { step: "04", title: "Unrestricted Download", desc: "Download your new PDF without any password or access restrictions." }
                  ].map((s, i) => (
                     <div key={i} className="flex gap-10 items-start text-left group">
                        <div className="text-5xl font-black text-slate-200 group-hover:text-brand/20 transition-colors">{s.step}</div>
                        <div className="pt-2">
                           <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 mb-2">{s.title}</h3>
                           <p className="text-sm font-black text-slate-500 uppercase tracking-widest">{s.desc}</p>
                        </div>
                     </div>
                  ))}
               </div>
            </div>
         </section>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Decryption Node Active.</span>
      </footer>
    </div>
  );
}
