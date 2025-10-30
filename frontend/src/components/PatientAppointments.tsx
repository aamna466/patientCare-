import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BackToTopButton from './BackToTopButton';
import LeaveReview from './LeaveReview';
import ReviewDisplay from './ReviewDisplay';
import { appointmentStorage, Appointment } from '../utils/appointmentStorage';
import { reviewStorage, Review } from '../utils/reviewStorage';
import { useToast } from './Toast';
import { isLoggedIn } from '../utils/navigation';

const PatientAppointments: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed'>('upcoming');

  useEffect(() => {
    // Check if user is logged in and is a patient
    if (!isLoggedIn()) {
      showToast('Please log in to view appointments', 'error');
      navigate('/login');
      return;
    }

    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        if (parsedUser.userType === 'doctor') {
          showToast('This page is for patients only', 'error');
          navigate('/');
          return;
        }
        setUser(parsedUser);
        loadAppointments(parsedUser.id || parsedUser.email);
        loadReviews(parsedUser.id || parsedUser.email);
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

  const loadAppointments = (patientId: string) => {
    const allAppointments = appointmentStorage.getPatientAppointments(patientId);
    setAppointments(allAppointments);
  };

  const loadReviews = (patientId: string) => {
    const allReviews = reviewStorage.getAllReviews();
    const patientReviews = allReviews.filter(review => review.patientId === patientId);
    setReviews(patientReviews);
  };

  const handleReviewSubmitted = (review: Review) => {
    setReviews(prev => [...prev, review]);
    setShowReviewModal(null);
    showToast('Review submitted successfully!', 'success');
  };

  const getAppointmentReview = (appointmentId: string): Review | null => {
    return reviews.find(review => review.appointmentId === appointmentId) || null;
  };

  const upcomingAppointments = appointments.filter(apt => 
    apt.status === 'pending' || apt.status === 'confirmed'
  );

  const completedAppointments = appointments.filter(apt => 
    apt.status === 'completed'
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'completed': return '#6366f1';
      case 'cancelled': return '#ef4444';
      case 'rejected': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmed';
      case 'pending': return 'Pending';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{ fontSize: '18px', color: '#6b7280' }}>Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Header />
      
      {/* Page Title */}
      <div style={{
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '40px 0'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 20px',
          textAlign: 'center'
        }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '700',
            color: '#111827',
            marginBottom: '16px'
          }}>
            My Appointments
          </h1>
          <p style={{
            fontSize: '20px',
            color: '#6b7280',
            margin: 0
          }}>
            View your upcoming and completed appointments
          </p>
        </div>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '32px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <button
            onClick={() => setActiveTab('upcoming')}
            style={{
              padding: '12px 24px',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'upcoming' ? '2px solid #0d9488' : '2px solid transparent',
              color: activeTab === 'upcoming' ? '#0d9488' : '#6b7280',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Upcoming ({upcomingAppointments.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            style={{
              padding: '12px 24px',
              backgroundColor: 'transparent',
              border: 'none',
              borderBottom: activeTab === 'completed' ? '2px solid #0d9488' : '2px solid transparent',
              color: activeTab === 'completed' ? '#0d9488' : '#6b7280',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Completed ({completedAppointments.length})
          </button>
        </div>

        {/* Appointments List */}
        {activeTab === 'upcoming' && (
          <div>
            {upcomingAppointments.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                backgroundColor: 'white',
                borderRadius: '16px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  fontSize: '48px',
                  marginBottom: '16px'
                }}>📅</div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  No Upcoming Appointments
                </h3>
                <p style={{
                  fontSize: '16px',
                  color: '#6b7280',
                  marginBottom: '24px'
                }}>
                  You don't have any upcoming appointments scheduled.
                </p>
                <button
                  onClick={() => navigate('/find-doctors')}
                  style={{
                    padding: '12px 24px',
                    background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Book an Appointment
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    style={{
                      backgroundColor: 'white',
                      borderRadius: '16px',
                      padding: '24px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                      border: '1px solid #e5e7eb'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '16px'
                    }}>
                      <div>
                        <h3 style={{
                          fontSize: '20px',
                          fontWeight: '700',
                          color: '#111827',
                          marginBottom: '8px'
                        }}>
                          {appointment.doctorName}
                        </h3>
                        <p style={{
                          fontSize: '16px',
                          color: '#6b7280',
                          margin: '0 0 8px 0'
                        }}>
                          {formatDate(appointment.date)} at {formatTime(appointment.time)}
                        </p>
                        <p style={{
                          fontSize: '14px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          {appointment.type} • {appointment.duration} minutes • BHD {appointment.fee}
                        </p>
                      </div>
                      <div style={{
                        backgroundColor: getStatusColor(appointment.status) + '20',
                        color: getStatusColor(appointment.status),
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {getStatusText(appointment.status)}
                      </div>
                    </div>
                    
                    {appointment.notes && (
                      <div style={{
                        backgroundColor: '#f9fafb',
                        padding: '12px',
                        borderRadius: '8px',
                        marginTop: '12px'
                      }}>
                        <p style={{
                          fontSize: '14px',
                          color: '#374151',
                          margin: 0
                        }}>
                          <strong>Notes:</strong> {appointment.notes}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'completed' && (
          <div>
            {completedAppointments.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                backgroundColor: 'white',
                borderRadius: '16px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  fontSize: '48px',
                  marginBottom: '16px'
                }}>✅</div>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  No Completed Appointments
                </h3>
                <p style={{
                  fontSize: '16px',
                  color: '#6b7280'
                }}>
                  Your completed appointments will appear here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {completedAppointments.map((appointment) => {
                  const existingReview = getAppointmentReview(appointment.id);
                  
                  return (
                    <div
                      key={appointment.id}
                      style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        padding: '24px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '16px'
                      }}>
                        <div>
                          <h3 style={{
                            fontSize: '20px',
                            fontWeight: '700',
                            color: '#111827',
                            marginBottom: '8px'
                          }}>
                            {appointment.doctorName}
                          </h3>
                          <p style={{
                            fontSize: '16px',
                            color: '#6b7280',
                            margin: '0 0 8px 0'
                          }}>
                            {formatDate(appointment.date)} at {formatTime(appointment.time)}
                          </p>
                          <p style={{
                            fontSize: '14px',
                            color: '#6b7280',
                            margin: 0
                          }}>
                            {appointment.type} • {appointment.duration} minutes • BHD {appointment.fee}
                          </p>
                        </div>
                        <div style={{
                          backgroundColor: '#6366f120',
                          color: '#6366f1',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '600'
                        }}>
                          Completed
                        </div>
                      </div>

                      {/* Review Section */}
                      {existingReview ? (
                        <div style={{
                          backgroundColor: '#f0fdfa',
                          padding: '16px',
                          borderRadius: '12px',
                          marginTop: '16px',
                          border: '1px solid #0d948820'
                        }}>
                          <h4 style={{
                            fontSize: '16px',
                            fontWeight: '600',
                            color: '#0d9488',
                            marginBottom: '12px'
                          }}>
                            Your Review
                          </h4>
                          <ReviewDisplay reviews={[existingReview]} />
                        </div>
                      ) : (
                        <div style={{
                          backgroundColor: '#f9fafb',
                          padding: '16px',
                          borderRadius: '12px',
                          marginTop: '16px',
                          textAlign: 'center'
                        }}>
                          <p style={{
                            fontSize: '14px',
                            color: '#6b7280',
                            marginBottom: '12px'
                          }}>
                            How was your appointment? Share your experience to help other patients.
                          </p>
                          <button
                            onClick={() => setShowReviewModal(appointment.id)}
                            style={{
                              padding: '8px 16px',
                              background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontWeight: '600',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-1px)';
                              e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.3)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                          >
                            Leave a Review
                          </button>
                        </div>
                      )}

                      {appointment.notes && (
                        <div style={{
                          backgroundColor: '#f9fafb',
                          padding: '12px',
                          borderRadius: '8px',
                          marginTop: '12px'
                        }}>
                          <p style={{
                            fontSize: '14px',
                            color: '#374151',
                            margin: 0
                          }}>
                            <strong>Notes:</strong> {appointment.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{ maxWidth: '600px', width: '100%' }}>
            {(() => {
              const appointment = appointments.find(apt => apt.id === showReviewModal);
              if (!appointment) return null;
              
              return (
                <LeaveReview
                  appointmentId={appointment.id}
                  doctorId={appointment.doctorId}
                  doctorName={appointment.doctorName}
                  patientId={user?.id || user?.email}
                  patientName={user?.name}
                  onReviewSubmitted={handleReviewSubmitted}
                  onCancel={() => setShowReviewModal(null)}
                />
              );
            })()}
          </div>
        </div>
      )}

      <BackToTopButton />
      <Footer />
    </div>
  );
};

export default PatientAppointments;