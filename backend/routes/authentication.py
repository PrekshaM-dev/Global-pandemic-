from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
import uuid
from datetime import datetime

from backend.database.connection import db_manager, mock_db
from backend.models.schemas import UserRegister, UserLogin, UserResponse, Token, BookmarkResponse, SearchHistoryResponse
from backend.auth.security import get_password_hash, verify_password, create_access_token, get_current_user_payload

router = APIRouter(prefix="/api")

@router.post("/register", response_model=UserResponse)
def register(user_data: UserRegister):
    # Check if user already exists
    email_lower = user_data.email.lower()
    
    if db_manager.mode == "mock":
        for u in mock_db.users:
            if u["email"].lower() == email_lower:
                raise HTTPException(status_code=400, detail="Email already registered")
        
        new_user = {
            "id": str(uuid.uuid4()),
            "name": user_data.name,
            "email": email_lower,
            "password_hash": get_password_hash(user_data.password),
            "role": user_data.role if user_data.role in ["user", "admin"] else "user",
            "created_at": datetime.now()
        }
        mock_db.users.append(new_user)
        return new_user
    else:
        # Postgres or Supabase
        if db_manager.mode == "postgres":
            query = "SELECT * FROM users WHERE email = %s"
            existing = db_manager.execute_query(query, (email_lower,))
            if existing:
                raise HTTPException(status_code=400, detail="Email already registered")
            
            pwd_hash = get_password_hash(user_data.password)
            insert_query = """
                INSERT INTO users (name, email, password_hash, role) 
                VALUES (%s, %s, %s, %s) RETURNING id, name, email, role, created_at
            """
            result = db_manager.execute_query(
                insert_query, 
                (user_data.name, email_lower, pwd_hash, user_data.role)
            )
            if result:
                return result[0]
        elif db_manager.mode == "supabase":
            try:
                # Check exist
                res = db_manager.supabase_client.table("users").select("*").eq("email", email_lower).execute()
                if res.data:
                    raise HTTPException(status_code=400, detail="Email already registered")
                
                pwd_hash = get_password_hash(user_data.password)
                role = user_data.role if user_data.role in ["user", "admin"] else "user"
                insert_res = db_manager.supabase_client.table("users").insert({
                    "name": user_data.name,
                    "email": email_lower,
                    "password_hash": pwd_hash,
                    "role": role
                }).execute()
                if insert_res.data:
                    return insert_res.data[0]
            except Exception as e:
                raise HTTPException(status_code=500, detail=str(e))
                
    raise HTTPException(status_code=500, detail="Registration failed")

@router.post("/login", response_model=Token)
def login(login_data: UserLogin):
    email_lower = login_data.email.lower()
    user = None
    
    if db_manager.mode == "mock":
        for u in mock_db.users:
            if u["email"].lower() == email_lower:
                user = u
                break
    else:
        if db_manager.mode == "postgres":
            query = "SELECT * FROM users WHERE email = %s"
            result = db_manager.execute_query(query, (email_lower,))
            if result:
                user = result[0]
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("users").select("*").eq("email", email_lower).execute()
            if res.data:
                user = res.data[0]

    if not user or not verify_password(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token_data = {"sub": user["id"], "role": user["role"], "email": user["email"]}
    access_token = create_access_token(token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["id"]),
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "created_at": user["created_at"]
        }
    }

@router.get("/me", response_model=UserResponse)
def get_me(payload: dict = Depends(get_current_user_payload)):
    user_id = payload.get("sub")
    user = None
    
    if db_manager.mode == "mock":
        for u in mock_db.users:
            if u["id"] == user_id:
                user = u
                break
    else:
        if db_manager.mode == "postgres":
            query = "SELECT id, name, email, role, created_at FROM users WHERE id = %s"
            result = db_manager.execute_query(query, (user_id,))
            if result:
                user = result[0]
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("users").select("id, name, email, role, created_at").eq("id", user_id).execute()
            if res.data:
                user = res.data[0]
                
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return user

@router.get("/history", response_model=List[SearchHistoryResponse])
def get_search_history(payload: dict = Depends(get_current_user_payload)):
    user_id = payload.get("sub")
    
    if db_manager.mode == "mock":
        return [sh for sh in mock_db.search_history if sh["user_id"] == user_id]
    else:
        if db_manager.mode == "postgres":
            query = "SELECT * FROM search_history WHERE user_id = %s ORDER BY searched_at DESC"
            return db_manager.execute_query(query, (user_id,))
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("search_history").select("*").eq("user_id", user_id).order("searched_at", desc=True).execute()
            return res.data
    return []

@router.post("/history")
def add_search_history(keyword: str, payload: dict = Depends(get_current_user_payload)):
    user_id = payload.get("sub")
    if not keyword.strip():
        raise HTTPException(status_code=400, detail="Keyword cannot be empty")
        
    if db_manager.mode == "mock":
        new_entry = {
            "search_id": str(uuid.uuid4()),
            "user_id": user_id,
            "search_keyword": keyword.strip(),
            "searched_at": datetime.now()
        }
        mock_db.search_history.insert(0, new_entry)
        return {"status": "success", "search": new_entry}
    else:
        if db_manager.mode == "postgres":
            query = "INSERT INTO search_history (user_id, search_keyword) VALUES (%s, %s) RETURNING *"
            result = db_manager.execute_query(query, (user_id, keyword.strip()))
            return {"status": "success", "search": result[0] if result else None}
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("search_history").insert({
                "user_id": user_id,
                "search_keyword": keyword.strip()
            }).execute()
            return {"status": "success", "search": res.data[0] if res.data else None}

@router.get("/bookmarks", response_model=List[BookmarkResponse])
def get_bookmarks(payload: dict = Depends(get_current_user_payload)):
    user_id = payload.get("sub")
    
    if db_manager.mode == "mock":
        bookmarks_joined = []
        for b in mock_db.bookmarks:
            if b["user_id"] == user_id:
                virus_name = "Unknown Virus"
                for v in mock_db.viruses:
                    if v["virus_id"] == b["virus_id"]:
                        virus_name = v["virus_name"]
                        break
                bookmarks_joined.append({
                    "bookmark_id": b["bookmark_id"],
                    "user_id": b["user_id"],
                    "virus_id": b["virus_id"],
                    "virus_name": virus_name,
                    "created_at": b["created_at"]
                })
        return bookmarks_joined
    else:
        if db_manager.mode == "postgres":
            query = """
                SELECT b.bookmark_id, b.user_id, b.virus_id, v.virus_name, b.created_at
                FROM bookmarks b
                JOIN viruses v ON b.virus_id = v.virus_id
                WHERE b.user_id = %s
            """
            return db_manager.execute_query(query, (user_id,))
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("bookmarks").select("bookmark_id, user_id, virus_id, created_at, viruses(virus_name)").eq("user_id", user_id).execute()
            flattened = []
            for item in res.data:
                flattened.append({
                    "bookmark_id": item["bookmark_id"],
                    "user_id": item["user_id"],
                    "virus_id": item["virus_id"],
                    "virus_name": item["viruses"]["virus_name"] if item.get("viruses") else "Unknown",
                    "created_at": item["created_at"]
                })
            return flattened
    return []

@router.post("/bookmarks")
def add_bookmark(virus_id: str, payload: dict = Depends(get_current_user_payload)):
    user_id = payload.get("sub")
    
    if db_manager.mode == "mock":
        # Check if already bookmarked
        for b in mock_db.bookmarks:
            if b["user_id"] == user_id and b["virus_id"] == virus_id:
                return {"status": "success", "message": "Already bookmarked"}
        
        new_b = {
            "bookmark_id": str(uuid.uuid4()),
            "user_id": user_id,
            "virus_id": virus_id,
            "created_at": datetime.now()
        }
        mock_db.bookmarks.append(new_b)
        return {"status": "success", "bookmark": new_b}
    else:
        if db_manager.mode == "postgres":
            # Check exist
            check = db_manager.execute_query("SELECT * FROM bookmarks WHERE user_id = %s AND virus_id = %s", (user_id, virus_id))
            if check:
                return {"status": "success", "message": "Already bookmarked"}
            query = "INSERT INTO bookmarks (user_id, virus_id) VALUES (%s, %s) RETURNING *"
            result = db_manager.execute_query(query, (user_id, virus_id))
            return {"status": "success", "bookmark": result[0] if result else None}
        elif db_manager.mode == "supabase":
            check = db_manager.supabase_client.table("bookmarks").select("*").eq("user_id", user_id).eq("virus_id", virus_id).execute()
            if check.data:
                return {"status": "success", "message": "Already bookmarked"}
            res = db_manager.supabase_client.table("bookmarks").insert({
                "user_id": user_id,
                "virus_id": virus_id
            }).execute()
            return {"status": "success", "bookmark": res.data[0] if res.data else None}

@router.delete("/bookmarks/{virus_id}")
def remove_bookmark(virus_id: str, payload: dict = Depends(get_current_user_payload)):
    user_id = payload.get("sub")
    
    if db_manager.mode == "mock":
        mock_db.bookmarks = [b for b in mock_db.bookmarks if not (b["user_id"] == user_id and b["virus_id"] == virus_id)]
        return {"status": "success", "message": "Bookmark removed"}
    else:
        if db_manager.mode == "postgres":
            query = "DELETE FROM bookmarks WHERE user_id = %s AND virus_id = %s"
            db_manager.execute_query(query, (user_id, virus_id))
            return {"status": "success", "message": "Bookmark removed"}
        elif db_manager.mode == "supabase":
            db_manager.supabase_client.table("bookmarks").delete().eq("user_id", user_id).eq("virus_id", virus_id).execute()
            return {"status": "success", "message": "Bookmark removed"}
