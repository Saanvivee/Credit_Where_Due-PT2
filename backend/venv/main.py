from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd

app = FastAPI()

# CORS (important for frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "Backend running"}

@app.post("/upload-bank-statement")
async def upload_bank_statement(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(file.file)

        # Normalize column names
        df.columns = df.columns.str.lower().str.strip()

        print("Detected columns:", df.columns.tolist())

        # Try to find transaction type column
        type_col = None
        for col in df.columns:
            if col in ["type", "transaction_type", "credit_debit", "dr_cr"]:
                type_col = col
                break

        if type_col is None:
            return {
                "error": "Could not find credit/debit column",
                "detected_columns": df.columns.tolist()
            }

        # Normalize values
        df[type_col] = df[type_col].str.lower().str.strip()

        income = df[df[type_col].isin(["credit", "cr"])].get("amount", pd.Series()).sum()
        expense = df[df[type_col].isin(["debit", "dr"])].get("amount", pd.Series()).sum()

        savings_ratio = (income - expense) / max(income, 1)

        credit_score = int(300 + savings_ratio * 550)
        credit_score = max(300, min(850, credit_score))

        if credit_score >= 750:
            risk = "Low"
        elif credit_score >= 650:
            risk = "Medium"
        else:
            risk = "High"

        return {
            "credit_score": credit_score,
            "risk_band": risk,
            "total_income": income,
            "total_expense": expense,
        }

    except Exception as e:
        return {
            "error": "Failed to process CSV",
            "details": str(e)
        }
