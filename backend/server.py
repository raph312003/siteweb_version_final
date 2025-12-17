# server.py
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import torch
from torchvision import transforms
from PIL import Image
import io
import torch.nn as nn
import torch.nn.functional as F
from torchvision import models

#Binaire : bénin/malin
class EfficientNetDevelopper(nn.Module):
    def __init__(self,num_classes=2):
        super().__init__()

        #Charger EfficientNet
        self.base=models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.IMAGENET1K_V1)

        #Renvoie les mêmes entrées de classification
        self.base.classifier = nn.Identity()

        #normalise les vecteurs 1280
        self.bn=nn.BatchNorm1d(1280)

        # Couche dense entrée 1250 -> sortie 256
        self.fc1=nn.Linear(1280,256)

        #coupe 45% des neurones pendant l'entraînement
        self.dropout=nn.Dropout(0.45)

        # Sortie 2 classes
        self.fc2=nn.Linear(256,num_classes)
    
    def forward(self, x):
        x=self.base(x)
        x=self.bn(x)
        x=F.relu(self.fc1(x))
        x=self.dropout(x)
        x=self.fc2(x)
        return x

#Multiclasse : 9 pathologies 
class EfficientNetDevelopper1(nn.Module):
    def __init__(self,num_classes=9):
        super().__init__()

        #Charger EfficientNet
        self.base=models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.IMAGENET1K_V1)

        #Renvoie les mêmes entrées de classification
        self.base.classifier = nn.Identity()

        #normalise les vecteurs 1280
        self.bn=nn.BatchNorm1d(1280)

        # Couche dense entrée 1250 -> sortie 256
        self.fc1=nn.Linear(1280,256)

        #coupe 45% des neurones pendant l'entraînement
        self.dropout=nn.Dropout(0.45)

        # Sortie 2 classes
        self.fc2=nn.Linear(256,num_classes)
    
    def forward(self, x):
        x=self.base(x)
        x=self.bn(x)
        x=F.relu(self.fc1(x))
        x=self.dropout(x)
        x=self.fc2(x)
        return x

app = FastAPI()

# Autoriser ton frontend à appeler le backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Charger ton modèle binaire
model = EfficientNetDevelopper()  # Instancie le modèle
model.load_state_dict(torch.load("model_EfficientNetDevelopper.pth"))  # Charge les poids
model.eval()  # Passe en mode évaluation

# Charger ton modèle multiclasse
model1 = EfficientNetDevelopper1()  # Instancie le modèle
model1.load_state_dict(torch.load("model_Multiclasse.pth"))  # Charge les poids
model1.eval()  # Passe en mode évaluation

# Préprocessing de l'image pour correspondre à l'entraînement
preprocess = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])

@app.post("/analyze") # Requète envoyée depuis le frontend 
#FastAPI exécute cette fonction quand une requète est reçue
async def analyze(file: UploadFile = File(...)):
    try :
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        input_tensor = preprocess(image).unsqueeze(0)  # Ajouter la dimension batch

        with torch.no_grad():
            outputs = model(input_tensor)
            probs = torch.softmax(outputs, dim=1)
            confidence, predicted = torch.max(probs, 1)
            label = "benign" if predicted.item() == 0 else "malignant"

        return {"diagnosis": label, "confidence": float(confidence)} # Probabilité confidence entre 0 et 1
    except Exception as e:
        return {"error": str(e)}


@app.post("/analyze/advanced") # Requète envoyée depuis le frontend 
#FastAPI exécute cette fonction quand une requète est reçue
async def analyze(file: UploadFile = File(...)):
    try :
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        input_tensor = preprocess(image).unsqueeze(0)  # Ajouter la dimension batch

        with torch.no_grad():
            outputs = model1(input_tensor)
            probs = torch.softmax(outputs, dim=1)
            confidence, predicted = torch.max(probs, 1)
            if predicted.item() == 0:
                label = "actinic keratosis"
            elif predicted.item() == 1:
                label = "basal cell carcinoma"
            elif predicted.item() == 2:
                label = "dermatofibroma"
            elif predicted.item() == 3:
                label = "melanoma"
            elif predicted.item() == 4:
                label = "nevus"
            elif predicted.item() == 5:
                label = "pigmented benign keratosis"
            elif predicted.item() == 6:
                label = "seborrheic keratosis"
            elif predicted.item() == 7:
                label = "squamous cell carcinoma"
            else:
                label = "vascular lesion"

        # Pathologies nécessitant une consultation recommandée
        consultation_needed = label in [
            "melanoma",
            "basal cell carcinoma",
            "squamous cell carcinoma",
            "actinic keratosis"
        ]

        return {
            "pathology": label,
            "confidence": float(confidence),
            "consultation": "recommandée" if consultation_needed else "à surveiller"
        } # Probabilité confidence entre 0 et 1
    except Exception as e:
        return {"error": str(e)}
