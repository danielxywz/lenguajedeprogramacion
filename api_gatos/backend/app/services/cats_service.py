import requests
from ..config import CAT_API_KEY

CAT_API_BASE = "https://api.thecatapi.com/v1"
HEADERS = {"x-api-key": CAT_API_KEY}
TIMEOUT = 10


class CatApiError(Exception):
    pass


class CatNotFound(CatApiError):
    pass


def _enrich_breed(breed: dict) -> dict:
    image_id = breed.get("reference_image_id")
    breed["image_url"] = (
        f"https://cdn2.thecatapi.com/images/{image_id}.jpg" if image_id else None
    )
    return breed


def _call_cat_api(path: str, params: dict | None = None) -> list | dict:
    try:
        resp = requests.get(
            f"{CAT_API_BASE}{path}", headers=HEADERS, params=params, timeout=TIMEOUT
        )
    except requests.RequestException:
        raise CatApiError("The Cat API no responde")

    if resp.status_code == 404:
        raise CatNotFound("Recurso no encontrado")
    if resp.status_code != 200:
        raise CatApiError("Error consultando The Cat API")

    return resp.json()


def list_breeds() -> list[dict]:
    breeds = _call_cat_api("/breeds")
    return [_enrich_breed(b) for b in breeds]


def search_breeds(q: str) -> list[dict]:
    breeds = _call_cat_api("/breeds/search", params={"q": q})
    return [_enrich_breed(b) for b in breeds]


def get_breed(breed_id: str) -> dict:
    breed = _call_cat_api(f"/breeds/{breed_id}")
    return _enrich_breed(breed)
