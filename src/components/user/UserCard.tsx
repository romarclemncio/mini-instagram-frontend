import { Link } from 'react-router-dom';
import { User } from '../../types';
import { Avatar } from './Avatar';
import { FollowButton } from './FollowButton';
import { useAuth } from '../../hooks/useAuth';

interface UserCardProps {
  user: User;
  onFollowChange?: (userId: string, isFollowing: boolean) => void;
}

export function UserCard({ user, onFollowChange }: UserCardProps) {
  const { user: currentUser } = useAuth();
  const isOwnProfile = currentUser?.id === user.id;

  return (
    <div className="flex items-center gap-3 py-2">
      <Link to={`/profile/${user.username}`}>
        <Avatar src={user.avatarUrl} alt={user.fullName} size="md" />
      </Link>
      <div className="flex-1 min-w-0">
        <Link
          to={`/profile/${user.username}`}
          className="font-semibold text-sm hover:underline block truncate"
        >
          {user.username}
        </Link>
        <p className="text-gray-500 text-sm truncate">{user.fullName}</p>
      </div>
      {!isOwnProfile && (
        <FollowButton
          userId={user.id}
          isFollowing={user.isFollowing ?? false}
          onFollowChange={(isFollowing) => onFollowChange?.(user.id, isFollowing)}
          size="sm"
        />
      )}
    </div>
  );
}
