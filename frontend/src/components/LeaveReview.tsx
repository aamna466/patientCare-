import React, { useState } from 'react';
import { reviewStorage, Review } from '../utils/reviewStorage';
import { useToast } from './Toast';

interface LeaveReviewProps {
  appointmentId: string;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  onReviewSubmitted?: (review: Review) => void;
  onCancel?: () => void;
}

const LeaveReview: React.FC<LeaveReviewProps> = ({
  appointmentId,
  doctorId,
  doctorName,
  patientId,
  patientName,
  onReviewSubmitted,
  onCancel
}) => {
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const { showToast } = useToast();

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    
    // Validate English characters only
    const englishOnlyRegex = /^[a-zA-Z0-9\s.,!?'"()-]*$/;
    
    if (value.length <= 100 && (value === '' || englishOnlyRegex.test(value))) {
      setComment(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      showToast('Please select a rating', 'error');
      return;
    }

    if (comment.trim().length === 0) {
      showToast('Please write a comment', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const newReview = reviewStorage.addReview({
        doctorId,
        patientId,
        patientName,
        appointmentId,
        rating,
        comment: comment.trim()
      });

      showToast('Review submitted successfully!', 'success');
      
      if (onReviewSubmitted) {
        onReviewSubmitted(newReview);
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      showToast(error instanceof Error ? error.message : 'Failed to submit review', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, index) => {
      const starNumber = index + 1;
      const isActive = starNumber <= (hoveredRating || rating);
      
      return (
        <button
          key={starNumber}
          type="button"
          onClick={() => setRating(starNumber)}
          onMouseEnter={() => setHoveredRating(starNumber)}
          onMouseLeave={() => setHoveredRating(0)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '24px',
            color: isActive ? '#fbbf24' : '#d1d5db',
            transition: 'color 0.2s',
            padding: '4px'
          }}
          title={`${starNumber} star${starNumber > 1 ? 's' : ''}`}
        >
          ★
        </button>
      );
    });
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '32px',
      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      maxWidth: '500px',
      margin: '0 auto'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h3 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: '#111827',
          marginBottom: '8px'
        }}>
          Leave a Review
        </h3>
        <p style={{
          fontSize: '16px',
          color: '#6b7280',
          margin: 0
        }}>
          How was your appointment with Dr. {doctorName}?
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Rating Section */}
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <label style={{
            display: 'block',
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '12px'
          }}>
            Rating *
          </label>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '4px' }}>
            {renderStars()}
          </div>
          {rating > 0 && (
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              marginTop: '8px',
              margin: 0
            }}>
              {rating} out of 5 stars
            </p>
          )}
        </div>

        {/* Comment Section */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '16px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Your Review *
          </label>
          <textarea
            value={comment}
            onChange={handleCommentChange}
            placeholder="Share your experience with this doctor (English characters only, max 100 characters)"
            rows={4}
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid #e5e7eb',
              borderRadius: '8px',
              fontSize: '14px',
              resize: 'vertical',
              minHeight: '100px',
              fontFamily: 'inherit'
            }}
          />
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '8px'
          }}>
            <p style={{
              fontSize: '12px',
              color: '#6b7280',
              margin: 0
            }}>
              English letters, numbers, and basic punctuation only
            </p>
            <p style={{
              fontSize: '12px',
              color: comment.length > 90 ? '#ef4444' : '#6b7280',
              margin: 0
            }}>
              {comment.length}/100
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end'
        }}>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              style={{
                padding: '12px 24px',
                backgroundColor: 'white',
                color: '#6b7280',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.5 : 1,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = 'white';
                }
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isSubmitting || rating === 0 || comment.trim().length === 0}
            style={{
              padding: '12px 24px',
              background: isSubmitting || rating === 0 || comment.trim().length === 0 
                ? '#9ca3af' 
                : 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isSubmitting || rating === 0 || comment.trim().length === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting && rating > 0 && comment.trim().length > 0) {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSubmitting) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }
            }}
          >
            {isSubmitting ? (
              <>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid #ffffff',
                  borderTop: '2px solid transparent',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
                Submitting...
              </>
            ) : (
              'Submit Review'
            )}
          </button>
        </div>
      </form>

      {/* CSS Animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default LeaveReview;