
import os
import json
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_DIR = os.path.join(BASE_DIR, "disaster_bert_model")
TOKENIZER_DIR = os.path.join(BASE_DIR, "disaster_bert_tokenizer")
CLASS_NAMES_PATH = os.path.join(BASE_DIR, "class_names.json")

with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as f:
    CLASS_NAMES = json.load(f)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

tokenizer = AutoTokenizer.from_pretrained(TOKENIZER_DIR)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_DIR)

model.to(device)
model.eval()


def predict_disaster_text(text: str):
    if not text or not text.strip():
        raise ValueError("Text cannot be empty")

    inputs = tokenizer(
        text,
        return_tensors="pt",
        truncation=True,
        padding=True,
        max_length=128
    )

    inputs = {key: value.to(device) for key, value in inputs.items()}

    with torch.no_grad():
        outputs = model(**inputs)
        probabilities = torch.softmax(outputs.logits, dim=1)
        confidence, predicted_index = torch.max(probabilities, dim=1)

    label = CLASS_NAMES[predicted_index.item()]

    return {
        "text": text,
        "prediction": label,
        "confidence": round(confidence.item(), 4)
    }
