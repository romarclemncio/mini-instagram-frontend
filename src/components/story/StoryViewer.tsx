import { useState, useEffect, useCallback } from 'react';
import { StoryGroup } from '../../types';
import { Avatar } from '../user/Avatar';
import { formatDistanceToNow } from 'date-fns';

interface StoryViewerProps {
  storyGroup: StoryGroup;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

const STORY_DURATION = 5000; // 5 seconds per story

export function StoryViewer({ storyGroup, onClose, onNext, onPrev, hasPrev, hasNext }: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentStory = storyGroup.stories[currentIndex];

  const goToNext = useCallback(() => {
    if (currentIndex < storyGroup.stories.length - 1) {
      setCurrentIndex((i) => i + 1);
      setProgress(0);
    } else {
      onNext();
    }
  }, [currentIndex, storyGroup.stories.length, onNext]);

  const goToPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setProgress(0);
    } else {
      onPrev();
    }
  }, [currentIndex, onPrev]);

  useEffect(() => {
    setCurrentIndex(0);
    setProgress(0);
  }, [storyGroup]);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          goToNext();
          return 0;
        }
        return p + (100 / (STORY_DURATION / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPaused, goToNext]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goToNext();
      if (e.key === 'ArrowLeft') goToPrev();
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [goToNext, goToPrev, onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      {/* Story container */}
      <div
        className="relative w-full max-w-sm h-full max-h-screen"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Progress bars */}
        <div className="absolute top-3 left-3 right-3 z-10 flex gap-1">
          {storyGroup.stories.map((_, i) => (
            <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-none"
                style={{
                  width: i < currentIndex ? '100%' : i === currentIndex ? `${progress}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-8 left-3 right-3 z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar src={storyGroup.user.avatarUrl} alt={storyGroup.user.fullName} size="sm" />
            <div>
              <p className="text-white font-semibold text-sm">{storyGroup.user.username}</p>
              <p className="text-white/70 text-xs">
                {formatDistanceToNow(new Date(currentStory.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white p-1"
            aria-label="Close story viewer"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Story image */}
        <img
          src={`http://localhost:3001${currentStory.imageUrl}`}
          alt="Story"
          className="w-full h-full object-cover"
        />

        {/* Navigation areas */}
        <button
          className="absolute left-0 top-0 w-1/3 h-full z-10"
          onClick={goToPrev}
          aria-label="Previous story"
          disabled={!hasPrev && currentIndex === 0}
        />
        <button
          className="absolute right-0 top-0 w-1/3 h-full z-10"
          onClick={goToNext}
          aria-label="Next story"
        />
      </div>

      {/* Side navigation */}
      {hasPrev && (
        <button
          onClick={onPrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/30 rounded-full p-2 hover:bg-black/50 transition-colors"
          aria-label="Previous user's story"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}
      {hasNext && (
        <button
          onClick={onNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/30 rounded-full p-2 hover:bg-black/50 transition-colors"
          aria-label="Next user's story"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );
}
