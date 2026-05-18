import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Post } from '../../types';
import { Avatar } from '../user/Avatar';
import { LikeButton } from './LikeButton';
import { CommentSection } from './CommentSection';
import { useAuth } from '../../hooks/useAuth';
import { postsApi } from '../../api/posts';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onDelete?: (postId: string) => void;
  onUpdate?: (post: Post) => void;
}

export function PostCard({ post, onDelete, onUpdate }: PostCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(post._count.comments);
  const [showMenu, setShowMenu] = useState(false);
  const [currentPost, setCurrentPost] = useState(post);

  const isOwner = user?.id === post.user.id;

  const handleLikeChange = (isLiked: boolean, likeCount: number) => {
    setCurrentPost((prev) => ({
      ...prev,
      isLiked,
      _count: { ...prev._count, likes: likeCount },
    }));
    onUpdate?.({ ...currentPost, isLiked, _count: { ...currentPost._count, likes: likeCount } });
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await postsApi.deletePost(post.id);
      onDelete?.(post.id);
    } catch {
      // silently fail
    }
    setShowMenu(false);
  };

  return (
    <article className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <Link to={`/profile/${post.user.username}`} className="flex items-center gap-2.5">
          <Avatar src={post.user.avatarUrl} alt={post.user.fullName} size="sm" />
          <div>
            <p className="font-semibold text-sm leading-tight">{post.user.username}</p>
            <p className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Post options"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-8 z-20 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden min-w-[120px]">
                  <button
                    onClick={handleDelete}
                    className="w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 text-left"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Image */}
      <div
        className="cursor-pointer"
        onDoubleClick={() => {
          if (!currentPost.isLiked) {
            // Double-tap to like
          }
        }}
      >
        <img
          src={`http://localhost:3001${post.imageUrl}`}
          alt={post.caption || 'Post image'}
          className="w-full object-cover max-h-[600px]"
          loading="lazy"
        />
      </div>

      {/* Actions */}
      <div className="px-4 pt-3 pb-1">
        <div className="flex items-center gap-4 mb-2">
          <LikeButton
            postId={post.id}
            isLiked={currentPost.isLiked}
            likeCount={currentPost._count.likes}
            onLikeChange={handleLikeChange}
          />
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 group"
            aria-label="Toggle comments"
          >
            <svg
              className="w-6 h-6 fill-none stroke-gray-800 group-hover:stroke-gray-500"
              viewBox="0 0 24 24"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="text-sm font-semibold text-gray-800">{commentCount.toLocaleString()}</span>
          </button>
          <button
            onClick={() => navigate(`/posts/${post.id}`)}
            className="ml-auto text-gray-400 hover:text-gray-600"
            aria-label="View post"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </button>
        </div>

        {/* Caption */}
        {post.caption && (
          <p className="text-sm mb-1">
            <Link to={`/profile/${post.user.username}`} className="font-semibold mr-1.5 hover:underline">
              {post.user.username}
            </Link>
            {post.caption}
          </p>
        )}
      </div>

      {/* Comments */}
      {showComments && (
        <CommentSection
          postId={post.id}
          commentCount={commentCount}
          onCommentAdded={() => setCommentCount((c) => c + 1)}
        />
      )}
    </article>
  );
}
