import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  ChevronRight,
  Lock,
  Globe,
  Home,
  ArrowRight,
  Zap,
  ServerOff,
  EyeOff,
  FileLock2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/security")({
  component: SecurityPage,
});

function SecurityPage() {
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
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/tools" })}>Verify Tools</Button>
         </div>
      </header>

      <main className="relative z-10 pt-40 pb-32">
         <div className="max-w-7xl mx-auto px-6 space-y-24">
            <div className="text-center space-y-8">
               <Badge className="bg-brand text-white font-black rounded-none px-6 py-1.5 uppercase tracking-[0.4em]">Encryption_Standard_V2.0</Badge>
               <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                  SECURE <br />
                  <span className="text-brand">BY DESIGN</span>
               </h1>
               <p className="text-xl text-slate-500 font-black uppercase tracking-tight max-w-2xl mx-auto leading-relaxed border-y-2 border-slate-100 py-6">
                  Your privacy is our core architecture. We use industrial-grade encryption and local-first processing to ensure your sensitive data remains yours.
               </p>
            </div>

            <section className="grid gap-12">
               <div className="grid md:grid-cols-2 gap-12">
                  <Card className="p-12 rounded-none border-4 border-slate-900 shadow-[15px_15px_0_0_rgba(15,23,42,1)] tech-corner tech-corner-tl space-y-8">
                     <div className="h-16 w-16 border-2 border-brand flex items-center justify-center text-brand"><ServerOff className="h-8 w-8" /></div>
                     <h3 className="text-3xl font-black uppercase tracking-tight">Zero-Server Retention</h3>
                     <p className="text-sm text-slate-500 font-black uppercase tracking-widest leading-relaxed">
                        Most document manipulation (Merge, Split, Rotate, Edit) happens directly in your browser's RAM. We never see, touch, or store your document contents on our servers during these operations.
                     </p>
                  </Card>
                  <Card className="p-12 rounded-none border-4 border-slate-900 shadow-[15px_15px_0_0_rgba(220,38,38,1)] tech-corner tech-corner-br space-y-8 bg-slate-900 text-white">
                     <div className="h-16 w-16 border-2 border-brand flex items-center justify-center text-brand"><FileLock2 className="h-8 w-8" /></div>
                     <h3 className="text-3xl font-black uppercase tracking-tight">End-to-End Encryption</h3>
                     <p className="text-sm text-slate-400 font-black uppercase tracking-widest leading-relaxed">
                        For tools requiring AI synthesis, your files are transmitted via an encrypted SSL/TLS tunnel (AES-256) and are automatically scrubbed from our processing buffer upon task completion.
                     </p>
                  </Card>
               </div>
            </section>

            <section className="bg-slate-50 p-16 space-y-12 tech-corner tech-corner-tr border-2 border-slate-200">
               <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900">Safety Protocols</h2>
               <div className="grid md:grid-cols-3 gap-10">
                  {[
                     { t: "Browser Sandbox", i: Globe, d: "All editing scripts run within your browser's secure sandbox environment." },
                     { t: "Privacy First", i: EyeOff, d: "We do not track the content of your documents or the metadata of your files." },
                     { t: "Secure Payments", i: ShieldCheck, d: "Financial transactions are secured by direct M-Pesa API integration." }
                  ].map((p, i) => (
                     <div key={i} className="space-y-4">
                        <p.i className="h-8 w-8 text-brand" />
                        <h4 className="text-xl font-black uppercase tracking-tight">{p.t}</h4>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed">{p.d}</p>
                     </div>
                  ))}
               </div>
            </section>
         </div>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Military-Grade Encryption Active.</span>
      </footer>
    </div>
  );
}
