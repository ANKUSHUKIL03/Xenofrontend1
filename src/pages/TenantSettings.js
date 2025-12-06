import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ShoppingCart, ArrowLeft, Building, Key, Webhook } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function TenantSettings() {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  // Form state
  const [name, setName] = useState("");
  const [shopifyDomain, setShopifyDomain] = useState("");
  const [shopifyApiKey, setShopifyApiKey] = useState("");
  const [shopifyApiSecret, setShopifyApiSecret] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userRes = await axios.get(`${API}/auth/me`);
      setUser(userRes.data);

      if (userRes.data.tenant_id) {
        const tenantRes = await axios.get(`${API}/tenants/${userRes.data.tenant_id}`);
        setTenant(tenantRes.data);
        
        // Populate form
        setName(tenantRes.data.name || "");
        setShopifyDomain(tenantRes.data.shopify_domain || "");
        setShopifyApiKey(tenantRes.data.shopify_api_key || "");
        setShopifyApiSecret(tenantRes.data.shopify_api_secret || "");
        setWebhookSecret(tenantRes.data.webhook_secret || "");
      }
    } catch (error) {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await axios.post(`${API}/tenants`, {
        name,
        shopify_domain: shopifyDomain || null,
        shopify_api_key: shopifyApiKey || null,
        shopify_api_secret: shopifyApiSecret || null,
        webhook_secret: webhookSecret || null,
      });

      toast.success("Tenant created successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to create tenant");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTenant = async (e) => {
    e.preventDefault();
    if (!tenant) return;

    setSaving(true);

    try {
      await axios.put(`${API}/tenants/${tenant.id}`, {
        name,
        shopify_domain: shopifyDomain || null,
        shopify_api_key: shopifyApiKey || null,
        shopify_api_secret: shopifyApiSecret || null,
        webhook_secret: webhookSecret || null,
      });

      toast.success("Settings updated successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const webhookUrl = tenant
    ? `${BACKEND_URL}/api/webhook/${tenant.id}/orders`
    : "Create tenant first to get webhook URL";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center space-x-4">
          <Button
            data-testid="settings-back-btn"
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className="text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              {tenant ? "Tenant Settings" : "Create Tenant"}
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5" />
                <span>Tenant Information</span>
              </div>
            </CardTitle>
            <CardDescription style={{ fontFamily: 'Inter, sans-serif' }}>
              {tenant
                ? "Update your tenant settings and Shopify integration"
                : "Create a new tenant to get started"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={tenant ? handleUpdateTenant : handleCreateTenant} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Tenant Name *
                </Label>
                <Input
                  id="name"
                  data-testid="tenant-name-input"
                  placeholder="My Store"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="border-slate-200 focus:border-indigo-500"
                />
              </div>

              <div className="border-t border-slate-200 pt-6 space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Key className="w-5 h-5 text-slate-600" />
                  <h3 className="text-lg font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                    Shopify API Configuration (Optional)
                  </h3>
                </div>
                <p className="text-sm text-slate-500 mb-4" style={{ fontFamily: 'Inter, sans-serif' }}>
                  Leave blank to use mock data for demo purposes
                </p>

                <div className="space-y-2">
                  <Label htmlFor="shopifyDomain" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Shopify Domain
                  </Label>
                  <Input
                    id="shopifyDomain"
                    data-testid="shopify-domain-input"
                    placeholder="mystore.myshopify.com"
                    value={shopifyDomain}
                    onChange={(e) => setShopifyDomain(e.target.value)}
                    className="border-slate-200 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shopifyApiKey" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Shopify API Key
                  </Label>
                  <Input
                    id="shopifyApiKey"
                    data-testid="shopify-api-key-input"
                    placeholder="Your Shopify API key"
                    value={shopifyApiKey}
                    onChange={(e) => setShopifyApiKey(e.target.value)}
                    className="border-slate-200 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shopifyApiSecret" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Shopify API Secret
                  </Label>
                  <Input
                    id="shopifyApiSecret"
                    data-testid="shopify-api-secret-input"
                    type="password"
                    placeholder="Your Shopify API secret"
                    value={shopifyApiSecret}
                    onChange={(e) => setShopifyApiSecret(e.target.value)}
                    className="border-slate-200 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="webhookSecret" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Webhook Secret
                  </Label>
                  <Input
                    id="webhookSecret"
                    data-testid="webhook-secret-input"
                    placeholder="Auto-generated or custom"
                    value={webhookSecret}
                    onChange={(e) => setWebhookSecret(e.target.value)}
                    className="border-slate-200 focus:border-indigo-500"
                  />
                  <p className="text-xs text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                    Leave blank to auto-generate
                  </p>
                </div>
              </div>

              <Button
                data-testid="tenant-submit-btn"
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12 rounded-xl"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : tenant
                  ? "Update Settings"
                  : "Create Tenant"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {tenant && (
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
            <CardHeader>
              <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                <div className="flex items-center space-x-2">
                  <Webhook className="w-5 h-5" />
                  <span>Webhook URL</span>
                </div>
              </CardTitle>
              <CardDescription style={{ fontFamily: 'Inter, sans-serif' }}>
                Configure this URL in your Shopify admin to receive real-time data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-slate-100 border border-slate-200 rounded-xl p-4">
                <p className="text-sm text-slate-900 break-all font-mono" data-testid="webhook-url">
                  {webhookUrl}
                </p>
              </div>
              <p className="text-sm text-slate-500 mt-4" style={{ fontFamily: 'Inter, sans-serif' }}>
                Include webhook secret in Authorization header: <code className="bg-slate-100 px-2 py-1 rounded">Bearer {webhookSecret}</code>
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

export default TenantSettings;
