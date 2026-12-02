import asyncio
import logging
import os
import re
from contextlib import suppress
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict
from pymongo import ASCENDING, IndexModel, ReplaceOne
from starlette.middleware.cors import CORSMiddleware

from seed_data import CATEGORIES, REGIONS, build_entries

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')

INDEXES = {
    "entries": [
        IndexModel([("slug", ASCENDING)], name="slug", unique=True),
        IndexModel([("category", ASCENDING), ("order", ASCENDING)], name="cat_order"),
        IndexModel([("region", ASCENDING)], name="region"),
    ],
}


class Entry(BaseModel):
    model_config = ConfigDict(extra="allow")
    slug: str
    category: str
    title: str
    subtitle: str = ""
    summary: str = ""
    image: str = ""
    sources: List[str] = []
    verified: str = "oficial"
    order: int = 0

    @classmethod
    def from_mongo(cls, doc: dict) -> "Entry":
        doc = dict(doc)
        doc.pop("_id", None)
        return cls(**doc)


class SlugList(BaseModel):
    slugs: List[str]


app = FastAPI()
api = APIRouter(prefix="/api")
PUBLIC = {"_id": 0}


async def seed():
    for col, models in INDEXES.items():
        for m in models:
            try:
                await db[col].create_indexes([m])
            except Exception as exc:
                logger.error("index %s: %s", m.document["name"], exc)
    entries = build_entries()
    await db.entries.bulk_write([ReplaceOne({"slug": x["slug"]}, x, upsert=True) for x in entries])
    logger.info("seeded %d entries", len(entries))


async def find(query: dict, limit: int = 500) -> List[Entry]:
    docs = await db.entries.find(query, PUBLIC).sort("order", 1).to_list(limit)
    return [Entry.from_mongo(d) for d in docs]


@api.get("/")
async def root():
    return {"message": "Leonida Companion API"}


@api.get("/categories")
async def categories():
    pipeline = [{"$group": {"_id": "$category", "n": {"$sum": 1}}}]
    counts = {c["_id"]: c["n"] async for c in db.entries.aggregate(pipeline)}
    return [{**c, "count": counts.get(c["slug"], 0)} for c in CATEGORIES]


@api.get("/regions")
async def regions():
    pipeline = [{"$match": {"region": {"$ne": None}}}, {"$group": {"_id": {"r": "$region", "c": "$category"}, "n": {"$sum": 1}}}]
    stats: dict = {}
    async for s in db.entries.aggregate(pipeline):
        stats.setdefault(s["_id"]["r"], {})[s["_id"]["c"]] = s["n"]
    return [{**r, "counts": stats.get(r["slug"], {})} for r in REGIONS]


@api.get("/entries", response_model=List[Entry])
async def entries(category: Optional[str] = None, region: Optional[str] = None):
    q = {}
    if category:
        q["category"] = category
    if region:
        q["region"] = region
    return await find(q)


@api.post("/entries/batch", response_model=List[Entry])
async def entries_batch(body: SlugList):
    return await find({"slug": {"$in": body.slugs[:300]}})


@api.get("/entries/{slug}", response_model=Entry)
async def entry(slug: str):
    doc = await db.entries.find_one({"slug": slug}, PUBLIC)
    if not doc:
        raise HTTPException(404, "Entrada não encontrada")
    return Entry.from_mongo(doc)


@api.get("/search", response_model=List[Entry])
async def search(q: str = Query("", max_length=80)):
    term = q.strip()
    if len(term) < 2:
        return []
    rx = {"$regex": re.escape(term), "$options": "i"}
    return await find({"$or": [{"title": rx}, {"subtitle": rx}, {"summary": rx}, {"items": rx}]}, 40)


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','), allow_methods=["*"], allow_headers=["*"])


@app.on_event("startup")
async def startup():
    app.state.seed_task = asyncio.create_task(seed())


@app.on_event("shutdown")
async def shutdown():
    app.state.seed_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.seed_task
    client.close()
