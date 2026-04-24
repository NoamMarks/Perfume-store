"""Idempotent product seed script.

Run from the backend/ directory after the tables exist:

    python seed.py

Reads DATABASE_URL from the environment (via app.core.config). Exits
without writing anything if the products table is non-empty.
"""

from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.product import Product


PERFUMES: list[dict] = [
    {
        "name": "Oud Wood",
        "brand": "Tom Ford",
        "concentration": "Eau de Parfum",
        "description": (
            "A smooth, refined take on one of the world's most precious "
            "ingredients. Rare oud wood mingles with rosewood and cardamom "
            "over a warm base of sandalwood and amber."
        ),
        "top_notes": "Rosewood, Cardamom, Chinese Pepper",
        "heart_notes": "Oud, Sandalwood, Vetiver",
        "base_notes": "Tonka Bean, Vanilla, Amber",
        "price": 285.00,
        "stock_quantity": 12,
    },
    {
        "name": "Santal 33",
        "brand": "Le Labo",
        "concentration": "Eau de Parfum",
        "description": (
            "An evocation of the American West — leather, smoky sandalwood, "
            "and violet. Iconic for its unmistakable sillage."
        ),
        "top_notes": "Violet, Cardamom, Iris",
        "heart_notes": "Sandalwood, Papyrus, Cedar",
        "base_notes": "Leather, Amber, Musk",
        "price": 220.00,
        "stock_quantity": 18,
    },
    {
        "name": "Aventus",
        "brand": "Creed",
        "concentration": "Eau de Parfum",
        "description": (
            "A bold, fruity-smoky signature celebrating strength, power, and "
            "success. Pineapple and birch anchor a layered masculine composition."
        ),
        "top_notes": "Pineapple, Bergamot, Black Currant, Apple",
        "heart_notes": "Birch, Patchouli, Moroccan Jasmine, Rose",
        "base_notes": "Musk, Oak Moss, Ambergris, Vanilla",
        "price": 445.00,
        "stock_quantity": 8,
    },
    {
        "name": "Baccarat Rouge 540",
        "brand": "Maison Francis Kurkdjian",
        "concentration": "Extrait de Parfum",
        "description": (
            "A luminous signature of saffron, jasmine, amberwood, and cedar — "
            "radiant, airy, and addictive."
        ),
        "top_notes": "Saffron, Jasmine",
        "heart_notes": "Amberwood, Ambergris",
        "base_notes": "Fir Resin, Cedar",
        "price": 435.00,
        "stock_quantity": 10,
    },
    {
        "name": "Black Orchid",
        "brand": "Tom Ford",
        "concentration": "Eau de Parfum",
        "description": (
            "A rich, dark, luxurious fragrance with notes of black truffle, "
            "ylang ylang, black orchid, and patchouli."
        ),
        "top_notes": "Truffle, Gardenia, Black Currant, Ylang Ylang",
        "heart_notes": "Orchid, Spices, Lotus Wood",
        "base_notes": "Mexican Chocolate, Patchouli, Vanilla, Incense",
        "price": 195.00,
        "stock_quantity": 22,
    },
    {
        "name": "Tobacco Vanille",
        "brand": "Tom Ford",
        "concentration": "Eau de Parfum",
        "description": (
            "Opulent and plush. Tobacco leaf wrapped in warm spices and "
            "creamy tonka, cocoa butter, and dried fruit."
        ),
        "top_notes": "Tobacco Leaf, Spices",
        "heart_notes": "Tonka Bean, Vanilla, Cacao",
        "base_notes": "Dry Fruits, Woods",
        "price": 295.00,
        "stock_quantity": 15,
    },
    {
        "name": "Bleu de Chanel",
        "brand": "Chanel",
        "concentration": "Eau de Parfum",
        "description": (
            "A timeless, unexpected woody aromatic signature — citrus brightness "
            "giving way to incense, dry cedar, and sandalwood."
        ),
        "top_notes": "Grapefruit, Lemon, Mint, Pink Pepper",
        "heart_notes": "Ginger, Nutmeg, Jasmine, Iso E Super",
        "base_notes": "Incense, Vetiver, Cedar, Sandalwood, Labdanum",
        "price": 155.00,
        "stock_quantity": 30,
    },
    {
        "name": "Another 13",
        "brand": "Le Labo",
        "concentration": "Eau de Parfum",
        "description": (
            "An airy, skin-like musk woven with ambrox and a trace of pear — "
            "clean, close, unmistakable."
        ),
        "top_notes": "Pear, Apple",
        "heart_notes": "Jasmine, Iso E Super, Ambrox",
        "base_notes": "Moss, Musk, Ambergris",
        "price": 230.00,
        "stock_quantity": 14,
    },
]


def seed() -> None:
    db = SessionLocal()
    try:
        existing = db.execute(select(Product).limit(1)).scalar_one_or_none()
        if existing is not None:
            print("Products table is not empty — skipping seed.")
            return

        db.add_all(Product(**row) for row in PERFUMES)
        db.commit()
        print(f"Inserted {len(PERFUMES)} products.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
