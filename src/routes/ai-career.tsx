import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  FileText,
  FileSignature,
  Brain,
  Plus,
  Check,
  Download,
  Home,
  Files,
  Loader2,
  X,
  Plus as PlusIcon,
  ChevronRight,
  Camera,
  User,
  Layout,
  Type,
  Briefcase,
  GraduationCap,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/ai-career")({
  component: AiCareerSuite,
});

function AiCareerSuite() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("resume");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState<string | null>(null);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedDoc("composition_ready");
      toast.success("AI Synthesis Complete: Document generated.");
    }, 3000);
  };

  return (
    <div className="flex h-screen w-full flex-col bg-[#05070a] text-slate-200 font-black relative overflow-hidden">
      <div className="fixed inset-0 tech-grid opacity-10 pointer-events-none" />

      <header className="flex h-16 w-full items-center justify-between border-b-2 border-slate-900 bg-slate-900/90 backdrop-blur-xl px-6 z-50 shadow-2xl relative">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={() => navigate({ to: "/" })}>
            <Home className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white" onClick={() => navigate({ to: "/", search: { view: "dashboard" } })}>
            <Files className="h-5 w-5" />
          </Button>
          <Separator orientation="vertical" className="h-6 bg-slate-800" />
          <div className="flex flex-col">
            <span className="text-lg font-black tracking-tighter leading-none uppercase">CAREER <span className="text-brand">STUDIO</span></span>
            <span className="text-[8px] text-slate-500 uppercase tracking-widest mt-1">AI Document Synthesis</span>
          </div>
        </div>
        <Button
          className="bg-brand hover:bg-black text-white font-black rounded-none px-8 h-10 border-r-4 border-black uppercase tracking-widest text-xs shadow-xl"
          onClick={handleGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Execute_Synthesis
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
         {/* Input Panel */}
         <aside className="w-96 border-r-2 border-slate-900 bg-[#0a0c14] flex flex-col z-40 relative">
            <div className="scanline opacity-10"></div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
               <TabsList className="w-full h-14 bg-black rounded-none border-b-2 border-slate-800 p-0">
                  <TabsTrigger value="resume" className="flex-1 h-full rounded-none data-[state=active]:bg-brand data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest">Resume</TabsTrigger>
                  <TabsTrigger value="cover" className="flex-1 h-full rounded-none data-[state=active]:bg-brand data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest">Cover</TabsTrigger>
                  <TabsTrigger value="report" className="flex-1 h-full rounded-none data-[state=active]:bg-brand data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest">Report</TabsTrigger>
               </TabsList>

               <ScrollArea className="flex-1 p-8">
                  <TabsContent value="resume" className="space-y-8 mt-0 animate-in slide-in-from-left-4">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand border-l-4 border-brand pl-4">Personal_Node</h4>
                        <div className="grid gap-4">
                           <div className="space-y-2">
                              <Label className="text-[9px] uppercase text-slate-500">Professional_Photo</Label>
                              <div className="h-32 w-full border-2 border-dashed border-slate-800 bg-black/40 flex flex-col items-center justify-center gap-2 group cursor-pointer hover:border-brand transition-all">
                                 <Camera className="h-6 w-6 text-slate-700 group-hover:text-brand" />
                                 <span className="text-[8px] text-slate-600 uppercase font-black">Upload_Raster</span>
                              </div>
                           </div>
                           <div className="space-y-2">
                              <Label className="text-[9px] uppercase text-slate-500">Full_Identity</Label>
                              <Input placeholder="Enter Name" className="h-10 bg-black border-2 border-slate-800 rounded-none text-xs font-black uppercase" />
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand border-l-4 border-brand pl-4">Experience_Matrix</h4>
                        <Textarea placeholder="Paste experience bullet points..." className="min-h-[200px] bg-black border-2 border-slate-800 rounded-none text-xs font-black uppercase resize-none p-4" />
                     </div>
                  </TabsContent>

                  <TabsContent value="cover" className="space-y-8 mt-0 animate-in slide-in-from-left-4">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand border-l-4 border-brand pl-4">Target_Parameters</h4>
                        <Input placeholder="Job Title" className="h-10 bg-black border-2 border-slate-800 rounded-none text-xs font-black uppercase" />
                        <Textarea placeholder="Paste Job Description..." className="min-h-[300px] bg-black border-2 border-slate-800 rounded-none text-xs font-black uppercase resize-none p-4" />
                     </div>
                  </TabsContent>

                  <TabsContent value="report" className="space-y-8 mt-0 animate-in slide-in-from-left-4">
                     <div className="space-y-6">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand border-l-4 border-brand pl-4">Report_Directives</h4>
                        <Input placeholder="Report Subject" className="h-10 bg-black border-2 border-slate-800 rounded-none text-xs font-black uppercase" />
                        <Textarea placeholder="Paste raw data or notes..." className="min-h-[300px] bg-black border-2 border-slate-800 rounded-none text-xs font-black uppercase resize-none p-4" />
                     </div>
                  </TabsContent>
               </ScrollArea>
            </Tabs>

            <div className="p-8 border-t-2 border-slate-900 bg-black/40">
               <div className="flex items-center gap-3 text-brand animate-pulse">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-[0.3em]">SECURE_SYNTHESIS_ACTIVE</span>
               </div>
            </div>
         </aside>

         {/* Preview Area */}
         <main className="flex-1 overflow-auto bg-slate-950 p-12 relative flex flex-col items-center">
            <div className="absolute inset-0 tech-grid opacity-5 pointer-events-none" />

            {!generatedDoc ? (
               <div className="max-w-xl w-full my-auto border-4 border-dashed border-slate-900 bg-slate-900/10 p-32 text-center tech-corner tech-corner-tl tech-corner-br shadow-2xl relative">
                  <div className="scanline opacity-10"></div>
                  <div className="h-24 w-24 bg-black border-4 border-slate-800 flex items-center justify-center mx-auto mb-8 text-slate-700">
                    <Brain className="h-10 w-10" />
                  </div>
                  <h2 className="text-4xl font-black uppercase tracking-tighter mb-4 text-white">Awaiting Input</h2>
                  <p className="text-slate-600 font-bold uppercase tracking-[0.4em] text-[10px]">Populate parameters and execute synthesis</p>
               </div>
            ) : (
               <div className="w-full max-w-4xl space-y-12 animate-in zoom-in-95 duration-500 relative z-10">
                  <div className="flex items-center justify-between">
                     <Badge className="bg-brand text-white font-black rounded-none px-6 py-1.5 uppercase tracking-widest text-[10px]">Synthesis_Output_V1.0</Badge>
                     <Button className="bg-white text-black hover:bg-brand hover:text-white font-black rounded-none px-8 border-r-8 border-slate-900 shadow-2xl uppercase tracking-widest text-xs transition-all">
                        <Download className="mr-3 h-5 w-5" /> Download_PDF
                     </Button>
                  </div>

                  <Card className="rounded-none border-4 border-slate-900 bg-white shadow-[30px_30px_0_0_rgba(0,0,0,0.5)] overflow-hidden p-16 font-black text-slate-900 relative">
                     <div className="scanline opacity-[0.03]"></div>
                     {activeTab === "resume" ? (
                        <div className="space-y-10">
                           <div className="flex justify-between items-start border-b-8 border-slate-900 pb-10">
                              <div className="space-y-2">
                                 <h1 className="text-6xl uppercase tracking-tighter">IDENT_NAME</h1>
                                 <p className="text-sm tracking-[0.5em] text-slate-500 uppercase">PROFESSIONAL_MODULE</p>
                              </div>
                              <div className="h-32 w-32 border-4 border-slate-900 bg-slate-100" />
                           </div>
                           <div className="grid grid-cols-3 gap-10">
                              <div className="col-span-1 space-y-8">
                                 <section className="space-y-4">
                                    <h3 className="text-xs uppercase tracking-[0.4em] border-b-2 border-slate-900 pb-1">Contact</h3>
                                    <p className="text-[10px] uppercase">Node_Mail</p>
                                    <p className="text-[10px] uppercase">Node_Phone</p>
                                 </section>
                                 <section className="space-y-4">
                                    <h3 className="text-xs uppercase tracking-[0.4em] border-b-2 border-slate-900 pb-1">Skills</h3>
                                    <div className="flex flex-wrap gap-2">
                                       {[1,2,3,4].map(i => <Badge key={i} className="bg-slate-900 text-white rounded-none text-[8px]">SKILL_{i}</Badge>)}
                                    </div>
                                 </section>
                              </div>
                              <div className="col-span-2 space-y-8">
                                 <section className="space-y-4">
                                    <h3 className="text-xs uppercase tracking-[0.4em] border-b-2 border-slate-900 pb-1">Experience</h3>
                                    <div className="space-y-6">
                                       {[1,2].map(i => (
                                          <div key={i} className="space-y-2">
                                             <div className="flex justify-between text-[11px] uppercase"><span>Position_Title</span> <span>2024-PRESENT</span></div>
                                             <p className="text-[9px] text-slate-500 leading-relaxed uppercase">Neural synthesis of complex document structures and data decimation protocols...</p>
                                          </div>
                                       ))}
                                    </div>
                                 </section>
                              </div>
                           </div>
                        </div>
                     ) : (
                        <div className="space-y-10">
                           <div className="border-b-4 border-slate-900 pb-6">
                              <p className="text-[10px] uppercase tracking-widest text-slate-400">Official_Communication</p>
                           </div>
                           <div className="space-y-6">
                              <p className="text-xs uppercase tracking-widest text-slate-600">Subject: SYNTHESIZED_PROTOCOL_{activeTab.toUpperCase()}</p>
                              <div className="space-y-4">
                                 <div className="h-4 bg-slate-100 w-full" />
                                 <div className="h-4 bg-slate-100 w-full" />
                                 <div className="h-4 bg-slate-100 w-3/4" />
                                 <div className="h-4 bg-slate-100 w-full" />
                                 <div className="h-4 bg-slate-100 w-1/2 mt-10" />
                              </div>
                           </div>
                        </div>
                     )}
                  </Card>
               </div>
            )}
         </main>
      </div>

      <footer className="h-12 border-t-4 border-slate-950 bg-black/90 backdrop-blur flex items-center justify-between px-10 text-[10px] text-slate-600 uppercase tracking-[0.4em] font-black relative overflow-hidden">
         <div className="scanline opacity-5"></div>
         <div className="flex items-center gap-12 relative z-10">
            <span className="flex items-center gap-4"><div className="h-2.5 w-2.5 bg-brand animate-pulse" /> Synthesis_Status: Validated</span>
            <span className="text-slate-800 border-l border-slate-900 pl-12">Model: Luma_GPT_V4</span>
         </div>
         <span className="text-slate-900 font-black tracking-[1em]">©2026_MY_WORLD_AFRICA</span>
      </footer>
    </div>
  );
}

const Separator = ({ orientation = "horizontal", className = "" }) => (
  <div className={cn("bg-slate-800", orientation === "vertical" ? "w-[1px] h-full" : "h-[1px] w-full", className)} />
);
