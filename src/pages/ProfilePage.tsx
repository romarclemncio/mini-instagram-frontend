import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { User, Post } from '../types';
import { usersApi } from '../api/users';
import { Avatar } from '../components/user/Avatar';
import { FollowButton } from '../components/user/FollowButton';
import { PostGrid } from '../components/post/PostGrid';
import { Spinner } from '../components/ui/Spinner';
import { Modal } from '../components/ui/Modal';
import { UserCard } from '../components/user/UserCard';
import { useAuth } from '../hooks/useAuth';

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      if (!username) return;
      setIsLoading(true);
      try {
        const data = await usersApi.getProfile(username);
        setProfile(data);
      } catch {
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [username, navigate]);

  useEffect(() => {
    const fetchPosts = async () => {
      if (!profile) return;
      setPostsLoading(true);
      try {
        const data = await usersApi.getUserPosts(profile.id);
        setPosts(data);
      } catch {
        // silently fail
      } finally {
        setPostsLoading(false);
      }
    };
    fetchPosts();
  }, [profile]);

  const handleShowFollowers = async () => {
    if (!profile) return;
    setShowFollowers(true);
    try {
      const data = await usersApi.getFollowers(profile.id);
      setFollowers(data);
    } catch {
      // silently fail
    }
  };

  const handleShowFollowing = async () => {
    if (!profile) return;
    setShowFollowing(true);
    try {
      const data = await usersApi.getFollowing(profile.id);
      setFollowing(data);
    } catch {
      // silently fail
    }
  };

  const handleFollowChange = (isFollowing: boolean) => {
    if (!profile) return;
    setProfile({
      ...profile,
      isFollowing,
      _count: {
        ...profile._count!,
        followers: isFollowing
          ? (profile._count?.followers ?? 0) + 1
          : Math.max(0, (profile._count?.followers ?? 0) - 1),
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (!profile) return null;

  const isOwnProfile = currentUser?.id === profile.id;

  return (
    <div>
      {/* Profile header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-4">
        <div className="flex items-start gap-6">
          <Avatar src={profile.avatarUrl} alt={profile.fullName} size="xl" />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-4 mb-3 flex-wrap">
              <h1 className="text-xl font-semibold">{profile.username}</h1>
              {isOwnProfile ? (
                <Link
                  to="/settings"
                  className="px-4 py-1.5 bg-gray-100 text-sm font-semibold rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Edit profile
                </Link>
              ) : (
                <FollowButton
                  userId={profile.id}
                  isFollowing={profile.isFollowing ?? false}
                  onFollowChange={handleFollowChange}
                />
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-6 mb-3">
              <div className="text-center">
                <span className="font-semibold text-sm">{profile._count?.posts ?? 0}</span>
                <p className="text-sm text-gray-500">posts</p>
              </div>
              <button onClick={handleShowFollowers} className="text-center hover:opacity-70">
                <span className="font-semibold text-sm">{profile._count?.followers ?? 0}</span>
                <p className="text-sm text-gray-500">followers</p>
              </button>
              <button onClick={handleShowFollowing} className="text-center hover:opacity-70">
                <span className="font-semibold text-sm">{profile._count?.following ?? 0}</span>
                <p className="text-sm text-gray-500">following</p>
              </button>
            </div>

            {/* Bio */}
            <div>
              <p className="font-semibold text-sm">{profile.fullName}</p>
              {profile.bio && <p className="text-sm text-gray-700 mt-0.5">{profile.bio}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Posts grid */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <PostGrid posts={posts} isLoading={postsLoading} />
      </div>

      {/* Followers modal */}
      <Modal isOpen={showFollowers} onClose={() => setShowFollowers(false)} title="Followers">
        <div className="px-4 py-2 divide-y divide-gray-100">
          {followers.length === 0 ? (
            <p className="text-center text-gray-400 py-8 text-sm">No followers yet</p>
          ) : (
            followers.map((user) => (
              <UserCard key={user.id} user={user} />
            ))
          )}
        </div>
      </Modal>

      {/* Following modal */}
      <Modal isOpen={showFollowing} onClose={() => setShowFollowing(false)} title="Following">
        <div className="px-4 py-2 divide-y divide-gray-100">
          {following.length === 0 ? (
            <p className="text-center text-gray-400 py-8 text-sm">Not following anyone yet</p>
          ) : (
            following.map((user) => (
              <UserCard key={user.id} user={user} />
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
