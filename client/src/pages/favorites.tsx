import BottomNavigation from "@/components/bottom-navigation";
import { Heart } from "lucide-react";

export default function Favorites() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-primary flex items-center">
            <Heart className="mr-2 h-5 w-5" />
            Saved Items
          </h1>
        </div>
      </header>

      <main className="pb-20">
        <div className="px-4 py-8 text-center">
          <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-lg font-semibold mb-2" data-testid="text-no-favorites">No saved items yet</h2>
          <p className="text-muted-foreground">
            Save products you're interested in to keep track of their availability
          </p>
        </div>
      </main>

      <BottomNavigation currentPage="favorites" />
    </div>
  );
}
