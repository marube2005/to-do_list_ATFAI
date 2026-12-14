from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user

router = APIRouter(prefix="/api/lists", tags=["lists"])

def _get_owned_list(list_id: int, user: models.User, db: Session) -> models.TodoList:
    lst = db.query(models.TodoList).filter(
        models.TodoList.id == list_id,
        models.TodoList.owner_id == user.id,
    ).first()
    if not lst:
        # 404 (not 403) so we don't leak existence of other users' lists
        raise HTTPException(status_code=404, detail="List not found")
    return lst

def _serialize_list(lst: models.TodoList) -> schemas.ListOut:
    return schemas.ListOut(
        id=lst.id,
        name=lst.name,
        items=[schemas.ItemOut.model_validate(i) for i in lst.items],
        open_count=sum(1 for i in lst.items if not i.done),
    )

@router.get("", response_model=List[schemas.ListOut])
def get_lists(db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    lists = db.query(models.TodoList).filter(models.TodoList.owner_id == user.id).all()
    return [_serialize_list(l) for l in lists]

@router.post("", response_model=schemas.ListOut, status_code=201)
def create_list(payload: schemas.ListCreate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    lst = models.TodoList(name=payload.name.strip(), owner_id=user.id)
    db.add(lst)
    db.commit()
    db.refresh(lst)
    return _serialize_list(lst)

@router.get("/{list_id}", response_model=schemas.ListOut)
def get_list(list_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return _serialize_list(_get_owned_list(list_id, user, db))

@router.patch("/{list_id}", response_model=schemas.ListOut)
def rename_list(list_id: int, payload: schemas.ListUpdate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    lst = _get_owned_list(list_id, user, db)
    lst.name = payload.name.strip()
    db.commit()
    db.refresh(lst)
    return _serialize_list(lst)

@router.delete("/{list_id}", status_code=204)
def delete_list(list_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    lst = _get_owned_list(list_id, user, db)
    db.delete(lst)
    db.commit()
    return None