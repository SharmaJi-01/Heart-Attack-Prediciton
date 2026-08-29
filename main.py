from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

import joblib
import numpy as np
import os


# ==========================================
# Flask Configuration
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static")
)

CORS(app)


# ==========================================
# Load Trained ML Files
# ==========================================

model = joblib.load(
    os.path.join(BASE_DIR, "heart_model.pkl")
)

scaler = joblib.load(
    os.path.join(BASE_DIR, "scaler.pkl")
)

columns = joblib.load(
    os.path.join(BASE_DIR, "columns.pkl")
)


# ==========================================
# Backend Information
# ==========================================

print("===================================")
print("Heart Disease Prediction Backend")
print("===================================")

print("Expected columns:", columns)
print("Number of expected columns:", len(columns))
print(
    "Scaler expects:",
    scaler.n_features_in_,
    "features"
)

print(
    "Template folder:",
    os.path.join(BASE_DIR, "templates")
)

print(
    "Index exists:",
    os.path.exists(
        os.path.join(BASE_DIR, "templates", "index.html")
    )
)

print("===================================")


# ==========================================
# Home / Frontend UI
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return render_template("index.html")


# ==========================================
# Prediction API
# ==========================================

@app.route("/predict", methods=["POST"])
def predict():

    try:

        # ----------------------------------
        # Get JSON data
        # ----------------------------------

        data = request.get_json()

        if not data:

            return jsonify({
                "error": "No JSON data received"
            }), 400


        # ----------------------------------
        # Create feature list
        # ----------------------------------

        values = [

            data["age"],
            data["sex"],
            data["cp"],
            data["trestbps"],
            data["chol"],
            data["fbs"],
            data["thalach"],
            data["exang"],
            data["oldpeak"],
            data["slope"],
            data["ca"],
            data["thal"],
            data["age_group"],
            data["chol_level"]

        ]


        # ----------------------------------
        # Check number of features
        # ----------------------------------

        if len(values) != scaler.n_features_in_:

            return jsonify({

                "error": "Feature count mismatch",

                "received_features": len(values),

                "expected_features":
                    scaler.n_features_in_,

                "expected_columns":
                    list(columns)

            }), 400


        # ----------------------------------
        # Convert input to NumPy
        # ----------------------------------

        arr = np.array(
            values,
            dtype=float
        ).reshape(1, -1)


        # ----------------------------------
        # Scale input
        # ----------------------------------

        arr_scaled = scaler.transform(arr)


        # ----------------------------------
        # Make prediction
        # ----------------------------------

        prediction = model.predict(
            arr_scaled
        )[0]


        # ----------------------------------
        # Calculate probability
        # ----------------------------------

        probability = None

        if hasattr(model, "predict_proba"):

            probabilities = model.predict_proba(
                arr_scaled
            )[0]

            if len(probabilities) > 1:

                probability = float(
                    probabilities[1] * 100
                )


        # ----------------------------------
        # Prepare result
        # ----------------------------------

        if prediction == 1:

            result = "Heart Disease Detected"
            risk = "High Risk"

        else:

            result = "No Heart Disease"
            risk = "Low Risk"


        # ----------------------------------
        # Return response
        # ----------------------------------

        return jsonify({

            "success": True,

            "prediction": int(prediction),

            "result": result,

            "risk": risk,

            "probability": probability

        })


    # --------------------------------------
    # Missing field error
    # --------------------------------------

    except KeyError as e:

        return jsonify({

            "success": False,

            "error":
                f"Missing field: {str(e)}"

        }), 400


    # --------------------------------------
    # General error
    # --------------------------------------

    except Exception as e:

        return jsonify({

            "success": False,

            "error": str(e)

        }), 500


# ==========================================
# Run Flask Application
# ==========================================

if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )