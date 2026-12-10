# Car Price Prediction System

A Flask web application that estimates the selling price of a used car using a trained Linear Regression model.

## Technology stack
- Python
- Flask
- Pandas and NumPy
- Scikit-learn
- HTML, CSS and JavaScript
- Bootstrap 5

## Repository structure
```text
Car-Price-Prediction/
├── app.py
├── Cleaned_Car_data.csv
├── LinearRegressionModel.pkl
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── script.js
    └── style.css
```

## Deploy the live web app

GitHub Pages cannot run the Flask/Python prediction backend. This repository includes a Render Blueprint (`render.yaml`) and a Gunicorn production server configuration. Use the button below to create the live Flask service on Render:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Riddhi07z/Car-Price-Prediction)

After approving the Blueprint in Render, wait for the first deployment to finish. Render will provide the public `onrender.com` URL for the working predictor.

## Run the project locally
1. Install Python 3.10 or later.
2. Clone this repository:
   ```bash
   git clone https://github.com/Riddhi07z/Car-Price-Prediction.git
   cd Car-Price-Prediction
   ```
3. (Recommended) Create and activate a virtual environment.
4. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Start the application:
   ```bash
   python app.py
   ```
6. Open `http://127.0.0.1:5000` in your browser.

## How it works
- The application loads the trained model from `LinearRegressionModel.pkl`.
- It reads the cleaned car dataset from `Cleaned_Car_data.csv`.
- The web form collects the company, car model, manufacturing year, fuel type and kilometres driven.
- The Flask `/predict` endpoint passes the submitted values to the model and returns an estimated price.

## Main routes
- `/` — displays the prediction interface.
- `/predict` — accepts a JSON prediction request using POST.
- `/cars/<company>` — returns the available car models for a company.

## Notes
- This is an academic demonstration. Predictions are estimates, not guaranteed market values.
- The model is stored as a Python pickle file. Only load pickle files from sources you trust.
- The included Flask server is for local development. Use a production WSGI server and suitable security configuration before public deployment.
