import { useState } from "react";
import { Link } from "react-router-dom";
import { ImageUpload } from "@/components/ImageUpload";
import { AnalysisResult } from "@/components/AnalysisResult";
import { Button } from "@/components/ui/button";
import { Sparkles, LogIn, UserPlus } from "lucide-react";
import { toast } from "sonner";


const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{
    diagnosis: "benign" | "malignant";
    confidence: number;
  } | null>(null);

  const handleImageSelect = (file: File) => {
    setSelectedFile(file);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    
    // Simulation de l'analyse (à remplacer par l'appel au modèle Python)
    setTimeout(() => {
      // Résultat de démonstration aléatoire
      const mockResult = {
        diagnosis: Math.random() > 0.7 ? "malignant" : "benign" as "benign" | "malignant",
        confidence: 0.7 + Math.random() * 0.25,
      };
      
      setResult(mockResult);
      setIsAnalyzing(false);
      toast.success("Analyse terminée");
    }, 2500);
  };

  return (
    <div className="min-h-screen relative">
      {/* Background Gradient */}
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-primary/10 via-background to-accent/10">
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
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
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Analyse de Grains de Beauté
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Détection assistée par intelligence artificielle
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-12 space-y-8">
        <div className="max-w-4xl mx-auto space-y-8">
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
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Analyser l'image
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
                    onClick={() => {
                      setSelectedFile(null);
                      setResult(null);
                    }}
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
                <h3 className="font-semibold text-foreground">
                  2. Analyse IA
                </h3>
                <p className="text-sm text-muted-foreground">
                  Notre algorithme analyse les caractéristiques de l'image
                </p>
              </div>
              <div className="text-center space-y-2 p-6 rounded-xl bg-card border border-border">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="font-semibold text-foreground">
                  3. Résultats
                </h3>
                <p className="text-sm text-muted-foreground">
                  Obtenez un diagnostic préliminaire en quelques secondes
                </p>
              </div>
            </section>
          )}
        </div>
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
