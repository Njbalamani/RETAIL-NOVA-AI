from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error
import joblib, os, math

app = FastAPI(title="RetailNova AI Service", version="1.0.0")

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "demand_model.joblib")

class SalesPoint(BaseModel):
    date: str
    units: float = Field(ge=0)

class ForecastRequest(BaseModel):
    product_name: str = "Product"
    history: List[SalesPoint]
    horizon_days: int = Field(default=7, ge=1, le=30)

class RecommendRequest(BaseModel):
    customer_segment: str = "NEW"
    cart_categories: List[str] = []
    top_products: List[str] = []

class PricingRequest(BaseModel):
    product_name: str = "Product"
    current_price: float = Field(gt=0)
    cost: float = Field(ge=0)
    avg_daily_units: float = Field(ge=0)
    stock_on_hand: int = Field(ge=0)
    competitor_price: Optional[float] = Field(default=None, gt=0)

def _train_or_load():
    if os.path.exists(MODEL_PATH):
        try:
            return joblib.load(MODEL_PATH)
        except Exception:
            pass
    rng = np.random.default_rng(42)
    days = np.arange(0, 120)
    base = 40 + 0.15 * days + 6 * np.sin(days / 7 * 2 * np.pi)
    noise = rng.normal(0, 3, size=len(days))
    units = np.maximum(1, base + noise)
    X = pd.DataFrame({
        "day_index": days,
        "day_of_week": days % 7,
        "lag_1": pd.Series(units).shift(1).fillna(units[0]),
        "lag_7": pd.Series(units).shift(7).fillna(units[0]),
        "rolling_7": pd.Series(units).rolling(7).mean().bfill(),
    })
    y = units
    model = LinearRegression()
    model.fit(X, y)
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump({"model": model, "train_size": len(days)}, MODEL_PATH)
    return {"model": model, "train_size": len(days)}

MODEL_BUNDLE = _train_or_load()

@app.get("/health")
def health():
    return {"status": "ok", "service": "retailnova-ai", "model_loaded": MODEL_BUNDLE is not None}

@app.post("/forecast")
def forecast(req: ForecastRequest):
    if len(req.history) < 7:
        raise HTTPException(status_code=400, detail="At least 7 historical points required")
    df = pd.DataFrame([{"date": p.date, "units": p.units} for p in req.history])
    df["date"] = pd.to_datetime(df["date"])
    df = df.sort_values("date")
    units = df["units"].astype(float).to_list()
    eval_n = min(5, len(units)-2)
    train_y = np.array(units[:-eval_n])
    test_y = np.array(units[-eval_n:])
    preds = []
    hist = train_y.tolist()
    for _ in range(eval_n):
        p = float(np.mean(hist[-7:]))
        preds.append(p); hist.append(test_y[len(preds)-1])
    mae = float(mean_absolute_error(test_y, preds))
    rmse = float(math.sqrt(mean_squared_error(test_y, preds)))
    mape = float(np.mean(np.abs((test_y - np.array(preds)) / np.maximum(test_y, 1))) * 100)

    model = MODEL_BUNDLE["model"]
    hist_vals = units.copy()
    out = []
    last_date = df["date"].max()
    for i in range(req.horizon_days):
        day_index = len(hist_vals) + i
        feat = pd.DataFrame([{
            "day_index": day_index,
            "day_of_week": (day_index % 7),
            "lag_1": hist_vals[-1],
            "lag_7": hist_vals[-7],
            "rolling_7": float(np.mean(hist_vals[-7:])),
        }])
        pred = float(model.predict(feat)[0])
        pred = max(0.0, round(pred, 2))
        recent = np.array(hist_vals[-7:])
        std = float(np.std(recent)) if len(recent) > 1 else 1.0
        d = last_date + pd.Timedelta(days=i+1)
        out.append({
            "date": d.date().isoformat(),
            "predicted_units": pred,
            "lower_bound": max(0.0, round(pred - 1.2*std, 2)),
            "upper_bound": round(pred + 1.2*std, 2)
        })
        hist_vals.append(pred)
    return {
        "product_name": req.product_name,
        "horizon_days": req.horizon_days,
        "forecast": out,
        "evaluation": {"mae": round(mae,3), "rmse": round(rmse,3), "mape_percent": round(mape,3), "holdout_days": eval_n, "method": "LinearRegression with lag/rolling features (synthetic-trained) + holdout baseline eval"},
        "notes": "Model trained on synthetic seasonal demand pattern; evaluation computed on provided history holdout. Not a production-certified forecast."
    }

@app.post("/recommend")
def recommend(req: RecommendRequest):
    catalog = {
        "Beverages": ["Sparkling Water Pack", "Cold Brew Coffee", "Green Tea"],
        "Snacks": ["Protein Bar Box", "Roasted Nuts Mix", "Trail Mix"],
        "Electronics": ["Wireless Earbuds", "Smart Watch", "Power Bank"],
        "Home": ["Aroma Diffuser", "LED Desk Lamp", "Storage Set"],
        "Personal Care": ["Vitamin C Serum", "Sunscreen SPF50", "Hand Cream"],
        "Grocery": ["Organic Oats", "Olive Oil", "Basmati Rice"]
    }
    recs = []
    seen = set(req.top_products)
    for cat in req.cart_categories:
        for p in catalog.get(cat, [])[:2]:
            if p not in seen:
                recs.append({"product": p, "reason": f"Frequently bought with {cat}", "score": 0.82})
                seen.add(p)
    segment_picks = {
        "VIP": [("Wireless Earbuds","High-value segment affinity",0.9), ("Smart Watch","Premium upsell",0.86)],
        "LOYAL": [("Protein Bar Box","Repeat-purchase staple",0.84), ("Cold Brew Coffee","Loyalty bundle",0.8)],
        "NEW": [("Roasted Nuts Mix","Popular starter item",0.78), ("LED Desk Lamp","High-rated entry product",0.75)],
        "AT_RISK": [("Organic Oats","Win-back essential bundle",0.77), ("Hand Cream","Low-friction add-on",0.72)]
    }
    for p, reason, score in segment_picks.get(req.customer_segment.upper(), segment_picks["NEW"]):
        if p not in seen:
            recs.append({"product": p, "reason": reason, "score": score})
            seen.add(p)
    for cat, items in catalog.items():
        for p in items:
            if p not in seen:
                recs.append({"product": p, "reason": f"Trending in {cat}", "score": 0.7})
                seen.add(p)
            if len(recs) >= 6: break
        if len(recs) >= 6: break
    return {"segment": req.customer_segment, "recommendations": recs[:6], "method":"rule-based affinity + segment heuristics (explainable)"}

@app.post("/pricing")
def pricing(req: PricingRequest):
    margin = ((req.current_price - req.cost) / req.current_price) * 100 if req.current_price else 0
    suggested = req.current_price
    rationale = []
    if req.stock_on_hand > 200 and req.avg_daily_units < 5:
        suggested *= 0.95
        rationale.append("Overstock with slow velocity: suggest 5% markdown")
    elif req.stock_on_hand < 20 and req.avg_daily_units > 10:
        suggested *= 1.05
        rationale.append("Low stock with high demand: suggest 5% increase")
    else:
        rationale.append("Balanced stock/demand: keep price stable")
    if req.competitor_price:
        if req.competitor_price < req.cost:
            rationale.append("Competitor below cost detected; do not match below margin floor")
        elif suggested > req.competitor_price * 1.1:
            suggested = req.competitor_price * 1.05
            rationale.append("Adjusted to stay within 5% of competitor")
    floor = req.cost * 1.1
    if suggested < floor:
        suggested = floor
        rationale.append("Applied 10% minimum margin floor")
    new_margin = ((suggested - req.cost) / suggested) * 100 if suggested else 0
    return {
        "product_name": req.product_name,
        "current_price": round(req.current_price,2),
        "suggested_price": round(suggested,2),
        "current_margin_percent": round(margin,2),
        "suggested_margin_percent": round(new_margin,2),
        "rationale": rationale,
        "method":"rule-based pricing guardrails (margin floor, stock/demand, competitor cap)"
    }
