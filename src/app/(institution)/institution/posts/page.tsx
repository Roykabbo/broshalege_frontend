'use client';
import { useMyInstitution } from '@/hooks/use-institutions';
import { useInstitutionPosts } from '@/hooks/use-posts';
import { CreatePostForm } from '@/components/posts/create-post-form';
import { PostCard } from '@/components/posts/post-card';
import { useInstitutionStore } from '@/stores/institution-store';
import { useEffect } from 'react';

export default function InstitutionPostsPage() {
  const { data: institution } = useMyInstitution();
  const { setActiveInstitution } = useInstitutionStore();

  // Sync institution store so CreatePostForm works
  useEffect(() => {
    if (institution) {
      setActiveInstitution(institution.id, institution.name);
    }
  }, [institution, setActiveInstitution]);

  const { data, isLoading } = useInstitutionPosts(institution?.id ?? null);

  if (!institution) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <p className="text-stone-400">No institution found. Please create one first.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <h1 className="text-lg font-semibold text-stone-800">Institution Feed</h1>

      <CreatePostForm />

      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-xl border border-stone-200 bg-white animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && data?.posts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-stone-400">No posts yet.</p>
        </div>
      )}

      {data?.posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
