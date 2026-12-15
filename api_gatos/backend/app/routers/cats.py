"""Proxy a The Cat API. Todos los endpoints requieren autenticación."""
import requests
from fastapi import APIRouter, Depends, HTTPException, Query, status
from ..config import CAT_API_KEY
from ..dependencies import get_current_user

router = APIRouter(prefix="/api/cats", tags=["cats"])

CAT_API_BASE = "https://api.thecatapi.com/v1"
HEADERS = {"x-api-key": CAT_API_KEY}
TIMEOUT = 10


def _enrich_breed(breed: dict) -> dict:
    """Agrega image_url si la raza tiene reference_image_id."""
    image_id = breed.get("reference_image_id")
    breed["image_url"] = (
        f"https://cdn2.thecatapi.com/images/{image_id}.jpg" if image_id else None
    )
    return breed


def _call_cat_api(path: str, params: dict | None = None) -> list | dict:
    """Wrapper de llamadas a The Cat API con manejo de errores."""
    try:
        resp = requests.get(f"{CAT_API_BASE}{path}", headers=HEADERS, params=params, timeout=TIMEOUT)
    except requests.RequestException:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The Cat API no responde",
        )

    if resp.status_code == 404:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Recurso no encontrado")
    if resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Error consultando The Cat API",
        )
    return resp.json()


@router.get("/breeds")
def list_breeds(current_user: dict = Depends(get_current_user)):
    """Lista todas las razas de gatos."""
    breeds = _call_cat_api("/breeds")
    return [_enrich_breed(b) for b in breeds]


@router.get("/search")
def search_breeds(
    q: str = Query(..., min_length=1, description="Texto a buscar en el nombre de la raza"),
    current_user: dict = Depends(get_current_user),
):
    """Busca razas por nombre (parcial, sin distinguir mayúsculas)."""
    breeds = _call_cat_api("/breeds/search", params={"q": q})
    return [_enrich_breed(b) for b in breeds]


@router.get("/breed/{breed_id}")
def get_breed(breed_id: str, current_user: dict = Depends(get_current_user)):
    """Devuelve el detalle de una raza por id."""
    breed = _call_cat_api(f"/breeds/{breed_id}")
    return _enrich_breed(breed)