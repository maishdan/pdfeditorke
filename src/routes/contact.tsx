import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Phone,
  MessageSquare,
  Facebook,
  ChevronRight,
  Home,
  Send,
  Globe,
  MapPin,
  Zap
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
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
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Contact Node</span>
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
         <div className="max-w-7xl mx-auto px-6 space-y-24">
            <div className="text-center space-y-8">
               <Badge className="bg-brand text-white font-black rounded-none px-6 py-1.5 uppercase tracking-[0.4em]">Transmission_Link</Badge>
               <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                  GET IN <br />
                  <span className="text-brand">CONTACT</span>
               </h1>
               <p className="text-xl text-slate-500 font-black uppercase tracking-tight max-w-2xl mx-auto leading-relaxed border-y-2 border-slate-100 py-6">
                  Have a technical question or feature request? Our support team is ready to assist with your document workflow.
               </p>
            </div>

            <section className="grid lg:grid-cols-2 gap-20">
               <div className="space-y-12">
                  <div className="grid gap-6">
                     {[
                        { t: "Direct Mail", i: Mail, v: "support@myworldafrica.com", c: "text-blue-500" },
                        { t: "Voice Node", i: Phone, v: "+254 701 460 110", c: "text-emerald-500" },
                        { t: "Global HQ", i: MapPin, v: "Nairobi, Kenya", c: "text-brand" },
                     ].map((item, i) => (
                        <Card key={i} className="p-8 rounded-none border-2 border-slate-100 hover:border-brand transition-all group flex items-center gap-6">
                           <div className={cn("h-12 w-12 bg-slate-900 flex items-center justify-center text-white group-hover:bg-brand transition-colors")}>
                              <item.i className="h-6 w-6" />
                           </div>
                           <div>
                              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{item.t}</h4>
                              <p className="text-lg font-black uppercase tracking-tight text-slate-900">{item.v}</p>
                           </div>
                        </Card>
                     ))}
                  </div>

                  <div className="flex gap-4">
                     <Button className="flex-1 bg-[#1877F2] text-white rounded-none h-14 font-black uppercase tracking-widest text-xs gap-3">
                        <Facebook className="h-5 w-5 fill-current" /> Facebook
                     </Button>
                     <Button className="flex-1 bg-emerald-500 text-white rounded-none h-14 font-black uppercase tracking-widest text-xs gap-3">
                        <MessageSquare className="h-5 w-5 fill-current" /> WhatsApp
                     </Button>
                  </div>
               </div>

               <Card className="p-12 rounded-none border-4 border-slate-900 shadow-[20px_20px_0_0_rgba(220,38,38,1)] tech-corner tech-corner-tl space-y-8 bg-white">
                  <div className="space-y-6">
                     <h3 className="text-3xl font-black uppercase tracking-tighter">Secure Message</h3>
                     <div className="grid gap-4">
                        <input className="flex h-12 w-full bg-slate-50 border-2 border-slate-100 px-4 py-2 text-xs font-black uppercase focus:border-brand outline-none" placeholder="FULL_NAME" />
                        <input className="flex h-12 w-full bg-slate-50 border-2 border-slate-100 px-4 py-2 text-xs font-black uppercase focus:border-brand outline-none" placeholder="EMAIL_ADDRESS" />
                        <textarea className="flex min-h-[150px] w-full bg-slate-50 border-2 border-slate-100 px-4 py-4 text-xs font-black uppercase focus:border-brand outline-none resize-none" placeholder="YOUR_MESSAGE_DIRECTIVE" />
                     </div>
                     <Button className="w-full bg-brand text-white font-black rounded-none h-16 uppercase tracking-widest border-r-8 border-black shadow-xl group">
                        Execute Transmission <Send className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                     </Button>
                  </div>
               </Card>
            </section>
         </div>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20 text-center">
         <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. Communication Protocols Active.</span>
      </footer>
    </div>
  );
}
