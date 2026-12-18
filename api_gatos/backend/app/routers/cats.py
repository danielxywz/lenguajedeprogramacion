from fastapi import APIRouter, Depends, HTTPException, Query, status
from ..dependencies import get_current_user
from ..services import cats_service

router = APIRouter(prefix="/api/cats", tags=["cats"])


@router.get("/breeds")
def list_breeds(current_user: dict = Depends(get_current_user)):
    try:
        return cats_service.list_breeds()
    except cats_service.CatNotFound as err:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(err))
    except cats_service.CatApiError as err:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(err))


@router.get("/search")
def search_breeds(
    q: str = Query(..., min_length=1, description="Texto a buscar en el nombre de la raza"),
    current_user: dict = Depends(get_current_user),
):
    try:
        return cats_service.search_breeds(q)
    except cats_service.CatNotFound as err:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(err))
    except cats_service.CatApiError as err:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(err))


@router.get("/breed/{breed_id}")
def get_breed(breed_id: str, current_user: dict = Depends(get_current_user)):
    try:
        return cats_service.get_breed(breed_id)
    except cats_service.CatNotFound as err:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(err))
    except cats_service.CatApiError as err:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(err))
