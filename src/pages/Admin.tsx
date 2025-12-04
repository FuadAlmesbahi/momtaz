import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { ArrowLeft, Upload, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ADMIN_PASSWORD = "41782108Ff#*";

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [adImageUrl, setAdImageUrl] = useState("");
  const [adLink, setAdLink] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const savedAdImage = localStorage.getItem("adImageUrl");
    const savedAdLink = localStorage.getItem("adLink");
    if (savedAdImage) setAdImageUrl(savedAdImage);
    if (savedAdLink) setAdLink(savedAdLink);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      toast.success("تم تسجيل الدخول بنجاح");
    } else {
      toast.error("كلمة المرور غير صحيحة");
    }
  };

  const handleSave = () => {
    localStorage.setItem("adImageUrl", adImageUrl);
    localStorage.setItem("adLink", adLink);
    toast.success("تم حفظ الإعدادات بنجاح");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4" dir="rtl">
        <Card className="p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">لوحة الإدارة</h1>
            <p className="text-muted-foreground">أدخل كلمة المرور للمتابعة</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="كلمة المرور"
              className="h-12"
            />
            <Button type="submit" className="w-full h-12 bg-gradient-primary">
              دخول
            </Button>
          </form>
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="w-full mt-4"
          >
            <ArrowLeft className="w-4 h-4 ml-2" />
            العودة للتطبيق
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-primary">إعدادات الإعلان</h1>
          <Button variant="ghost" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 ml-2" />
            العودة
          </Button>
        </div>

        <Card className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">صورة الإعلان</label>
            <div className="flex gap-4">
              <Input
                type="text"
                value={adImageUrl}
                onChange={(e) => setAdImageUrl(e.target.value)}
                placeholder="رابط الصورة أو ارفع صورة"
                className="flex-1"
              />
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button type="button" variant="outline" asChild>
                  <span>
                    <Upload className="w-4 h-4 ml-2" />
                    رفع
                  </span>
                </Button>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">رابط الإعلان (اختياري)</label>
            <Input
              type="text"
              value={adLink}
              onChange={(e) => setAdLink(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          {adImageUrl && (
            <div className="space-y-2">
              <label className="text-sm font-medium">معاينة</label>
              <div className="border rounded-lg p-4 bg-muted/50">
                <img
                  src={adImageUrl}
                  alt="Ad Preview"
                  className="max-w-full h-auto mx-auto rounded-lg"
                  style={{ maxHeight: "200px" }}
                />
              </div>
            </div>
          )}

          <Button onClick={handleSave} className="w-full h-12 bg-gradient-primary">
            حفظ الإعدادات
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default Admin;
