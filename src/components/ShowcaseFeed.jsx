import React, { useState } from 'react';
import { Heart, MessageCircle, X, Trash2 } from 'lucide-react';
import PhotoPlaceholder from './PhotoPlaceholder';
import { Reveal } from './MotionPrimitives';
import { useApp } from '../context/AppContext';
import ambaEmblem from '../../Images/AMBA-Emblem-Favicon.png';

function getLikeCount(post) {
  if (typeof post.likes === 'number') return post.likes;
  if (post.reactions) {
    return Object.values(post.reactions).reduce((sum, n) => sum + Number(n || 0), 0);
  }
  return 0;
}

export default function ShowcaseFeed() {
  const {
    currentUser,
    isSuperAdmin,
    showcasePosts,
    deleteShowcasePost,
    togglePostReaction,
    addPostComment,
    deletePostComment,
    requestConfirm,
  } = useApp();

  const [openComments, setOpenComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [guestName, setGuestName] = useState('');
  const [heartBurstId, setHeartBurstId] = useState(null);

  const handleDeletePost = async (post) => {
    const ok = await requestConfirm({
      title: 'Delete Showcase Post?',
      message: 'Are you sure you want to permanently remove this post?',
      confirmLabel: 'Yes, Delete',
      tone: 'danger',
    });
    if (ok) deleteShowcasePost(post.id);
  };

  const handleDeleteComment = async (postId, comment) => {
    const ok = await requestConfirm({
      title: 'Remove Comment?',
      message: `Are you sure you want to delete ${comment.authorName}'s comment?`,
      confirmLabel: 'Yes, Remove',
      tone: 'danger',
    });
    if (ok) deletePostComment(postId, comment.id);
  };

  const handleDoubleTapHeart = (post) => {
    const liked = Boolean(post.likedByMe || post.userReaction);
    if (!liked) togglePostReaction(post.id);
    setHeartBurstId(post.id);
    setTimeout(() => setHeartBurstId((cur) => (cur === post.id ? null : cur)), 650);
  };

  const handleCommentSubmit = (postId, e) => {
    e.preventDefault();
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    if (addPostComment(postId, { authorName: guestName, text })) {
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
      setOpenComments((prev) => ({ ...prev, [postId]: true }));
    }
  };

  return (
    <section className="pub-section pub-section-tinted">
      <div className="container">
        <Reveal className="flex-between" style={{ marginBottom: 26 }}>
          <div>
            <span className="section-eyebrow">Highlights</span>
            <h2 className="section-heading">Recent Events Showcase</h2>
          </div>
        </Reveal>

        <div className="ig-feed-column">
          {showcasePosts.length === 0 ? (
            <div className="empty-state">No recent event showcase posts yet.</div>
          ) : (
            showcasePosts.map((post) => {
              const liked = Boolean(post.likedByMe || post.userReaction);
              const likeCount = getLikeCount(post);
              const comments = post.comments || [];
              const commentsVisible = Boolean(openComments[post.id]);

              return (
                <article key={post.id} className="ig-post-card">
                  {/* Minimal IG Header */}
                  <div className="ig-post-header">
                    <div className="ig-author-wrap">
                      <div className="ig-avatar">
                        <img src={ambaEmblem} alt="SWU PHINMA" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="ig-username">{post.authorName}</div>
                        {post.location && <div className="ig-location">{post.location}</div>}
                      </div>
                    </div>

                    {isSuperAdmin && (
                      <button
                        type="button"
                        className="ig-icon-btn"
                        onClick={() => handleDeletePost(post)}
                        title="Delete post"
                        aria-label="Delete post"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>

                  {/* IG Media (Double-Click / Double-Tap to Heart) */}
                  <div
                    className="ig-post-media"
                    onDoubleClick={() => handleDoubleTapHeart(post)}
                  >
                    {post.image ? (
                      <img src={post.image} alt={post.caption || 'SWU PHINMA Event Highlight'} />
                    ) : (
                      <PhotoPlaceholder
                        variant="dark"
                        tag={post.photoTag || 'EVENT HIGHLIGHT'}
                        title={post.location || 'SWU PHINMA Student Ambassadors'}
                        dimensions="1080 × 810 px"
                        style={{ borderRadius: 0, border: 'none', minHeight: 320 }}
                      />
                    )}
                    {heartBurstId === post.id && (
                      <div className="ig-heart-burst" aria-hidden="true">
                        <Heart size={68} fill="#FFFFFF" color="#FFFFFF" />
                      </div>
                    )}
                  </div>

                  {/* Minimal IG Action Bar — Heart & Comment ONLY */}
                  <div className="ig-post-body">
                    <div className="ig-action-row">
                      <button
                        type="button"
                        className={`ig-action-icon ${liked ? 'is-liked' : ''}`}
                        onClick={() => togglePostReaction(post.id)}
                        aria-label={liked ? 'Unlike post' : 'Like post'}
                        aria-pressed={liked}
                      >
                        <Heart
                          size={22}
                          fill={liked ? 'currentColor' : 'none'}
                          strokeWidth={2}
                        />
                      </button>
                      <button
                        type="button"
                        className="ig-action-icon"
                        onClick={() =>
                          setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                        }
                        aria-label="Toggle comments"
                      >
                        <MessageCircle size={22} strokeWidth={2} />
                      </button>
                    </div>

                    <div className="ig-likes-line">
                      {likeCount.toLocaleString()} {likeCount === 1 ? 'like' : 'likes'}
                    </div>

                    {post.caption && (
                      <p className="ig-caption">
                        <strong>swuphinma_ambassador</strong> {post.caption}
                      </p>
                    )}

                    {comments.length > 0 && (
                      <button
                        type="button"
                        className="ig-view-comments-btn"
                        onClick={() =>
                          setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                        }
                      >
                        {commentsVisible
                          ? 'Hide comments'
                          : `View all ${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`}
                      </button>
                    )}

                    {commentsVisible && comments.length > 0 && (
                      <div className="ig-comments-list">
                        {comments.map((c) => (
                          <div key={c.id} className="ig-comment-line">
                            <span style={{ flex: 1, minWidth: 0 }}>
                              <strong>{c.authorName}</strong> {c.text}
                            </span>
                            {isSuperAdmin && (
                              <button
                                type="button"
                                className="ig-comment-del"
                                onClick={() => handleDeleteComment(post.id, c)}
                                aria-label="Delete comment"
                                title="Delete comment"
                              >
                                <X size={13} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="ig-date">{post.createdAt}</div>
                  </div>

                  {/* Minimal IG Add Comment Footer */}
                  <form
                    className="ig-comment-bar"
                    onSubmit={(e) => handleCommentSubmit(post.id, e)}
                  >
                    {!currentUser && commentsVisible && (
                      <input
                        type="text"
                        className="ig-guest-input"
                        placeholder="Your name (optional)"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                      />
                    )}
                    <div className="ig-comment-bar-row">
                      <input
                        type="text"
                        className="ig-comment-input"
                        placeholder="Add a comment..."
                        value={commentDrafts[post.id] || ''}
                        onFocus={() => setOpenComments((prev) => ({ ...prev, [post.id]: true }))}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                      />
                      <button
                        type="submit"
                        className="ig-post-comment-btn"
                        disabled={!(commentDrafts[post.id] || '').trim()}
                      >
                        Post
                      </button>
                    </div>
                  </form>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
