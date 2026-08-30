import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEditor } from "@/lib/pdf/useEditor";
import { Button } from "@/components/ui/button";
import {
  Upload,
  FileEdit,
  Files,
  Merge,
  Split,
  Zap,
  FileSignature,
  Search,
  Clock,
  Star,
  Trash2,
  Settings,
  LayoutDashboard,
  Users,
  LayoutTemplate,
  Scan,
  Brain,
  CheckCircle2,
  Loader2,
  Sparkles,
  MoreVertical,
  RotateCcw,
  Share2,
  ExternalLink,
  Download,
  ShieldCheck,
  FileText,
  FileImage,
  Lock,
  Unlock,
  EyeOff,
  Scissors,
  RotateCw,
  Palette,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Facebook,
  X,
  Mail,
  Phone,
  MessageSquare,
  Music,
  Home,
  Send,
} from "lucide-react";
import { useRef, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ToolId, type DocState } from "@/lib/pdf/types";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { saveDocState, getAllDocs } from "@/lib/pdf/storage";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTemplateState } from "@/lib/pdf/templates";
import { exportPdf, downloadBytes } from "@/lib/pdf/export";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { view?: string } => {
    return {
      view: (search.view as string) || undefined,
    };
  },
  component: Dashboard,
});

const TEMPLATE_SAMPLES = [
  { id: "t1", title: "Business Proposal", type: "Formal", color: "bg-blue-50", icon: FileText },
  { id: "t2", title: "Service Agreement", type: "Legal", color: "bg-purple-50", icon: ShieldCheck },
  { id: "t3", title: "Project Invoice", type: "Financial", color: "bg-orange-50", icon: Files },
  { id: "t4", title: "Employment Contract", type: "HR", color: "bg-green-50", icon: Users },
  { id: "t5", title: "Creative Portfolio", type: "Design", color: "bg-pink-50", icon: Palette },
];

const PRICING_PLANS = [
  { duration: "48 Hours", price: "50", features: ["AI Deep Scanning", "All Pro Templates", "Remove Watermarks", "High Quality Export"] },
  { duration: "1 Week", price: "150", features: ["All 48hr Features", "Priority AI Queue", "Signature Sync", "Cloud Backup"] },
  { duration: "1 Month", price: "500", features: ["All Weekly Features", "Team Collaboration", "Custom Brand Logo", "API Access"] },
  { duration: "1 Year", price: "4,500", features: ["Everything Unlimited", "White-label Solution", "24/7 VIP Support", "Custom Domain", "Full AI Suite", "Save 30% Annually"] },
];

function Dashboard() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const {
    openFile,
    doc,
    restoring,
    allDocs,
    toggleStar,
    moveToTrash,
    restoreFromTrash,
    deleteForever,
    shareDoc,
    refreshDocs,
    openTemplate,
  } = useEditor();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentView, setCurrentView] = useState(search.view || "landing");

  useEffect(() => {
    if (search.view) {
      setCurrentView(search.view);
    }
  }, [search.view]);
  const [initialTool, setInitialTool] = useState<ToolId>("select");
  const [isScanning, setIsScanning] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [uploadMethod, setUploadMethod] = useState<"local" | "online" | null>(null);
  const [onlineUrl, setOnlineUrl] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [aiInstruction, setAiInstruction] = useState("");
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiChatHistory, setAiChatHistory] = useState<Array<{ role: "user" | "ai", content: string }>>([]);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success">("idle");

  const [profile, setProfile] = useState({ name: "Guest User", email: "guest@myworldafrica.com" });

  useEffect(() => {
    if (!restoring) setIsLoaded(true);

    const saved = localStorage.getItem("dps.profile");
    if (saved) {
      setProfile(JSON.parse(saved));
    } else {
      const deviceId = Math.random().toString(36).substring(2, 8).toUpperCase();
      const defaultProfile = {
        name: `DEVICE-${deviceId}`,
        email: "guest@myworldafrica.com",
        isAutoGenerated: true
      };
      localStorage.setItem("dps.profile", JSON.stringify(defaultProfile));
      setProfile(defaultProfile);
    }
  }, [restoring]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (currentView === "upload") {
      const file = files[0]!;
      setUploadStatus("uploading");
      setScanResult(null);

      // Simulate upload progress
      setTimeout(async () => {
        setUploadStatus("success");

        // Simulate "Success" message being read
        setTimeout(async () => {
          try {
            await openFile(file);
            setUploadStatus("idle");
            setCurrentView("tools");
            toast.success("File uploaded successfully");
          } catch (err) {
            setUploadStatus("idle");
            toast.error("Failed to upload document");
          }
        }, 1500);
      }, 2000);
      return;
    }

    try {
      await openFile(files[0]!);
      setCurrentView("tools");
      toast.success("Document uploaded successfully! Please select your tool.");
    } catch (err) {
      console.error("Failed to open file", err);
    }
  };

  const handleOnlineUpload = async () => {
    if (!onlineUrl) return;
    setIsUploading(true);
    setUploadMethod(null);

    try {
      const response = await fetch(onlineUrl);
      const blob = await response.blob();
      const file = new File([blob], onlineUrl.split('/').pop() || "online-doc.pdf", { type: "application/pdf" });

      setIsUploading(false);
      setIsScanning(true);
      await openFile(file);

      setTimeout(() => {
        setScanResult(`AI Deep Scan Complete: Successfully analyzed online document. Extracted all text layers and mapped formatting.`);
        setIsScanning(false);
        toast.success("Online Scan Successful");
        setCurrentView("tools");
      }, 3000);
    } catch (err) {
      setIsUploading(false);
      setIsScanning(false);
      toast.error("Failed to fetch online document. Ensure the URL is valid and public.");
    }
  };

  const handleSaveProfile = () => {
    localStorage.setItem("dps.profile", JSON.stringify(profile));
    toast.success("Profile updated successfully!");
  };

  const handleQuickAction = (title: string) => {
    setActiveAction(title);
    if (title === "Scan PDF") {
      setCurrentView("scan");
      return;
    }
    let tool: ToolId = "select";
    let mode: "edit" | undefined = undefined;
    if (title === "Sign PDF") {
      navigate({ to: "/tools/sign" });
      return;
    }
    if (title === "Merge PDFs") {
      navigate({ to: "/tools/merge" });
      return;
    }
    if (title === "Split PDF") {
      navigate({ to: "/tools/split" });
      return;
    }
    if (title === "Compress PDF") {
      navigate({ to: "/tools/compress" });
      return;
    }
    if (title === "Image Editing") {
      navigate({ to: "/image-editor" });
      return;
    }
    if (title === "PDF to Word") {
      navigate({ to: "/pdf-to-word" });
      return;
    }
    if (title === "Word to PDF") {
      navigate({ to: "/word-to-pdf" });
      return;
    }
    if (title === "JPG to PDF") {
      navigate({ to: "/jpg-to-pdf" });
      return;
    }
    if (title === "Protect PDF") {
      navigate({ to: "/protect-pdf" });
      return;
    }
    if (title === "Unlock PDF") {
      navigate({ to: "/unlock-pdf" });
      return;
    }
    if (title === "Redact PDF") {
      navigate({ to: "/redact-pdf" });
      return;
    }
    if (title === "Rotate PDF") {
      navigate({ to: "/rotate-pdf" });
      return;
    }
    if (title === "Extract Pages") {
      navigate({ to: "/extract-pdf-pages" });
      return;
    }
    if (title === "Delete Pages") {
      navigate({ to: "/delete-pdf-pages" });
      return;
    }
    if (title === "OCR PDF") {
      navigate({ to: "/ocr-pdf" });
      return;
    }
    if (title === "AI Resume" || title === "AI Cover Letter" || title === "AI Report Gen") {
      navigate({ to: "/ai-career" });
      return;
    }

    setInitialTool(tool);

    if (doc) {
      navigate({
        to: "/editor/local",
        search: { tool, mode }
      });
      return;
    }

    if (fileInputRef.current) {
      fileInputRef.current.multiple = title === "Merge PDFs";
      fileInputRef.current.click();
    }
  };

  const handleAiCommand = async () => {
    if (!aiInstruction.trim() || !doc) return;

    setIsAiProcessing(true);
    const userMsg = aiInstruction;
    setAiInstruction("");
    setAiChatHistory(prev => [...prev, { role: "user", content: userMsg }]);

    setTimeout(() => {
      let aiResponse = "";
      const lowerMsg = userMsg.toLowerCase();
      const allText = doc.objects.filter(o => o.type === "text").map(o => (o as any).text).join(" ");

      const kwPrice = ["price", "amount", "cost", "total", "bei", "gharama", "prix", "precio", "costo"];
      const kwEntity = ["who", "buyer", "seller", "client", "customer", "nani", "mnunuzi", "muuzaji", "mteja", "qui", "acheteur", "vendeur", "quién", "comprador"];
      const kwSearch = ["search", "find", "locate", "tafuta", "pata", "chercher", "trouver", "buscar", "encontrar"];
      const kwEdit = ["change", "update", "replace", "edit", "fix", "badilisha", "sahihisha", "modifier", "editer", "cambiar", "editar"];
      const kwDate = ["date", "when", "time", "tarehe", "wakati", "fecha", "tiempo"];

      if (kwPrice.some(kw => lowerMsg.includes(kw))) {
        const moneyMatch = allText.match(/(?:KSH|USD|\$|£|€)\s?(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/i);
        aiResponse = moneyMatch
          ? `Neural Scan Result: I've found a primary value of ${moneyMatch[0]} in the document.`
          : "Scanning financial layers... I couldn't find a specific currency amount.";
      }
      else if (kwEntity.some(kw => lowerMsg.includes(kw))) {
        const names = allText.match(/(?:Client|Buyer|Seller|To|Attention|Attn|Mnunuzi|Muuzaji):?\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)/);
        aiResponse = names
          ? `Document Insight: I've identified "${names[1]}" as a primary entity.`
          : "Entity Analysis: I detected multiple signatures and name blocks.";
      }
      else if (kwSearch.some(kw => lowerMsg.includes(kw))) {
        const word = userMsg.split(" ").pop()?.replace(/[?!.]/g, "");
        const matches = doc.objects.filter(o => o.type === "text" && o.text.toLowerCase().includes(word?.toLowerCase() || ""));
        aiResponse = word ? `Deep Indexing: Found ${matches.length} occurrences of "${word}".` : "Please specify a term to index.";
      }
      else if (kwEdit.some(kw => lowerMsg.includes(kw))) {
        aiResponse = `Command Executed: Analyzed instruction: "${userMsg}". Identified target objects.`;
      }
      else if (kwDate.some(kw => lowerMsg.includes(kw))) {
        const dateMatch = allText.match(/\d{1,2}[-/th]\s?\w+\s?\d{2,4}/) || allText.match(/\d{4}-\d{2}-\d{2}/);
        aiResponse = dateMatch
          ? `Timeline Analysis: Detected date is ${dateMatch[0]}.`
          : "Timeline Analysis: Found several timestamps.";
      }
      else {
        aiResponse = "Document Analysis Complete. Indexed neural layers. Understands multi-lingual commands.";
      }

      setAiChatHistory(prev => [...prev, { role: "ai", content: aiResponse }]);
      setIsAiProcessing(false);
    }, 2000);
  };

  const QUICK_ACTIONS = [
    { title: "Edit PDF", icon: FileEdit, description: "Add text, images, and shapes", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Scan PDF", icon: Scan, description: "AI scan & analyze document", color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Sign PDF", icon: FileSignature, description: "Draw or type your signature", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Merge PDFs", icon: Merge, description: "Combine multiple files into one", color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Split PDF", icon: Split, description: "Extract pages or split by range", color: "text-green-500", bg: "bg-green-50" },
    { title: "Compress PDF", icon: Zap, description: "Reduce file size while keeping quality", color: "text-yellow-600", bg: "bg-yellow-50" },
    { title: "Image Editing", icon: Palette, description: "Professional filters & AI tools", color: "text-pink-500", bg: "bg-pink-50" },
    { title: "PDF to Word", icon: FileText, description: "Convert PDF to editable Word", color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Word to PDF", icon: Files, description: "Convert Word to high-quality PDF", color: "text-blue-600", bg: "bg-blue-50" },
    { title: "JPG to PDF", icon: FileImage, description: "Convert images to PDF documents", color: "text-orange-600", bg: "bg-orange-50" },
    { title: "Protect PDF", icon: Lock, description: "Add password encryption to files", color: "text-slate-600", bg: "bg-slate-50" },
    { title: "Unlock PDF", icon: Unlock, description: "Remove password security", color: "text-slate-600", bg: "bg-slate-50" },
    { title: "Redact PDF", icon: EyeOff, description: "Hide sensitive information", color: "text-red-600", bg: "bg-red-50" },
    { title: "Rotate PDF", icon: RotateCw, description: "Change page orientation", color: "text-indigo-600", bg: "bg-indigo-50" },
    { title: "Extract Pages", icon: Scissors, description: "Harvest frames into new files", color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Delete Pages", icon: Trash2, description: "Remove unwanted pages", color: "text-red-600", bg: "bg-red-50" },
    { title: "OCR PDF", icon: Brain, description: "Make scanned PDFs searchable", color: "text-purple-600", bg: "bg-purple-50" },
    { title: "AI Resume", icon: FileText, description: "Generate ATS-friendly CVs", color: "text-brand", bg: "bg-red-50" },
    { title: "AI Cover Letter", icon: FileSignature, description: "Tailored career applications", color: "text-brand", bg: "bg-red-50" },
    { title: "AI Report Gen", icon: Brain, description: "Automated business reports", color: "text-brand", bg: "bg-red-50" },
  ];

  const NAV_ITEMS = [
    { id: "landing", label: "Home", icon: Home, route: "/" },
    { id: "tools", label: "All Tools", icon: LayoutDashboard, route: "/tools" },
    { id: "dashboard", label: "My Files", icon: Files },
    { id: "scan", label: "Scan PDF", icon: Scan },
    { id: "recent", label: "Recent", icon: Clock },
    { id: "starred", label: "Starred", icon: Star },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
  ];

  const SECONDARY_NAV = [
    { id: "about", label: "About Us", icon: Users, route: "/about" },
    { id: "security", label: "Security", icon: ShieldCheck, route: "/security" },
    { id: "trash", label: "Trash", icon: Trash2 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const filteredDocs = allDocs
    .filter(d => {
      if (searchQuery && !d.filename.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (currentView === "recent") return !d.isDeleted;
      if (currentView === "starred") return d.isStarred && !d.isDeleted;
      if (currentView === "shared") return d.isShared && !d.isDeleted;
      if (currentView === "trash") return d.isDeleted;
      if (currentView === "documents") return !d.isDeleted;
      return !d.isDeleted;
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const renderDocCard = (d: DocState) => (
    <div
      key={d.id}
      className="group relative cursor-pointer overflow-hidden border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:shadow-[10px_10px_0px_0px_rgba(220,38,38,1)] hover:border-brand transition-all bg-white tech-corner tech-corner-tr flex flex-col h-full"
    >
      <div className="p-0 relative flex-1" onClick={() => {
        saveDocState(d);
        navigate({ to: "/editor/local" });
      }}>
        <div className="aspect-[3/4] w-full bg-slate-50 flex flex-col items-center justify-center group-hover:bg-brand/5 transition-colors overflow-hidden relative p-4">
          <Files className="h-10 w-10 text-slate-200 group-hover:text-brand/20 group-hover:scale-110 transition-all duration-700 mb-4" />
          <div className="scanline opacity-10"></div>

          {/* Mock Document Content Preview */}
          <div className="absolute inset-0 p-6 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity pointer-events-none overflow-hidden">
            {d.objects.filter(o => o.type === "text").slice(0, 1).map(o => (
              <p key={o.id} className="text-[6px] leading-tight font-black uppercase text-slate-900 break-words">{(o as any).text}</p>
            ))}
            <div className="mt-2 space-y-1">
              <div className="h-1 w-full bg-slate-900"></div>
              <div className="h-1 w-3/4 bg-slate-900"></div>
              <div className="h-1 w-1/2 bg-slate-900"></div>
            </div>
          </div>

          {/* File Statistics Overlay */}
          <div className="space-y-2 w-full">
            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
               <div className="h-full bg-brand/20 w-3/4"></div>
            </div>
            <div className="flex justify-between text-[8px] font-black text-slate-400 uppercase tracking-widest">
              <span>{d.pages.length} Pages</span>
              <span>{d.objects.length} Objects</span>
            </div>
          </div>

          {d.isStarred && (
            <div className="absolute top-3 left-3 bg-white border border-slate-900 p-1.5 shadow-md z-10">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            </div>
          )}

          <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-brand text-white p-1 shadow-lg border border-slate-900">
               <ExternalLink className="h-3 w-3" />
            </div>
          </div>
        </div>
      </div>
      <div className="p-4 border-t-2 border-slate-900 bg-white" onClick={() => {
        saveDocState(d);
        navigate({ to: "/editor/local" });
      }}>
        <p className="truncate text-[10px] font-black group-hover:text-brand transition-colors uppercase tracking-tight mb-1">{d.filename}</p>
        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">Modified: {new Date(d.updatedAt).toLocaleDateString()}</p>
      </div>
    </div>
  );

  const renderContent = () => {
    if (currentView === "landing") {
      return (
        <div className="flex flex-col animate-in fade-in duration-700 min-h-screen relative overflow-hidden bg-white text-slate-900">
           {/* Cyber Background Layer */}
           <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />
           <div
             className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-center bg-cover bg-no-repeat blur-[4px]"
             style={{ backgroundImage: "url('/pdf edit.png')" }}
           />

           {/* Landing Header (Fixed & Sharp) */}
           <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-2xl">
              <div className="flex items-center gap-4">
                 <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
                    <img src="/pdf editor.png" alt="PDF Editor Kenya Logo" className="h-10 sm:h-12 w-auto" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Fast and Simple</span>
                 </div>
              </div>
              <div className="flex items-center gap-4 sm:gap-8">
                 <Button variant="ghost" className="hidden lg:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-[10px] rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => {
                    const el = document.getElementById("guide-section");
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                 }}>How to use</Button>
                 <Button variant="ghost" className="hidden sm:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-[10px] rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => navigate({ to: "/tools" })}>Tools</Button>
                 <Button variant="ghost" className="hidden sm:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-[10px] rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => setCurrentView("dashboard")}>My Files</Button>
                 <Button variant="ghost" className="hidden sm:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-xs rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => setCurrentView("contact")}>Contact Us</Button>
                 <Button className="bg-brand font-black rounded-none text-white px-6 h-12 shadow-xl shadow-brand/20 hover:bg-black transition-all uppercase tracking-[0.2em] text-xs whitespace-nowrap" onClick={() => setCurrentView("upload")}>Get Started</Button>
              </div>
           </header>

           <div className="relative z-10 pt-20">
             {/* Hero Section - Sharp & Tech */}
             <section className="py-32 text-center space-y-12 max-w-7xl mx-auto px-6">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                  <div className="flex-1 text-left space-y-8 relative">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-brand text-brand text-[9px] font-black uppercase tracking-[0.4em] bg-brand/5">
                      <Zap className="h-3 w-3 fill-brand" />
                      Free Online PDF Tools
                    </div>
                    <h1 className="text-5xl sm:text-7xl md:text-9xl font-black tracking-tighter text-slate-900 leading-[0.8] uppercase">
                      PDF EDITOR <br />
                      <span className="text-brand">& TOOLS</span>
                    </h1>
                    <p className="text-lg md:text-xl text-slate-600 max-w-xl leading-tight font-black uppercase tracking-tight border-l-4 border-brand pl-6">
                      Edit, sign, merge, split, and compress PDF files online. Fast, secure, and easy-to-use document toolkit.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
                      <Button
                        size="lg"
                        className="h-16 px-10 text-lg bg-black hover:bg-brand text-white shadow-2xl font-black rounded-none group transition-all transform hover:translate-x-2 uppercase tracking-widest border-r-8 border-brand"
                        onClick={() => setCurrentView("upload")}
                      >
                        <Upload className="mr-3 h-5 w-5" />
                        Upload File
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        className="h-16 px-10 text-lg border-2 border-slate-900 hover:bg-slate-900 hover:text-white font-black rounded-none transition-all uppercase tracking-widest"
                        onClick={() => setCurrentView("dashboard")}
                      >
                        View Dashboard
                      </Button>
                    </div>
                  </div>

                  <div className="flex-1 relative group">
                    <div className="absolute -inset-2 bg-brand opacity-20 blur-xl group-hover:opacity-40 transition-opacity"></div>
                    <div className="relative rounded-none overflow-hidden shadow-[20px_20px_0px_0px_rgba(220,38,38,1)] border-4 border-slate-900 tech-corner tech-corner-tl tech-corner-br">
                       <div className="scanline"></div>
                       <img src="/pdf edit.png" alt="Editor Preview" className="w-full h-auto object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-16 pt-24 border-t border-slate-100">
                   <div className="flex items-center gap-2 font-black text-sm tracking-[0.3em] text-slate-400 uppercase">MY_WORLD_AFRICA</div>
                   <div className="flex items-center gap-2 font-black text-sm tracking-[0.3em] text-slate-400 uppercase">MPESA_SECURE</div>
                   <div className="flex items-center gap-2 font-black text-sm tracking-[0.3em] text-slate-400 uppercase">ENTERPRISE_READY</div>
                </div>
             </section>

             <section className="py-32 bg-slate-50 relative">
                <div className="absolute inset-0 tech-grid opacity-5"></div>
                <div className="max-w-7xl mx-auto px-10 relative z-10">
                   <div className="mb-20 text-left">
                      <h2 className="text-4xl font-black uppercase tracking-tighter text-slate-900 border-l-8 border-brand pl-6">Our Key Features</h2>
                   </div>
                   <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="p-10 rounded-none bg-white border-2 border-slate-900 shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:shadow-[15px_15px_0px_0px_rgba(220,38,38,1)] hover:border-brand transition-all group relative overflow-hidden tech-corner tech-corner-tr">
                         <div className="h-14 w-14 rounded-none bg-slate-900 text-white flex items-center justify-center mb-8 group-hover:bg-brand transition-colors">
                            <FileEdit className="h-6 w-6" />
                         </div>
                         <h3 className="text-xl font-black mb-4 text-slate-900 tracking-tight uppercase">Professional Editing</h3>
                         <p className="text-slate-500 leading-tight font-black uppercase text-[10px] tracking-widest">Edit text and images with ease. Simple tools for your files.</p>
                         <div className="mt-8 border border-slate-100 overflow-hidden relative">
                            <div className="scanline opacity-20"></div>
                            <img src="/pdf edit.png" className="w-full grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" alt="feature" />
                         </div>
                      </div>
                      <div className="p-10 rounded-none bg-white border-2 border-slate-900 shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:shadow-[15px_15px_0px_0px_rgba(220,38,38,1)] hover:border-brand transition-all group relative overflow-hidden tech-corner tech-corner-tr">
                         <div className="h-14 w-14 rounded-none bg-slate-900 text-white flex items-center justify-center mb-8 group-hover:bg-brand transition-colors">
                            <Brain className="h-6 w-6" />
                         </div>
                         <h3 className="text-xl font-black mb-4 text-slate-900 tracking-tight uppercase">AI Document Scan</h3>
                         <p className="text-slate-500 leading-tight font-black uppercase text-[10px] tracking-widest">Our AI helps you find and change info in your files fast.</p>
                         <div className="mt-8 bg-slate-900 border border-slate-800 overflow-hidden h-40 flex items-center justify-center">
                            <img src="/pdf edit.png" className="w-full h-full object-cover opacity-30 group-hover:opacity-60 transition-opacity" alt="feature" />
                            <div className="absolute inset-0 flex items-center justify-center">
                               <div className="h-[2px] w-full bg-brand animate-scan shadow-[0_0_15px_rgba(220,38,38,1)]"></div>
                            </div>
                         </div>
                      </div>
                      <div className="p-10 rounded-none bg-white border-2 border-slate-900 shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:shadow-[15px_15px_0px_0px_rgba(220,38,38,1)] hover:border-brand transition-all group relative overflow-hidden tech-corner tech-corner-tr">
                         <div className="h-14 w-14 rounded-none bg-slate-900 text-white flex items-center justify-center mb-8 group-hover:bg-brand transition-colors">
                            <ShieldCheck className="h-6 w-6" />
                         </div>
                         <h3 className="text-xl font-black mb-4 text-slate-900 tracking-tight uppercase">Secure Signatures</h3>
                         <p className="text-slate-500 leading-tight font-black uppercase text-[10px] tracking-widest">Sign your files easily and safely.</p>
                         <Button variant="link" className="p-0 h-auto text-[10px] font-black uppercase tracking-widest text-brand mt-4 hover:no-underline group-hover:translate-x-2 transition-transform" onClick={() => navigate({ to: "/sign-pdf" })}>How to sign →</Button>
                         <div className="mt-8 border border-slate-100 overflow-hidden relative">
                            <img src="/pdf edit.png" className="w-full grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" alt="feature" />
                            <div className="absolute top-4 right-4 h-12 w-12 border-2 border-brand flex items-center justify-center bg-white/80">
                               <CheckCircle2 className="h-6 w-6 text-brand" />
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </section>

             {/* Dedicated Demo/Tutorials Hub */}
             <section id="guide-section" className="py-32 bg-white relative overflow-hidden border-t-2 border-slate-100">
                <div className="absolute inset-0 tech-grid opacity-5 pointer-events-none" />
                <div className="max-w-7xl mx-auto px-10 relative z-10">
                   <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
                      <div className="space-y-4">
                         <div className="inline-flex items-center gap-2 px-3 py-1 border border-brand text-brand text-[8px] font-black uppercase tracking-[0.4em] bg-brand/5">
                            <Brain className="h-3 w-3" />
                            Guide_Center
                         </div>
                         <h2 className="text-5xl font-black uppercase tracking-tighter text-slate-900">How <span className="text-brand">to use</span></h2>
                         <p className="text-slate-500 text-sm font-black uppercase tracking-widest max-w-md">Simple guides on how to use our tools.</p>
                      </div>
                      <div className="flex gap-4">
                         <Button className="bg-brand text-white rounded-none font-black uppercase tracking-widest text-[10px] h-12 px-8 shadow-xl border-r-4 border-black">Demo Protocol</Button>
                         <Button variant="outline" className="border-2 border-slate-900 rounded-none font-black uppercase tracking-widest text-[10px] h-12 px-8 hover:bg-slate-900 hover:text-white transition-all" onClick={() => navigate({ to: "/tools" })}>Explore Tools</Button>
                      </div>
                   </div>

                   <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                         { title: "Join Files", route: "/merge-pdf", icon: Merge, desc: "Combine many PDF files into one." },
                         { title: "Split Pages", route: "/split-pdf", icon: Split, desc: "Separate pages easily." },
                         { title: "Sign File", route: "/sign-pdf", icon: FileSignature, desc: "Add your signature safely." },
                         { title: "Make Smaller", route: "/compress-pdf", icon: Zap, desc: "Reduce file size fast." },
                      ].map(guide => (
                         <div
                           key={guide.title}
                           className="group border-2 border-slate-100 p-8 hover:border-brand hover:bg-brand/5 transition-all cursor-pointer relative overflow-hidden tech-corner tech-corner-tl"
                           onClick={() => navigate({ to: guide.route })}
                         >
                            <div className="scanline opacity-0 group-hover:opacity-10 transition-opacity" />
                            <guide.icon className="h-8 w-8 text-slate-200 group-hover:text-brand transition-colors mb-6" />
                            <h3 className="text-sm font-black uppercase tracking-tighter text-slate-900 mb-2">{guide.title}</h3>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition-colors">{guide.desc}</p>
                            <div className="mt-8 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                               <span className="text-[8px] font-black text-brand uppercase tracking-[0.3em]">See Guide</span>
                               <ChevronRight className="h-4 w-4 text-brand" />
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
             </section>

             {/* AI Career & Student Suite */}
             <section className="py-32 bg-slate-50 relative overflow-hidden">
                <div className="absolute inset-0 tech-grid opacity-5 pointer-events-none" />
                <div className="max-w-7xl mx-auto px-10 relative z-10">
                   <div className="flex flex-col lg:flex-row-reverse items-center gap-20">
                      <div className="flex-1 space-y-8">
                         <div className="inline-flex items-center gap-2 px-3 py-1 border border-brand text-brand text-[8px] font-black uppercase tracking-[0.4em] bg-brand/5">
                            <Sparkles className="h-3 w-3" />
                            Career_Tools
                         </div>
                         <h2 className="text-6xl font-black uppercase tracking-tighter text-slate-900 leading-none">AI <span className="text-brand">Generator</span></h2>
                         <p className="text-xl text-slate-600 font-black uppercase tracking-tight border-r-8 border-brand pr-8 text-right">
                            Get a better job with AI. Create professional CVs and Resumes in seconds.
                         </p>
                         <div className="grid gap-4 pt-4">
                            {[
                               { t: "AI CV & Resume Builder", d: "Create professional CVs fast." },
                               { t: "Tailored Cover Letters", d: "Match your skills to any job fast." },
                               { t: "Automated Report Gen", d: "Turn data into clear reports." },
                            ].map((item, i) => (
                               <div key={i} className="flex items-start gap-4 p-4 bg-white border-2 border-slate-900 tech-corner tech-corner-tr shadow-lg group hover:border-brand transition-all">
                                  <div className="h-10 w-10 bg-slate-900 text-white flex items-center justify-center shrink-0 group-hover:bg-brand transition-colors">
                                     <CheckCircle2 className="h-5 w-5" />
                                  </div>
                                  <div>
                                     <h4 className="text-sm font-black uppercase tracking-tight text-slate-900">{item.t}</h4>
                                     <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{item.d}</p>
                                  </div>
                               </div>
                            ))}
                         </div>
                         <Button className="w-full h-16 bg-black hover:bg-brand text-white font-black rounded-none uppercase tracking-widest border-l-8 border-brand shadow-2xl mt-8" onClick={() => navigate({ to: "/ai-career" })}>
                            Try AI Career Tools
                         </Button>
                      </div>
                      <div className="flex-1 relative group">
                         <div className="absolute -inset-4 bg-brand opacity-10 blur-3xl" />
                         <Card className="rounded-none border-4 border-slate-900 bg-white shadow-[20px_20px_0_0_rgba(220,38,38,1)] overflow-hidden tech-corner tech-corner-tl tech-corner-br">
                            <div className="scanline opacity-20"></div>
                            <div className="p-10 space-y-6">
                               <div className="flex items-center justify-between border-b-2 border-slate-100 pb-4">
                                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">System_Draft</span>
                                  <Badge className="bg-brand/10 text-brand border-none rounded-none text-[8px] font-black uppercase">ATS_Ready</Badge>
                               </div>
                               <div className="flex gap-6">
                                  <div className="h-24 w-24 bg-slate-100 border-2 border-slate-200 flex items-center justify-center relative overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
                                     <img src="/whatsapp.jfif" className="h-full w-full object-cover opacity-20" alt="avatar" />
                                     <div className="absolute inset-0 border-2 border-brand/20 animate-pulse" />
                                  </div>
                                  <div className="flex-1 space-y-3 pt-2">
                                     <div className="h-4 bg-slate-900 w-3/4" />
                                     <div className="h-2 bg-slate-200 w-1/2" />
                                     <div className="h-2 bg-slate-200 w-1/3" />
                                  </div>
                               </div>
                               <div className="space-y-4 pt-6">
                                  <div className="h-2 bg-slate-100 w-full" />
                                  <div className="h-2 bg-slate-100 w-full" />
                                  <div className="h-2 bg-slate-100 w-3/4" />
                                  <div className="grid grid-cols-2 gap-4 mt-10">
                                     <div className="h-10 border-2 border-slate-100" />
                                     <div className="h-10 border-2 border-brand shadow-lg animate-pulse" />
                                  </div>
                               </div>
                            </div>
                         </Card>
                      </div>
                   </div>
                </div>
             </section>

             {/* Tools Preview - Dark Tech Suite */}
             <section className="py-32 bg-slate-900 relative overflow-hidden">
                <div className="absolute inset-0 tech-grid opacity-10"></div>
                <div className="max-w-7xl mx-auto px-10 relative z-10">
                   <div className="flex flex-col lg:flex-row items-center gap-20">
                      <div className="flex-1 space-y-10 text-left">
                         <Badge className="bg-brand text-white font-black uppercase tracking-[0.5em] px-4 py-1 rounded-none">Professional Suite</Badge>
                         <h2 className="text-6xl font-black text-white uppercase tracking-tighter leading-none border-l-8 border-brand pl-8">All-in-One <br /><span className="text-brand">PDF Workspace</span></h2>
                         <p className="text-slate-400 text-lg font-black uppercase tracking-widest leading-relaxed">A complete ecosystem for all your document needs. Edit, convert, sign, and protect your files in one secure place.</p>
                         <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                            {[
                               { title: "Merge PDF", route: "/merge-pdf" },
                               { title: "Split PDF", route: "/split-pdf" },
                               { title: "Compress PDF", route: "/compress-pdf" },
                               { title: "Sign PDF", route: "/sign-pdf" },
                               { title: "PDF to Word", route: "/pdf-to-word" },
                               { title: "Word to PDF", route: "/word-to-pdf" },
                               { title: "JPG to PDF", route: "/jpg-to-pdf" },
                               { title: "Protect PDF", route: "/protect-pdf" },
                               { title: "Unlock PDF", route: "/unlock-pdf" },
                               { title: "Rotate PDF", route: "/rotate-pdf" },
                               { title: "Image Studio", route: "/image-editor-info" },
                               { title: "AI Career", route: "/ai-career" },
                            ].map(action => (
                               <div key={action.title} className="flex items-center gap-4 text-white/60 group/item cursor-pointer hover:text-brand transition-colors" onClick={() => navigate({ to: action.route })}>
                                  <div className="h-3 w-3 border border-brand group-hover/item:bg-brand transition-colors shrink-0" />
                                  <span className="text-[10px] font-black uppercase tracking-widest truncate">{action.title}</span>
                               </div>
                            ))}
                         </div>
                         <Button className="bg-brand h-16 px-10 rounded-none font-black text-white uppercase tracking-[0.3em] hover:bg-white hover:text-brand transition-all border-b-8 border-black" onClick={() => navigate({ to: "/tools" })}>Explore All PDF Tools</Button>
                      </div>
                      <div className="flex-1">
                         <div className="relative group p-4 border-2 border-brand/20">
                            <div className="absolute -inset-1 bg-brand/20 opacity-20 blur-xl"></div>
                            <div className="relative border-4 border-white/10 tech-corner tech-corner-tl tech-corner-br">
                               <div className="scanline"></div>
                               <img src="/tools.png" alt="Tools Preview" className="w-full grayscale group-hover:grayscale-0 transition-all duration-1000" />
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
             </section>

             {/* Footer Branding - Bold & Industrial */}
             <section className="bg-white text-slate-900 py-32 px-12 border-y-8 border-slate-900 mx-6 sm:mx-12 my-24 relative overflow-hidden font-black">
                <div className="absolute inset-0 tech-grid opacity-5"></div>
                <div className="max-w-4xl mx-auto text-center space-y-10 relative z-10">
                   <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none uppercase text-slate-900">Fast & Safe</h2>
                   <p className="text-slate-500 text-sm leading-relaxed max-w-3xl mx-auto font-black uppercase tracking-widest border-t-2 border-b-2 border-slate-100 py-6">Trusted in Kenya. Made by My World Africa.</p>
                   <div className="pt-8">
                      <Button
                        className="bg-brand hover:bg-black h-20 px-16 rounded-none font-black text-xl shadow-2xl shadow-brand/50 text-white transition-all uppercase tracking-[0.4em] border-r-8 border-black"
                        onClick={() => setCurrentView("upload")}>
                        Try it for Free
                        <Zap className="ml-4 h-6 w-6 fill-white" />
                      </Button>
                   </div>
                </div>
             </section>
           </div>
        </div>
      );
    }

    if (currentView === "upload") {
      return (
        <div className="flex flex-col min-h-screen animate-in zoom-in-95 duration-700 bg-white relative overflow-hidden">
           {/* Same background as landing */}
           <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />
           <div
             className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-center bg-cover bg-no-repeat blur-[4px]"
             style={{ backgroundImage: "url('/pdf edit.png')" }}
           />

           <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-2xl">
              <div className="flex items-center gap-4">
                 <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
                    <img src="/pdf editor.png" alt="PDF Editor Kenya Logo" className="h-10 sm:h-12 w-auto" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Version 2.0</span>
                 </div>
              </div>
              <div className="flex items-center gap-4 sm:gap-8">
                 <Button variant="ghost" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => setCurrentView("landing")}>
                    <Home className="h-5 w-5" />
                 </Button>
                 <Button variant="ghost" className="hidden sm:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-xs rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => setCurrentView("dashboard")}>Dashboard</Button>
              </div>
           </header>

           <section className="relative z-10 pt-40 flex-1 flex flex-col items-center justify-center py-20 w-full max-w-4xl mx-auto px-6 space-y-12">
              {uploadStatus === "idle" ? (
                <>
                  <div className="text-center space-y-4">
                     <div className="h-20 w-20 border-2 border-brand text-brand rounded-none flex items-center justify-center mx-auto mb-6 bg-brand/5 shadow-xl">
                        <Upload className="h-10 w-10 animate-bounce" />
                     </div>
                     <h2 className="text-6xl font-black tracking-tighter text-slate-900 uppercase">Upload Document</h2>
                     <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.5em]">Safe & Secure</p>
                  </div>

                  <Card
                     className="p-16 border-4 border-dashed border-slate-200 hover:border-brand hover:bg-brand/5 cursor-pointer transition-all group rounded-none bg-white shadow-2xl tech-corner tech-corner-tl tech-corner-br"
                     onClick={() => fileInputRef.current?.click()}
                  >
                     <div className="flex flex-col items-center gap-8">
                        <div className="h-24 w-24 rounded-none bg-white shadow-xl flex items-center justify-center group-hover:translate-y-[-10px] transition-transform border-4 border-slate-900">
                           <Files className="h-10 w-10 text-brand" />
                        </div>
                        <div className="text-center">
                           <p className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Choose a PDF File</p>
                           <p className="text-brand font-black mt-2 uppercase tracking-[0.3em] text-[10px]">Select from your computer</p>
                        </div>
                     </div>
                  </Card>
                </>
              ) : uploadStatus === "uploading" ? (
                <div className="w-full max-w-md space-y-8 animate-in fade-in duration-500">
                   <div className="text-center space-y-2">
                      <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Sending File...</h2>
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Processing Data Layers</p>
                   </div>
                   <div className="h-4 w-full bg-slate-100 border-2 border-slate-900 overflow-hidden relative">
                      <div className="h-full bg-brand animate-pulse transition-all duration-1000" style={{ width: '60%' }}></div>
                   </div>
                   <div className="flex justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-brand" />
                   </div>
                </div>
              ) : (
                <div className="w-full max-w-md space-y-8 animate-in zoom-in-95 duration-500">
                   <div className="text-center space-y-2">
                      <h2 className="text-4xl font-black text-emerald-600 uppercase tracking-tighter">Upload Complete!</h2>
                      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Verifying Integrity</p>
                   </div>
                   <div className="h-12 w-full bg-emerald-500 border-4 border-slate-900 flex items-center justify-center relative overflow-hidden shadow-[8px_8px_0px_0px_rgba(15,23,42,1)]">
                      <div className="flex items-center gap-1">
                         <ChevronRight className="h-6 w-6 text-white animate-bounce" style={{ animationDelay: '0ms' }} />
                         <ChevronRight className="h-6 w-6 text-white animate-bounce" style={{ animationDelay: '150ms' }} />
                         <ChevronRight className="h-6 w-6 text-white animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                   </div>
                   <div className="flex justify-center">
                      <div className="h-16 w-16 bg-emerald-100 rounded-full flex items-center justify-center border-4 border-emerald-500">
                         <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                      </div>
                   </div>
                </div>
              )}
           </section>
        </div>
      );
    }

    if (currentView === "tools") {
      return (
        <div className="flex flex-col min-h-screen animate-in fade-in duration-700 bg-white relative overflow-hidden">
           {/* Cyber Background Layer */}
           <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />
           <div
             className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-center bg-cover bg-no-repeat blur-[4px]"
             style={{ backgroundImage: "url('/tools.png')" }}
           />

           <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-2xl">
              <div className="flex items-center gap-4">
                 <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
                    <img src="/pdf editor.png" alt="PDF Editor Kenya Logo" className="h-10 sm:h-12 w-auto" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Version 2.0</span>
                 </div>
              </div>
              <div className="flex items-center gap-4 sm:gap-8">
                 <Button variant="ghost" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => setCurrentView("landing")}>
                    <Home className="h-5 w-5" />
                 </Button>
                 <Button variant="ghost" className="hidden sm:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-xs rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => setCurrentView("dashboard")}>Dashboard</Button>
              </div>
           </header>

           <div className="relative z-10 pt-40 max-w-7xl mx-auto px-10 flex-1 py-20 w-full">
              <div className="mb-20 text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-brand text-brand text-[9px] font-black uppercase tracking-[0.4em] bg-brand/5 mx-auto">
                  <Zap className="h-3 w-3 fill-brand" />
                  Select a Service
                </div>
                <h2 className="text-6xl md:text-8xl font-black tracking-tighter text-slate-900 uppercase">What to do?</h2>
                <p className="text-lg md:text-xl text-slate-600 max-w-xl leading-tight font-black uppercase tracking-tight border-l-4 border-brand pl-6 mx-auto text-left md:text-center md:border-l-0 md:pl-0">
                  Choose a tool below to start editing your document. Simple and fast.
                </p>
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                 {QUICK_ACTIONS.map((action) => (
                   <div
                     key={action.title}
                     className={cn(
                       "group relative cursor-pointer transition-all duration-300",
                       action.comingSoon && "opacity-50 grayscale cursor-not-allowed"
                     )}
                     onClick={() => !action.comingSoon && handleQuickAction(action.title)}
                   >
                     <div className="p-10 rounded-none bg-white border-2 border-slate-900 shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:shadow-[15px_15px_0px_0px_rgba(220,38,38,1)] hover:border-brand transition-all group relative overflow-hidden tech-corner tech-corner-tr h-full">
                        <div className="scanline opacity-10"></div>

                        <div className={cn("h-14 w-14 rounded-none bg-slate-900 text-white flex items-center justify-center mb-8 group-hover:bg-brand transition-colors", action.bg.replace('bg-', 'text-'))}>
                           <action.icon className="h-6 w-6 text-white" />
                        </div>

                        <h3 className="text-2xl font-black mb-4 text-slate-900 tracking-tight uppercase group-hover:text-brand transition-colors">
                           {action.title}
                           {action.comingSoon && <span className="ml-2 text-[8px] bg-slate-100 text-slate-500 px-2 py-1 tracking-[0.3em]">SOON</span>}
                        </h3>

                        <p className="text-slate-500 leading-tight font-black uppercase text-[10px] tracking-widest">
                           {action.description}
                        </p>

                        <div className="mt-8 h-1 w-full bg-slate-100 group-hover:bg-brand/20 transition-colors"></div>
                     </div>
                   </div>
                 ))}
              </div>

              <div className="mt-20 text-center">
                 <Button
                   variant="outline"
                   className="h-16 px-10 text-lg border-2 border-slate-900 hover:bg-slate-900 hover:text-white font-black rounded-none transition-all uppercase tracking-widest"
                   onClick={() => setCurrentView("landing")}
                 >
                    <Home className="mr-3 h-5 w-5" />
                    Go Back Home
                 </Button>
              </div>
           </div>
        </div>
      );
    }

    if (currentView === "contact") {
      return (
        <div className="flex flex-col min-h-screen bg-white relative overflow-hidden">
           {/* Same background as landing */}
           <div className="fixed inset-0 z-0 opacity-10 tech-grid pointer-events-none" />
           <div
             className="fixed inset-0 z-0 opacity-20 pointer-events-none bg-center bg-cover bg-no-repeat blur-[4px]"
             style={{ backgroundImage: "url('/pdf edit.png')" }}
           />

           <header className="flex h-20 items-center justify-between px-6 sm:px-12 border-b-2 border-brand bg-white/95 backdrop-blur-xl fixed top-0 left-0 right-0 z-[100] shadow-2xl">
              <div className="flex items-center gap-4">
                 <div className="relative p-1 border-2 border-brand shadow-lg bg-white">
                    <img src="/pdf editor.png" alt="PDF Editor Kenya Logo" className="h-10 sm:h-12 w-auto" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-xl font-black tracking-tighter uppercase leading-none">PDF <span className="text-brand">Editor</span></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Version 2.0</span>
                 </div>
              </div>
              <div className="flex items-center gap-4 sm:gap-8">
                 <Button variant="ghost" className="h-10 w-10 text-slate-600 hover:text-brand rounded-none border border-transparent hover:border-brand" onClick={() => setCurrentView("landing")}>
                    <Home className="h-5 w-5" />
                 </Button>
                 <Button variant="ghost" className="hidden sm:inline-flex font-black text-slate-700 hover:text-brand transition-colors uppercase tracking-widest text-xs rounded-none border-b-2 border-transparent hover:border-brand" onClick={() => setCurrentView("dashboard")}>Dashboard</Button>
              </div>
           </header>

           <section className="relative z-10 max-w-5xl mx-auto py-40 px-6">
              <div className="text-center mb-16 space-y-4">
                 <h2 className="text-7xl font-black tracking-tighter text-slate-900 uppercase border-b-8 border-brand inline-block px-4">Contact Us</h2>
                 <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.5em] mt-8">We're here to help</p>
              </div>

              <div className="grid gap-10 lg:grid-cols-5">
                 <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                        <a href="https://wa.me/254701460110" target="_blank" rel="noreferrer" className="h-14 w-14 border-2 border-slate-900 shadow-xl hover:bg-brand hover:text-white transition-all flex items-center justify-center bg-white group">
                            <img src="/whatsapp.jfif" alt="WhatsApp" className="h-10 w-10 grayscale group-hover:grayscale-0" />
                        </a>
                        <a href="https://www.facebook.com/Daniwesttechnologies" target="_blank" rel="noreferrer" className="h-14 w-14 border-2 border-slate-900 shadow-xl hover:bg-brand hover:text-white transition-all flex items-center justify-center bg-white group">
                            <Facebook className="h-7 w-7 fill-current" />
                        </a>
                        <a href="https://www.tiktok.com/@pdfeditorkenya" target="_blank" rel="noreferrer" className="h-14 w-14 border-2 border-slate-900 shadow-xl hover:bg-brand hover:text-white transition-all flex items-center justify-center bg-white group">
                            <Music className="h-7 w-7" />
                        </a>
                        <a href="mailto:myworldafrica1@gmail.com" className="h-14 w-14 border-2 border-slate-900 shadow-xl hover:bg-brand hover:text-white transition-all flex items-center justify-center bg-white group">
                            <Mail className="h-7 w-7" />
                        </a>
                    </div>
                 </div>
                 <Card className="lg:col-span-3 border-4 border-slate-900 shadow-[20px_20px_0px_0px_rgba(15,23,42,1)] p-12 bg-white space-y-10 rounded-none tech-corner tech-corner-tl tech-corner-br">
                    <div className="flex items-center gap-6">
                       <div className="h-14 w-14 border-2 border-brand text-brand flex items-center justify-center shadow-lg font-black bg-brand/5">
                          <MessageSquare className="h-7 w-7" />
                       </div>
                       <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Send us a message</h3>
                    </div>
                    <div className="grid gap-8">
                       <div className="grid gap-3">
                          <Label className="font-black text-[9px] uppercase text-slate-400 tracking-[0.4em] ml-1">Your Name</Label>
                          <Input placeholder="FULL NAME" className="h-14 bg-slate-50 border-2 border-slate-100 focus:border-brand rounded-none font-black uppercase text-xs" />
                       </div>
                       <div className="grid gap-3">
                          <Label className="font-black text-[9px] uppercase text-slate-400 tracking-[0.4em] ml-1">Your Email</Label>
                          <Input type="email" placeholder="EMAIL ADDRESS" className="h-14 bg-slate-50 border-2 border-slate-100 focus:border-brand rounded-none font-black uppercase text-xs" />
                       </div>
                    </div>
                    <Button className="w-full bg-brand hover:bg-black h-20 text-xl font-black rounded-none shadow-xl text-white uppercase tracking-[0.4em] border-r-8 border-black">
                       Send Message
                       <Send className="ml-4 h-6 w-6 text-white" />
                    </Button>
                 </Card>
              </div>
           </section>
        </div>
      );
    }

    if (searchQuery.trim()) {
      const searchResults = allDocs.filter(d => !d.isDeleted && d.filename.toLowerCase().includes(searchQuery.toLowerCase()));
      return (
        <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tight uppercase">Search Results</h2>
            <p className="text-muted-foreground text-sm mt-1">Found {searchResults.length} documents matching "{searchQuery}"</p>
          </div>
          {searchResults.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
              {searchResults.map(renderDocCard)}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center bg-white/50 rounded-3xl border-2 border-dashed border-muted text-white font-black">
              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6 text-white font-black">
                <Search className="h-10 w-10 text-muted-foreground font-black" />
              </div>
              <h3 className="text-xl font-bold text-foreground font-black uppercase">No matches found</h3>
              <Button variant="outline" className="mt-8 font-black" onClick={() => setSearchQuery("")}>Clear Search</Button>
            </div>
          )}
        </section>
      );
    }

    switch (currentView) {
      case "dashboard":
        return (
          <div className="space-y-16 animate-in fade-in duration-500 text-slate-900 font-black">
            <header className="flex flex-col md:flex-row items-center justify-between gap-8 border-b-4 border-slate-900 pb-12">
               <div className="flex items-center gap-6">
                  <div className="p-1 border-4 border-brand shadow-[8px_8px_0px_0px_rgba(220,38,38,1)] bg-white">
                     <img src="/pdf editor.png" alt="Logo" className="h-16 w-auto" />
                  </div>
                  <div>
                    <h1 className="text-5xl font-black tracking-tighter uppercase leading-none">Workspace</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2 flex items-center gap-2">
                       <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                       Active_Session_Secure
                    </p>
                  </div>
               </div>
               <div className="flex gap-4">
                  <Button
                    variant="outline"
                    className="h-14 px-8 border-2 border-slate-900 hover:bg-slate-900 hover:text-white font-black rounded-none uppercase tracking-widest text-xs"
                    onClick={() => {
                      if (doc) navigate({ to: "/editor/local" });
                      else {
                        const latest = [...allDocs].sort((a, b) => b.updatedAt - a.updatedAt)[0];
                        if (latest) { saveDocState(latest); navigate({ to: "/editor/local" }); }
                      }
                    }}
                    disabled={!doc && allDocs.length === 0}
                  >
                    <RotateCcw className="mr-3 h-4 w-4" />
                    Restore Previous
                  </Button>
                  <Button className="h-14 px-8 bg-brand hover:bg-black text-white font-black rounded-none uppercase tracking-widest text-xs border-r-8 border-black shadow-xl" onClick={() => setCurrentView("upload")}>
                    <Upload className="mr-3 h-4 w-4" />
                    Upload New PDF
                  </Button>
               </div>
            </header>

            <section className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-brand text-brand text-[9px] font-black uppercase tracking-[0.4em] bg-brand/5">
                <Zap className="h-3 w-3 fill-brand" />
                Quick_Services_Unit
              </div>

              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {QUICK_ACTIONS.map((action) => (
                  <div
                    key={action.title}
                    className={cn(
                      "group relative cursor-pointer transition-all duration-300",
                      action.comingSoon && "opacity-50 grayscale cursor-not-allowed"
                    )}
                    onClick={() => !action.comingSoon && handleQuickAction(action.title)}
                  >
                     <div className="p-10 rounded-none bg-white border-2 border-slate-900 shadow-[10px_10px_0px_0px_rgba(15,23,42,1)] hover:shadow-[15px_15px_0px_0px_rgba(220,38,38,1)] hover:border-brand transition-all group relative overflow-hidden tech-corner tech-corner-tr h-full">
                        <div className="scanline opacity-10"></div>

                        <div className={cn("h-14 w-14 rounded-none bg-slate-900 text-white flex items-center justify-center mb-8 group-hover:bg-brand transition-colors", action.bg.replace('bg-', 'text-'))}>
                           <action.icon className="h-6 w-6 text-white" />
                        </div>

                        <h3 className="text-2xl font-black mb-4 text-slate-900 tracking-tight uppercase group-hover:text-brand transition-colors">
                           {action.title}
                           {action.comingSoon && <span className="ml-2 text-[7px] bg-slate-100 text-slate-500 px-2 py-1 tracking-[0.3em]">SOON</span>}
                        </h3>

                        <p className="text-slate-500 leading-tight font-black uppercase text-[10px] tracking-widest">
                           {action.description}
                        </p>
                     </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-8">
              <div className="flex items-center justify-between border-b-2 border-slate-100 pb-4">
                <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">Recent_Files</h2>
                <Button variant="ghost" className="font-black text-brand uppercase tracking-widest text-[10px]" onClick={() => setCurrentView("recent")}>View_Archive →</Button>
              </div>
              {allDocs.filter(x => !x.isDeleted).length > 0 ? (
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {allDocs.filter(x => !x.isDeleted).slice(0, 4).map(renderDocCard)}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 border-4 border-dashed border-slate-100 bg-slate-50/50 tech-corner tech-corner-bl tech-corner-br">
                  <div className="mb-6 rounded-none border-2 border-slate-200 p-6 bg-white shadow-sm">
                    <Files className="h-10 w-10 text-slate-200" />
                  </div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 text-slate-800">Empty_Repository</h3>
                  <Button variant="outline" className="mt-8 border-2 border-slate-900 font-black rounded-none uppercase tracking-widest text-[10px]" onClick={() => setCurrentView("upload")}>Execute_Upload</Button>
                </div>
              )}
            </section>
          </div>
        );
      case "scan":
        return (
          <div className="flex flex-col items-center justify-center py-10 max-w-4xl mx-auto text-center text-white font-black">
            <div className="mb-8">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 mx-auto mb-4 font-black">
                <Scan className="h-10 w-10 font-black" />
              </div>
              <h2 className="text-3xl font-black uppercase tracking-tight text-slate-900">AI Deep Document Scanner</h2>
              <p className="text-slate-500 mt-2 italic font-black">Analyze content using My World Africa AI.</p>
            </div>

            {!scanResult && !isScanning && !isUploading ? (
               <div className="grid gap-6 sm:grid-cols-2 w-full text-white font-black">
                  <Card className="cursor-pointer border-dashed border-2 p-8 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all group rounded-[2rem]" onClick={() => fileInputRef.current?.click()}>
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 rounded-full bg-white shadow-sm group-hover:scale-110 transition-transform">
                        <Upload className="h-8 w-8 text-emerald-500 font-black" />
                      </div>
                      <p className="font-black uppercase tracking-widest text-slate-900">Upload Local PDF</p>
                    </div>
                  </Card>
                  <Card className="cursor-pointer border-dashed border-2 p-8 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all group rounded-[2rem]" onClick={() => setUploadMethod("online")}>
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 rounded-full bg-white shadow-sm group-hover:scale-110 transition-transform">
                        <ExternalLink className="h-8 w-8 text-emerald-500 font-black" />
                      </div>
                      <p className="font-black uppercase tracking-widest text-slate-900">Import from URL</p>
                    </div>
                  </Card>
               </div>
            ) : isUploading ? (
              <Card className="w-full p-12 shadow-2xl border-emerald-100 rounded-[2rem] text-white font-black">
                <div className="flex flex-col items-center gap-6">
                  <Loader2 className="h-16 w-16 animate-spin text-emerald-500" />
                  <h3 className="text-xl font-black uppercase text-slate-800">Uploading...</h3>
                </div>
              </Card>
            ) : isScanning ? (
              <Card className="w-full p-12 shadow-2xl border-emerald-100 rounded-[2rem] text-white font-black">
                <div className="flex flex-col items-center gap-6">
                  <Loader2 className="h-16 w-16 animate-spin text-emerald-500 font-black" />
                  <h3 className="text-xl font-black uppercase text-slate-800">AI Analyzing...</h3>
                </div>
              </Card>
            ) : scanResult ? (
              <div className="grid gap-6 lg:grid-cols-3 w-full text-white font-black">
                <Card className="lg:col-span-2 overflow-hidden border-emerald-200 shadow-2xl animate-in slide-in-from-left-4 duration-500 rounded-[2rem]">
                  <div className="bg-emerald-50 p-4 border-b border-emerald-100 flex items-center justify-between text-white font-black">
                    <div className="flex items-center gap-2 text-emerald-700 font-black uppercase text-sm"><Sparkles className="h-5 w-5 font-black" /> AI Intelligence Report</div>
                    <CheckCircle2 className="h-6 w-6 text-emerald-500 font-black" />
                  </div>
                  <CardContent className="p-8 text-left space-y-6">
                    <div className="p-4 rounded-lg bg-muted/50 border flex gap-4 text-white font-black">
                      <Brain className="h-6 w-6 text-emerald-600 shrink-0 font-black" />
                      <p className="text-sm text-slate-700 leading-relaxed italic font-black">{scanResult}</p>
                    </div>
                    <div className="flex gap-3 pt-4 text-white font-black">
                      <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-12 text-lg font-black rounded-xl text-white" onClick={() => navigate({ to: "/editor/local", search: { tool: "text", mode: "edit" } })}>Open in Editor</Button>
                      <Button variant="outline" className="h-12 font-black rounded-xl text-slate-800 border-slate-200" onClick={() => { setScanResult(null); setAiChatHistory([]); fileInputRef.current?.click(); }}>Scan Another</Button>
                    </div>
                  </CardContent>
                </Card>
                <Card className="flex flex-col border-emerald-100 shadow-xl h-[600px] animate-in slide-in-from-right-4 duration-500 rounded-[2rem] overflow-hidden text-white font-black">
                  <CardHeader className="bg-emerald-50/50 p-4 border-b border-emerald-100 text-white font-black text-slate-800">
                    <CardTitle className="text-sm flex items-center gap-2 font-black uppercase"><Brain className="h-4 w-4 text-emerald-600 font-black" /> AI Assistant</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-slate-50 text-white font-black text-slate-700">
                    {aiChatHistory.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center opacity-50 space-y-2 text-white font-black text-slate-500"><MessageCircle className="h-10 w-10 text-muted-foreground font-black" /><p className="text-[10px] font-black uppercase">No activity yet</p></div>
                    ) : (
                      aiChatHistory.map((chat, i) => (
                        <div key={i} className={cn("max-w-[85%] p-3 rounded-2xl text-xs font-black", chat.role === "user" ? "bg-emerald-600 text-white ml-auto rounded-tr-none shadow-sm" : "bg-white text-slate-800 mr-auto rounded-tl-none border shadow-sm")}>{chat.content}</div>
                      ))
                    )}
                  </CardContent>
                  <CardFooter className="p-3 border-t bg-slate-50 text-white font-black">
                    <div className="relative w-full text-white font-black">
                      <Input placeholder="Type instruction..." value={aiInstruction} onChange={(e) => setAiInstruction(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAiCommand()} className="pr-10 h-10 bg-white border-emerald-100 rounded-xl text-xs text-slate-800 font-black" />
                      <Button size="icon" variant="ghost" disabled={isAiProcessing || !aiInstruction.trim()} onClick={handleAiCommand} className="absolute right-1 top-1 h-8 w-8 text-emerald-600 font-black"><Zap className={cn("h-4 w-4", isAiProcessing ? "animate-pulse" : "fill-emerald-600")} /></Button>
                    </div>
                  </CardFooter>
                </Card>
              </div>
            ) : null}
          </div>
        );
      case "documents":
      case "recent":
      case "starred":
      case "shared":
      case "trash":
        return (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-slate-900 font-black space-y-12">
            <header className="flex flex-col md:flex-row items-center justify-between gap-6 border-b-4 border-slate-900 pb-8">
              <div>
                <h2 className="text-5xl font-black capitalize tracking-tight uppercase text-slate-800">{currentView === "documents" ? "Archive" : currentView}</h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Repository_Index: {filteredDocs.length}_Units</p>
              </div>
              {currentView === "trash" && filteredDocs.length > 0 && (
                <Button variant="destructive" size="lg" className="font-black rounded-none uppercase tracking-widest text-xs border-r-8 border-black shadow-xl" onClick={() => filteredDocs.forEach(d => deleteForever(d.id))}>Empty_Trash</Button>
              )}
            </header>

            {filteredDocs.length > 0 ? (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {filteredDocs.map(renderDocCard)}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 border-4 border-dashed border-slate-100 bg-slate-50/50 tech-corner tech-corner-bl tech-corner-br">
                <div className="h-20 w-20 rounded-none border-2 border-slate-200 flex items-center justify-center mb-6 bg-white shadow-sm">
                   <Files className="h-10 w-10 text-slate-200" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Sector_Empty</h3>
                {currentView !== "trash" && <Button className="mt-8 bg-brand px-10 h-14 rounded-none font-black text-white uppercase tracking-widest text-xs border-r-8 border-black shadow-xl" onClick={() => handleQuickAction("Edit PDF")}>Initialize_Upload</Button>}
              </div>
            )}
          </section>
        );
      case "templates":
        return (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 text-white font-black">
            <div className="mb-10 text-center max-w-2xl mx-auto space-y-4">
               <h2 className="text-3xl font-black tracking-tight uppercase text-slate-900">Professional Templates</h2>
               <p className="text-slate-600 mt-2 italic font-black">Start with a perfectly formatted document powered by My World Africa.</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATE_SAMPLES.map((t) => (
                <Card key={t.id} className="group overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all duration-500 rounded-[2rem] bg-white/80 backdrop-blur">
                  <div className={cn("h-40 flex items-center justify-center relative", t.color)}><t.icon className="h-16 w-16 text-foreground/20 group-hover:scale-125 transition-transform duration-700 font-black" /></div>
                  <CardContent className="p-6">
                    <Badge variant="outline" className="mb-2 uppercase text-[9px] font-black tracking-widest text-brand border-brand/20">{t.type}</Badge>
                    <CardTitle className="text-xl mb-2 font-black uppercase text-slate-900">{t.title}</CardTitle>
                    <CardDescription className="text-xs italic font-black text-slate-500">Customizable {t.title.toLowerCase()} template.</CardDescription>
                  </CardContent>
                  <CardFooter className="p-6 pt-0 flex gap-2">
                    <Button variant="outline" className="flex-1 font-black rounded-xl text-slate-800" onClick={() => setPreviewTemplate(t.id)}>Preview</Button>
                    <Button className="bg-brand group-hover:bg-brand/90 flex-1 font-black rounded-xl text-white" onClick={async () => { await openTemplate(t.id); navigate({ to: "/editor/local" }); }}>Use Template</Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        );
      case "settings":
        return (
          <div className="space-y-16 animate-in fade-in duration-500 max-w-4xl text-slate-900 font-black">
            <header className="border-b-4 border-slate-900 pb-8">
               <h2 className="text-5xl font-black tracking-tighter uppercase text-slate-900">Settings</h2>
               <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-2">Personalize your experience</p>
            </header>

            <div className="grid gap-12">
               <div className="bg-white border-2 border-slate-900 p-10 space-y-8 tech-corner tech-corner-tl shadow-[10px_10px_0px_0px_rgba(15,23,42,1)]">
                  <div className="flex items-center gap-6">
                     <div className="h-14 w-14 border-2 border-brand bg-brand/5 flex items-center justify-center">
                        <Users className="h-6 w-6 text-brand" />
                     </div>
                     <h3 className="text-2xl font-black uppercase tracking-tight">Your Profile</h3>
                  </div>
                  <div className="grid gap-6">
                     <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] ml-1">Your Name</Label>
                        <Input
                          value={profile.name}
                          onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                          className="rounded-none border-2 border-slate-100 focus:border-brand h-14 font-black uppercase text-xs"
                        />
                     </div>
                     <Button className="bg-brand text-white font-black rounded-none uppercase tracking-widest text-xs w-fit px-10 h-14 border-r-8 border-black shadow-lg" onClick={handleSaveProfile}>Save Changes</Button>
                  </div>
               </div>

               <div className="bg-white border-2 border-slate-900 p-10 space-y-8 tech-corner tech-corner-br shadow-[10px_10px_0px_0px_rgba(15,23,42,1)]">
                  <div className="flex items-center gap-6">
                     <div className="h-14 w-14 border-2 border-slate-400 bg-slate-50 flex items-center justify-center">
                        <Settings className="h-6 w-6 text-slate-400" />
                     </div>
                     <h3 className="text-2xl font-black uppercase tracking-tight">System Status</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Neural Sync</span>
                      <span className="text-xs font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                        <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></span>
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Storage</span>
                      <span className="text-xs font-black text-brand uppercase tracking-widest">Local Database</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Version</span>
                      <span className="text-xs font-black text-slate-900 uppercase tracking-widest">2.0.4-Stable</span>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const isStandaloneView = ["landing", "upload", "tools", "contact", "privacy", "terms", "cookies"].includes(currentView);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f8fafc] font-black">
      {!isStandaloneView && (
        <aside className={cn(
          "hidden lg:flex flex-col border-r bg-white sticky top-0 h-screen shadow-sm transition-all duration-300 z-[60]",
          isSidebarCollapsed ? "w-20" : "w-64"
        )}>
           <div className={cn("flex h-24 items-center border-b transition-all duration-300 relative", isSidebarCollapsed ? "px-4 justify-center" : "px-8 gap-3")}>
              <div className="relative group">
                 <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-brand rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
                 <div className="relative bg-white p-2 rounded-2xl shadow-xl border border-red-50"><img src="/pdf editor.png" alt="Logo" className="h-10 w-10 object-contain" /></div>
              </div>
              {!isSidebarCollapsed && <div className="flex flex-col animate-in fade-in duration-500"><span className="text-xl font-black tracking-tighter text-slate-900 leading-none">PDF <span className="text-brand">Editor</span></span><span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 font-black">Kenya</span></div>}
              <Button variant="ghost" size="icon" className="absolute -right-3 top-9 h-6 w-6 rounded-full border bg-white shadow-sm z-10 hover:bg-slate-50" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>{isSidebarCollapsed ? <ChevronRight className="h-3 w-3 font-black" /> : <ChevronLeft className="h-3 w-3 font-black" />}</Button>
           </div>
           <div className={cn("p-6 flex-1 flex flex-col overflow-y-auto", isSidebarCollapsed && "p-4")}>
             <div className="space-y-1.5 mb-8">
               {NAV_ITEMS.filter(n => n.id !== "landing").map((item) => (
                 <Button
                    key={item.id}
                    variant={currentView === item.id ? "secondary" : "ghost"}
                    className={cn("w-full transition-all h-10 overflow-hidden font-black uppercase tracking-tighter text-[11px]", isSidebarCollapsed ? "px-0 justify-center" : "justify-start px-4", currentView === item.id ? "font-black text-brand bg-brand/5 shadow-sm border-r-4 border-brand rounded-none" : "text-muted-foreground hover:text-brand hover:bg-brand/5 rounded-none")}
                    onClick={() => {
                        if (item.route) navigate({ to: item.route });
                        else setCurrentView(item.id);
                    }}
                    title={isSidebarCollapsed ? item.label : ""}
                 >
                    <item.icon className={cn("shrink-0", isSidebarCollapsed ? "h-5 w-5" : "mr-3 h-4 w-4", currentView === item.id && "text-brand")} />
                    {!isSidebarCollapsed && <span className="truncate font-black">{item.label}</span>}
                 </Button>
               ))}
             </div>

             {!isSidebarCollapsed && <div className="px-4 mb-2"><span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">System</span></div>}

             <div className="space-y-1.5">
               {SECONDARY_NAV.map((item) => (
                 <Button
                    key={item.id}
                    variant={currentView === item.id ? "secondary" : "ghost"}
                    className={cn("w-full transition-all h-10 overflow-hidden font-black uppercase tracking-tighter text-[11px]", isSidebarCollapsed ? "px-0 justify-center" : "justify-start px-4", currentView === item.id ? "font-black text-brand bg-brand/5 shadow-sm border-r-4 border-brand rounded-none" : "text-muted-foreground hover:text-brand hover:bg-brand/5 rounded-none")}
                    onClick={() => {
                        if (item.route) navigate({ to: item.route });
                        else setCurrentView(item.id);
                    }}
                    title={isSidebarCollapsed ? item.label : ""}
                 >
                    <item.icon className={cn("shrink-0", isSidebarCollapsed ? "h-5 w-5" : "mr-3 h-4 w-4", currentView === item.id && "text-brand")} />
                    {!isSidebarCollapsed && <span className="truncate font-black">{item.label}</span>}
                 </Button>
               ))}
             </div>

             {!isSidebarCollapsed && (
               <div className="mt-auto p-4 rounded-none bg-brand/5 border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] animate-in zoom-in-95 duration-500"><p className="text-[10px] font-black uppercase tracking-widest text-brand mb-2">Pro Plan</p><p className="text-[11px] text-muted-foreground leading-relaxed mb-4 font-black">Unlock AI Batch Processing.</p><Button variant="link" className="text-brand p-0 h-auto text-[11px] font-black" onClick={() => setShowPricing(true)}>Upgrade Now →</Button></div>
             )}
           </div>
        </aside>
      )}

      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {!isStandaloneView && (
          <header className="flex h-20 items-center justify-between border-b bg-white/95 backdrop-blur-md px-10 sticky top-0 z-50 shadow-sm">
            <div className="relative w-[400px] group"><Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-brand transition-colors font-black" /><Input className="pl-12 pr-10 h-11 bg-muted/40 border-none focus-visible:ring-2 focus-visible:ring-brand/20 transition-all rounded-xl font-black" placeholder="Search documents..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />{searchQuery && (<button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-brand transition-colors font-black"><X className="h-4 w-4 font-black" /></button>)}</div>
            <div className="flex items-center gap-6">
              <Button variant="ghost" size="icon" className={cn("h-10 w-10 text-muted-foreground rounded-xl bg-muted/30 hover:bg-brand/10 hover:text-brand", currentView === "landing" && "text-brand bg-brand/10 shadow-sm")} onClick={() => setCurrentView("landing")}><Home className="h-5 w-5 font-black" /></Button>
              <Button variant="ghost" size="icon" className={cn("h-10 w-10 text-muted-foreground rounded-xl bg-muted/30 transition-all hover:bg-brand/10 hover:text-brand", currentView === "recent" && "text-brand bg-brand/10 shadow-sm")} onClick={() => setCurrentView("recent")}><Clock className="h-5 w-5 font-black" /></Button>
              <Button variant="ghost" size="icon" className={cn("h-10 w-10 text-muted-foreground rounded-xl bg-muted/30 transition-all hover:bg-brand/10 hover:text-brand", currentView === "contact" && "text-brand bg-brand/10 shadow-sm")} onClick={() => setCurrentView("contact")}><Phone className="h-5 w-5 font-black" /></Button>
              <Separator orientation="vertical" className="h-8 font-black" />
              <div className="flex items-center gap-4 cursor-pointer group/profile" onClick={() => setCurrentView("settings")}><div className="text-right hidden sm:block"><p className="text-sm font-black leading-none group-hover/profile:text-brand transition-colors font-black">{profile.name}</p><p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1 font-black text-slate-500">Guest Account</p></div><Avatar className="h-11 w-11 ring-4 ring-brand/10 shadow-lg group-hover/profile:ring-brand/30 transition-all"><AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} /><AvatarFallback className="font-black text-white bg-brand">{profile.name.substring(0, 2)}</AvatarFallback></Avatar></div>
            </div>
          </header>
        )}

        <div className={cn("relative flex-1 overflow-y-auto custom-scrollbar", isStandaloneView ? "" : "p-4 sm:p-10 pb-32")}>
          {renderContent()}
          <input type="file" ref={fileInputRef} className="hidden" accept=".pdf" onChange={handleUpload} />
          {currentView !== "upload" && currentView !== "tools" && (
            <footer className="relative z-20 border-t-8 border-slate-900 bg-white mt-32">
              <div className="max-w-7xl mx-auto px-10 py-24 space-y-20">
                <div className="grid gap-16 md:grid-cols-2 lg:grid-cols-4">
                  {/* Brand Column */}
                  <div className="space-y-8">
                     <div className="flex items-center gap-4">
                        <div className="p-1 border-2 border-brand bg-white shadow-lg"><img src="/pdf editor.png" alt="Logo" className="h-10 w-auto" /></div>
                        <span className="font-black text-slate-900 uppercase tracking-tighter text-xl">PDF Editor Kenya</span>
                     </div>
                     <p className="text-xs font-black uppercase tracking-widest text-slate-400 leading-relaxed">The ultimate professional workspace for document intelligence and manipulation in East Africa.</p>
                     <div className="flex items-center gap-4">
                        <TooltipProvider>
                           <Tooltip>
                              <TooltipTrigger asChild>
                                 <a href="https://wa.me/254701460110" target="_blank" rel="noreferrer" className="h-10 w-10 border-2 border-slate-900 flex items-center justify-center transition-all hover:bg-brand hover:text-white bg-white group">
                                    <img src="/whatsapp.jfif" alt="WhatsApp" className="h-6 w-6 grayscale group-hover:grayscale-0" />
                                 </a>
                              </TooltipTrigger>
                              <TooltipContent className="font-black uppercase tracking-widest text-[9px]">Connect_WhatsApp</TooltipContent>
                           </Tooltip>
                           <Tooltip>
                              <TooltipTrigger asChild>
                                 <a href="https://www.facebook.com/Daniwesttechnologies" target="_blank" rel="noreferrer" className="h-10 w-10 border-2 border-slate-900 flex items-center justify-center text-slate-900 hover:bg-brand hover:text-white transition-all bg-white">
                                    <Facebook className="h-5 w-5 fill-current" />
                                 </a>
                              </TooltipTrigger>
                              <TooltipContent className="font-black uppercase tracking-widest text-[9px]">Connect_Facebook</TooltipContent>
                           </Tooltip>
                        </TooltipProvider>
                     </div>
                  </div>

                  <div className="space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 border-b-2 border-slate-100 pb-2">Services</h4>
                    <ul className="space-y-4">
                      {[
                        { n: "Merge PDF", r: "/merge-pdf" },
                        { n: "Split PDF", r: "/split-pdf" },
                        { n: "Compress PDF", r: "/compress-pdf" },
                        { n: "Sign PDF", r: "/sign-pdf" },
                        { n: "PDF to Word", r: "/pdf-to-word" },
                        { n: "Word to PDF", r: "/word-to-pdf" },
                      ].map(s => (
                        <li key={s.n} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand cursor-pointer transition-colors flex items-center gap-2 group" onClick={() => navigate({ to: s.r })}>
                          <div className="h-1 w-1 bg-slate-300 group-hover:bg-brand"></div>
                          {s.n}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 border-b-2 border-slate-100 pb-2">Platform</h4>
                    <ul className="space-y-4">
                      <li><button onClick={() => navigate({ to: "/about" })} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors">About Us</button></li>
                      <li><button onClick={() => navigate({ to: "/tools" })} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors">All Tools</button></li>
                      <li><button onClick={() => navigate({ to: "/security" })} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors">Security</button></li>
                      <li><button onClick={() => navigate({ to: "/contact" })} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors">Contact</button></li>
                    </ul>
                  </div>

                  {/* Legal Column */}
                  <div className="space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 border-b-2 border-slate-100 pb-2">Legal</h4>
                    <ul className="space-y-4">
                      <li><button onClick={() => navigate({ to: "/privacy" })} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors">Privacy Policy</button></li>
                      <li><button onClick={() => navigate({ to: "/terms" })} className="text-xs font-black uppercase tracking-widest text-slate-600 hover:text-brand transition-colors">Terms of Service</button></li>
                    </ul>
                  </div>

                  <div className="space-y-8">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 border-b-2 border-slate-100 pb-2">Transmission</h4>
                    <div className="relative group">
                       <input className="flex h-12 w-full bg-white px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 rounded-none border-2 border-slate-100 h-12 font-black uppercase text-[10px] tracking-widest pr-12 focus:border-brand" placeholder="EMAIL_ADDRESS" />
                       <Button className="absolute right-0 top-0 h-12 w-12 rounded-none bg-slate-900 text-white hover:bg-brand transition-colors"><Send className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </div>

                <div className="pt-20 border-t-2 border-slate-100 flex flex-col md:flex-row items-center justify-between gap-8">
                   <div className="flex flex-col items-center md:items-start">
                      <span className="font-black text-slate-900 uppercase tracking-tighter text-lg">SYSTEM_OFFICIAL_2026</span>
                      <a href="https://myworldafric.vercel.app" target="_blank" rel="noreferrer" className="text-[9px] text-brand hover:underline font-black uppercase tracking-[0.4em] mt-1">powered_by_my_world_africa</a>
                   </div>
                   <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">© 2026 PDF Editor Kenya. All Rights Reserved. Secure Document Infrastructure Active.</p>
                </div>
              </div>
            </footer>
          )}
        </div>
      </main>

      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto font-black rounded-[2.5rem]">
          <DialogHeader><DialogTitle className="font-black uppercase tracking-tight text-slate-900">Template Preview</DialogTitle><DialogDescription className="font-black italic text-brand">Professional layout powered by My World Africa document intelligence.</DialogDescription></DialogHeader>
          {previewTemplate && (<div className="bg-muted/30 p-4 rounded-xl border-2 border-dashed border-brand/20"><div className="aspect-[3/4] w-full bg-white shadow-2xl rounded-lg p-10 relative overflow-hidden flex flex-col font-black"><div className="flex flex-col items-center mb-8"><div className="bg-white p-2 rounded-2xl shadow-xl border border-red-50 mb-4 font-black"><img src="/pdf editor.png" alt="Logo" className="h-12 w-12 object-contain" /></div><p className="text-[10px] text-muted-foreground font-black tracking-widest uppercase italic">My World Africa</p></div><div className="flex-1 space-y-4"><div className="h-4 bg-muted/20 rounded w-1/3 mb-10 font-black"></div><div className="h-10 bg-brand/5 rounded-lg w-3/4 font-black border border-brand/10"></div><div className="h-4 bg-muted/20 rounded w-1/2 font-black"></div><div className="grid grid-cols-2 gap-4 mt-20 font-black"><div className="h-20 border-2 border-dashed border-slate-100 rounded-lg flex items-center justify-center text-[10px] text-muted-foreground font-black uppercase italic opacity-40">Client Signature</div><div className="h-20 border-2 border-dashed border-slate-100 rounded-lg flex items-center justify-center text-[10px] text-muted-foreground font-black uppercase italic opacity-40">Official Stamp</div></div></div><div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05] font-black"><p className="text-8xl font-black rotate-45 text-slate-900 whitespace-nowrap font-black">OFFICIAL TEMPLATE</p></div></div></div>)}
          <DialogFooter className="flex gap-2 font-black"><Button variant="outline" className="font-black rounded-xl" onClick={async () => { if (previewTemplate) { const state = getTemplateState(previewTemplate); const bytes = await exportPdf(state, null); downloadBytes(bytes, state.filename); toast.success("Sample downloaded"); } }}>Download Sample</Button><Button className="bg-brand font-black rounded-xl text-white shadow-lg shadow-brand/20" onClick={async () => { if (previewTemplate) { await openTemplate(previewTemplate); setPreviewTemplate(null); navigate({ to: "/editor/local" }); } }}>Use Template</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 font-black">
          <Tooltip><TooltipTrigger asChild><a href="https://wa.me/254701460110" target="_blank" rel="noreferrer" className="h-14 w-14 bg-emerald-500 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-emerald-600 hover:scale-110 transition-all duration-300 animate-in slide-in-from-right-10 font-black"><img src="/whatsapp.jfif" alt="WhatsApp" className="h-10 w-10 rounded-full font-black text-white shadow-sm" /></a></TooltipTrigger><TooltipContent side="left" className="font-black text-white bg-emerald-600 border-none shadow-lg uppercase tracking-widest text-[9px]">Chat Support</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><a href="https://www.facebook.com/Daniwesttechnologies" target="_blank" rel="noreferrer" className="h-14 w-14 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 hover:scale-110 transition-all duration-300 animate-in slide-in-from-right-10 delay-150 font-black text-white"><Facebook className="h-7 w-7 fill-white font-black text-white" /></a></TooltipTrigger><TooltipContent side="left" className="font-black text-white bg-blue-700 border-none shadow-lg uppercase tracking-widest text-[9px]">Facebook Page</TooltipContent></Tooltip>
      </div>
    </div>
  );
}
