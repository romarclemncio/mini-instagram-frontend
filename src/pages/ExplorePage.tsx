import { useEffect, useRef } from 'react';
import { useExplorePosts } from '../hooks/usePosts';
import { PostGrid } from '../components/post/PostGrid';
import { Spinner } from '../components/ui/Spinner';

export function ExplorePage() {
  const { posts, isLoading, error, hasMore, loadMore } = useExplorePosts();
  const loaderRef = useRef<HTMLDivElement>(null);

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
    return <div className="text-center py-12 text-red-500">{error}</div>;
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Explore</h1>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <PostGrid posts={posts} isLoading={isLoading && posts.length === 0} />
      </div>

      <div ref={loaderRef} className="py-4 flex justify-center">
        {isLoading && posts.length > 0 && <Spinner size="sm" />}
      </div>
    </div>
  );
}
