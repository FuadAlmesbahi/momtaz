import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Medal, Sparkles, Volume2, Loader2, Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { languages, getTranslation, getLanguageName } from "@/lib/translations";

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
  const [showSettings, setShowSettings] = useState(false);
  const [userLang, setUserLang] = useState("ar");
  const [targetLang, setTargetLang] = useState("en");
  const [adImageUrl, setAdImageUrl] = useState("/images/ad-banner.png");
  const [adLink, setAdLink] = useState("");

  const phoneNumber = "967773226263";

  useEffect(() => {
    const savedUserLang = localStorage.getItem("userLang");
    const savedTargetLang = localStorage.getItem("targetLang");
    const savedAdImage = localStorage.getItem("adImageUrl");
    const savedAdLink = localStorage.getItem("adLink");
    if (savedUserLang) setUserLang(savedUserLang);
    if (savedTargetLang) setTargetLang(savedTargetLang);
    if (savedAdImage) setAdImageUrl(savedAdImage);
    if (savedAdLink) setAdLink(savedAdLink);
  }, []);

  const saveLanguageSettings = () => {
    localStorage.setItem("userLang", userLang);
    localStorage.setItem("targetLang", targetLang);
    setShowSettings(false);
    toast.success(getTranslation(userLang, 'successMessage'));
  };

  const t = (key: string) => getTranslation(userLang, key);

  const handlePurchase = (item: string, price: string, emoji: string) => {
    const message = `${t('purchaseMessage')} ${emoji} ${item} / ${price} ${userLang === 'ar' ? 'ريال' : userLang === 'en' ? 'Riyals' : 'Riyals'}`;
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setShowDialog(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!word.trim()) {
      toast.error(t('errorInput'));
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("word-helper", {
        body: { 
          word: word.trim(),
          userLang,
          targetLang
        }
      });

      if (error) throw error;

      if (data.error) {
        toast.error(data.error);
        return;
      }

      setResult(data);
      toast.success(t('successMessage'));
    } catch (error) {
      console.error("Error:", error);
      toast.error(t('errorMessage'));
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
    <div className="min-h-screen bg-background flex items-center justify-center p-4" dir={userLang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="w-full max-width-2xl">
        {/* Settings Button */}
        <div className={`flex ${userLang === 'ar' ? 'justify-start' : 'justify-end'} mb-4`}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(true)}
            className="rounded-full hover:bg-primary/10"
          >
            <Settings className="w-10 h-10 text-primary" />
          </Button>
        </div>
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-card rounded-full shadow-glow mb-6 border-2 border-primary/20">
            <Medal className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-playfair font-semibold mb-4 text-primary tracking-wide">
            Momtaz
          </h1>
          <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto leading-relaxed">
            {t('appDescription')
              .replace('{targetLang}', getLanguageName(targetLang, userLang))
              .replace('{userLang}', getLanguageName(userLang, userLang))}
          </p>
        </div>

        {/* Search Form */}
        <Card className="p-8 shadow-lg bg-card/95 backdrop-blur-sm border-2 border-primary/20 mb-8 animate-scale-in">
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
            <Input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder={`${t('inputPlaceholder').replace('...', '')} ${getLanguageName(targetLang, userLang)}...`}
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
                  <Loader2 className={`w-5 h-5 ${userLang === 'ar' ? 'ml-2' : 'mr-2'} animate-spin`} />
                  {t('searching')}
                </>
              ) : (
                <>
                  <Sparkles className={`w-5 h-5 ${userLang === 'ar' ? 'ml-2' : 'mr-2'}`} />
                  {t('searchButton')}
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

        {/* Settings Dialog */}
        <Dialog open={showSettings} onOpenChange={setShowSettings}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">
                {t('settingsTitle')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('userLanguageLabel')}</label>
                <Select value={userLang} onValueChange={setUserLang}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {languages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.nativeName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('targetLanguageLabel')}</label>
                <Select value={targetLang} onValueChange={setTargetLang}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent side="bottom">
                    {languages.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>
                        {lang.nativeName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={saveLanguageSettings}
                className="w-full h-14 text-lg bg-gradient-primary"
              >
                {t('saveSettings')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Purchase Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">
                {t('purchaseDialogTitle')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              <Button
                onClick={() => handlePurchase(t('coffee'), "100", "☕")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">☕</span>
                <span>100 {userLang === 'ar' ? 'ريال' : 'Riyals'}</span>
              </Button>
              <Button
                onClick={() => handlePurchase(t('flower'), "500", "🌹")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">🌹</span>
                <span>500 {userLang === 'ar' ? 'ريال' : 'Riyals'}</span>
              </Button>
              <Button
                onClick={() => handlePurchase(t('hat'), "1000", "🎩")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">🎩</span>
                <span>1000 {userLang === 'ar' ? 'ریال' : 'Riyals'}</span>
              </Button>
              <Button
                onClick={() => handlePurchase(t('crown'), "5000", "👑")}
                className="w-full h-16 text-xl flex items-center justify-between bg-card hover:bg-accent text-foreground border-2 border-border"
                variant="outline"
              >
                <span className="text-3xl">👑</span>
                <span>5000 {userLang === 'ar' ? 'ريال' : 'Riyals'}</span>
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
                  onClick={() => speakWord(result.word, targetLang)}
                  className="hover:bg-accent/10"
                >
                  <Volume2 className="w-6 h-6 text-accent" />
                </Button>
              </div>
              <p className="text-xl text-muted-foreground">{result.meaning}</p>
            </Card>

            {/* Similar Word Card */}
            <Card className="p-8 shadow-lg bg-card border-2 border-secondary/20 hover:border-secondary/40 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t('similarWordLabel')}</p>
                    <h3 className="text-3xl font-bold text-secondary">{result.similarWord}</h3>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => speakWord(result.similarWord, userLang)}
                  className="hover:bg-secondary/10"
                >
                  <Volume2 className="w-6 h-6 text-secondary" />
                </Button>
              </div>
            </Card>

            {/* Sentence Card */}
            <Card className="p-10 shadow-glow bg-gradient-primary border-0 relative overflow-hidden">
              <div className="absolute top-4 left-4 text-6xl opacity-20 text-white">"</div>
              <div className="absolute bottom-4 right-4 text-6xl opacity-20 text-white">"</div>
              <p className="text-2xl md:text-3xl leading-relaxed text-center font-bold relative z-10 text-white">
                {result.sentence}
              </p>
            </Card>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-foreground/60 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <p className="text-sm">{t('footerMessage')}</p>
        </div>

        {/* Ad Banner */}
        {adImageUrl && (
          <div className="mt-8 animate-fade-in">
            {adLink ? (
              <a href={adLink} target="_blank" rel="noopener noreferrer">
                <img
                  src={adImageUrl}
                  alt="Advertisement"
                  className="w-full max-w-md mx-auto rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
                />
              </a>
            ) : (
              <img
                src={adImageUrl}
                alt="Advertisement"
                className="w-full max-w-md mx-auto rounded-lg shadow-lg"
              />
            )}
          </div>
        )}

        {/* Admin Link */}
        <div className="text-center mt-6">
          <a
            href="/admin"
            className="text-xs text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors"
          >
            •
          </a>
        </div>
      </div>
    </div>
  );
};

export default Index;
