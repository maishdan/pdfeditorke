import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  ChevronRight,
  Scale,
  Home,
  ArrowRight,
  Gavel
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Terms of Service</span>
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
               <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-slate-900">Terms of Service</h1>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-4">Last Updated: August 30, 2026</p>
            </header>

            <section className="space-y-12 leading-relaxed">
               <div className="space-y-6">
                  <Badge className="bg-brand text-white font-black rounded-none px-4 py-1 uppercase tracking-[0.3em]">Legal Framework</Badge>
                  <h2 className="text-3xl font-black uppercase tracking-tight border-l-8 border-brand pl-8">1. Acceptance of Terms</h2>
                  <p className="text-sm text-slate-600 font-bold uppercase tracking-tight">
                     By accessing or using PDF Editor, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use the platform.
                  </p>
               </div>

               <div className="grid gap-8">
                  {[
                     { t: "Acceptable Use", d: "You may not use our tools to process illegal material, violate intellectual property rights, or distribute malicious software." },
                     { t: "File Ownership", d: "You retain all rights to the files you upload. We do not claim ownership of any content processed through our platform." },
                     { t: "Service Availability", d: "While we strive for 99.9% uptime, we do not guarantee uninterrupted access to the platform or its tools." },
                     { t: "Disclaimer", d: "The platform is provided 'as is'. Users should verify the accuracy of documents converted or edited for critical legal or financial purposes." }
                  ].map((item, i) => (
                     <Card key={i} className="p-10 rounded-none border-2 border-slate-100 shadow-lg tech-corner tech-corner-br space-y-4">
                        <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-4">
                           <Scale className="h-5 w-5 text-brand" /> {item.t}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest leading-relaxed">{item.d}</p>
                     </Card>
                  ))}
               </div>

               <div className="bg-slate-950 p-12 text-white tech-corner tech-corner-tl space-y-8">
                  <h2 className="text-3xl font-black uppercase tracking-tight">2. Limitation of Liability</h2>
                  <p className="text-sm text-slate-400 font-black uppercase tracking-widest leading-relaxed">
                     To the maximum extent permitted by law, PDF Editor and its operators shall not be liable for any direct, indirect, incidental, or consequential damages resulting from the use of our services.
                  </p>
                  <div className="flex items-center gap-4 text-brand">
                     <Gavel className="h-6 w-6" />
                     <span className="text-[10px] font-black uppercase tracking-[0.4em]">Judicial_Governance_Active</span>
                  </div>
               </div>
            </section>
         </div>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Legal Framework Standardized.</span>
      </footer>
    </div>
  );
}
