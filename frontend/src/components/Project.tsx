import React, { useEffect, useState } from 'react';
import { User } from '../utils/userStorage';
import { reviewStorage } from '../utils/reviewStorage';

interface DoctorCardProps {
  doctor: User;
  onBookAppointment: (doctorId: string) => void;
  onViewProfile: (doctorId: string) => void;
  isUserLoggedIn?: boolean;
}

const DoctorCard: React.FC<DoctorCardProps> = ({ doctor, onBookAppointment, onViewProfile, isUserLoggedIn = false }) => {
  const [ratingStats, setRatingStats] = useState({ averageRating: 0, totalReviews: 0 });

  useEffect(() => {
    // Initialize sample reviews if needed
    reviewStorage.initializeSampleReviews();

    // Get rating stats for this doctor
    const stats = reviewStorage.getDoctorRatingStats(doctor.id);
    setRatingStats(stats);
  }, [doctor.id]);

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <svg
        key={index}
        style={{
          width: '16px',
          height: '16px',
          color: index < Math.floor(rating) ? '#fbbf24' : '#d1d5db'
        }}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <div
      className="doctor-card"
      style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid #f3f4f6',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        minHeight: '520px',
        maxHeight: '580px',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
      }}
      onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
      }}
    >
      {/* Header Section */}
      <div style={{ marginBottom: '16px', flexShrink: 0 }}>
        {/* Doctor Avatar and Basic Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              overflow: 'hidden',
              backgroundColor: '#f3f4f6'
            }}>
              {doctor.profilePicture ? (
                <img
                  src={doctor.profilePicture}
                  alt={doctor.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#ecfdf5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{
                    color: '#0d9488',
                    fontWeight: '600',
                    fontSize: '18px'
                  }}>
                    {doctor.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              )}
            </div>
            {/* Status Indicator */}
            <div style={{
              position: 'absolute',
              bottom: '-2px',
              right: '-2px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              border: '2px solid white',
              backgroundColor: doctor.status === 'verified' ? '#10b981' : '#9ca3af'
            }}></div>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#111827',
              marginBottom: '4px',
              lineHeight: '1.2',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {doctor.name}
            </h3>
            <p style={{
              color: '#0d9488',
              fontWeight: '600',
              marginBottom: '2px',
              fontSize: '14px'
            }}>
              {doctor.specialization}
            </p>
            <p style={{
              fontSize: '12px',
              color: '#6b7280',
              margin: 0
            }}>
              {doctor.experience || '10+ years'} experience
            </p>
          </div>
        </div>

        {/* Fee Display */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 12px',
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <div>
            <div style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#0d9488'
            }}>
              {doctor.consultationFee || 25} BHD
            </div>
            <div style={{
              fontSize: '12px',
              color: '#6b7280'
            }}>
              Consultation Fee
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '2px' }}>
              {renderStars(ratingStats.averageRating)}
              <span style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                marginLeft: '4px'
              }}>
                {ratingStats.averageRating > 0 ? ratingStats.averageRating.toFixed(1) : 'New'}
              </span>
            </div>
            <div style={{
              fontSize: '12px',
              color: '#6b7280'
            }}>
              ({ratingStats.totalReviews} review{ratingStats.totalReviews !== 1 ? 's' : ''})
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="doctor-card-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px', minHeight: 0 }}>
        {/* Hospital and Location */}
        <div>
          {doctor.hospital && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <svg width="16" height="16" fill="none" stroke="#6b7280" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span style={{
                fontSize: '14px',
                color: '#374151',
                fontWeight: '500'
              }}>
                {doctor.hospital}
              </span>
            </div>
          )}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <svg width="16" height="16" fill="none" stroke="#0d9488" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span style={{
              fontSize: '14px',
              color: '#0d9488',
              fontWeight: '500'
            }}>
              {doctor.location || 'Bahrain'}
            </span>
          </div>
        </div>

        {/* Qualifications */}
        {doctor.qualifications && (
          <div style={{
            padding: '8px 10px',
            backgroundColor: '#f8fafc',
            borderRadius: '6px',
            border: '1px solid #e5e7eb',
            overflow: 'hidden'
          }}>
            <div style={{
              fontSize: '11px',
              color: '#6b7280',
              marginBottom: '2px',
              fontWeight: '500'
            }}>
              Qualifications
            </div>
            <div style={{
              fontSize: '12px',
              color: '#374151',
              lineHeight: '1.3',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}>
              {doctor.qualifications}
            </div>
          </div>
        )}

        {/* Languages */}
        <div>
          <div style={{
            fontSize: '12px',
            color: '#6b7280',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Languages
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {(doctor.languages || ['Arabic', 'English']).map((language, index) => (
              <span
                key={index}
                style={{
                  fontSize: '12px',
                  backgroundColor: '#ecfdf5',
                  color: '#065f46',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  border: '1px solid #d1fae5'
                }}
              >
                {language}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section - Status and Action */}
      <div style={{ marginTop: 'auto', flexShrink: 0, paddingTop: '12px' }}>
        {/* Status Section */}
        {isUserLoggedIn ? (
          <div style={{
            marginBottom: '12px',
            padding: '8px 10px',
            backgroundColor: '#ecfdf5',
            borderRadius: '6px',
            border: '1px solid #d1fae5'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#10b981'
              }}></div>
              <span style={{
                fontSize: '12px',
                color: '#065f46',
                fontWeight: '500'
              }}>
                Available for booking
              </span>
            </div>
          </div>
        ) : (
          <div style={{
            marginBottom: '12px',
            padding: '8px 10px',
            backgroundColor: '#fef3c7',
            borderRadius: '6px',
            border: '1px solid #f59e0b'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" fill="none" stroke="#f59e0b" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span style={{
                fontSize: '11px',
                color: '#92400e',
                fontWeight: '500'
              }}>
                Sign in to book appointments
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div
          className="doctor-card-buttons"
          style={{
            display: 'flex',
            gap: '8px',
            position: 'sticky',
            bottom: 0,
            backgroundColor: 'white',
            paddingTop: '4px'
          }}
        >
          <button
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation();
              onViewProfile(doctor.id);
            }}
            style={{
              flex: 1,
              padding: '10px 8px',
              backgroundColor: 'white',
              color: '#6b7280',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.currentTarget.style.backgroundColor = '#f9fafb';
              e.currentTarget.style.borderColor = '#d1d5db';
              e.currentTarget.style.color = '#374151';
            }}
            onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.currentTarget.style.backgroundColor = 'white';
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.color = '#6b7280';
            }}
          >
            View Profile
          </button>
          <button
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation();
              isUserLoggedIn ? onBookAppointment(doctor.id) : onViewProfile(doctor.id);
            }}
            style={{
              flex: 2,
              padding: '10px 8px',
              background: isUserLoggedIn
                ? 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)'
                : 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
              if (isUserLoggedIn) {
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.3)';
              } else {
                e.currentTarget.style.opacity = '0.9';
              }
            }}
            onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
              if (isUserLoggedIn) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              } else {
                e.currentTarget.style.opacity = '1';
              }
            }}
          >
            {isUserLoggedIn ? 'Book Appointment' : 'Sign In to Book'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;