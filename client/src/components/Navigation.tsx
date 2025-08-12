import { Button } from "@/components/ui/button";
import type { User } from "@shared/schema";

interface NavigationProps {
  currentRole: "rider" | "driver" | "admin";
  setCurrentRole: (role: "rider" | "driver" | "admin") => void;
  user: User | null;
}

export default function Navigation({ currentRole, setCurrentRole, user }: NavigationProps) {
  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-black" data-testid="text-logo">TD</h1>
            <span className="ml-3 text-gray-600 text-sm">Carpooling Portal</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex bg-td-grey rounded-lg p-1" data-testid="role-switcher">
              <button
                className={`px-4 py-2 rounded-md font-medium transition-all ${
                  currentRole === "rider"
                    ? "bg-td-green text-black"
                    : "text-gray-600 hover:text-black"
                }`}
                onClick={() => setCurrentRole("rider")}
                data-testid="button-role-rider"
              >
                Rider
              </button>
              <button
                className={`px-4 py-2 rounded-md font-medium transition-all ${
                  currentRole === "driver"
                    ? "bg-td-green text-black"
                    : "text-gray-600 hover:text-black"
                }`}
                onClick={() => setCurrentRole("driver")}
                data-testid="button-role-driver"
              >
                Driver
              </button>
              <button
                className={`px-4 py-2 rounded-md font-medium transition-all ${
                  currentRole === "admin"
                    ? "bg-td-green text-black"
                    : "text-gray-600 hover:text-black"
                }`}
                onClick={() => setCurrentRole("admin")}
                data-testid="button-role-admin"
              >
                Admin
              </button>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-600" data-testid="text-username">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email || "User"
                }
              </span>
              {user?.profileImageUrl && (
                <img
                  src={user.profileImageUrl}
                  alt="User profile"
                  className="w-8 h-8 rounded-full object-cover"
                  data-testid="img-user-avatar"
                />
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-600 hover:text-black transition-colors"
                data-testid="button-logout"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
