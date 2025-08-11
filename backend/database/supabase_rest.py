import requests
from .database import SUPABASE_REST_URL, SUPABASE_API_KEY

HEADERS = {
    "apikey": SUPABASE_API_KEY or "",
    "Authorization": f"Bearer {SUPABASE_API_KEY}" if SUPABASE_API_KEY else "",
    "Content-Type": "application/json"
}

def supabase_get(table, params=None):
    url = f"{SUPABASE_REST_URL}/{table}"
    resp = requests.get(url, headers=HEADERS, params=params)
    resp.raise_for_status()
    return resp.json()

def supabase_post(table, data):
    url = f"{SUPABASE_REST_URL}/{table}"
    resp = requests.post(url, headers=HEADERS, json=data)
    resp.raise_for_status()
    return resp.json() 