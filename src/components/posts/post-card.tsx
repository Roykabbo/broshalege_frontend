'use client';
import { useState } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { ThumbsUp, MessageCircle, Trash2, Pin, Send, ChevronDown } from 'lucide-react';
import type { PostSummary } from 'shared/src/types';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth-store';
import { useInstitutionStore } from '@/stores/institution-store';
import { useDeletePost, useVotePost, usePostComments, useAddComment } from '@/hooks/use-posts';
import { cn } from '@/lib/utils';
import type { Comment } from '@/services/post.service';

interface PostCardProps {
  post: PostSummary & {
    upvote_count: number;
    downvote_count: number;
    comment_count: number;
    user_vote: 'UPVOTE' | 'DOWNVOTE' | null;
  };
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

function CommentItem({ comment, apiUrl, postId }: { comment: Comment; apiUrl: string; postId: string }) {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const { mutate: addComment, isPending } = useAddComment(postId);
  const avatarSrc = comment.author.profile_picture ? `${apiUrl}${comment.author.profile_picture}` : undefined;

  const handleReply = () => {
    if (!replyText.trim()) return;
    addComment({ content: replyText, parentId: comment.id }, {
      onSuccess: () => { setReplyText(''); setShowReply(false); },
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2.5">
        <Avatar className="h-6 w-6 shrink-0 mt-0.5">
          <AvatarImage src={avatarSrc} alt={comment.author.full_name} />
          <AvatarFallback className="text-[9px]">{getInitials(comment.author.full_name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="bg-stone-50 rounded-xl px-3 py-2">
            <p className="text-xs font-semibold text-stone-800">{comment.author.full_name}</p>
            <p className="text-xs text-stone-700 mt-0.5 leading-relaxed">{comment.content}</p>
          </div>
          <div className="flex items-center gap-3 mt-1 px-1">
            <span className="text-[10px] text-stone-400">
              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
            </span>
            <button
              onClick={() => setShowReply((v) => !v)}
              className="text-[10px] text-stone-400 hover:text-[#cc7722] font-medium"
            >
              Reply
            </button>
          </div>
          {showReply && (
            <div className="flex gap-1.5 mt-1.5">
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply…"
                className="h-7 text-xs"
                onKeyDown={(e) => { if (e.key === 'Enter') handleReply(); }}
              />
              <Button size="icon" className="h-7 w-7 shrink-0" disabled={!replyText.trim() || isPending} onClick={handleReply}>
                <Send className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Replies */}
      {comment.replies?.map((reply) => {
        const replyAvatarSrc = reply.author.profile_picture ? `${apiUrl}${reply.author.profile_picture}` : undefined;
        return (
          <div key={reply.id} className="ml-8 flex gap-2.5">
            <Avatar className="h-5 w-5 shrink-0 mt-0.5">
              <AvatarImage src={replyAvatarSrc} alt={reply.author.full_name} />
              <AvatarFallback className="text-[8px]">{getInitials(reply.author.full_name)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="bg-stone-50 rounded-xl px-3 py-2">
                <p className="text-xs font-semibold text-stone-800">{reply.author.full_name}</p>
                <p className="text-xs text-stone-700 mt-0.5">{reply.content}</p>
              </div>
              <p className="text-[10px] text-stone-400 mt-1 px-1">
                {formatDistanceToNow(new Date(reply.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PostCard({ post }: PostCardProps) {
  const user = useAuthStore((s) => s.user);
  const { activeInstitutionId } = useInstitutionStore();
  const { mutate: deletePost } = useDeletePost(activeInstitutionId);
  const { mutate: vote } = useVotePost(activeInstitutionId);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const { data: comments = [] } = usePostComments(showComments ? post.id : null);
  const { mutate: addComment, isPending: addingComment } = useAddComment(post.id);

  const canDelete = user?.id === post.author.id || user?.account_type === 'INSTITUTION';
  const isLiked = post.user_vote === 'UPVOTE';

  const avatarSrc = post.author.profile_picture ? `${apiUrl}${post.author.profile_picture}` : undefined;

  const handleComment = () => {
    if (!commentText.trim()) return;
    addComment({ content: commentText }, { onSuccess: () => setCommentText('') });
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <Link href={`/profile/${post.author.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <Avatar className="h-9 w-9">
              <AvatarImage src={avatarSrc} alt={post.author.full_name} />
              <AvatarFallback>{getInitials(post.author.full_name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium text-stone-900">{post.author.full_name}</p>
              <p className="text-xs text-stone-400">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            {post.is_pinned && <Pin className="h-3.5 w-3.5 text-[#cc7722]" />}
            {canDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-stone-400 hover:text-red-500"
                onClick={() => deletePost(post.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Content */}
        <p className="mt-3 text-sm text-stone-800 whitespace-pre-wrap leading-relaxed">{post.content}</p>

        {/* Attachments */}
        {post.attachments && post.attachments.length > 0 && (
          <div className={cn('mt-3 grid gap-2', post.attachments.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
            {post.attachments.map((url, i) => (
              <a key={i} href={`${apiUrl}${url}`} target="_blank" rel="noreferrer">
                <img
                  src={`${apiUrl}${url}`}
                  alt={`Attachment ${i + 1}`}
                  className="rounded-lg w-full h-40 object-cover border border-stone-100"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              </a>
            ))}
          </div>
        )}

        {/* Action bar */}
        <div className="flex items-center gap-1 mt-3 pt-3 border-t border-stone-100">
          <button
            onClick={() => vote(post.id)}
            className={cn(
              'flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors',
              isLiked
                ? 'text-[#cc7722] bg-[#cc7722]/8 font-medium'
                : 'text-stone-500 hover:text-[#cc7722] hover:bg-stone-50'
            )}
          >
            <ThumbsUp className={cn('h-3.5 w-3.5', isLiked && 'fill-current')} />
            <span>{post.upvote_count > 0 ? post.upvote_count : ''} Like{post.upvote_count !== 1 ? 's' : ''}</span>
          </button>

          <button
            onClick={() => setShowComments((v) => !v)}
            className={cn(
              'flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-colors',
              showComments
                ? 'text-stone-700 bg-stone-100 font-medium'
                : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
            )}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{post.comment_count > 0 ? post.comment_count : ''} Comment{post.comment_count !== 1 ? 's' : ''}</span>
            {post.comment_count > 0 && (
              <ChevronDown className={cn('h-3 w-3 transition-transform', showComments && 'rotate-180')} />
            )}
          </button>
        </div>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="px-4 pb-4 space-y-3 border-t border-stone-100 pt-3">
          {/* Add comment */}
          <div className="flex gap-2">
            <Avatar className="h-7 w-7 shrink-0">
              <AvatarImage
                src={user?.profile_picture ? `${apiUrl}${user.profile_picture}` : undefined}
                alt={user?.full_name}
              />
              <AvatarFallback className="text-[10px]">{getInitials(user?.full_name ?? 'U')}</AvatarFallback>
            </Avatar>
            <div className="flex-1 flex gap-1.5">
              <Input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment…"
                className="h-8 text-xs flex-1"
                onKeyDown={(e) => { if (e.key === 'Enter') handleComment(); }}
              />
              <Button
                size="icon"
                className="h-8 w-8 shrink-0"
                disabled={!commentText.trim() || addingComment}
                onClick={handleComment}
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Comment list */}
          {comments.length === 0 && (
            <p className="text-xs text-stone-400 text-center py-2">No comments yet. Be the first!</p>
          )}
          <div className="space-y-3">
            {comments.map((c) => (
              <CommentItem key={c.id} comment={c} apiUrl={apiUrl ?? ''} postId={post.id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
