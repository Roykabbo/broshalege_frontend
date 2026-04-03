'use client';
import { useState, useRef } from 'react';
import { Paperclip, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/auth-store';
import { useCreatePost } from '@/hooks/use-posts';
import { useInstitutionStore } from '@/stores/institution-store';

export function CreatePostForm() {
  const user = useAuthStore((s) => s.user);
  const { activeInstitutionId } = useInstitutionStore();
  const { mutate: createPost, isPending } = useCreatePost(activeInstitutionId);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const avatarSrc = user?.profile_picture ? `${apiUrl}${user.profile_picture}` : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !activeInstitutionId) return;
    createPost(
      { content, institution_id: activeInstitutionId, visibility: 'INSTITUTION', files },
      {
        onSuccess: () => {
          setContent('');
          setFiles([]);
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-stone-200 shadow-sm p-4"
    >
      <div className="flex items-start gap-3">
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarImage src={avatarSrc} alt={user?.full_name} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share something with your institution..."
          className="resize-none min-h-[80px]"
        />
      </div>

      {files.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {files.map((f, i) => (
            <div
              key={i}
              className="flex items-center gap-1 text-xs bg-stone-100 px-2 py-1 rounded-full"
            >
              <span className="truncate max-w-[120px]">{f.name}</span>
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-3">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-[#cc7722]"
        >
          <Paperclip className="h-4 w-4" />
          Attach files
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) =>
            setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])])
          }
        />
        <Button type="submit" size="sm" disabled={!content.trim() || isPending}>
          <Send className="h-3.5 w-3.5 mr-1.5" />
          {isPending ? 'Posting...' : 'Post'}
        </Button>
      </div>
    </form>
  );
}
