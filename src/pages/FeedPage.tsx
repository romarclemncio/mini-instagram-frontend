import { useEffect, useRef } from 'react';
import { useFeed } from '../hooks/usePosts';
import { PostCard } from '../components/post/PostCard';
import { StoryBar } from '../components/story/StoryBar';
import { Spinner } from '../components/ui/Spinner';

export function FeedPage() {
  const { posts, isLoading, error, hasMore, loadMore, updatePost, removePost } = useFeed();
  const loaderRef = useRef<HTMLDivElement>(null);

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoading, loadMore]);

  if (error) {
    return (
      <div className="text-center py-12 text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <StoryBar />

      {isLoading && posts.length === 0 ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Your feed is empty</h2>
          <p className="text-gray-400 text-sm">Follow people to see their posts here.</p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={removePost}
              onUpdate={updatePost}
            />
          ))}

          <div ref={loaderRef} className="py-4 flex justify-center">
            {isLoading && <Spinner size="sm" />}
            {!hasMore && posts.length > 0 && (
              <p className="text-gray-400 text-sm">You're all caught up!</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
