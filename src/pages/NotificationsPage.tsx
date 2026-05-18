import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import { Avatar } from '../components/user/Avatar';
import { Spinner } from '../components/ui/Spinner';
import { formatDistanceToNow } from 'date-fns';

export function NotificationsPage() {
  const { notifications, isLoading, markAllRead } = useNotifications();

  useEffect(() => {
    markAllRead();
  }, [markAllRead]);

  const getNotificationText = (type: string) => {
    switch (type) {
      case 'LIKE':
        return 'liked your post.';
      case 'COMMENT':
        return 'commented on your post.';
      case 'FOLLOW':
        return 'started following you.';
      default:
        return 'interacted with you.';
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Notifications</h1>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <p className="text-gray-500 font-semibold">No notifications yet</p>
            <p className="text-gray-400 text-sm mt-1">When someone likes or comments on your posts, you'll see it here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-center gap-3 px-4 py-3 ${!notification.read ? 'bg-blue-50' : ''}`}
              >
                <Link to={`/profile/${notification.actor.username}`}>
                  <Avatar
                    src={notification.actor.avatarUrl}
                    alt={notification.actor.fullName}
                    size="md"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <Link
                      to={`/profile/${notification.actor.username}`}
                      className="font-semibold hover:underline"
                    >
                      {notification.actor.username}
                    </Link>{' '}
                    {getNotificationText(notification.type)}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                  </p>
                </div>
                {notification.post && (
                  <Link to={`/posts/${notification.post.id}`} className="shrink-0">
                    <img
                      src={`http://localhost:3001${notification.post.imageUrl}`}
                      alt="Post"
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
