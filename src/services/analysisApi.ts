/**
 * Analysis API Service
 * 
 * Ce fichier contient les fonctions pour appeler ton modèle IA.
 * Tu peux modifier les URLs et les paramètres selon ton API.
 */

// =====================================================
// CONFIGURATION - Modifie ces URLs selon ton API
// =====================================================

// URL de ton API pour le modèle basique (bénin/malin)
const BASIC_MODEL_API_URL = "https://ton-api.com/predict/basic";

// URL de ton API pour le modèle avancé (pathologies détaillées)
const ADVANCED_MODEL_API_URL = "https://ton-api.com/predict/advanced";

// =====================================================
// TYPES
// =====================================================

export interface BasicAnalysisResult {
  diagnosis: "benign" | "malignant";
  confidence: number;
}

export interface AdvancedAnalysisResult {
  pathology: string;
  confidence: number;
  // Liste des pathologies possibles:
  // - actinic keratosis
  // - basal cell carcinoma
  // - dermatofibroma
  // - melanoma
  // - nevus
  // - pigmented benign keratosis
  // - seborrheic keratosis
  // - squamous cell carcinoma
  // - vascular lesion
}

// =====================================================
// FONCTIONS D'ANALYSE
// =====================================================

/**
 * Analyse basique - Modèle gratuit
 * Retourne bénin/malin avec pourcentage de confiance
 * 
 * @param imageFile - Le fichier image à analyser
 * @returns BasicAnalysisResult
 */
export const analyzeBasic = async (imageFile: File): Promise<BasicAnalysisResult> => {
  // =====================================================
  // TODO: Remplace ce code par l'appel à ton API
  // =====================================================
  
  // Exemple d'implémentation (à décommenter et adapter):
  /*
  const formData = new FormData();
  formData.append("image", imageFile);
  
  const response = await fetch(BASIC_MODEL_API_URL, {
    method: "POST",
    body: formData,
    // headers: { "Authorization": "Bearer TON_API_KEY" }
  });
  
  if (!response.ok) {
    throw new Error("Erreur lors de l'analyse");
  }
  
  const data = await response.json();
  return {
    diagnosis: data.prediction, // "benign" ou "malignant"
    confidence: data.confidence, // 0 à 1
  };
  */
  
  // Simulation temporaire (à supprimer quand ton API est prête)
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        diagnosis: Math.random() > 0.7 ? "malignant" : "benign",
        confidence: 0.7 + Math.random() * 0.25,
      });
    }, 2000);
  });
};

/**
 * Analyse avancée - Modèle Premium
 * Retourne la pathologie détaillée avec pourcentage de confiance
 * 
 * @param imageFile - Le fichier image à analyser
 * @returns AdvancedAnalysisResult
 */
export const analyzeAdvanced = async (imageFile: File): Promise<AdvancedAnalysisResult> => {
  // =====================================================
  // TODO: Remplace ce code par l'appel à ton API
  // =====================================================
  
  // Exemple d'implémentation (à décommenter et adapter):
  /*
  const formData = new FormData();
  formData.append("image", imageFile);
  
  const response = await fetch(ADVANCED_MODEL_API_URL, {
    method: "POST",
    body: formData,
    // headers: { "Authorization": "Bearer TON_API_KEY" }
  });
  
  if (!response.ok) {
    throw new Error("Erreur lors de l'analyse");
  }
  
  const data = await response.json();
  return {
    pathology: data.pathology,
    confidence: data.confidence,
  };
  */
  
  // Simulation temporaire (à supprimer quand ton API est prête)
  const pathologies = [
    "actinic keratosis",
    "basal cell carcinoma",
    "dermatofibroma",
    "melanoma",
    "nevus",
    "pigmented benign keratosis",
    "seborrheic keratosis",
    "squamous cell carcinoma",
    "vascular lesion",
  ];
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        pathology: pathologies[Math.floor(Math.random() * pathologies.length)],
        confidence: 0.7 + Math.random() * 0.25,
      });
    }, 2000);
  });
};

/**
 * Convertit un fichier image en base64
 * Utile si ton API attend une image en base64
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};
