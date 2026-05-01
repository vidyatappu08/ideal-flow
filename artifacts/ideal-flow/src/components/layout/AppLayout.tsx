import { Link, useLocation } from "wouter";
import { 
  Home, 
  LayoutDashboard, 
  Wand2, 
  Image as ImageIcon, 
  History, 
  Puzzle, 
  Settings 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Automation", href: "/automation", icon: Wand2 },
    { name: "Content", href: "/content", icon: ImageIcon },
    { name: "History", href: "/history", icon: History },
    { name: "Integrations", href: "/integrations", icon: Puzzle },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
        <div className="p-6">
          <Link href="/">
            <div className="flex items-center gap-2 font-serif text-xl font-semibold tracking-tight cursor-pointer text-sidebar-primary">
              <div className="size-8 rounded-sm bg-sidebar-primary flex items-center justify-center">
                <Wand2 className="size-4 text-sidebar-primary-foreground" />
              </div>
              IDEAL FLOW
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer",
                    isActive 
                      ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="size-4" />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-sidebar-accent cursor-pointer transition-colors">
            <div className="size-8 rounded-full bg-sidebar-primary/20 flex items-center justify-center text-sidebar-primary font-medium text-xs">
              IF
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium">Studio Account</span>
              <span className="text-xs text-sidebar-foreground/60">Pro Plan</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
