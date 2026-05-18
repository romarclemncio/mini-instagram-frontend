import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Post } from '../types';
import { postsApi } from '../api/posts';
import { Avatar } from '../components/user/Avatar';
import { LikeButton } from '../components/post/LikeButton';
import { CommentSection } from '../components/post/CommentSection';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [commentCount, setCommentCount] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      try {
        const data = await postsApi.getPost(id);
        setPost(data);
        setCommentCount(data._count.comments);
      } catch {
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [id, navigate]);

  const handleLikeChange = (isLiked: boolean, likeCount: number) => {
    if (!post) return;
    setPost({ ...post, isLiked, _count: { ...post._count, likes: likeCount } });
  };

  const handleDelete = async () => {
    if (!post || !confirm('Delete this post?')) return;
    try {
      await postsApi.deletePost(post.id);
      navigate('/');
    } catch {
      // silently fail
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (!post) return null;

  const isOwner = user?.id === post.user.id;

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="md:flex">
          {/* Image */}
          <div className="md:w-3/5 bg-black flex items-center">
            <img
              src={`http://localhost:3001${post.imageUrl}`}
              alt={post.caption || 'Post'}
              className="w-full object-contain max-h-[600px]"
            />
          </div>

          {/* Right panel */}
          <div className="md:w-2/5 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <Link to={`/profile/${post.user.username}`} className="flex items-center gap-2.5">
                <Avatar src={post.user.avatarUrl} alt={post.user.fullName} size="sm" />
                <div>
                  <p className="font-semibold text-sm">{post.user.username}</p>
                  <p className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </Link>
              {isOwner && (
                <button
                  onClick={handleDelete}
                  className="text-red-500 text-sm font-semibold hover:text-red-700"
                >
                  Delete
                </button>
              )}
            </div>

            {/* Caption */}
            {post.caption && (
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm">
                  <Link to={`/profile/${post.user.username}`} className="font-semibold mr-1.5 hover:underline">
                    {post.user.username}
                  </Link>
                  {post.caption}
                </p>
              </div>
            )}

            {/* Comments */}
            <div className="flex-1 overflow-hidden">
              <CommentSection
                postId={post.id}
                commentCount={commentCount}
                onCommentAdded={() => setCommentCount((c) => c + 1)}
              />
            </div>

            {/* Actions */}
            <div className="px-4 py-3 border-t border-gray-100">
              <LikeButton
                postId={post.id}
                isLiked={post.isLiked}
                likeCount={post._count.likes}
                onLikeChange={handleLikeChange}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
