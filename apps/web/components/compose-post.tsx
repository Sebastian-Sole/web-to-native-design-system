"use client";

import { useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@workspace/ui/components/avatar";
import { Button } from "@workspace/ui/components/button";
import { useAuthStore } from "@/lib/stores/auth-store";
import { usePostsStore } from "@/lib/stores/posts-store";

export function ComposePost() {
  const { user } = useAuthStore();
  const { addPost } = usePostsStore();
  const [content, setContent] = useState("");

  if (!user) return null;

  const handleSubmit = () => {
    if (!content.trim()) return;
    addPost({
      id: String(Date.now()),
      author: user,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      likesCount: 0,
      retweetsCount: 0,
      repliesCount: 0,
      isLiked: false,
      isRetweeted: false,
    });
    setContent("");
  };

  return (
    <div className="flex gap-3 border-b border-border px-4 py-3">
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarImage src={user.avatar} />
        <AvatarFallback>{user.displayName[0]}</AvatarFallback>
      </Avatar>

      <div className="flex-1">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's happening?"
          rows={3}
          className="w-full resize-none bg-transparent text-lg outline-none placeholder:text-muted-foreground"
        />
        <div className="flex justify-end border-t border-border pt-3">
          <Button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className="rounded-full px-5 font-bold"
          >
            Post
          </Button>
        </div>
      </div>
    </div>
  );
}
