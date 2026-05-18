export interface User {
  id: string;
  username: string;
  email?: string;
  fullName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  isPrivate: boolean;
  createdAt: string;
  _count?: {
    posts: number;
    followers: number;
    following: number;
  };
  isFollowing?: boolean;
}

export interface Post {
  id: string;
  imageUrl: string;
  caption?: string | null;
  createdAt: string;
  user: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
  _count: {
    likes: number;
    comments: number;
  };
  isLiked: boolean;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
  user: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
}

export interface Story {
  id: string;
  imageUrl: string;
  expiresAt: string;
  createdAt: string;
  user: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
}

export interface StoryGroup {
  user: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
  stories: Story[];
}

export type NotificationType = 'LIKE' | 'COMMENT' | 'FOLLOW';

export interface Notification {
  id: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  actor: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
  post?: {
    id: string;
    imageUrl: string;
  } | null;
}

export interface Message {
  id: string;
  text: string;
  createdAt: string;
  sender: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>;
}

export interface Conversation {
  id: string;
  createdAt: string;
  participants: Pick<User, 'id' | 'username' | 'fullName' | 'avatarUrl'>[];
  lastMessage?: {
    id: string;
    text: string;
    createdAt: string;
    senderId: string;
  } | null;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiError {
  message: string;
}
