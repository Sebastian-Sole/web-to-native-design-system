export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  location: string;
  website: string;
  joinedAt: string;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
}

export interface Post {
  id: string;
  author: User;
  content: string;
  createdAt: string;
  likesCount: number;
  retweetsCount: number;
  repliesCount: number;
  isLiked: boolean;
  isRetweeted: boolean;
  replyTo?: string;
  retweetedBy?: { username: string; displayName: string };
}
