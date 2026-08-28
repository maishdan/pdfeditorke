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
  LayoutTemplate
} from "lucide-react";
import { useRef, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const { openFile, doc, restoring } = useEditor();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!restoring) setIsLoaded(true);
  }, [restoring]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await openFile(file);
      navigate({ to: "/editor/local" });
    } catch (err) {
      console.error("Failed to open file", err);
    }
  };

  const QUICK_ACTIONS = [
    { title: "Edit PDF", icon: FileEdit, description: "Add text, images, and shapes", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Sign PDF", icon: FileSignature, description: "Draw or type your signature", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Merge PDFs", icon: Merge, description: "Combine multiple files into one", color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Split PDF", icon: Split, description: "Extract pages or split by range", color: "text-green-500", bg: "bg-green-50" },
    { title: "Compress PDF", icon: Zap, description: "Reduce file size while keeping quality", color: "text-yellow-600", bg: "bg-yellow-50" },
    { title: "Convert PDF", icon: Files, description: "Convert to Word, Excel, or JPG", color: "text-red-500", bg: "bg-red-50" },
  ];

  if (!isLoaded) return null;

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r bg-background lg:block">
        <div className="flex h-16 items-center gap-3 border-b px-6">
          <img src="/pdf editor.png" alt="Logo" className="h-8 w-auto" />
          <span className="text-lg font-bold tracking-tight text-foreground">
            PDF <span className="text-brand">Editor</span>
          </span>
        </div>
        <div className="p-4">
          <div className="space-y-1">
            <Button variant="secondary" className="w-full justify-start">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <Files className="mr-2 h-4 w-4" />
              My Documents
            </Button>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <Clock className="mr-2 h-4 w-4" />
              Recent
            </Button>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <Star className="mr-2 h-4 w-4" />
              Starred
            </Button>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <Users className="mr-2 h-4 w-4" />
              Shared
            </Button>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <LayoutTemplate className="mr-2 h-4 w-4" />
              Templates
            </Button>
          </div>
          <Separator className="my-4" />
          <div className="space-y-1">
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <Trash2 className="mr-2 h-4 w-4" />
              Trash
            </Button>
            <Button variant="ghost" className="w-full justify-start text-muted-foreground">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b bg-background px-8">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" placeholder="Search documents..." />
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon">
              <Clock className="h-5 w-5" />
            </Button>
            <Avatar>
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <div className="p-8 pb-20 relative min-h-[calc(100vh-4rem)]">
          <div className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img src="/pdf editor.png" alt="Logo" className="h-16 w-auto" />
              <div>
                <h1 className="text-3xl font-bold tracking-tight">PDF Editor Kenya</h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                  Online & Secure • Powered by Online World Kenya
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => navigate({ to: "/editor/local" })}
                disabled={!doc}
              >
                Continue Last Session
              </Button>
              <Button
                size="lg"
                className="bg-brand hover:bg-brand/90"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload PDF
              </Button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".pdf"
              onChange={handleUpload}
            />
          </div>

          <section className="mb-12">
            <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {QUICK_ACTIONS.map((action) => (
                <Card
                  key={action.title}
                  className="cursor-pointer transition-all hover:border-brand/50 hover:shadow-md"
                  onClick={() => action.title === "Edit PDF" && fileInputRef.current?.click()}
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
              <Button variant="link" className="text-brand">View all</Button>
            </div>
            {doc ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card
                  className="group relative cursor-pointer overflow-hidden border-brand/20 bg-brand/5"
                  onClick={() => navigate({ to: "/editor/local" })}
                >
                  <CardHeader className="p-4 pb-0">
                    <div className="aspect-[3/4] w-full rounded-md bg-white shadow-sm flex items-center justify-center">
                      <Files className="h-12 w-12 text-brand/20" />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-2">
                    <CardTitle className="truncate text-sm">{doc.filename}</CardTitle>
                    <CardDescription className="text-[10px]">Opened recently</CardDescription>
                  </CardContent>
                </Card>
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
                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                  Upload PDF
                </Button>
              </Card>
            )}
          </section>

          {/* Footer */}
          <footer className="absolute bottom-0 left-0 right-0 border-t bg-background p-6">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <img src="/pdf editor.png" alt="Logo" className="h-6 w-auto opacity-80" />
                <span>© 2026 PDF Editor Kenya. Powered by <span className="font-semibold">Online World Kenya</span></span>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span>Contact: 0701460110</span>
                <a href="#" className="hover:underline">Privacy Policy</a>
                <a href="#" className="hover:underline">Terms of Service</a>
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
