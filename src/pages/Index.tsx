import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ImageUpload } from "@/components/ImageUpload";
import { AnalysisResult } from "@/components/AnalysisResult";
import { AnalysisHistory } from "@/components/AnalysisHistory";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, LogIn, UserPlus, LogOut, Crown, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useAnalysisHistory } from "@/hooks/useAnalysisHistory";
import { analyzeBasic, analyzeAdvanced, fileToBase64 } from "@/services/analysisApi";

type BasicResult = {
  type: "basic";
  diagnosis: "benign" | "malignant";
  confidence: number;
};

type AdvancedResult = {
  type: "advanced";
  pathology: string;
  confidence: number;
};

type AnalysisResultType = BasicResult | AdvancedResult;

const Index = () => {
  const { user, profile, loading: authLoading, signOut } = useAuth();
  const {
    history,
    loading: historyLoading,
    isPremium,
    canAnalyze,
    remainingAnalyses,
    addToHistory,
    clearHistory,
  } = useAnalysisHistory();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResultType | null>(null);

  const handleImageSelect = async (file: File) => {
    setSelectedFile(file);
    setResult(null);
    
    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setImagePreviewUrl(previewUrl);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    if (!canAnalyze) {
      toast.error("Limite atteinte. Connectez-vous pour continuer.");
      return;
    }

    setIsAnalyzing(true);

    try {
      // Convert to base64 for storage
      const imageBase64 = await fileToBase64(selectedFile);

      if (isPremium) {
        // Premium users get advanced pathology analysis
        const advancedResult = await analyzeAdvanced(selectedFile);
        const resultWithType: AdvancedResult = {
          type: "advanced",
          pathology: advancedResult.pathology,
          confidence: advancedResult.confidence,
        };
        setResult(resultWithType);

        // Save to history (log les valeurs pour debug)
        console.log("addToHistory premium:", {
          imageBase64,
          resultType: "advanced",
          diagnosis: advancedResult.pathology,
          confidence: advancedResult.confidence,
          pathology: advancedResult.pathology
        });
        await addToHistory(
          imageBase64,
          "advanced",
          advancedResult.pathology || "unknown",
          advancedResult.confidence,
          advancedResult.pathology
        );
      } else {
        // Free users get basic benign/malignant analysis
        const basicResult = await analyzeBasic(selectedFile);
        const resultWithType: BasicResult = {
          type: "basic",
          diagnosis: basicResult.diagnosis,
          confidence: basicResult.confidence,
        };
        setResult(resultWithType);

        // Save to history
        await addToHistory(
          imageBase64,
          "basic",
          basicResult.diagnosis,
          basicResult.confidence
        );
      }

      toast.success("Analyse terminée");
    } catch (error) {
      console.error("Analysis error:", error);
      toast.error("Erreur lors de l'analyse");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleNewAnalysis = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setSelectedFile(null);
    setImagePreviewUrl(null);
    setResult(null);
  };

  const handleSignOut = async () => {
    await signOut();
    toast.success("Déconnexion réussie");
  };

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  return (
    <div className="min-h-screen relative">
      {/* Background Gradient */}
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Analyse de Grains de Beauté
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Détection assistée par intelligence artificielle
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {isPremium && (
                  <Badge className="bg-primary text-primary-foreground">
                    <Crown className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                )}
                <span className="text-sm text-muted-foreground hidden sm:inline">
                  {profile?.email || user.email}
                </span>
                <Button variant="outline" size="sm" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm">
                  <Link to="/login">
                    <LogIn className="w-4 h-4 mr-2" />
                    Se connecter
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/signup">
                    <UserPlus className="w-4 h-4 mr-2" />
                    S'inscrire
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-12 space-y-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Analysis Limit Warning */}
          {!user && !authLoading && (
            <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Mode limité</p>
                <p className="text-sm text-muted-foreground">
                  {canAnalyze
                    ? `Il vous reste ${remainingAnalyses} analyse${remainingAnalyses > 1 ? "s" : ""} gratuite${remainingAnalyses > 1 ? "s" : ""}. `
                    : "Vous avez atteint la limite de 3 analyses gratuites. "}
                  <Link to="/signup" className="text-primary hover:underline">
                    Inscrivez-vous
                  </Link>{" "}
                  pour des analyses illimitées.
                </p>
              </div>
            </div>
          )}

          {/* Premium Benefits Banner for logged non-premium users */}
          {user && !isPremium && (
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 flex items-start gap-3">
              <Crown className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Passez en Premium</p>
                <p className="text-sm text-muted-foreground">
                  Accédez au modèle avancé capable d'identifier 9 pathologies
                  différentes : mélanome, carcinome basocellulaire, kératose
                  actinique, et plus encore.
                </p>
              </div>
            </div>
          )}

          {/* Upload Section */}
          <section className="space-y-4">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-foreground">
                Téléchargez une photo
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Importez une image claire de votre grain de beauté pour une
                analyse automatique par notre algorithme d'intelligence
                artificielle.
              </p>
            </div>
            <ImageUpload onImageSelect={handleImageSelect} />
          </section>

          {/* Analyze Button */}
          {selectedFile && !result && !isAnalyzing && (
            <div className="flex justify-center">
              <Button
                onClick={handleAnalyze}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8"
                disabled={!canAnalyze}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                {isPremium ? "Analyse Premium" : "Analyser l'image"}
              </Button>
            </div>
          )}

          {/* Results Section */}
          {(result || isAnalyzing) && (
            <section className="space-y-4">
              <AnalysisResult result={result} isAnalyzing={isAnalyzing} />
              {result && (
                <div className="flex justify-center">
                  <Button
                    onClick={handleNewAnalysis}
                    variant="outline"
                    size="lg"
                  >
                    Analyser une nouvelle image
                  </Button>
                </div>
              )}
            </section>
          )}

          {/* Info Section */}
          {!selectedFile && (
            <section className="mt-16 grid md:grid-cols-3 gap-6">
              <div className="text-center space-y-2 p-6 rounded-xl bg-card border border-border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-2xl">📸</span>
                </div>
                <h3 className="font-semibold text-foreground">
                  1. Prenez une photo
                </h3>
                <p className="text-sm text-muted-foreground">
                  Photographiez votre grain de beauté dans un endroit bien
                  éclairé
                </p>
              </div>
              <div className="text-center space-y-2 p-6 rounded-xl bg-card border border-border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="font-semibold text-foreground">2. Analyse IA</h3>
                <p className="text-sm text-muted-foreground">
                  Notre algorithme analyse les caractéristiques de l'image
                </p>
              </div>
              <div className="text-center space-y-2 p-6 rounded-xl bg-card border border-border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="font-semibold text-foreground">3. Résultats</h3>
                <p className="text-sm text-muted-foreground">
                  Obtenez un diagnostic préliminaire en quelques secondes
                </p>
              </div>
            </section>
          )}
        </div>

        {/* History Section */}
        {!historyLoading && history.length > 0 && (
          <div className="max-w-6xl mx-auto mt-16">
            <AnalysisHistory
              history={history}
              isPremium={isPremium}
              onClear={user ? clearHistory : undefined}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 mt-16 bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-sm text-muted-foreground">
            ⚠️ Cet outil est destiné à un usage informatif uniquement et ne
            remplace pas l'avis d'un professionnel de santé.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
