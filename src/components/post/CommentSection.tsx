import { useState, useEffect, useRef } from 'react';
import { Comment } from '../../types';
import { postsApi } from '../../api/posts';
import { Avatar } from '../user/Avatar';
import { Spinner } from '../ui/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

interface CommentSectionProps {
  postId: string;
  commentCount?: number;
  onCommentAdded?: () => void;
}

export function CommentSection({ postId, onCommentAdded }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const data = await postsApi.getComments(postId);
        setComments(data);
      } catch {
        // silently fail
      } finally {
        setIsLoading(false);
      }
    };
    fetchComments();
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const comment = await postsApi.addComment(postId, newComment.trim());
      setComments((prev) => [...prev, comment]);
      setNewComment('');
      onCommentAdded?.();
    } catch {
      // silently fail
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await postsApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      // silently fail
    }
  };

  return (
    <div className="flex flex-col">
      {/* Comments list */}
      <div className="flex-1 overflow-y-auto max-h-64 px-4 py-2 space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Spinner size="sm" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">
            No comments yet. Be the first!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-2 group">
              <Link to={`/profile/${comment.user.username}`}>
                <Avatar src={comment.user.avatarUrl} alt={comment.user.fullName} size="xs" />
              </Link>
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-sm mr-1.5">
                  <Link to={`/profile/${comment.user.username}`} className="hover:underline">
                    {comment.user.username}
                  </Link>
                </span>
                <span className="text-sm">{comment.text}</span>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </p>
              </div>
              {user && (user.id === comment.user.id) && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity shrink-0"
                  aria-label="Delete comment"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add comment */}
      {user && (
        <form onSubmit={handleSubmit} className="flex items-center gap-2 px-4 py-3 border-t border-gray-100">
          <Avatar src={user.avatarUrl} alt={user.fullName} size="xs" />
          <input
            ref={inputRef}
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 text-sm outline-none bg-transparent placeholder-gray-400"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={!newComment.trim() || isSubmitting}
            className="text-blue-500 font-semibold text-sm disabled:opacity-40 hover:text-blue-700 transition-colors"
          >
            {isSubmitting ? '...' : 'Post'}
          </button>
        </form>
      )}
    </div>
  );
}
