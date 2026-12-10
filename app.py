from flask import Flask, render_template, request, jsonify
import os
import pickle

import pandas as pd

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load the trained model and cleaned car dataset.
with open(os.path.join(BASE_DIR, "LinearRegressionModel.pkl"), "rb") as model_file:
    model = pickle.load(model_file)

df = pd.read_csv(os.path.join(BASE_DIR, "Cleaned_Car_data.csv"))

companies = sorted(df["company"].dropna().unique().tolist())
company_cars = {
    company: sorted(df.loc[df["company"] == company, "name"].dropna().unique().tolist())
    for company in companies
}
years = sorted(df["year"].dropna().unique().tolist(), reverse=True)
fuel_types = sorted(df["fuel_type"].dropna().unique().tolist())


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
        data = request.get_json(silent=True) or {}

        company = str(data.get("company", "")).strip()
        name = str(data.get("name", "")).strip()
        fuel_type = str(data.get("fuel_type", "")).strip()
        year = int(data.get("year", 0))
        kms_driven = int(data.get("kms_driven", -1))

        if not all([company, name, fuel_type]) or year <= 0 or kms_driven < 0:
            return jsonify({"error": "Please provide valid values for all fields."}), 400

        if company not in company_cars or name not in company_cars[company]:
            return jsonify({"error": "Please choose a valid car company and model."}), 400
        if year not in years:
            return jsonify({"error": "Please choose a manufacturing year available in the dataset."}), 400
        if fuel_type not in fuel_types:
            return jsonify({"error": "Please choose a valid fuel type."}), 400

        input_df = pd.DataFrame([{
            "name": name,
            "company": company,
            "year": year,
            "kms_driven": kms_driven,
            "fuel_type": fuel_type,
        }])

        price = max(0, round(float(model.predict(input_df)[0])))
        return jsonify({"price": price})

    except (TypeError, ValueError):
        return jsonify({"error": "Please enter valid numeric values."}), 400
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "Prediction failed. Please try again."}), 500


@app.route("/cars/<company>")
def get_cars(company):
    return jsonify({"cars": company_cars.get(company, [])})


if __name__ == "__main__":
    # Local development only; use a production WSGI server when deploying.
    app.run(debug=False, host="127.0.0.1", port=5000)
