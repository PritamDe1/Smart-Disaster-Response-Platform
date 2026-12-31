
import zipfile
import json

original = "disaster_detection_model.keras"
fixed = "disaster_detection_model_fixed.keras"

def remove_quantization_config(data):
    if isinstance(data, dict):
        data.pop("quantization_config", None)
        for value in data.values():
            remove_quantization_config(value)
    elif isinstance(data, list):
        for item in data:
            remove_quantization_config(item)

with zipfile.ZipFile(original, "r") as source:
    with zipfile.ZipFile(fixed, "w") as destination:
        for item in source.infolist():
            content = source.read(item.filename)

            if item.filename == "config.json":
                config = json.loads(content)
                remove_quantization_config(config)
                content = json.dumps(config).encode("utf-8")

            destination.writestr(item, content)

print("Fixed model copy created successfully!")
