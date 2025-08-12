import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Users, Clock, Shield } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-td-grey">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white/80 backdrop-blur-sm">
        <div className="flex items-center justify-center">
          <h1 className="text-2xl font-bold text-black">TD</h1>
          <span className="ml-3 text-gray-600 text-sm hidden sm:block">Carpooling Portal</span>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-black mb-6">
            Smart Carpooling for <span className="text-green-600">TD</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Connect with colleagues, reduce your commute costs, and help build a more sustainable future. 
            Join the TD carpooling community today.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            className="bg-td-green hover:bg-green-300 text-black font-medium px-8 py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
            data-testid="button-login"
          >
            Sign In with TD Email
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-black mb-12">
            Why Choose TD Carpooling?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Car className="w-12 h-12 mx-auto mb-4 text-green-600" />
                <h3 className="text-lg font-semibold text-black mb-2">Easy Ride Sharing</h3>
                <p className="text-gray-600 text-sm">
                  Simple trip creation and booking system designed for busy professionals.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Users className="w-12 h-12 mx-auto mb-4 text-green-600" />
                <h3 className="text-lg font-semibold text-black mb-2">TD Community</h3>
                <p className="text-gray-600 text-sm">
                  Connect with verified TD colleagues for safe and reliable carpooling.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Clock className="w-12 h-12 mx-auto mb-4 text-green-600" />
                <h3 className="text-lg font-semibold text-black mb-2">Smart Scheduling</h3>
                <p className="text-gray-600 text-sm">
                  Advanced matching based on routes, times, and arrival preferences.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Shield className="w-12 h-12 mx-auto mb-4 text-green-600" />
                <h3 className="text-lg font-semibold text-black mb-2">Secure Platform</h3>
                <p className="text-gray-600 text-sm">
                  Enterprise-grade security with TD email authentication and verification.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-td-green">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-black mb-4">
            Ready to Start Carpooling?
          </h2>
          <p className="text-gray-700 mb-8 text-lg">
            Join hundreds of TD employees already using our carpooling platform.
          </p>
          <Button 
            onClick={handleLogin}
            size="lg"
            className="bg-white hover:bg-gray-100 text-black font-medium px-8 py-3 rounded-lg transition-all duration-200"
            data-testid="button-login-cta"
          >
            Get Started Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 bg-white border-t">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-600 text-sm">
            © 2025 TD Carpooling Portal. Built for TD employees, by TD employees.
          </p>
        </div>
      </footer>
    </div>
  );
}
