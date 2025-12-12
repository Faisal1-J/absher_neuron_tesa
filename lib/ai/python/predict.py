import pandas as pd
import joblib
from pathlib import Path

# Resolve project root
project_root = Path(__file__).resolve().parent.parent
data_path_typing = project_root / "data" / "typing_data.csv"
data_path_device = project_root / "data" / "device_data.csv"

# Load trained models
typing_model = joblib.load(project_root / "models" / "typing_model.pkl")
device_model = joblib.load(project_root / "models" / "device_model.pkl")

# TYPING PART 
df_t = pd.read_csv(data_path_typing)
intervals = df_t["interval"].values.reshape(-1, 1)

typing_score = typing_model.decision_function(intervals).mean()

# DEVICE PART 
df_d = pd.read_csv(data_path_device).iloc[0]

browser_raw  = df_d["browser"]
language_raw = df_d["language"]
platform_raw = df_d["platform"]
timezone_raw = df_d["timezone"]

browser_mapping  = {"chrome": 1, "safari": 2, "edge": 3, "firefox": 4}
language_mapping = {"en": 1, "ar": 2}
platform_mapping = {"MacIntel": 1, "Win32": 2, "Linux": 3, "iPhone": 4, "Android": 5}
timezone_mapping = {"Asia/Riyadh": 1, "Europe/London": 2, "America/New_York": 3}

browser_encoded  = browser_mapping.get(browser_raw, 0)
language_encoded = language_mapping.get(language_raw, 0)
platform_encoded = platform_mapping.get(platform_raw, 0)
timezone_encoded = timezone_mapping.get(timezone_raw, 0)

device_features = pd.DataFrame([{
    "browser": browser_encoded,
    "language": language_encoded,
    "platform": platform_encoded,
    "timezone": timezone_encoded
}])

device_score = device_model.predict_proba(device_features)[0][1]

# FINAL SCORE 
final_score = (typing_score + device_score) / 2

if final_score >= 0.20:
    risk = "Low Risk"
elif final_score >= -0.10:
    risk = "Medium Risk"
else:
    risk = "High Risk"

print("Typing Score:", typing_score)
print("Device Score:", device_score)
print("Final Score:", final_score)
print("Final Risk Level:", risk)

import joblib
from pathlib import Path

# Resolve project root
project_root = Path(__file__).resolve().parent.parent
data_path_typing = project_root / "data" / "typing_data.csv"
data_path_device = project_root / "data" / "device_data.csv"

# Load trained models
typing_model = joblib.load(project_root / "models" / "typing_model.pkl")
device_model = joblib.load(project_root / "models" / "device_model.pkl")

# TYPING PART 
df_t = pd.read_csv(data_path_typing)
intervals = df_t["interval"].values.reshape(-1, 1)

typing_score = typing_model.decision_function(intervals).mean()

# DEVICE PART 
df_d = pd.read_csv(data_path_device).iloc[0]

browser_raw  = df_d["browser"]
language_raw = df_d["language"]
platform_raw = df_d["platform"]
timezone_raw = df_d["timezone"]

browser_mapping  = {"chrome": 1, "safari": 2, "edge": 3, "firefox": 4}
language_mapping = {"en": 1, "ar": 2}
platform_mapping = {"MacIntel": 1, "Win32": 2, "Linux": 3, "iPhone": 4, "Android": 5}
timezone_mapping = {"Asia/Riyadh": 1, "Europe/London": 2, "America/New_York": 3}

browser_encoded  = browser_mapping.get(browser_raw, 0)
language_encoded = language_mapping.get(language_raw, 0)
platform_encoded = platform_mapping.get(platform_raw, 0)
timezone_encoded = timezone_mapping.get(timezone_raw, 0)

device_features = pd.DataFrame([{
    "browser": browser_encoded,
    "language": language_encoded,
    "platform": platform_encoded,
    "timezone": timezone_encoded
}])

device_score = device_model.predict_proba(device_features)[0][1]

# FINAL SCORE 
final_score = (typing_score + device_score) / 2

if final_score >= 0.20:
    risk = "Low Risk"
elif final_score >= -0.10:
    risk = "Medium Risk"
else:
    risk = "High Risk"

print("Typing Score:", typing_score)
print("Device Score:", device_score)
print("Final Score:", final_score)
print("Final Risk Level:", risk)

