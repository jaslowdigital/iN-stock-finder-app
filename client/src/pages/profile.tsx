import BottomNavigation from "@/components/bottom-navigation";
import { User, Settings, Bell, MapPin, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Profile() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-primary flex items-center">
            <User className="mr-2 h-5 w-5" />
            Profile
          </h1>
        </div>
      </header>

      <main className="pb-20">
        {/* Profile Info */}
        <div className="px-4 py-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-semibold" data-testid="text-username">Guest User</h2>
              <p className="text-muted-foreground" data-testid="text-user-email">guest@example.com</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="px-4 py-4 grid grid-cols-3 gap-4 border-b border-border">
          <div className="text-center">
            <p className="text-2xl font-bold" data-testid="text-reports-count">0</p>
            <p className="text-xs text-muted-foreground">Reports</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold" data-testid="text-saved-count">0</p>
            <p className="text-xs text-muted-foreground">Saved</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold" data-testid="text-upvotes-count">0</p>
            <p className="text-xs text-muted-foreground">Upvotes</p>
          </div>
        </div>

        {/* Menu Items */}
        <div className="px-4 py-4 space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12"
            data-testid="button-location-settings"
          >
            <MapPin className="mr-3 h-5 w-5" />
            Location Settings
          </Button>
          
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12"
            data-testid="button-notifications"
          >
            <Bell className="mr-3 h-5 w-5" />
            Notifications
          </Button>
          
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12"
            data-testid="button-settings"
          >
            <Settings className="mr-3 h-5 w-5" />
            Settings
          </Button>
          
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12 text-destructive hover:text-destructive"
            data-testid="button-logout"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </main>

      <BottomNavigation currentPage="profile" />
    </div>
  );
}
