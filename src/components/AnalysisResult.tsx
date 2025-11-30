import { AlertCircle, CheckCircle, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface AnalysisResultProps {
  result: {
    diagnosis: "benign" | "malignant";
    confidence: number;
  } | null;
  isAnalyzing: boolean;
}

export const AnalysisResult = ({ result, isAnalyzing }: AnalysisResultProps) => {
  if (isAnalyzing) {
    return (
      <Card className="p-8 bg-card animate-pulse">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-lg font-medium text-foreground">
            Analyse en cours...
          </p>
          <p className="text-sm text-muted-foreground text-center">
            Notre algorithme étudie votre image
          </p>
        </div>
      </Card>
    );
  }

  if (!result) return null;

  const isBenign = result.diagnosis === "benign";
  const percentage = Math.round(result.confidence * 100);

  return (
    <Card className="p-8 bg-card space-y-6">
      <div className="flex items-start space-x-4">
        <div
          className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
            isBenign ? "bg-success/10" : "bg-danger/10"
          )}
        >
          {isBenign ? (
            <CheckCircle className="w-6 h-6 text-success" />
          ) : (
            <AlertCircle className="w-6 h-6 text-danger" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <h3 className="text-2xl font-semibold text-foreground">
            {isBenign ? "Grain de beauté bénin" : "Grain de beauté suspect"}
          </h3>
          <p className="text-muted-foreground">
            {isBenign
              ? "L'analyse suggère que ce grain de beauté est probablement bénin."
              : "L'analyse détecte des caractéristiques suspectes. Consultez un dermatologue."}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-foreground">
            Niveau de confiance
          </span>
          <span className="text-2xl font-bold text-primary">{percentage}%</span>
        </div>
        <Progress value={percentage} className="h-3" />
      </div>

      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">
              Important à savoir :
            </p>
            <p>
              Cette analyse est fournie à titre indicatif uniquement et ne
              remplace pas une consultation médicale professionnelle. En cas de
              doute, consultez toujours un dermatologue.
            </p>
          </div>
        </div>
      </div>

      {!isBenign && (
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="flex-1">
                Prise de RDV
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuItem
                onClick={() => window.open("https://www.doctolib.fr/dermatologue", "_blank")}
              >
                Doctolib
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => window.open("https://www.maiia.com/dermatologue-et-venerologue/75001-PARIS", "_blank")}
              >
                Maia
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => window.open("https://www.keldoc.com/dermatologue/paris", "_blank")}
              >
                Keldoc
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => window.open("https://allodocteur.fr/rechercher", "_blank")}
              >
                RDVMedicaux
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => window.open("https://www.pagesjaunes.fr/annuaire/chercherlespros?quoiqui=dermatologue&ou=paris", "_blank")}
              >
                PagesJaunes
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => window.open("https://www.google.com/maps/search/dermatologue+près+de+moi", "_blank")}
          >
            Voir dermatologue dans la région
          </Button>
        </div>
      )}
    </Card>
  );
};
