import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { Avatar } from '../user/Avatar';

export function MobileNav() {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
      <div className="flex items-center justify-around py-2 px-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `p-2 rounded-lg ${isActive ? 'text-black' : 'text-gray-400'}`}
          aria-label="Home"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </NavLink>

        <NavLink
          to="/search"
          className={({ isActive }) => `p-2 rounded-lg ${isActive ? 'text-black' : 'text-gray-400'}`}
          aria-label="Search"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </NavLink>

        <NavLink
          to="/create"
          className={({ isActive }) => `p-2 rounded-lg ${isActive ? 'text-black' : 'text-gray-400'}`}
          aria-label="Create post"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </NavLink>

        <NavLink
          to="/notifications"
          className={({ isActive }) => `p-2 rounded-lg relative ${isActive ? 'text-black' : 'text-gray-400'}`}
          aria-label="Notifications"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </NavLink>

        {user && (
          <NavLink
            to={`/profile/${user.username}`}
            className={({ isActive }) => `p-1 rounded-full ${isActive ? 'ring-2 ring-black' : ''}`}
            aria-label="Profile"
          >
            <Avatar src={user.avatarUrl} alt={user.fullName} size="sm" />
          </NavLink>
        )}
      </div>
    </nav>
  );
}
