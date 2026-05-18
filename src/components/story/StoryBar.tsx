import { useState, useEffect } from 'react';
import { StoryGroup } from '../../types';
import { storiesApi } from '../../api/stories';
import { Avatar } from '../user/Avatar';
import { StoryViewer } from './StoryViewer';
import { useAuth } from '../../hooks/useAuth';

export function StoryBar() {
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<StoryGroup | null>(null);
  const [selectedGroupIndex, setSelectedGroupIndex] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const data = await storiesApi.getStories();
        setStoryGroups(data);
      } catch {
        // silently fail
      }
    };
    fetchStories();
  }, []);

  const handleOpenStory = (group: StoryGroup, index: number) => {
    setSelectedGroup(group);
    setSelectedGroupIndex(index);
  };

  const handleClose = () => {
    setSelectedGroup(null);
  };

  const handleNext = () => {
    if (selectedGroupIndex < storyGroups.length - 1) {
      const nextIndex = selectedGroupIndex + 1;
      setSelectedGroupIndex(nextIndex);
      setSelectedGroup(storyGroups[nextIndex]);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (selectedGroupIndex > 0) {
      const prevIndex = selectedGroupIndex - 1;
      setSelectedGroupIndex(prevIndex);
      setSelectedGroup(storyGroups[prevIndex]);
    }
  };

  if (storyGroups.length === 0) return null;

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
          {storyGroups.map((group, index) => {
            const isOwn = group.user.id === user?.id;
            return (
              <button
                key={group.user.id}
                onClick={() => handleOpenStory(group, index)}
                className="flex flex-col items-center gap-1.5 shrink-0"
                aria-label={`View ${group.user.username}'s story`}
              >
                <Avatar
                  src={group.user.avatarUrl}
                  alt={group.user.fullName}
                  size="lg"
                  hasStory
                />
                <span className="text-xs text-gray-600 max-w-[56px] truncate">
                  {isOwn ? 'Your story' : group.user.username}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedGroup && (
        <StoryViewer
          storyGroup={selectedGroup}
          onClose={handleClose}
          onNext={handleNext}
          onPrev={handlePrev}
          hasPrev={selectedGroupIndex > 0}
          hasNext={selectedGroupIndex < storyGroups.length - 1}
        />
      )}
    </>
  );
}
