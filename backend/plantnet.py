import os
from io import BytesIO

import requests
from fastapi import HTTPException
from PIL import Image, ImageOps

URL = "https://my-api.plantnet.org/v2/identify/all"
MIN_SCORE = 0.01  # show the closest match unless it is almost zero

# Scientific name (or genus) from Pl@ntNet -> your plant ID
NAMES = {
    "Monstera": "monstera",
    "Dracaena trifasciata": "snake_plant",
    "Sansevieria trifasciata": "snake_plant",
    "Epipremnum aureum": "money_plant",
    "Spathiphyllum": "peace_lily",
    "Ocimum tenuiflorum": "tulsi",
    "Aloe vera": "aloe_vera",
    "Azadirachta indica": "neem",
    "Mentha": "mint",
    "Rosa": "rose",
    "Hibiscus rosa-sinensis": "hibiscus",
    "Helianthus annuus": "sunflower",
    "Tagetes": "marigold",
    "Mangifera indica": "mango",
    "Psidium guajava": "guava",
    "Ficus benghalensis": "banyan",
    "Clitoria ternatea": "aparajita",
    "Bougainvillea": "bougainvillea",
    "Plumeria": "champa",
    "Cestrum nocturnum": "raat_ki_rani",
    "Neolamarckia cadamba": "kadamba",
    "Anthocephalus cadamba": "kadamba",
    "Phyllanthus emblica": "amla",
    "Emblica officinalis": "amla",
    "Punica granatum": "pomegranate",
    "Citrus limon": "lemon",
    "Citrus × limon": "lemon",
    "Citrus aurantiifolia": "lemon",
    "Citrus × aurantiifolia": "lemon",
    "Ziziphus mauritiana": "ber",
    "Saraca asoca": "ashoka",
    "Clitoria ternatea": "aparajita",
    "Bougainvillea": "bougainvillea",
    "Plumeria": "champa",
    "Cestrum nocturnum": "raat_ki_rani",
    "Neolamarckia cadamba": "kadamba",
    "Anthocephalus cadamba": "kadamba",
    "Phyllanthus emblica": "amla",
    "Emblica officinalis": "amla",
    "Punica granatum": "pomegranate",
    "Citrus limon": "lemon",
    "Citrus × limon": "lemon",
    "Citrus aurantiifolia": "lemon",
    "Citrus × aurantiifolia": "lemon",
    "Ziziphus mauritiana": "ber",
    "Saraca asoca": "ashoka",
    "Jasminum sambac": "mogra",
    "Ficus religiosa": "peepal",
    "Dypsis lutescens": "areca",
    "Chrysalidocarpus lutescens": "areca",
    "Codiaeum": "croton",
    "Coleus scutellarioides": "coleus",
    "Plectranthus scutellarioides": "coleus",
    "Solenostemon scutellarioides": "coleus",
}

NOT_SURE = "I'm not sure about this one. Try a clear photo of a real plant from our list."


def identify_plant(image: Image.Image):
    key = os.getenv("PLANTNET_API_KEY")
    if not key:
        raise HTTPException(503, "PLANTNET_API_KEY is missing in .env")

    # Fix phone rotation and send as JPEG (also handles WEBP uploads)
    buffer = BytesIO()
    ImageOps.exif_transpose(image).convert("RGB").save(buffer, "JPEG", quality=90)

    try:
        res = requests.post(
            URL,
            params={"api-key": key},
            files=[("images", ("plant.jpg", buffer.getvalue(), "image/jpeg"))],
            timeout=30,
        )
    except requests.RequestException:
        # Don't return the error text: it can contain your key
        raise HTTPException(502, "Could not reach Pl@ntNet. Check your internet.")

    if res.status_code == 429:
        raise HTTPException(429, "Today's limit is over. Try again tomorrow.")
    if res.status_code == 404:
        raise HTTPException(422, NOT_SURE)
    if not res.ok:
        raise HTTPException(502, f"Pl@ntNet error ({res.status_code}). Check your API key.")

    # Add up scores per plant: e.g. several rose species all count as rose
    scores = {}
    for result in res.json().get("results", []):
        species = result["species"]
        name = species["scientificNameWithoutAuthor"]
        genus = species["genus"]["scientificNameWithoutAuthor"]
        print("PLANTNET:", name, result["score"], flush=True)
        plant = NAMES.get(name) or NAMES.get(genus)
        if plant:
            scores[plant] = scores.get(plant, 0) + result["score"]

    if scores:
        plant = max(scores, key=scores.get)
        if scores[plant] >= MIN_SCORE:
            return {"plant": plant, "confidence": round(scores[plant] * 100, 2)}

    raise HTTPException(422, NOT_SURE)