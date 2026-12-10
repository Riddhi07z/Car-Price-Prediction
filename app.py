from flask import Flask, render_template, request, jsonify
import pickle
import pandas as pd
import numpy as np
import os

app = Flask(__name__)

# ── Load model & dataset ──────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "LinearRegressionModel.pkl"), "rb") as f:
    model = pickle.load(f)

df = pd.read_csv(os.path.join(BASE_DIR, "Cleaned_Car_data.csv"))

# ── Build dropdown data ───────────────────────────────────────────────────────
companies = sorted(df["company"].unique().tolist())

company_cars: dict[str, list[str]] = {}
for company in companies:
    cars = sorted(df[df["company"] == company]["name"].unique().tolist())
    company_cars[company] = cars

years = sorted(df["year"].unique().tolist(), reverse=True)
fuel_types = sorted(df["fuel_type"].unique().tolist())


# ── Routes ────────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template(
        "index.html",
        companies=companies,
        company_cars=company_cars,
        years=years,
        fuel_types=fuel_types,
    )


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(force=True)

        company   = data.get("company", "").strip()
        name      = data.get("name", "").strip()
        year      = int(data.get("year", 0))
        fuel_type = data.get("fuel_type", "").strip()
        kms_driven = int(data.get("kms_driven", 0))

        # Validate
        if not all([company, name, year, fuel_type, kms_driven]):
            return jsonify({"error": "All fields are required."}), 400
        if kms_driven < 0:
            return jsonify({"error": "Kilometers driven cannot be negative."}), 400
        if year < 1995 or year > 2024:
            return jsonify({"error": "Year must be between 1995 and 2024."}), 400

        input_df = pd.DataFrame(
            [{"name": name, "company": company, "year": year,
              "kms_driven": kms_driven, "fuel_type": fuel_type}]
        )

        price = float(model.predict(input_df)[0])
        price = max(0, round(price))

        return jsonify({"price": price})

    except ValueError as ve:
        return jsonify({"error": f"Invalid input: {ve}"}), 400
    except Exception as e:
        app.logger.error(f"Prediction error: {e}")
        return jsonify({"error": "Prediction failed. Please try again."}), 500


@app.route("/cars/<company>")
def get_cars(company):
    """Return car names for a given company (used as a fallback API)."""
    cars = company_cars.get(company, [])
    return jsonify({"cars": cars})


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
