from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    r = client.get('/health')
    assert r.status_code == 200
    assert r.json()['status'] == 'ok'

def test_forecast():
    payload = {
        "product_name": "Test Product",
        "history": [{"date": f"2026-03-{i+1:02d}", "units": 20 + i} for i in range(14)],
        "horizon_days": 7
    }
    r = client.post('/forecast', json=payload)
    assert r.status_code == 200
    data = r.json()
    assert len(data['forecast']) == 7
    assert 'evaluation' in data

def test_pricing():
    r = client.post('/pricing', json={"product_name":"X","current_price":100,"cost":60,"avg_daily_units":2,"stock_on_hand":500,"competitor_price":95})
    assert r.status_code == 200
    assert r.json()['suggested_price'] > 0

def test_recommend():
    r = client.post('/recommend', json={"customer_segment":"VIP","cart_categories":["Electronics"],"top_products":[]})
    assert r.status_code == 200
    assert len(r.json()['recommendations']) > 0
