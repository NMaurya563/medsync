import { repository } from "./mockRepository";
import type { CommunityPost } from "../types";
export const communityService = {
  list: repository.posts.list,
  create: async (post: CommunityPost) => {
    const posts = await repository.posts.list();
    return repository.posts.save([post, ...posts]);
  },
  toggleLike: async (id: string) => {
    const posts = await repository.posts.list();
    return repository.posts.save(
      posts.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post,
      ),
    );
  },
  addComment: async (id: string) => {
    const posts = await repository.posts.list();
    return repository.posts.save(
      posts.map((post) =>
        post.id === id ? { ...post, comments: post.comments + 1 } : post,
      ),
    );
  },
};
