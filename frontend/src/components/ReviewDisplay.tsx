import React from 'react';
import { Review } from '../utils/reviewStorage';

interface ReviewDisplayProps {
  reviews: Review[];
  showDoctorName?: boolean;
  maxReviews?: number;
}

const ReviewDisplay: React.FC<ReviewDisplayProps> = ({ 
  reviews, 
  showDoctorName = false, 
  maxReviews 
}) => {
  const displayReviews = maxReviews ? reviews.slice(0, maxReviews) : reviews;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => {
      const starNumber = index + 1;
      const isActive = starNumber <= rating;
      
      return (
        <span
          key={starNumber}
          style={{
            color: isActive ? '#fbbf24' : '#d1d5db',
            fontSize: '16px'
          }}
        >
          ★
        </span>
      );
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (reviews.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '32px',
        color: '#6b7280'
      }}>
        <p style={{ fontSize: '16px', margin: 0 }}>
          No reviews yet. Be the first to leave a review!
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {displayReviews.map((review) => (
        <div
          key={review.id}
          style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
          }}
        >
          {/* Review Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '12px'
          }}>
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '4px'
              }}>
                <h4 style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#111827',
                  margin: 0
                }}>
                  {review.patientName}
                </h4>
                <div style={{ display: 'flex', gap: '2px' }}>
                  {renderStars(review.rating)}
                </div>
              </div>
              <p style={{
                fontSize: '14px',
                color: '#6b7280',
                margin: 0
              }}>
                {formatDate(review.createdAt)}
              </p>
            </div>
            <div style={{
              backgroundColor: '#f0fdfa',
              color: '#0d9488',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '500'
            }}>
              {review.rating}/5
            </div>
          </div>

          {/* Review Comment */}
          <p style={{
            fontSize: '14px',
            color: '#374151',
            lineHeight: '1.5',
            margin: 0
          }}>
            "{review.comment}"
          </p>

          {/* Doctor Name (if showing) */}
          {showDoctorName && (
            <div style={{
              marginTop: '12px',
              paddingTop: '12px',
              borderTop: '1px solid #f3f4f6'
            }}>
              <p style={{
                fontSize: '12px',
                color: '#6b7280',
                margin: 0
              }}>
                Review for Dr. {review.doctorId.replace('dr_', '').replace(/_/g, ' ')}
              </p>
            </div>
          )}
        </div>
      ))}

      {maxReviews && reviews.length > maxReviews && (
        <div style={{
          textAlign: 'center',
          padding: '16px',
          color: '#6b7280'
        }}>
          <p style={{ fontSize: '14px', margin: 0 }}>
            Showing {maxReviews} of {reviews.length} reviews
          </p>
        </div>
      )}
    </div>
  );
};

export default ReviewDisplay;