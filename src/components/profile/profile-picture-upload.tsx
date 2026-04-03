'use client';
import { useRef } from 'react';
import { Camera } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useAuthStore } from '@/stores/auth-store';
import userService from '@/services/user.service';

export function ProfilePictureUpload() {
  const user = useAuthStore((s) => s.user);
  const { setUser } = useAuthStore();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const { mutate: uploadPicture, isPending } = useMutation({
    mutationFn: (file: File) => userService.updateProfilePicture(file),
    onSuccess: (data) => {
      if (user) {
        setUser({ ...user, profile_picture: data.profile_picture });
      }
      queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['group-posts'] });
      toast.success('Profile picture updated!');
    },
    onError: () => toast.error('Failed to update profile picture'),
  });

  const initials = user?.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const avatarSrc = user?.profile_picture ? `${apiUrl}${user.profile_picture}` : undefined;

  return (
    <div className="relative inline-block">
      <Avatar className="h-24 w-24">
        <AvatarImage src={avatarSrc} alt={user?.full_name} />
        <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
      </Avatar>
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isPending}
        className="absolute bottom-0 right-0 p-1.5 bg-[#cc7722] text-white rounded-full hover:bg-[#a85e1a] disabled:opacity-50 shadow-sm"
      >
        <Camera className="h-3.5 w-3.5" />
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) uploadPicture(file);
        }}
      />
    </div>
  );
}
