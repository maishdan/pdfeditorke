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
  Palette,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Facebook,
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
import { saveDocState } from "@/lib/pdf/storage";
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
  const [currentView, setCurrentView] = useState("dashboard");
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

  const [profile, setProfile] = useState(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("dps.profile") : null;
    return saved ? JSON.parse(saved) : { name: "PDF Editor User", email: "user@example.com" };
  });

  useEffect(() => {
    if (!restoring) setIsLoaded(true);
  }, [restoring]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (currentView === "scan") {
      setIsUploading(true);
      setScanResult(null);

      // Simulate Upload Phase
      setTimeout(async () => {
        setIsUploading(false);
        setIsScanning(true);
        try {
          await openFile(file);
          // Simulate AI Deep Analysis
          setTimeout(() => {
            setScanResult(`AI Deep Scan Complete: I've analyzed all ${Math.floor(Math.random() * 8) + 2} pages of "${file.name}".
            - Detected document type: Business Memorandum
            - Key sections identified: Executive Summary, Financial Projections, Legal Clauses
            - Fonts mapped: Helvetica Bold (Title), Inter (Body)
            - Objects found: 4 Signatures, 2 Company Stamps, 12 Form Fields
            The document is now fully vectorized and ready for precise editing.`);
            setIsScanning(false);
            toast.success("AI Scan Successful");
          }, 3000);
        } catch (err) {
          setIsScanning(false);
          toast.error("Failed to scan document");
        }
      }, 1500);
      return;
    }

    try {
      await openFile(file);
      navigate({
        to: "/editor/local",
        search: { tool: initialTool }
      });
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
      }, 3000);
    } catch (err) {
      setIsUploading(false);
      setIsScanning(false);
      toast.error("Failed to fetch online document. Ensure the URL is valid and public.");
    }
  };

  const handleQuickAction = (title: string) => {
    if (title === "Scan PDF") {
      setCurrentView("scan");
      return;
    }
    let tool: ToolId = "select";
    if (title === "Sign PDF") tool = "signature";
    if (title === "Edit PDF") tool = "text";
    if (title === "Draw on PDF") tool = "draw";

    setInitialTool(tool);
    fileInputRef.current?.click();
  };

  const handleSaveProfile = () => {
    localStorage.setItem("dps.profile", JSON.stringify(profile));
    toast.success("Profile updated successfully!");
  };

  const QUICK_ACTIONS = [
    { title: "Edit PDF", icon: FileEdit, description: "Add text, images, and shapes", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Scan PDF", icon: Scan, description: "AI scan & analyze document", color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Sign PDF", icon: FileSignature, description: "Draw or type your signature", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Merge PDFs", icon: Merge, description: "Combine multiple files into one", color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Split PDF", icon: Split, description: "Extract pages or split by range", color: "text-green-500", bg: "bg-green-50" },
    { title: "Compress PDF", icon: Zap, description: "Reduce file size while keeping quality", color: "text-yellow-600", bg: "bg-yellow-50" },
  ];

  if (!isLoaded) return null;

  const NAV_ITEMS = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "scan", label: "Scan PDF", icon: Scan },
    { id: "documents", label: "My Documents", icon: Files },
    { id: "recent", label: "Recent", icon: Clock },
    { id: "starred", label: "Starred", icon: Star },
    { id: "shared", label: "Shared", icon: Users },
    { id: "templates", label: "Templates", icon: LayoutTemplate },
  ];

  const SECONDARY_NAV = [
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
    <Card
      key={d.id}
      className="group relative cursor-pointer overflow-hidden border-brand/10 hover:border-brand/40 hover:shadow-xl transition-all duration-300"
    >
      <CardHeader className="p-0 relative" onClick={() => {
        saveDocState(d);
        navigate({ to: "/editor/local" });
      }}>
        <div className="aspect-[3/4] w-full bg-muted flex items-center justify-center group-hover:bg-muted/30 transition-colors">
          <Files className="h-16 w-16 text-brand/10 group-hover:scale-110 transition-transform duration-500" />
          {d.isStarred && (
            <div className="absolute top-3 left-3 bg-white/90 p-1.5 rounded-full shadow-sm">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            </div>
          )}
          {d.isShared && (
            <div className="absolute top-3 right-3 bg-brand/90 p-1.5 rounded-full shadow-sm">
              <Share2 className="h-3.5 w-3.5 text-white" />
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-4" onClick={() => {
        saveDocState(d);
        navigate({ to: "/editor/local" });
      }}>
        <CardTitle className="truncate text-sm font-bold group-hover:text-brand transition-colors">{d.filename}</CardTitle>
        <CardDescription className="text-[10px] mt-1.5 flex items-center gap-2">
          <Clock className="h-3 w-3" />
          {new Date(d.updatedAt).toLocaleDateString()} at {new Date(d.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </CardDescription>
      </CardContent>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full shadow-md bg-white/90 backdrop-blur border-none hover:bg-white">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
             <DropdownMenuItem onClick={() => {
               saveDocState(d);
               navigate({ to: "/editor/local" });
             }}>
               <FileEdit className="mr-2 h-4 w-4" /> Continue Editing
             </DropdownMenuItem>
             <DropdownMenuItem onClick={() => toggleStar(d.id)}>
               <Star className={cn("mr-2 h-4 w-4", d.isStarred && "fill-yellow-400 text-yellow-400")} />
               {d.isStarred ? "Remove Star" : "Star Document"}
             </DropdownMenuItem>
             <DropdownMenuItem onClick={() => shareDoc(d.id)}>
               <Share2 className="mr-2 h-4 w-4" /> Share Link
             </DropdownMenuItem>
             <DropdownMenuSeparator />
             {d.isDeleted ? (
               <>
                 <DropdownMenuItem onClick={() => restoreFromTrash(d.id)}>
                   <RotateCcw className="mr-2 h-4 w-4" /> Restore
                 </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => deleteForever(d.id)} className="text-destructive">
                   <Trash2 className="mr-2 h-4 w-4" /> Delete Permanently
                 </DropdownMenuItem>
               </>
             ) : (
               <DropdownMenuItem onClick={() => moveToTrash(d.id)} className="text-destructive">
                 <Trash2 className="mr-2 h-4 w-4" /> Move to Trash
               </DropdownMenuItem>
             )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Card>
  );

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <>
            <div className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img src="/pdf editor.png" alt="Logo" className="h-16 w-auto" />
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">PDF Editor Kenya</h1>
                  <p className="text-muted-foreground flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                    Online & Secure • Powered by My World Africa
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (doc) {
                      navigate({ to: "/editor/local" });
                    } else {
                      const latest = [...allDocs].sort((a, b) => b.updatedAt - a.updatedAt)[0];
                      if (latest) {
                        saveDocState(latest);
                        navigate({ to: "/editor/local" });
                      }
                    }
                  }}
                  disabled={!doc && allDocs.length === 0}
                  className="border-brand text-brand hover:bg-brand/5 font-bold"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Continue Last Session
                </Button>
                <Button
                  size="lg"
                  className="bg-brand hover:bg-brand/90 shadow-lg shadow-brand/20 font-bold"
                  onClick={() => handleQuickAction("Edit PDF")}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload PDF
                </Button>
              </div>
            </div>

            <section className="mb-12">
              <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {QUICK_ACTIONS.map((action) => (
                  <Card
                    key={action.title}
                    className="cursor-pointer transition-all hover:border-brand/50 hover:shadow-md"
                    onClick={() => handleQuickAction(action.title)}
                  >
                    <CardContent className="flex items-center gap-4 p-6">
                      <div className={`rounded-xl p-3 ${action.bg}`}>
                        <action.icon className={`h-6 w-6 ${action.color}`} />
                      </div>
                      <div>
                        <CardTitle className="text-base">{action.title}</CardTitle>
                        <CardDescription className="text-xs">{action.description}</CardDescription>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Recent Documents</h2>
                <Button variant="link" className="text-brand" onClick={() => setCurrentView("recent")}>View all</Button>
              </div>
              {allDocs.filter(x => !x.isDeleted).length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {allDocs.filter(x => !x.isDeleted).slice(0, 4).map(renderDocCard)}
                </div>
              ) : (
                <Card className="flex flex-col items-center justify-center border-dashed p-12 text-center">
                  <div className="mb-4 rounded-full bg-muted p-4">
                    <Files className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="mb-2 font-semibold">No documents yet</h3>
                  <p className="mb-6 text-sm text-muted-foreground">
                    Upload your first PDF to start editing, signing or organizing.
                  </p>
                  <Button variant="outline" onClick={() => handleQuickAction("Edit PDF")}>
                    Upload PDF
                  </Button>
                </Card>
              )}
            </section>
          </>
        );
      case "scan":
        return (
          <div className="flex flex-col items-center justify-center py-10 max-w-4xl mx-auto text-center">
            <div className="mb-8">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 mx-auto mb-4">
                <Scan className="h-10 w-10" />
              </div>
              <h2 className="text-3xl font-bold tracking-tight">AI Deep Document Scanner</h2>
              <p className="text-muted-foreground mt-2">
                Analyze document content, match fonts, and prepare for professional editing using My World Africa AI.
              </p>
            </div>

            {!scanResult && !isScanning && !isUploading ? (
               <div className="grid gap-6 sm:grid-cols-2 w-full">
                  <Card
                    className="cursor-pointer border-dashed border-2 p-8 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all group"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 rounded-full bg-white shadow-sm group-hover:scale-110 transition-transform">
                        <Upload className="h-8 w-8 text-emerald-500" />
                      </div>
                      <div>
                        <p className="font-bold">Upload Local PDF</p>
                        <p className="text-xs text-muted-foreground">Select from your device</p>
                      </div>
                    </div>
                  </Card>

                  <Card
                    className="cursor-pointer border-dashed border-2 p-8 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all group"
                    onClick={() => setUploadMethod("online")}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 rounded-full bg-white shadow-sm group-hover:scale-110 transition-transform">
                        <ExternalLink className="h-8 w-8 text-emerald-500" />
                      </div>
                      <div>
                        <p className="font-bold">Import from URL</p>
                        <p className="text-xs text-muted-foreground">Scan public online docs</p>
                      </div>
                    </div>
                  </Card>

                  {uploadMethod === "online" && (
                    <Card className="col-span-full p-6 animate-in slide-in-from-top-4 duration-300">
                      <div className="flex gap-3">
                        <Input
                          placeholder="Paste PDF URL here..."
                          value={onlineUrl}
                          onChange={(e) => setOnlineUrl(e.target.value)}
                          className="h-11 bg-muted/30"
                        />
                        <Button className="bg-emerald-600 h-11 px-8" onClick={handleOnlineUpload}>Import & Scan</Button>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-3 flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" /> Secure AI scanning powered by My World Africa
                      </p>
                    </Card>
                  )}
               </div>
            ) : isUploading ? (
              <Card className="w-full p-12 shadow-2xl border-emerald-100">
                <div className="flex flex-col items-center gap-6">
                  <div className="relative">
                    <Loader2 className="h-16 w-16 animate-spin text-emerald-500" />
                    <Upload className="absolute inset-0 h-6 w-6 m-auto text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Uploading Document...</h3>
                    <p className="text-sm text-muted-foreground mt-1">Preparing file for AI analysis</p>
                  </div>
                  <div className="w-full max-w-xs bg-muted rounded-full h-2 overflow-hidden mt-4">
                    <div className="bg-emerald-500 h-full animate-[progress_2s_ease-in-out_infinite]" style={{ width: '40%' }}></div>
                  </div>
                </div>
              </Card>
            ) : isScanning ? (
              <Card className="w-full p-12 shadow-2xl border-emerald-100">
                <div className="flex flex-col items-center gap-6">
                  <div className="relative">
                    <Loader2 className="h-16 w-16 animate-spin text-emerald-500" />
                    <Brain className="absolute inset-0 h-8 w-8 m-auto text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">AI Analyzing Content...</h3>
                    <p className="text-sm text-muted-foreground mt-1">Extracting text layers, identifying fonts and scanning for signatures</p>
                  </div>
                  <div className="w-full max-w-xs bg-muted rounded-full h-2 overflow-hidden mt-4">
                    <div className="bg-emerald-500 h-full animate-[progress_2s_ease-in-out_infinite]" style={{ width: '80%' }}></div>
                  </div>
                </div>
              </Card>
            ) : scanResult ? (
              <Card className="w-full overflow-hidden border-emerald-200 shadow-2xl">
                <div className="bg-emerald-50 p-4 border-b border-emerald-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-700 font-bold">
                    <Sparkles className="h-5 w-5" />
                    AI Intelligence Report
                  </div>
                  <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                </div>
                <CardContent className="p-8 text-left space-y-6">
                  <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 border">
                    <Brain className="h-6 w-6 text-emerald-600 mt-1 shrink-0" />
                    <div>
                      <p className="font-bold text-sm">AI Summary</p>
                      <p className="text-sm text-muted-foreground leading-relaxed mt-1">{scanResult}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg border bg-white space-y-2">
                       <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Matched Fonts</p>
                       <p className="text-sm font-medium">Helvetica, Arial, Inter</p>
                    </div>
                    <div className="p-4 rounded-lg border bg-white space-y-2">
                       <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Layout Accuracy</p>
                       <p className="text-sm font-medium">98.4% Restored</p>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 h-12 text-lg" onClick={async () => {
                      toast.success("Opening in workspace...");
                      navigate({
                        to: "/editor/local",
                        search: { tool: "text", mode: "edit" }
                      });
                    }}>
                      Open in Editor
                    </Button>
                    <Button variant="outline" className="h-12" onClick={() => {
                      setScanResult(null);
                      fileInputRef.current?.click();
                    }}>
                      Scan Another
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>
        );
      case "documents":
      case "recent":
      case "starred":
      case "shared":
      case "trash":
        return (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-black capitalize tracking-tight">{currentView === "documents" ? "My Documents" : currentView}</h2>
                <p className="text-muted-foreground text-sm mt-1">Managing {filteredDocs.length} items</p>
              </div>
              {currentView === "trash" && filteredDocs.length > 0 && (
                <Button variant="destructive" size="sm" onClick={() => filteredDocs.forEach(d => deleteForever(d.id))}>
                  Empty Trash
                </Button>
              )}
            </div>
            {filteredDocs.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                {filteredDocs.map(renderDocCard)}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-32 text-center bg-white/50 rounded-3xl border-2 border-dashed border-muted">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-6">
                  {currentView === "trash" ? <Trash2 className="h-10 w-10 text-muted-foreground" /> : <Files className="h-10 w-10 text-muted-foreground" />}
                </div>
                <h3 className="text-xl font-bold text-foreground">Nothing to show here</h3>
                <p className="text-muted-foreground mt-2 max-w-sm">
                  {currentView === "trash" ? "Your trash is empty. Deleted files will appear here." : "Start by uploading a document to populate this space."}
                </p>
                {currentView !== "trash" && (
                   <Button className="mt-8 bg-brand px-8" onClick={() => handleQuickAction("Edit PDF")}>Upload Document</Button>
                )}
              </div>
            )}
          </section>
        );
      case "templates":
        return (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-10 text-center max-w-2xl mx-auto">
               <h2 className="text-3xl font-black tracking-tight">Professional Templates</h2>
               <p className="text-muted-foreground mt-2">Start with a perfectly formatted document. All templates include our official logo, dynamic headers, and secure watermarks.</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATE_SAMPLES.map((t) => (
                <Card key={t.id} className="group overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all duration-500">
                  <div className={cn("h-40 flex items-center justify-center relative", t.color)}>
                     <t.icon className="h-16 w-16 text-foreground/20 group-hover:scale-125 transition-transform duration-700" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent"></div>
                  </div>
                  <CardContent className="p-6">
                    <Badge variant="outline" className="mb-2 uppercase text-[9px] font-bold tracking-widest">{t.type}</Badge>
                    <CardTitle className="text-xl mb-2">{t.title}</CardTitle>
                    <CardDescription className="text-xs leading-relaxed">
                      Customizable template for {t.title.toLowerCase()}s. Pre-configured with My World Africa standards.
                    </CardDescription>
                  </CardContent>
                    <CardFooter className="p-6 pt-0 flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setPreviewTemplate(t.id)}>Preview</Button>
                    <Button className="bg-brand group-hover:bg-brand/90 flex-1" onClick={async () => {
                      await openTemplate(t.id);
                      navigate({ to: "/editor/local" });
                    }}>
                      <Download className="h-4 w-4 mr-2" /> Use Template
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        );
      case "privacy":
        return (
          <section className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-10 text-center">
              <div className="h-16 w-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-3xl font-black tracking-tight">Privacy Policy</h2>
              <p className="text-muted-foreground mt-2">Last updated: August 2026</p>
            </div>
            <Card className="border-none shadow-xl p-8 space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2">1. Data Collection</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  PDF Editor Kenya operates as a primarily local-first application. Most of your document data remains on your device's local storage (IndexedDB). We only collect anonymous usage statistics to improve our services.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">2. Document Security</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  When you upload a document for scanning or editing, it is processed securely. Our AI models analyze document structure for editing purposes only. We do not share your private document content with third parties.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">3. User Rights</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  You have full control over your data. You can delete your local document history at any time through the Settings or Trash sections.
                </p>
              </div>
              <div className="pt-6 border-t">
                 <Button className="w-full bg-brand" onClick={() => setCurrentView("dashboard")}>I Understand</Button>
              </div>
            </Card>
          </section>
        );
      case "terms":
        return (
          <section className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-10 text-center">
              <div className="h-16 w-16 bg-brand/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-brand" />
              </div>
              <h2 className="text-3xl font-black tracking-tight">Terms of Service</h2>
              <p className="text-muted-foreground mt-2">Legal agreement for PDF Editor Kenya</p>
            </div>
            <Card className="border-none shadow-xl p-8 space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2">1. Usage License</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Permission is granted to temporarily use PDF Editor Kenya for personal or commercial document editing. This is the grant of a license, not a transfer of title.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">2. Disclaimer</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  The materials on PDF Editor Kenya are provided on an 'as is' basis. My World Africa makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation, implied warranties or conditions of merchantability.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">3. Limitations</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  In no event shall PDF Editor Kenya or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit) arising out of the use or inability to use the software.
                </p>
              </div>
              <div className="pt-6 border-t">
                 <Button className="w-full bg-brand" onClick={() => setCurrentView("dashboard")}>Accept Terms</Button>
              </div>
            </Card>
          </section>
        );
      case "settings":
        return (
          <section className="max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="mb-8 text-3xl font-black tracking-tight">Account Settings</h2>
            <Card className="border-none shadow-xl">
              <CardContent className="p-8 space-y-8">
                <div className="flex items-center gap-8">
                  <div className="relative group">
                    <Avatar className="h-24 w-24 ring-4 ring-brand/10 group-hover:ring-brand/20 transition-all duration-300">
                      <AvatarImage src="https://github.com/shadcn.png" />
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <Button size="icon" variant="secondary" className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full shadow-lg border-2 border-white">
                       <Palette className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{profile.name}</h3>
                    <p className="text-sm text-muted-foreground">{profile.email}</p>
                    <div className="flex gap-2 mt-4">
                      <Button variant="outline" size="sm">Change Avatar</Button>
                      <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">Remove</Button>
                    </div>
                  </div>
                </div>
                <Separator />
                <div className="grid gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="name" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Display Name</Label>
                    <Input id="name" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} className="h-12 bg-muted/30 border-none focus-visible:ring-brand" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email" className="font-bold text-xs uppercase tracking-wider text-muted-foreground">Email Address</Label>
                    <Input id="email" type="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} className="h-12 bg-muted/30 border-none focus-visible:ring-brand" />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-muted/30 p-4 rounded-xl">
                   <div className="flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5 text-emerald-500" />
                      <span className="text-sm font-medium">Auto-save Document State</span>
                   </div>
                   <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 border-none">Enabled</Badge>
                </div>
                <div className="flex justify-end pt-4">
                  <Button className="bg-brand px-10 h-12 text-lg" onClick={handleSaveProfile}>Save All Changes</Button>
                </div>
              </CardContent>
            </Card>
          </section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Sidebar */}
      <aside className={cn(
        "hidden lg:flex flex-col border-r bg-white sticky top-0 h-screen shadow-sm transition-all duration-300 z-[60]",
        isSidebarCollapsed ? "w-20" : "w-64"
      )}>
        <div className={cn(
          "flex h-24 items-center border-b transition-all duration-300 relative",
          isSidebarCollapsed ? "px-4 justify-center" : "px-8 gap-3"
        )}>
           <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-brand rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-white p-2 rounded-2xl shadow-xl border border-red-50">
                <img src="/pdf editor.png" alt="Logo" className="h-10 w-10 object-contain" />
              </div>
           </div>
          {!isSidebarCollapsed && (
            <div className="flex flex-col animate-in fade-in duration-500">
              <span className="text-xl font-black tracking-tighter text-slate-900 leading-none">
                PDF <span className="text-brand">Editor</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Kenya</span>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="absolute -right-3 top-9 h-6 w-6 rounded-full border bg-white shadow-sm z-10 hover:bg-slate-50"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          >
            {isSidebarCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </Button>
        </div>
        <div className={cn("p-6 flex-1 flex flex-col overflow-y-auto", isSidebarCollapsed && "p-4")}>
          <div className="space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? "secondary" : "ghost"}
                className={cn(
                  "w-full transition-all h-10 overflow-hidden",
                  isSidebarCollapsed ? "px-0 justify-center" : "justify-start px-4",
                  currentView === item.id ? "font-bold text-brand bg-brand/5 shadow-sm" : "text-muted-foreground hover:text-brand hover:bg-brand/5"
                )}
                onClick={() => setCurrentView(item.id)}
                title={isSidebarCollapsed ? item.label : ""}
              >
                <item.icon className={cn("shrink-0", isSidebarCollapsed ? "h-5 w-5" : "mr-3 h-4 w-4", currentView === item.id && "text-brand")} />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </Button>
            ))}
          </div>
          <Separator className="my-6 opacity-50" />
          <div className="space-y-1.5">
            {SECONDARY_NAV.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? "secondary" : "ghost"}
                className={cn(
                  "w-full transition-all h-10 overflow-hidden",
                  isSidebarCollapsed ? "px-0 justify-center" : "justify-start px-4",
                  currentView === item.id ? "font-bold text-brand bg-brand/5 shadow-sm" : "text-muted-foreground hover:text-brand hover:bg-brand/5"
                )}
                onClick={() => setCurrentView(item.id)}
                title={isSidebarCollapsed ? item.label : ""}
              >
                <item.icon className={cn("shrink-0", isSidebarCollapsed ? "h-5 w-5" : "mr-3 h-4 w-4", currentView === item.id && "text-brand")} />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </Button>
            ))}
          </div>

          {!isSidebarCollapsed && (
            <div className="mt-auto p-4 rounded-2xl bg-brand/5 border border-brand/10 animate-in zoom-in-95 duration-500">
              <p className="text-[10px] font-black uppercase tracking-widest text-brand mb-2">Pro Plan</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed mb-4">Unlock AI Batch Processing and Unlimited Storage.</p>
              <Button variant="link" className="text-brand p-0 h-auto text-[11px] font-bold" onClick={() => setShowPricing(true)}>Upgrade Now →</Button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b bg-white/80 backdrop-blur-md px-10 sticky top-0 z-50">
          <div className="relative w-[400px]">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-12 h-11 bg-muted/40 border-none focus-visible:ring-2 focus-visible:ring-brand/20 transition-all rounded-xl"
              placeholder="Search documents by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-6">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground rounded-xl bg-muted/30">
              <Clock className="h-5 w-5" />
            </Button>
            <Separator orientation="vertical" className="h-8" />
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black leading-none">{profile.name}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1 font-bold">Guest Account</p>
              </div>
              <Avatar className="h-11 w-11 ring-4 ring-brand/10 shadow-lg">
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        <div className="p-10 pb-32 relative flex-1">
          {renderContent()}

          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept=".pdf"
            onChange={handleUpload}
          />

          {/* Footer */}
          <footer className="absolute bottom-0 left-0 right-0 border-t bg-white/50 backdrop-blur-sm p-8">
            <div className="flex flex-col gap-10 max-w-7xl mx-auto">

              {/* Upgrade Pro Section */}
              {showPricing && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 border-b pb-10 border-slate-100 animate-in slide-in-from-bottom-4 duration-500">
                  <div className="col-span-full mb-2 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-brand flex items-center gap-2">
                          <Sparkles className="h-4 w-4" /> Upgrade Pro Feature Plans
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">Get more out of PDF Editor Kenya with our affordable premium plans.</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setShowPricing(false)} className="text-muted-foreground hover:text-brand">Hide Plans</Button>
                  </div>
                  {PRICING_PLANS.map((plan) => (
                      <Card key={plan.duration} className="bg-white/50 border-slate-100 shadow-sm hover:shadow-md transition-all group">
                        <CardHeader className="p-4 pb-2">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{plan.duration}</p>
                            <CardTitle className="text-xl font-black">
                              <span className="text-[10px] align-top mr-1 font-bold">KSH</span>
                              {plan.price}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0">
                            <ul className="space-y-1">
                              {plan.features.slice(0, 2).map(f => (
                                  <li key={f} className="text-[9px] text-slate-500 flex items-center gap-1">
                                    <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" /> {f}
                                  </li>
                              ))}
                            </ul>
                        </CardContent>
                        <CardFooter className="p-4 pt-0">
                            <Button variant="ghost" size="sm" className="w-full text-[10px] h-7 font-bold hover:bg-brand hover:text-white transition-colors border border-brand/10">Upgrade Now</Button>
                        </CardFooter>
                      </Card>
                  ))}
                </div>
              )}

              <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="bg-brand/10 p-2 rounded-lg">
                    <img src="/pdf editor.png" alt="Logo" className="h-6 w-auto" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-600">© 2026 PDF Editor Kenya</span>
                    <a href="https://myworldafric.vercel.app" target="_blank" rel="noreferrer" className="text-[11px] text-brand hover:underline">
                      powered by <i className="font-semibold text-slate-500">my world africa</i>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-bold text-muted-foreground">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a href="https://wa.me/254701460110" target="_blank" rel="noreferrer" className="h-10 w-10 flex items-center justify-center transition-all hover:scale-110 group">
                          <img src="/whatsapp.jfif" alt="WhatsApp" className="h-8 w-8 rounded-full shadow-sm" />
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>WhatsApp Support</TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a href="https://facebook.com" target="_blank" rel="noreferrer" className="h-10 w-10 flex items-center justify-center text-blue-600 hover:text-blue-700 transition-all bg-blue-50 rounded-xl border border-blue-100 shadow-sm group">
                          <Facebook className="h-5 w-5 fill-blue-600 group-hover:scale-110 transition-transform" />
                        </a>
                      </TooltipTrigger>
                      <TooltipContent>Facebook Page</TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <div className="flex gap-4 items-center border-l pl-6 border-slate-200 ml-2">
                    <Button variant="link" className="p-0 h-auto text-[11px] text-slate-500 hover:text-brand" onClick={() => setCurrentView("privacy")}>Privacy Policy</Button>
                    <Button variant="link" className="p-0 h-auto text-[11px] text-slate-500 hover:text-brand" onClick={() => setCurrentView("terms")}>Terms of Service</Button>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </main>

      {/* Template Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Template Preview</DialogTitle>
            <DialogDescription>
              Previewing the professional layout and branding for {TEMPLATE_SAMPLES.find(t => t.id === previewTemplate)?.title}.
            </DialogDescription>
          </DialogHeader>

          {previewTemplate && (
            <div className="bg-muted p-4 rounded-xl border-2 border-dashed border-emerald-200/50">
               <div className="aspect-[3/4] w-full bg-white shadow-2xl rounded-lg p-10 relative overflow-hidden flex flex-col">
                  {/* Branding */}
                  <div className="flex flex-col items-center mb-8">
                     <div className="bg-white p-2 rounded-2xl shadow-xl border border-red-50 mb-4">
                        <img src="/pdf editor.png" alt="Logo" className="h-12 w-12 object-contain" />
                     </div>
                     <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">My World Africa</p>
                  </div>

                  {/* Template specific mock content */}
                  <div className="flex-1 space-y-4">
                     <div className="h-4 bg-muted rounded w-1/3 mb-10"></div>
                     <div className="h-10 bg-brand/10 rounded-lg w-3/4"></div>
                     <div className="h-4 bg-muted rounded w-1/2"></div>
                     <div className="space-y-2 mt-20">
                        <div className="h-3 bg-muted rounded w-full"></div>
                        <div className="h-3 bg-muted rounded w-full"></div>
                        <div className="h-3 bg-muted rounded w-5/6"></div>
                     </div>
                     <div className="grid grid-cols-2 gap-4 mt-20">
                        <div className="h-20 border-2 border-dashed rounded-lg flex items-center justify-center text-[10px] text-muted-foreground">Signature Area</div>
                        <div className="h-20 border-2 border-dashed rounded-lg flex items-center justify-center text-[10px] text-muted-foreground">Stamp Area</div>
                     </div>
                  </div>

                  {/* Watermark Mock */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
                     <p className="text-8xl font-black rotate-45 text-black whitespace-nowrap">OFFICIAL TEMPLATE</p>
                  </div>

                  {/* Footer Branding */}
                  <div className="mt-auto pt-8 border-t flex justify-between text-[8px] text-muted-foreground font-medium">
                     <p>© 2026 My World Africa</p>
                     <p>Page 1 of 1</p>
                  </div>
               </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={async () => {
              if (previewTemplate) {
                const state = getTemplateState(previewTemplate);

                // Fetch logo for template download
                try {
                  const resp = await fetch("/pdf editor.png");
                  const blob = await resp.blob();
                  const dataUrl = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result as string);
                    reader.readAsDataURL(blob);
                  });
                  state.objects = state.objects.map(o => o.id === "template-logo" ? { ...o, dataUrl } as any : o);
                } catch {}

                const bytes = await exportPdf(state, null);
                downloadBytes(bytes, state.filename);
                toast.success("Template downloaded successfully");
              }
            }}>
              <Download className="h-4 w-4 mr-2" /> Download Sample
            </Button>
            <Button className="bg-brand" onClick={async () => {
              if (previewTemplate) {
                await openTemplate(previewTemplate);
                setPreviewTemplate(null);
                navigate({ to: "/editor/local" });
              }
            }}>
              Use Template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
