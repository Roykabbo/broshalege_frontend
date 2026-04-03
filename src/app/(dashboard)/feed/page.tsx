'use client';
import { Building2, Plus, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useInstitutionStore } from '@/stores/institution-store';
import { useInstitutionPosts } from '@/hooks/use-posts';
import { CreatePostForm } from '@/components/posts/create-post-form';
import { PostCard } from '@/components/posts/post-card';
import { Button } from '@/components/ui/button';
import { AddInstitutionDialog } from '@/components/membership/add-institution-dialog';

export default function FeedPage() {
  const { activeInstitutionId, activeInstitutionName } = useInstitutionStore();
  const [limit, setLimit] = useState(20);
  const { data, isLoading, isFetching } = useInstitutionPosts(activeInstitutionId, { limit });
  const [showAddDialog, setShowAddDialog] = useState(false);

  if (!activeInstitutionId) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <Building2 className="h-12 w-12 text-stone-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-stone-700 mb-2">No Institution Selected</h2>
        <p className="text-stone-500 mb-6">
          Join an institution to see posts from your community.
        </p>
        <Button onClick={() => setShowAddDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Join an Institution
        </Button>
        <AddInstitutionDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
      </div>
    );
  }

  const posts = data?.posts ?? [];
  const meta = data?.meta as { total?: number } | undefined;
  const hasMore = meta?.total !== undefined ? posts.length < meta.total : false;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">{activeInstitutionName} Feed</h1>
        {meta?.total !== undefined && (
          <span className="text-xs text-stone-400">{meta.total} posts</span>
        )}
      </div>

      <CreatePostForm />

      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-xl border border-stone-200 bg-white animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && posts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-stone-400">No posts yet. Be the first to share something!</p>
        </div>
      )}

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {hasMore && (
        <div className="flex justify-center pt-2 pb-4">
          <Button
            variant="outline"
            onClick={() => setLimit((l) => l + 20)}
            disabled={isFetching}
          >
            {isFetching ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
