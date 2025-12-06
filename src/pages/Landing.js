import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Users, ShoppingCart } from "lucide-react";

function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <nav className="px-8 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <ShoppingCart className="w-8 h-8 text-indigo-600" />
          <span className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>TenantMetrics</span>
        </div>
        <div className="space-x-4">
          <Button
            data-testid="landing-login-btn"
            variant="ghost"
            onClick={() => navigate("/login")}
            className="text-slate-700 hover:text-slate-900"
          >
            Login
          </Button>
          <Button
            data-testid="landing-register-btn"
            onClick={() => navigate("/register")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            Get Started
          </Button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-24">
        <div className="text-center space-y-8">
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            Multi-Tenant Data
            <br />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Insights Platform
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
            Ingest Shopify data, analyze customer behavior, track orders, and get actionable insights
            with our powerful multi-tenant analytics platform.
          </p>

          <div className="flex justify-center space-x-4 pt-8">
            <Button
              data-testid="landing-get-started-btn"
              size="lg"
              onClick={() => navigate("/register")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              Start Free Trial
            </Button>
            <Button
              data-testid="landing-learn-more-btn"
              size="lg"
              variant="outline"
              onClick={() => navigate("/login")}
              className="border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 text-lg px-8 py-6 rounded-full"
            >
              Sign In
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-32">
          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all">
            <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-6">
              <BarChart3 className="w-7 h-7 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Real-time Analytics
            </h3>
            <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
              Track orders, revenue, and customer behavior in real-time with interactive dashboards.
            </p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all">
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
              <Users className="w-7 h-7 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Multi-Tenant Isolation
            </h3>
            <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
              Secure data isolation ensures each store's data remains completely separate.
            </p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all">
            <div className="w-14 h-14 bg-pink-100 rounded-xl flex items-center justify-center mb-6">
              <TrendingUp className="w-7 h-7 text-pink-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Automated Syncing
            </h3>
            <p className="text-slate-600" style={{ fontFamily: 'Inter, sans-serif' }}>
              Automatic scheduled data sync keeps your insights up-to-date without manual work.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Landing;
