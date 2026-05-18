import { useState } from 'react';
import { usersApi } from '../../api/users';
import { useToast } from '../ui/Toast';

interface FollowButtonProps {
  userId: string;
  isFollowing: boolean;
  onFollowChange?: (isFollowing: boolean) => void;
  size?: 'sm' | 'md';
}

export function FollowButton({ userId, isFollowing, onFollowChange, size = 'md' }: FollowButtonProps) {
  const [following, setFollowing] = useState(isFollowing);
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const handleClick = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      if (following) {
        await usersApi.unfollowUser(userId);
        setFollowing(false);
        onFollowChange?.(false);
      } else {
        await usersApi.followUser(userId);
        setFollowing(true);
        onFollowChange?.(true);
      }
    } catch {
      showToast('Something went wrong', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const sizeClasses = size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm';

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={`${sizeClasses} font-semibold rounded-lg transition-colors disabled:opacity-60 ${
        following
          ? 'bg-gray-100 text-gray-800 hover:bg-gray-200 border border-gray-300'
          : 'bg-blue-500 text-white hover:bg-blue-600'
      }`}
    >
      {isLoading ? '...' : following ? 'Following' : 'Follow'}
    </button>
  );
}
