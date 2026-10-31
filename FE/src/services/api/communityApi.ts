import apiClient from './apiClient';

export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';

export interface CommunityReaction {
  type: ReactionType;
  count: number;
}

export interface CommunityComment {
  id: number;
  authorId: number;
  authorName: string;
  authorAvatar: string | null;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  authorId: number;
  authorName: string;
  authorAvatar: string | null;
  content: string;
  image: string | null;
  createdAt: string;
  comments: CommunityComment[];
  reactions: CommunityReaction[];
  myReaction: ReactionType | null;
}

export const communityApi = {
  async getPosts(): Promise<CommunityPost[]> {
    const response = await apiClient.get<CommunityPost[]>('/community/posts');
    return response.data;
  },

  async createPost(content: string, image: File | null): Promise<void> {
    const formData = new FormData();
    formData.append('content', content);
    if (image) {
      formData.append('image', image);
    }

    await apiClient.post('/community/posts', formData);
  },

  async addComment(postId: number, content: string): Promise<void> {
    await apiClient.post(`/community/posts/${postId}/comments`, { content });
  },

  async toggleReaction(postId: number, reaction: ReactionType): Promise<void> {
    await apiClient.post(`/community/posts/${postId}/reaction`, { reaction });
  },
};
