import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { api } from '../services/api.js';

const SAMPLE_REVIEWS = [
  { _id: 'r1', authorName: 'Ananya R.', rating: 5, title: 'Heirloom quality', comment: 'The drape and zari finish feel truly special. Packed with so much care.', verifiedPurchase: true, createdAt: '2026-10-12T10:00:00Z' },
  { _id: 'r2', authorName: 'Meera K.', rating: 5, title: 'Even lovelier in person', comment: 'Wore it for my sister’s sangeet and received so many compliments.', verifiedPurchase: true, createdAt: '2026-11-03T14:30:00Z' },
];

export default function ProductReviews({ product, catalogMode, session, onRequireAuth, notify }) {
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    if (catalogMode === 'live' && product?.id) {
      api(`/api/products/${product.id}/reviews`)
        .then(data => {
          if (!active) return;
          setReviews(data.reviews || []);
          setAverage(data.average || 0);
        })
        .catch(() => {
          if (!active) return;
          setReviews([]);
          setAverage(0);
        });
    } else {
      setReviews(SAMPLE_REVIEWS);
      setAverage(5);
    }
    return () => { active = false; };
  }, [product?.id, catalogMode]);

  const submitReview = async e => {
    e.preventDefault();
    if (catalogMode === 'live' && !session) {
      onRequireAuth();
      return;
    }
    setBusy(true);
    try {
      if (catalogMode === 'live') {
        const res = await api(`/api/products/${product.id}/reviews`, {
          method: 'POST',
          token: session.token,
          body: { rating, title, comment },
        });
        const next = [res.review, ...reviews.filter(r => r._id !== res.review._id)];
        setReviews(next);
        setAverage(Number((next.reduce((s, r) => s + r.rating, 0) / next.length).toFixed(1)));
      } else {
        const local = {
          _id: `local-${Date.now()}`,
          authorName: session?.user?.name || 'Guest',
          rating,
          title,
          comment,
          verifiedPurchase: false,
          createdAt: new Date().toISOString(),
        };
        const next = [local, ...reviews];
        setReviews(next);
        setAverage(Number((next.reduce((s, r) => s + r.rating, 0) / next.length).toFixed(1)));
      }
      setTitle('');
      setComment('');
      notify('Thank you for sharing your review.');
    } catch (err) {
      notify(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="reviews-block">
      <div className="reviews-head">
        <div>
          <div className="eyebrow">CUSTOMER NOTES</div>
          <h4>
            {reviews.length ? `${average} ★ · ${reviews.length} review${reviews.length > 1 ? 's' : ''}` : 'Be the first to review'}
          </h4>
        </div>
      </div>

      <div className="reviews-list">
        {reviews.slice(0, 3).map(r => (
          <div className="review-item" key={r._id}>
            <div className="review-top">
              <strong>{r.authorName}</strong>
              <span>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
            </div>
            {r.title && <div className="review-title">{r.title}</div>}
            <p>{r.comment}</p>
            {r.verifiedPurchase && <small>Verified purchase</small>}
          </div>
        ))}
      </div>

      <form className="review-form" onSubmit={submitReview}>
        <div className="review-stars" role="group" aria-label="Rating">
          {[1, 2, 3, 4, 5].map(n => (
            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
              <Star size={14} fill={n <= rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <input placeholder="Headline (optional)" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} />
        <textarea placeholder="Share how this piece felt..." value={comment} onChange={e => setComment(e.target.value)} required minLength={5} rows={2} />
        <button className="button button-outline review-submit" disabled={busy}>
          {busy ? 'Saving…' : 'Post review'}
        </button>
      </form>
    </div>
  );
}
