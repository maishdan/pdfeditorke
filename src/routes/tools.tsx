import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  FileEdit,
  Merge,
  Split,
  Zap,
  FileSignature,
  Scan,
  Brain,
  Lock,
  Unlock,
  EyeOff,
  Scissors,
  RotateCw,
  Trash2,
  FileSearch,
  FileText,
  FileImage,
  Palette,
  ChevronRight,
  ShieldCheck,
  Globe,
  Home,
  Files
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/tools")({
  component: ToolsDirectory,
});

const TOOL_CATEGORIES = [
  {
    title: "Edit & Create",
    tools: [
      { name: "Edit PDF", desc: "Edit text, images, and shapes.", icon: FileEdit, route: "/edit-pdf" },
      { name: "Sign PDF", desc: "Add your digital signature.", icon: FileSignature, route: "/sign-pdf" },
      { name: "Image Studio", desc: "Neural image enhancement.", icon: Palette, route: "/image-editor-info" },
    ]
  },
  {
    title: "Organize",
    tools: [
      { name: "Merge PDF", desc: "Combine multiple files.", icon: Merge, route: "/merge-pdf" },
      { name: "Split PDF", desc: "Extract specific pages.", icon: Split, route: "/split-pdf" },
      { name: "Rotate PDF", desc: "Change page orientation.", icon: RotateCw, route: "/rotate-pdf" },
      { name: "Extract Pages", desc: "Harvest frames into new files.", icon: Scissors, route: "/extract-pdf-pages" },
      { name: "Delete Pages", desc: "Remove unwanted pages.", icon: Trash2, route: "/delete-pdf-pages" },
    ]
  },
  {
    title: "Optimize & Convert",
    tools: [
      { name: "Compress PDF", desc: "Reduce file size fast.", icon: Zap, route: "/compress-pdf" },
      { name: "PDF to Word", desc: "Convert PDF to editable doc.", icon: FileText, route: "/pdf-to-word" },
      { name: "Word to PDF", desc: "Convert Word to high-quality PDF.", icon: Files, route: "/word-to-pdf" },
      { name: "JPG to PDF", desc: "Convert images to PDF.", icon: FileImage, route: "/jpg-to-pdf" },
    ]
  },
  {
    title: "Security & Intelligence",
    tools: [
      { name: "Protect PDF", desc: "Add password encryption.", icon: Lock, route: "/protect-pdf" },
      { name: "Unlock PDF", desc: "Remove password security.", icon: Unlock, route: "/unlock-pdf" },
      { name: "Redact PDF", desc: "Hide sensitive information.", icon: EyeOff, route: "/redact-pdf" },
      { name: "Scan & OCR", desc: "Extract text from scans.", icon: Brain, route: "/ocr-pdf" },
      { name: "AI Career Hub", desc: "Generate CVs and Resumes.", icon: Palette, route: "/ai-career" },
    ]
  }
];

function ToolsDirectory() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-black relative overflow-hidden">
      <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />

      <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-xl">
         <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate({ to: "/" })}>
            <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
               <img src="/pdf editor.png" alt="Logo" className="h-10 w-auto" />
            </div>
            <div className="flex flex-col">
               <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">Document Suite</span>
            </div>
         </div>
         <div className="flex items-center gap-4 sm:gap-8">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => navigate({ to: "/" })}>
               <Home className="h-5 w-5" />
            </Button>
            <Button className="bg-brand text-white font-black rounded-none px-8 h-12 shadow-xl border-r-8 border-black uppercase tracking-widest text-xs" onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}>My Files</Button>
         </div>
      </header>

      <main className="relative z-10 pt-40 pb-32">
         <div className="max-w-7xl mx-auto px-6 text-center space-y-8 mb-24">
            <Badge className="bg-brand text-white font-black rounded-none px-6 py-1.5 uppercase tracking-[0.4em]">Repository_Directory</Badge>
            <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter text-slate-900 leading-none">
               FREE ONLINE <br />
               <span className="text-brand">PDF TOOLS</span>
            </h1>
            <p className="text-xl text-slate-500 font-black uppercase tracking-tight max-w-2xl mx-auto leading-relaxed border-y-2 border-slate-100 py-6">
               Everything you need to edit, organize, convert, and secure your PDF documents in one high-performance interface.
            </p>
         </div>

         <div className="max-w-7xl mx-auto px-6 grid gap-16">
            {TOOL_CATEGORIES.map((cat, idx) => (
               <section key={idx} className="space-y-10">
                  <div className="flex items-center gap-6">
                     <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-900 whitespace-nowrap">{cat.title}</h2>
                     <div className="h-[2px] flex-1 bg-slate-100" />
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                     {cat.tools.map((tool, tIdx) => (
                        <Card
                          key={tIdx}
                          className="p-8 rounded-none border-2 border-slate-100 hover:border-brand hover:bg-white transition-all cursor-pointer group relative overflow-hidden tech-corner tech-corner-tl"
                          onClick={() => navigate({ to: tool.route })}
                        >
                           <div className="scanline opacity-0 group-hover:opacity-10 transition-opacity" />
                           <tool.icon className="h-10 w-10 text-slate-200 group-hover:text-brand transition-colors mb-6" />
                           <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 mb-2">{tool.name}</h3>
                           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed group-hover:text-slate-600 transition-colors">{tool.desc}</p>
                           <div className="mt-8 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-[8px] font-black text-brand uppercase tracking-[0.3em]">Initialize</span>
                              <ChevronRight className="h-4 w-4 text-brand" />
                           </div>
                        </Card>
                     ))}
                  </div>
               </section>
            ))}
         </div>

         <section className="mt-32 max-w-5xl mx-auto px-6 text-center py-20 bg-slate-900 border-x-8 border-brand relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-20" />
            <div className="relative z-10 space-y-8">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Secure Processing Architecture</h2>
               <p className="text-slate-400 font-black uppercase text-sm tracking-widest max-w-2xl mx-auto">
                  All documents are processed locally in your browser cache. No data persistence on external servers. High-fidelity vector preservation guaranteed.
               </p>
               <div className="flex justify-center gap-10">
                  <div className="flex flex-col items-center gap-2">
                     <ShieldCheck className="h-8 w-8 text-brand" />
                     <span className="text-[8px] font-black text-white uppercase tracking-widest">End-to-End Privacy</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                     <Globe className="h-8 w-8 text-brand" />
                     <span className="text-[8px] font-black text-white uppercase tracking-widest">Global Standards</span>
                  </div>
               </div>
            </div>
         </section>
      </main>

      <footer className="bg-white border-t-8 border-slate-900 py-20">
         <div className="max-w-7xl mx-auto px-10 text-center">
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">© 2026 PDF Editor. All Rights Reserved.</span>
         </div>
      </footer>
    </div>
  );
}
