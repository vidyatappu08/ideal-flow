import { Link } from "wouter";
import { ArrowRight, Wand2, Sparkles, LayoutDashboard, Settings, Video, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="px-6 py-4 flex items-center justify-between border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center gap-2 text-primary font-serif font-bold text-xl">
          <Wand2 className="size-5" />
          IDEAL FLOW
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link href="/">
            <span className="hover:text-foreground cursor-pointer transition-colors text-foreground">Home</span>
          </Link>
          <Link href="/dashboard">
            <span className="hover:text-foreground cursor-pointer transition-colors">Dashboard</span>
          </Link>
          <Link href="/settings">
            <span className="hover:text-foreground cursor-pointer transition-colors">Settings</span>
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="outline" className="hidden sm:flex">Log In</Button>
          </Link>
          <Link href="/dashboard">
            <Button className="gap-2">
              Enter Studio <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-5xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-8 border border-primary/20">
          <Sparkles className="size-3" />
          The Ultimate Creator Command Center
        </div>
        
        <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-tight text-foreground mb-6 leading-tight">
          Design your vision.<br />
          <span className="text-muted-foreground">Automate your content.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12">
          AI-powered content automation for interior design creators. Transform vague aesthetic ideas into polished reels, shorts, and image posts ready to publish.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <Link href="/dashboard">
            <Button size="lg" className="h-14 px-8 text-base gap-2 w-full sm:w-auto">
              Start Creating <Wand2 className="size-5" />
            </Button>
          </Link>
          <Link href="/automation">
            <Button size="lg" variant="outline" className="h-14 px-8 text-base gap-2 w-full sm:w-auto">
              Try Demo <ArrowRight className="size-5" />
            </Button>
          </Link>
        </div>

        <div className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 w-full">
          <div className="flex flex-col items-center text-center p-6 rounded-xl border border-border bg-card">
            <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
              <LayoutDashboard className="size-6" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Centralized Studio</h3>
            <p className="text-muted-foreground text-sm">Manage all your generated content, drafts, and published posts in one beautifully designed workspace.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 rounded-xl border border-border bg-card">
            <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
              <Video className="size-6" />
            </div>
            <h3 className="font-semibold text-lg mb-2">AI Video Generation</h3>
            <p className="text-muted-foreground text-sm">Turn text prompts and style references into captivating interior design reels and shorts.</p>
          </div>
          <div className="flex flex-col items-center text-center p-6 rounded-xl border border-border bg-card">
            <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
              <ImageIcon className="size-6" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Cross-Platform</h3>
            <p className="text-muted-foreground text-sm">Publish directly to Instagram, TikTok, YouTube, and Pinterest with a single click.</p>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border mt-auto">
        <p> IDEAL FLOW Studio. Designed for creators.</p>
      </footer>
    </div>
  );
}