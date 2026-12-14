from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user

router = APIRouter(prefix="/api/lists/{list_id}/items", tags=["items"])

def _owned_list(list_id: int, user: models.User, db: Session) -> models.TodoList:
    lst = db.query(models.TodoList).filter(
        models.TodoList.id == list_id,
        models.TodoList.owner_id == user.id,
    ).first()
    if not lst:
        raise HTTPException(status_code=404, detail="List not found")
    return lst

def _owned_item(list_id: int, item_id: int, user: models.User, db: Session) -> models.Item:
    _owned_list(list_id, user, db)
    item = db.query(models.Item).filter(
        models.Item.id == item_id,
        models.Item.list_id == list_id,
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@router.post("", response_model=schemas.ItemOut, status_code=201)
def add_item(list_id: int, payload: schemas.ItemCreate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    _owned_list(list_id, user, db)
    item = models.Item(text=payload.text.strip(), list_id=list_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.patch("/{item_id}", response_model=schemas.ItemOut)
def update_item(list_id: int, item_id: int, payload: schemas.ItemUpdate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    item = _owned_item(list_id, item_id, user, db)
    if payload.text is not None:
        item.text = payload.text.strip()
    if payload.done is not None:
        item.done = payload.done
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}", status_code=204)
def delete_item(list_id: int, item_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    item = _owned_item(list_id, item_id, user, db)
    db.delete(item)
    db.commit()
    return None