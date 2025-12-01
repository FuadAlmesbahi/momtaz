import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BookOpen, Sparkles, Volume2, Loader2, Coffee, Flower2, Crown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface WordResult {
  word: string;
  meaning: string;
  similarWord: string;
  sentence: string;
}

const Index = () => {
  const [word, setWord] = useState("");
  const [result, setResult] = useState<WordResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);

  const phoneNumber = "967773226263";

  const handlePurchase = (item: string, price: string, emoji: string) => {
    const message = `أريد أن أشتري ${emoji} ${item} / ${price} ريال`;
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setShowDialog(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!word.trim()) {
      toast.error("يرجى إدخال كلمة");
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("word-helper", {
        body: { word: word.trim() }
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setResult(data);
      toast.success("تم إيجاد الكلمة!");
    } catch (error) {
      console.error("Error:", error);
      toast.error("حدث خطأ، يرجى المحاولة مرة أخرى");
    } finally {
      setIsLoading(false);
    }
  };

  const speakWord = (text: string, lang: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <div className="w-full max-width-2xl">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-card rounded-full shadow-glow mb-6">
            <BookOpen className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black mb-4 bg-clip-text text-transparent bg-gradient-accent">
            مساعد الذاكرة
          </h1>
          <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
            احفظ الكلمات الإنجليزية بسهولة باستخدام كلمات عربية مشابهة في النطق وجمل مضحكة لا تُنسى!
          </p>
        </div>

        {/* Search Form */}
        <Card className="p-8 shadow-lg bg-card/95 backdrop-blur-sm border-2 border-primary/20 mb-8 animate-scale-in">
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
            <Input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="أدخل كلمة إنجليزية..."
              className="flex-1 h-14 text-lg border-2 focus:border-primary transition-all"
              disabled={isLoading}
              dir="ltr"
            />
            <Button 
              type="submit" 
              disabled={isLoading}
              className="h-14 px-8 text-lg font-bold bg-gradient-primary hover:shadow-glow transition-all duration-300 hover:scale-105"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                  جاري البحث...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 ml-2" />
                  ابحث
                </>
              )}
            </Button>
          </form>

          {/* Developer Info */}
          <div className="text-center mt-6 space-y-2">
            <p className="text-lg font-semibold text-foreground">
              Fuad Mohammad Ali Almesbahi
            </p>
            <button
              onClick={() => setShowDialog(true)}
              className="text-blue-500 hover:text-blue-600 underline text-lg font-medium transition-colors"
            >
              {phoneNumber}
            </button>
          </div>
        </Card>

        {/* Purchase Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">
                ماذا ستشتري مني اليوم 😊😊 ؟
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              <Button
                onClick={() => handlePurchase("قهوة", "100", "☕")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">☕</span>
                <span>100 ريال</span>
              </Button>
              <Button
                onClick={() => handlePurchase("وردة", "500", "🌹")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">🌹</span>
                <span>500 ريال</span>
              </Button>
              <Button
                onClick={() => handlePurchase("قبعة", "1000", "🎩")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">🎩</span>
                <span>1000 ريال</span>
              </Button>
              <Button
                onClick={() => handlePurchase("تاج", "5000", "👑")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">👑</span>
                <span>5000 ريال</span>
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-fade-in">
            {/* Word Card */}
            <Card className="p-8 shadow-lg bg-card border-2 border-accent/20 hover:border-accent/40 transition-all">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-3xl font-bold text-accent">{result.word}</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => speakWord(result.word, 'en-US')}
                  className="hover:bg-accent/10"
                >
                  <Volume2 className="w-6 h-6 text-accent" />
                </Button>
              </div>
              <p className="text-xl text-muted-foreground">{result.meaning}</p>
            </Card>

            {/* Similar Word Card */}
            <Card className="p-8 shadow-lg bg-card border-2 border-secondary/20 hover:border-secondary/40 transition-all">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">كلمة مشابهة في النطق</p>
                  <h3 className="text-3xl font-bold text-secondary">{result.similarWord}</h3>
                </div>
              </div>
            </Card>

            {/* Sentence Card */}
            <Card className="p-10 shadow-glow bg-gradient-primary border-0 text-card relative overflow-hidden">
              <div className="absolute top-4 left-4 text-6xl opacity-20">"</div>
              <div className="absolute bottom-4 right-4 text-6xl opacity-20">"</div>
              <p className="text-2xl md:text-3xl leading-relaxed text-center font-bold relative z-10">
                {result.sentence}
              </p>
            </Card>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-foreground/60 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <p className="text-sm">اصنع ذكريات لا تُنسى مع كل كلمة جديدة! 🚀</p>
        </div>
      </div>
    </div>
  );
};

export default Index;
