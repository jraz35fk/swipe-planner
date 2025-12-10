import { Link, useLocation } from "wouter";
import { Home, History, Star, Layers, Users, Bell, User } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

const navItems = [
  { path: "/", icon: Home, label: "Swipe" },
  { path: "/history", icon: History, label: "History" },
  { path: "/favorites", icon: Star, label: "Favorites" },
  { path: "/collection", icon: Layers, label: "Deck" },
  { path: "/groups", icon: Users, label: "Groups" },
];

export function MobileNav() {
  const [location] = useLocation();
  const { isAuthenticated } = useAuth();

  const { data: notifications } = trpc.notifications.list.useQuery(
    { limit: 10 },
    { enabled: isAuthenticated }
  );

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 z-50 safe-area-pb">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path}>
              <button
                className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${
                  isActive 
                    ? 'text-amber-500' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            </Link>
          );
        })}
        
        {/* Notifications with badge */}
        <Link href="/notifications">
          <button
            className={`relative flex flex-col items-center justify-center w-16 h-full transition-colors ${
              location === '/notifications' 
                ? 'text-amber-500' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-3 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            <span className="text-xs mt-1">Alerts</span>
          </button>
        </Link>
      </div>
    </nav>
  );
}
