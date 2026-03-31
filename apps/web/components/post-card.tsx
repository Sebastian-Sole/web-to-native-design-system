"use client";

import Link from "next/link";
import {
  RiChat1Line,
  RiRepeatLine,
  RiHeartLine,
  RiHeartFill,
  RiShareLine,
} from "@remixicon/react";
import { Avatar, AvatarImage, AvatarFallback } from "@workspace/ui/components/avatar";
import type { Post } from "@/lib/types";
import { usePostsStore } from "@/lib/stores/posts-store";
import { formatRelativeTime, formatNumber } from "@/lib/utils";
import { cn } from "@workspace/ui/lib/utils";

export function PostCard({ post }: { post: Post }) {
  const { toggleLike, toggleRetweet } = usePostsStore();

  return (
    <article className="flex gap-3 border-b border-border px-4 py-3 transition-colors hover:bg-accent/30">
      <Link href={`/profile/${post.author.username}`} className="shrink-0">
        <Avatar className="h-10 w-10">
          <AvatarImage src={post.author.avatar} />
          <AvatarFallback>{post.author.displayName[0]}</AvatarFallback>
        </Avatar>
      </Link>

      <div className="min-w-0 flex-1">
        {post.retweetedBy && (
          <p className="mb-1 flex items-center gap-1 text-xs text-muted-foreground">
            <RiRepeatLine className="h-3 w-3" />
            {post.retweetedBy.displayName} retweeted
          </p>
        )}

        <div className="flex items-center gap-1 text-sm">
          <Link
            href={`/profile/${post.author.username}`}
            className="truncate font-bold hover:underline"
          >
            {post.author.displayName}
          </Link>
          <span className="truncate text-muted-foreground">
            @{post.author.username}
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="shrink-0 text-muted-foreground hover:underline">
            {formatRelativeTime(post.createdAt)}
          </span>
        </div>

        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">
          {post.content}
        </p>

        <div className="-ml-2 mt-2 flex max-w-md justify-between">
          <ActionButton
            icon={<RiChat1Line className="h-[18px] w-[18px]" />}
            count={post.repliesCount}
            hoverColor="text-blue-500"
          />
          <ActionButton
            icon={<RiRepeatLine className="h-[18px] w-[18px]" />}
            count={post.retweetsCount}
            active={post.isRetweeted}
            activeColor="text-green-500"
            hoverColor="text-green-500"
            onClick={() => toggleRetweet(post.id)}
          />
          <ActionButton
            icon={
              post.isLiked ? (
                <RiHeartFill className="h-[18px] w-[18px]" />
              ) : (
                <RiHeartLine className="h-[18px] w-[18px]" />
              )
            }
            count={post.likesCount}
            active={post.isLiked}
            activeColor="text-pink-500"
            hoverColor="text-pink-500"
            onClick={() => toggleLike(post.id)}
          />
          <ActionButton
            icon={<RiShareLine className="h-[18px] w-[18px]" />}
            hoverColor="text-blue-500"
          />
        </div>
      </div>
    </article>
  );
}

function ActionButton({
  icon,
  count,
  active,
  activeColor,
  hoverColor,
  onClick,
}: {
  icon: React.ReactNode;
  count?: number;
  active?: boolean;
  activeColor?: string;
  hoverColor: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex items-center gap-1 rounded-full p-2 text-muted-foreground transition-colors",
        `hover:${hoverColor}`,
        active && activeColor,
      )}
    >
      <span
        className={cn(
          "rounded-full p-0 transition-colors",
          hoverColor === "text-blue-500" && "group-hover:text-blue-500",
          hoverColor === "text-green-500" && "group-hover:text-green-500",
          hoverColor === "text-pink-500" && "group-hover:text-pink-500",
          active && activeColor,
        )}
      >
        {icon}
      </span>
      {count !== undefined && count > 0 && (
        <span className="text-xs">{formatNumber(count)}</span>
      )}
    </button>
  );
}
