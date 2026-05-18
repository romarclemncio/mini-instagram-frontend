import { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../api/users';
import { User } from '../types';
import { UserCard } from '../components/user/UserCard';
import { Spinner } from '../components/ui/Spinner';

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    try {
      const data = await usersApi.searchUsers(q);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      search(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query, search]);

  const handleFollowChange = (userId: string, isFollowing: boolean) => {
    setResults((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isFollowing } : u))
    );
  };

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Search</h1>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {/* Search input */}
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users..."
              className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-lg text-sm outline-none focus:bg-gray-200 transition-colors"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="px-4 py-2">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : hasSearched && results.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 font-semibold">No results for "{query}"</p>
              <p className="text-gray-400 text-sm mt-1">Try a different username or name.</p>
            </div>
          ) : !hasSearched ? (
            <div className="text-center py-12">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-gray-400 text-sm">Search for people by username or name</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {results.map((user) => (
                <UserCard key={user.id} user={user} onFollowChange={handleFollowChange} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
