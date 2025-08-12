import { useState } from "react";
import Navigation from "@/components/Navigation";
import RiderDashboard from "@/components/RiderDashboard";
import DriverDashboard from "@/components/DriverDashboard";
import AdminDashboard from "@/components/AdminDashboard";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const { user } = useAuth();
  const [currentRole, setCurrentRole] = useState<"rider" | "driver" | "admin">("rider");

  const renderDashboard = () => {
    switch (currentRole) {
      case "rider":
        return <RiderDashboard />;
      case "driver":
        return <DriverDashboard />;
      case "admin":
        return <AdminDashboard />;
      default:
        return <RiderDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation 
        currentRole={currentRole} 
        setCurrentRole={setCurrentRole} 
        user={user} 
      />
      {renderDashboard()}
    </div>
  );
}
