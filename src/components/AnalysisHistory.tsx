import { Clock, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AnalysisRecord } from "@/hooks/useAnalysisHistory";

interface AnalysisHistoryProps {
  history: AnalysisRecord[];
  isPremium: boolean;
  onClear?: () => void;
}

const pathologyLabels: Record<string, string> = {
  "actinic keratosis": "Kératose actinique",
  "basal cell carcinoma": "Carcinome basocellulaire",
  "dermatofibroma": "Dermatofibrome",
  "melanoma": "Mélanome",
  "nevus": "Naevus",
  "pigmented benign keratosis": "Kératose bénigne pigmentée",
  "seborrheic keratosis": "Kératose séborrhéique",
  "squamous cell carcinoma": "Carcinome épidermoïde",
  "vascular lesion": "Lésion vasculaire",
};

export const AnalysisHistory = ({
  history,
  isPremium,
  onClear,
}: AnalysisHistoryProps) => {
  if (history.length === 0) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">
            Historique des analyses
          </h2>
          <Badge variant="secondary">{history.length}</Badge>
        </div>
        {onClear && history.length > 0 && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            <Trash2 className="w-4 h-4 mr-2" />
            Effacer
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {history.map((record) => {
          const isBenign = record.diagnosis === "benign";
          const isAdvanced = record.result_type === "advanced";
          const percentage = Math.round(record.confidence * 100);

          // Détermination du type pour les pathologies avancées
          const malignantPathologies = [
            "melanoma",
            "basal cell carcinoma",
            "squamous cell carcinoma",
            "actinic keratosis"
          ];
          const benignPathologies = [
            "nevus",
            "dermatofibroma",
            "pigmented benign keratosis",
            "seborrheic keratosis",
            "vascular lesion"
          ];
          let advancedType: "benign" | "malignant" | undefined = undefined;
          if (isAdvanced && record.pathology) {
            if (malignantPathologies.includes(record.pathology)) advancedType = "malignant";
            else if (benignPathologies.includes(record.pathology)) advancedType = "benign";
          }

          return (
            <Card key={record.id} className="overflow-hidden">
              <div className="aspect-square relative">
                <img
                  src={record.image_url}
                  alt="Analyse"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  {isAdvanced && (
                    <Badge className="bg-primary/90 text-primary-foreground">Premium</Badge>
                  )}
                  {isAdvanced && advancedType && (
                    <Badge
                      className={cn(
                        advancedType === "benign"
                          ? "bg-success/90 text-success-foreground"
                          : "bg-danger/90 text-danger-foreground"
                      )}
                    >
                      {advancedType === "benign" ? "Bénin" : "Malin"}
                    </Badge>
                  )}
                  {!isAdvanced && (
                    <Badge
                      className={cn(
                        isBenign
                          ? "bg-success/90 text-success-foreground"
                          : "bg-danger/90 text-danger-foreground"
                      )}
                    >
                      {isBenign ? "Bénin" : "Malin"}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="p-3 space-y-2">
                {isAdvanced && record.pathology ? (
                  <p className="font-medium text-sm text-foreground truncate">
                    {pathologyLabels[record.pathology] || record.pathology}
                  </p>
                ) : (
                  <p className="font-medium text-sm text-foreground">
                    {isBenign ? "Grain de beauté bénin" : "Grain de beauté suspect"}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Confiance: {percentage}%</span>
                  <span>{formatDate(record.created_at)}</span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
