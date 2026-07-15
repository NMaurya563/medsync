from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, Response
from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert

from app.api.dependencies import DB, Admin, CurrentUser
from app.models import Comment, Post, PostLike, User
from app.repositories.common import save
from app.schemas.contracts import CommentIn, PostIn

router = APIRouter(tags=["community"])


def visible_post(db, post_id: UUID) -> Post:
    post = db.get(Post, post_id)
    if post is None or post.hidden:
        raise HTTPException(404, "Post not found.")
    return post


@router.get("/community/posts")
def posts(db: DB, user: CurrentUser, offset: int = Query(0, ge=0)):
    result = []
    for post in db.scalars(
        select(Post)
        .where(Post.hidden.is_(False))
        .order_by(Post.created_at.desc())
        .offset(offset)
        .limit(20)
    ):
        author = db.get(User, post.user_id)
        result.append(
            {
                "id": post.id,
                "title": post.title,
                "body": post.body,
                "anonymous": post.anonymous,
                "created_at": post.created_at,
                "author": "Anonymous" if post.anonymous else author.full_name,
                "is_owner": post.user_id == user.id,
                "likes": db.scalar(
                    select(func.count())
                    .select_from(PostLike)
                    .where(PostLike.post_id == post.id)
                ),
                "comments": db.scalar(
                    select(func.count())
                    .select_from(Comment)
                    .where(Comment.post_id == post.id)
                ),
                "liked": db.get(PostLike, (post.id, user.id)) is not None,
            }
        )
    return result


@router.post("/community/posts", status_code=201)
def add_post(data: PostIn, db: DB, user: CurrentUser):
    post = save(db, Post(user_id=user.id, **data.model_dump()))
    return {"id": post.id}


@router.delete("/community/posts/{post_id}", status_code=204)
def delete_post(post_id: UUID, db: DB, user: CurrentUser):
    post = db.get(Post, post_id)
    if post is None or (post.user_id != user.id and user.role != "admin"):
        raise HTTPException(404, "Post not found.")
    db.delete(post)
    db.commit()
    return Response(status_code=204)


@router.put("/community/posts/{post_id}/like", status_code=204)
def like(post_id: UUID, db: DB, user: CurrentUser):
    visible_post(db, post_id)
    db.execute(
        insert(PostLike)
        .values(post_id=post_id, user_id=user.id)
        .on_conflict_do_nothing()
    )
    db.commit()
    return Response(status_code=204)


@router.delete("/community/posts/{post_id}/like", status_code=204)
def unlike(post_id: UUID, db: DB, user: CurrentUser):
    visible_post(db, post_id)
    db.execute(
        delete(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == user.id)
    )
    db.commit()
    return Response(status_code=204)


@router.get("/community/posts/{post_id}/comments")
def comments(post_id: UUID, db: DB, user: CurrentUser, offset: int = Query(0, ge=0)):
    visible_post(db, post_id)
    rows = db.execute(
        select(Comment, User.full_name)
        .join(User, Comment.user_id == User.id)
        .where(Comment.post_id == post_id)
        .order_by(Comment.created_at)
        .offset(offset)
        .limit(50)
    )
    return [
        {
            "id": comment.id,
            "body": comment.body,
            "author": name,
            "created_at": comment.created_at,
            "is_owner": comment.user_id == user.id,
        }
        for comment, name in rows
    ]


@router.post("/community/posts/{post_id}/comments", status_code=201)
def add_comment(post_id: UUID, data: CommentIn, db: DB, user: CurrentUser):
    visible_post(db, post_id)
    comment = save(db, Comment(post_id=post_id, user_id=user.id, body=data.body))
    return {"id": comment.id}


@router.delete("/community/comments/{comment_id}", status_code=204)
def delete_comment(comment_id: UUID, db: DB, user: CurrentUser):
    comment = db.get(Comment, comment_id)
    if comment is None or (comment.user_id != user.id and user.role != "admin"):
        raise HTTPException(404, "Comment not found.")
    db.delete(comment)
    db.commit()
    return Response(status_code=204)


@router.patch("/admin/posts/{post_id}/hide", status_code=204)
def hide_post(post_id: UUID, db: DB, admin: Admin):
    post = visible_post(db, post_id)
    post.hidden = True
    db.commit()
    return Response(status_code=204)
