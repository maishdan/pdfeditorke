import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  ChevronRight,
  EyeOff,
  Lock,
  Home,
  ArrowRight,
  Database
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/privacy")({
  component: PrivacyPage,
});

function PrivacyPage() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Privacy Policy</span>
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
         <div className="max-w-4xl mx-auto px-6 space-y-16">
            <header className="border-b-4 border-slate-900 pb-8">
               <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-slate-900">Privacy Policy</h1>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-4">Effective Date: August 30, 2026</p>
            </header>

            <section className="space-y-12 leading-relaxed">
               <div className="space-y-6">
                  <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Data Architecture</Badge>
                  <h2 className="text-3xl font-black uppercase tracking-tight border-l-8 border-brand pl-8">1. Our Philosophy</h2>
                  <p className="text-sm text-slate-600 font-bold uppercase tracking-tight">
                     PDF Editor is built on a "Privacy First" and "Local First" philosophy. We believe that your documents are private and should remain under your control at all times.
                  </p>
               </div>

               <div className="grid gap-8">
                  {[
                     { t: "Personal Data", d: "We collect minimal personal data, such as your display name (stored locally) and email address if you choose to contact us or subscribe to our updates." },
                     { t: "Document Content", d: "Document contents are NOT stored on our servers for standard tools. All manipulation happens in your browser's local memory buffer." },
                     { t: "Cookies & Storage", d: "We use local storage to remember your settings and active workspace state. No tracking cookies are used for document analysis." },
                     { t: "Third Party Services", d: "Financial transactions are handled by M-Pesa. AI services use temporary encrypted buffers that are scrubbed immediately after use." }
                  ].map((item, i) => (
                     <Card key={i} className="p-10 rounded-none border-2 border-slate-100 shadow-lg tech-corner tech-corner-tl space-y-4">
                        <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-4">
                           <div className="h-2 w-2 bg-brand" /> {item.t}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed">{item.d}</p>
                     </Card>
                  ))}
               </div>

               <div className="bg-slate-900 p-12 text-white tech-corner tech-corner-br space-y-8">
                  <h2 className="text-3xl font-black uppercase tracking-tight">2. Information Security</h2>
                  <p className="text-sm text-slate-400 font-black uppercase tracking-widest leading-relaxed">
                     While we prioritize local processing, any data transmitted to our AI nodes is encrypted using industrial SSL/TLS protocols. We do not sell or share your personal data with third-party advertisers.
                  </p>
                  <div className="flex items-center gap-4 text-brand">
                     <Lock className="h-6 w-6" />
                     <span className="text-[10px] font-black uppercase tracking-[0.4em]">Secure_Tunnel_Active</span>
                  </div>
               </div>

               <div className="space-y-6">
                  <h2 className="text-3xl font-black uppercase tracking-tight border-l-8 border-brand pl-8">3. Contact Us</h2>
                  <p className="text-sm text-slate-600 font-bold uppercase tracking-tight">
                     If you have questions about this policy or how we handle your data, please contact our Data Protection Node.
                  </p>
                  <Button variant="outline" className="border-2 border-slate-900 rounded-none h-14 px-10 font-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/contact" })}>Contact Privacy Team</Button>
               </div>
            </section>
         </div>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Privacy Protocol Validated.</span>
      </footer>
    </div>
  );
}
