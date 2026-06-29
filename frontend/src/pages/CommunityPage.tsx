import { useState } from "react";
import { Heart, MessageCircle, Plus, SlidersHorizontal } from "lucide-react";
import { FeaturePage, Badge, Button, Card } from "./_shared";
import { Modal } from "../components/ui/Modal";
import {
  useAddComment,
  useCreatePost,
  usePosts,
  useToggleLike,
} from "../services/hooks";
import type { CommunityPost } from "../types";
export function CommunityPage() {
  const posts = usePosts();
  const create = useCreatePost();
  const like = useToggleLike();
  const comment = useAddComment();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("For you");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const filters = ["For you", "Diabetes care", "Caregivers"];
  const data = (posts.data ?? []).filter(
    (post) =>
      filter === "For you" ||
      post.label
        .toLowerCase()
        .includes(filter.replace(" care", "").toLowerCase()),
  );
  const submit = async () => {
    if (!title.trim() || !body.trim()) return;
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      author: "Alex M.",
      label: "My health space",
      time: "Just now",
      title,
      body,
      likes: 0,
      comments: 0,
      liked: false,
    };
    await create.mutateAsync(post);
    setTitle("");
    setBody("");
    setOpen(false);
  };
  return (
    <>
      <FeaturePage
        eyebrow="COMMUNITY"
        title="Community demo"
        description="Test posts and comments with fictional content stored in this browser."
        action={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus size={17} /> Create a post
          </Button>
        }
      />
      <div className="community-toolbar">
        <div className="filter-pills">
          {filters.map((item) => (
            <button
              type="button"
              className={filter === item ? "selected" : ""}
              key={item}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Community filters"
        >
          <SlidersHorizontal size={17} />
        </button>
      </div>
      <div className="community-layout">
        <div className="post-list">
          {posts.isLoading ? (
            <div className="loading-state">Loading community posts...</div>
          ) : (
            data.map((post) => (
              <Card className="post-card" key={post.id}>
                <div className="post-head">
                  <div className="avatar-small">{post.author.slice(0, 1)}</div>
                  <div>
                    <strong>{post.author}</strong>
                    <small>
                      {post.label} · {post.time}
                    </small>
                  </div>
                  <Badge tone="ink">Privacy-first</Badge>
                </div>
                <h3>{post.title}</h3>
                <p>{post.body}</p>
                <div className="post-actions">
                  <button
                    type="button"
                    className={post.liked ? "liked" : ""}
                    onClick={() => like.mutate(post.id)}
                  >
                    <Heart
                      size={17}
                      fill={post.liked ? "currentColor" : "none"}
                    />{" "}
                    {post.likes}
                  </button>
                  <button type="button" onClick={() => comment.mutate(post.id)}>
                    <MessageCircle size={17} /> {post.comments}{" "}
                    <span className="sr-only">comments</span>
                  </button>
                </div>
              </Card>
            ))
          )}
          {!data.length ? (
            <div className="empty-state">No posts in this filter yet.</div>
          ) : null}
        </div>
        <Card className="community-note">
          <span className="eyebrow">A KINDER SPACE</span>
          <h2>Share at your pace.</h2>
          <p>
            Your profile label and location are always in your control. Real
            names are never required.
          </p>
          <Button type="button" variant="secondary">
            Community guidelines
          </Button>
        </Card>
      </div>
      {open ? (
        <Modal title="Create a community post" onClose={() => setOpen(false)}>
          <label>
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What would you like to share?"
              autoFocus
            />
          </label>
          <label>
            Your post
            <textarea
              rows={4}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Write with as much or as little detail as you like."
            />
          </label>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void submit()}
              disabled={create.isPending}
            >
              Post privately
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
