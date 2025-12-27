import requests
from bs4 import BeautifulSoup
import json

url = "https://de.wikipedia.org/wiki/Liste_der_Kfz-Kennzeichen_in_Deutschland"

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
}

response = requests.get(url, headers=headers)
response.raise_for_status()

soup = BeautifulSoup(response.text, "html.parser")

tables = soup.find_all("table", class_="wikitable")
print(f"Found {len(tables)} tables.")

result = []

for table in tables:
    for row in table.find_all("tr")[1:]:
        cols = row.find_all("td")
        
        if len(cols) == 4:
            result.append({
                "code": cols[0].get_text(strip=True),
                "city": cols[1].get_text(strip=False),
                "state": cols[3].get_text(strip=True)
            })

with open("kennzeichen.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)

print(f"{len(result)} Kennzeichen gespeichert.")
