import { useState, useRef, ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsApi } from '../api/posts';
import { useToast } from '../components/ui/Toast';
import { Spinner } from '../components/ui/Spinner';

export function CreatePostPage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith('image/')) {
      showToast('Please select an image file', 'error');
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      showToast('Image must be less than 10MB', 'error');
      return;
    }

    setFile(selected);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(selected);
  };

  const handleSubmit = async () => {
    if (!file) {
      showToast('Please select an image', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      if (caption.trim()) {
        formData.append('caption', caption.trim());
      }

      const post = await postsApi.createPost(formData);
      showToast('Post created!', 'success');
      navigate(`/posts/${post.id}`);
    } catch {
      showToast('Failed to create post', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setPreview(null);
    setFile(null);
    setCaption('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Create new post</h1>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {!preview ? (
          /* Upload area */
          <div
            className="flex flex-col items-center justify-center py-20 px-8 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files[0];
              if (dropped) {
                const fakeEvent = { target: { files: [dropped] } } as unknown as ChangeEvent<HTMLInputElement>;
                handleFileChange(fakeEvent);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Upload image"
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          >
            <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-lg font-semibold text-gray-600 mb-1">Drag photo here</p>
            <p className="text-sm text-gray-400 mb-4">or click to select from your device</p>
            <button
              type="button"
              className="px-4 py-2 bg-blue-500 text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors"
            >
              Select from computer
            </button>
          </div>
        ) : (
          /* Preview + caption */
          <div className="md:flex">
            <div className="md:w-3/5 bg-black flex items-center justify-center">
              <img
                src={preview}
                alt="Preview"
                className="w-full object-contain max-h-[500px]"
              />
            </div>
            <div className="md:w-2/5 p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Add caption</h2>
                <button
                  onClick={handleReset}
                  className="text-sm text-gray-400 hover:text-gray-600"
                >
                  Change photo
                </button>
              </div>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption..."
                className="flex-1 resize-none text-sm outline-none border border-gray-200 rounded-lg p-3 focus:border-gray-400 transition-colors min-h-[120px]"
                maxLength={2200}
              />
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{caption.length}/2200</span>
              </div>
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full py-2.5 bg-blue-500 text-white font-semibold rounded-lg text-sm hover:bg-blue-600 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? <Spinner size="sm" /> : 'Share'}
              </button>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Select image file"
        />
      </div>
    </div>
  );
}
