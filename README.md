# Car Price Prediction System

A machine-learning web application that predicts an estimated used-car price from user-provided car details.

## Tech stack
- Python
- Flask
- Pandas and NumPy
- Scikit-learn
- HTML, CSS and JavaScript

## Complete source code
The complete runnable project (Flask app, trained model, cleaned dataset, HTML template, CSS, JavaScript and requirements file) is included in **`CarPricePredictor_Project.zip`**. Download the ZIP from this repository and extract it before running the application.

## Run locally
1. Install Python 3.10 or later.
2. Download and extract `CarPricePredictor_Project.zip`.
3. Open the extracted `CarPricePredictor` folder in a terminal.
4. Create and activate a virtual environment (recommended).
5. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
6. Start the Flask app:
   ```bash
   python app.py
   ```
7. Open `http://127.0.0.1:5000` in your browser.

## How it works
The Flask application loads the trained Linear Regression model and cleaned car dataset. The web interface collects car details and sends them to the prediction endpoint, which returns an estimated price.

## Important notes
- The `.pkl` model file is loaded by the application. Only load pickle files from sources you trust.
- This repository is an academic/demo project. The estimate is not a guaranteed market price.
- Run the Flask development server locally; do not expose it as a production service without adding production-grade deployment and security configuration.
