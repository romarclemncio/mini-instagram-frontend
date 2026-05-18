import { useState } from 'react';
import { postsApi } from '../../api/posts';

interface LikeButtonProps {
  postId: string;
  isLiked: boolean;
  likeCount: number;
  onLikeChange?: (isLiked: boolean, likeCount: number) => void;
  showCount?: boolean;
}

export function LikeButton({ postId, isLiked, likeCount, onLikeChange, showCount = true }: LikeButtonProps) {
  const [liked, setLiked] = useState(isLiked);
  const [count, setCount] = useState(likeCount);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isLoading) return;
    setIsLoading(true);

    const newLiked = !liked;
    const newCount = newLiked ? count + 1 : count - 1;

    // Optimistic update
    setLiked(newLiked);
    setCount(newCount);

    if (newLiked) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300);
    }

    try {
      if (newLiked) {
        const result = await postsApi.likePost(postId);
        setCount(result.likeCount);
        onLikeChange?.(true, result.likeCount);
      } else {
        const result = await postsApi.unlikePost(postId);
        setCount(result.likeCount);
        onLikeChange?.(false, result.likeCount);
      }
    } catch {
      // Revert on error
      setLiked(liked);
      setCount(likeCount);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className="flex items-center gap-1.5 group"
      aria-label={liked ? 'Unlike post' : 'Like post'}
      aria-pressed={liked}
    >
      <svg
        className={`w-6 h-6 transition-transform ${isAnimating ? 'scale-125' : 'scale-100'} ${
          liked ? 'fill-red-500 stroke-red-500' : 'fill-none stroke-gray-800 group-hover:stroke-gray-500'
        }`}
        viewBox="0 0 24 24"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {showCount && (
        <span className="text-sm font-semibold text-gray-800">{count.toLocaleString()}</span>
      )}
    </button>
  );
}
