import React, { useEffect, useState } from 'react';
import { Heart, MessageSquare, Send, Trash2 } from 'lucide-react';
import { PostComment } from '../types';
import {
  addPostCommentInCloud,
  deletePostCommentInCloud,
  fetchPostComments,
  fetchPostLikesSummary,
  togglePostLikeInCloud,
} from '../services/firestoreService';
import { formatShortDate, getOrCreateVoterId } from '../utils/storage';

interface PostEngagementProps {
  postId: string;
  isAdmin: boolean;
  adminName?: string;
}

export const PostEngagement: React.FC<PostEngagementProps> = ({
  postId,
  isAdmin,
  adminName = 'Prince Onyeka Oraeki (Shakazulu)',
}) => {
  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);

  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState(isAdmin ? adminName : '');
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success'; text: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFeedback(null);
    const voterId = getOrCreateVoterId();

    Promise.all([
      fetchPostLikesSummary(postId, voterId),
      fetchPostComments(postId),
    ])
      .then(([likesRes, commentList]) => {
        if (!active) return;
        setLikeCount(likesRes.count);
        setLiked(likesRes.liked);
        setComments(commentList);
      })
      .catch((err) => {
        console.warn('Could not load post engagement:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [postId]);

  const handleToggleLike = async () => {
    if (likeBusy) return;
    const voterId = getOrCreateVoterId();
    if (!voterId) return;

    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(Math.max(0, prevCount + (prevLiked ? -1 : 1)));
    setLikeBusy(true);
    setFeedback(null);

    try {
      const nextLiked = await togglePostLikeInCloud(postId, voterId, prevLiked);
      setLiked(nextLiked);
    } catch {
      // Roll back on failure
      setLiked(prevLiked);
      setLikeCount(prevCount);
      setFeedback({
        kind: 'error',
        text: 'Could not save your like right now. Please check your connection and try again.',
      });
    } finally {
      setLikeBusy(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const cleanName = authorName.trim();
    const cleanContent = commentText.trim();
    if (cleanName.length < 2) {
      setFeedback({ kind: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (cleanContent.length < 2) {
      setFeedback({ kind: 'error', text: 'Please write a comment before submitting.' });
      return;
    }

    setSubmitting(true);
    try {
      const created = await addPostCommentInCloud(
        postId,
        cleanName,
        cleanContent,
        isAdmin
      );
      setComments((prev) => [created, ...prev]);
      setCommentText('');
      if (!isAdmin) setAuthorName('');
      setFeedback({ kind: 'success', text: 'Your comment has been posted.' });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to post your comment right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!isAdmin) return;
    try {
      await deletePostCommentInCloud(postId, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setConfirmDeleteId(null);
      setFeedback({ kind: 'success', text: 'Comment removed.' });
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Could not delete that comment. Please try again.',
      });
    }
  };

  return (
    <section className="mt-10 pt-7 border-t border-[#EDE4E5] space-y-8">
      {/* Likes & Count Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggleLike}
            disabled={likeBusy}
            aria-pressed={liked}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border transition-colors cursor-pointer ${
              liked
                ? 'bg-[#C81E2B] text-white border-[#C81E2B]'
                : 'bg-white text-[#171414] border-[#EDE4E5] hover:border-[#C81E2B] hover:text-[#C81E2B]'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-white' : ''}`} />
            <span>{liked ? 'Liked' : 'Like this post'}</span>
            <span className="tabular-nums opacity-85">({likeCount})</span>
          </button>

          <span className="inline-flex items-center gap-1.5 text-sm text-[#5C5454] tabular-nums">
            <MessageSquare className="w-4 h-4 text-[#8A8080]" />
            <span>
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </span>
          </span>
        </div>
      </div>

      {/* Add Comment Form */}
      <form onSubmit={handleSubmitComment} className="bg-[#FDF5F6]/70 border border-[#EDE4E5] p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#171414]">
            Leave a Comment
          </h3>
          {isAdmin && (
            <span className="text-[11px] font-medium text-[#C81E2B]">
              Posting as Admin
            </span>
          )}
        </div>

        <input
          type="text"
          required
          maxLength={80}
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Your name *"
          className="w-full px-3.5 py-2 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
        />
        <textarea
          rows={3}
          required
          maxLength={1500}
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Share your thoughts, question, or encouragement..."
          className="w-full px-3.5 py-2 text-sm bg-white border border-[#EDE4E5] text-[#171414] placeholder:text-[#8A8080]"
        />

        {feedback && (
          <p
            className={`text-xs px-3 py-2 border ${
              feedback.kind === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#9F1239]'
                : 'bg-white border-[#EDE4E5] text-[#171414]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium bg-[#C81E2B] text-white hover:bg-[#A61621] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Posting...' : 'Post Comment'}</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <p className="text-xs text-[#8A8080]">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-[#8A8080] italic">
            No comments yet. Be the first to share your thoughts.
          </p>
        ) : (
          <div className="divide-y divide-[#EDE4E5] border-t border-b border-[#EDE4E5]">
            {comments.map((comment) => (
              <article key={comment.id} className="py-4 space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-semibold text-[#171414]">
                      {comment.authorName}
                    </span>
                    {comment.isAdminReply && (
                      <span className="text-[#C81E2B] font-medium">· Founder</span>
                    )}
                    <span className="text-[#8A8080] tabular-nums">
                      · {formatShortDate(comment.createdAt)}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="shrink-0">
                      {confirmDeleteId === comment.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-[11px] font-medium text-[#9F1239] underline underline-offset-4 cursor-pointer"
                        >
                          Confirm delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(comment.id)}
                          aria-label="Delete comment"
                          className="inline-flex items-center gap-1 text-[11px] text-[#8A8080] hover:text-[#9F1239] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-sm text-[#171414]/90 leading-relaxed whitespace-pre-line break-words">
                  {comment.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
