import { useLocation } from "wouter";
import { Search, Map, Heart, BarChart3, User, QrCode } from "lucide-react";

interface BottomNavigationProps {
  currentPage: string;
}

export default function BottomNavigation({ currentPage }: BottomNavigationProps) {
  const [, setLocation] = useLocation();

  const navItems = [
    { id: "search", label: "Search", icon: Search, path: "/" },
    { id: "scanner", label: "Scan", icon: QrCode, path: "/scanner" },
    { id: "map", label: "Map", icon: Map, path: "/map" },
    { id: "favorites", label: "Saved", icon: Heart, path: "/favorites" },
    { id: "reports", label: "Reports", icon: BarChart3, path: "/reports" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-2 z-50">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center space-y-1 py-2 px-3 transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`nav-${item.id}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
