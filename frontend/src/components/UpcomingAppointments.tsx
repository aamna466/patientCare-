import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BackToTopButton from './BackToTopButton';
import { appointmentStorage, Appointment } from '../utils/appointmentStorage';
import { useToast } from './Toast';
import { isLoggedIn } from '../utils/navigation';

type TabType = 'pending' | 'approved' | 'rejected';

const UpcomingAppointments: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([]);
  const [approvedAppointments, setApprovedAppointments] = useState<Appointment[]>([]);
  const [rejectedAppointments, setRejectedAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [appointmentDetails, setAppointmentDetails] = useState('');

  useEffect(() => {
    // Check if user is logged in and is a doctor
    if (!isLoggedIn()) {
      showToast('Please log in to view appointments', 'error');
      navigate('/login');
      return;
    }

    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        if (parsedUser.userType !== 'doctor') {
          showToast('Access denied. Doctors only.', 'error');
          navigate('/');
          return;
        }
        setUser(parsedUser);
        loadAppointments(parsedUser.id || parsedUser.email);
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

  const loadAppointments = (doctorId: string) => {
    const allAppointments = appointmentStorage.getDoctorAppointments(doctorId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter out past appointments automatically
    const futureAppointments = allAppointments.filter(apt => {
      const appointmentDate = new Date(apt.date);
      appointmentDate.setHours(0, 0, 0, 0);
      return appointmentDate >= today;
    });

    // Categorize appointments by status
    const pending = futureAppointments.filter(apt => apt.status === 'pending');
    const approved = futureAppointments.filter(apt => apt.status === 'confirmed');
    const rejected = futureAppointments.filter(apt => apt.status === 'rejected');

    setPendingAppointments(pending);
    setApprovedAppointments(approved);
    setRejectedAppointments(rejected);
  };

  const handleAcceptAppointment = (appointmentId: string) => {
    if (appointmentStorage.confirmAppointment(appointmentId)) {
      showToast('Appointment accepted successfully', 'success');
      loadAppointments(user.id || user.email);
      // Auto-switch to approved tab to show the moved appointment
      setActiveTab('approved');
    } else {
      showToast('Failed to accept appointment', 'error');
    }
  };

  const handleRejectAppointment = (appointmentId: string) => {
    if (appointmentStorage.updateAppointment(appointmentId, { status: 'rejected' })) {
      showToast('Appointment rejected', 'info');
      loadAppointments(user.id || user.email);
      // Auto-switch to rejected tab to show the moved appointment
      setActiveTab('rejected');
    } else {
      showToast('Failed to reject appointment', 'error');
    }
  };

  const handleCompleteAppointment = (appointmentId: string) => {
    const appointment = approvedAppointments.find(apt => apt.id === appointmentId);
    if (appointment) {
      setSelectedAppointment(appointment);
      setAppointmentDetails('');
      setShowCompleteModal(true);
    }
  };

  const handleConfirmComplete = () => {
    if (selectedAppointment) {
      if (appointmentStorage.completeAppointment(selectedAppointment.id, appointmentDetails)) {
        showToast('Appointment marked as completed', 'success');
        loadAppointments(user.id || user.email);
        setShowCompleteModal(false);
        setSelectedAppointment(null);
        setAppointmentDetails('');
      } else {
        showToast('Failed to complete appointment', 'error');
      }
    }
  };

  const handleCancelComplete = () => {
    setShowCompleteModal(false);
    setSelectedAppointment(null);
    setAppointmentDetails('');
  };

  const handleCancelAppointment = (appointmentId: string) => {
    if (appointmentStorage.cancelAppointment(appointmentId, 'Cancelled by doctor')) {
      showToast('Appointment cancelled', 'info');
      loadAppointments(user.id || user.email);
    } else {
      showToast('Failed to cancel appointment', 'error');
    }
  };

  const getCurrentAppointments = () => {
    switch (activeTab) {
      case 'pending':
        return pendingAppointments;
      case 'approved':
        return approvedAppointments;
      case 'rejected':
        return rejectedAppointments;
      default:
        return [];
    }
  };

  const getTabCounts = () => {
    return {
      pending: pendingAppointments.length,
      approved: approvedAppointments.length,
      rejected: rejectedAppointments.length
    };
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (dateString === today.toISOString().split('T')[0]) {
      return 'Today';
    } else if (dateString === tomorrow.toISOString().split('T')[0]) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });
    }
  };



  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
        <Header />
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh'
        }}>
          <div style={{ fontSize: '18px', color: '#6b7280' }}>Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <Header />

      {/* Main Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#111827',
            marginBottom: '8px'
          }}>
            My Appointments
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: 0
          }}>
            Manage your scheduled appointments and patient consultations
          </p>
        </div>

        {/* Tab Navigation */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid #e5e7eb',
            marginBottom: '24px'
          }}>
            {[
              { key: 'pending' as TabType, label: '⏳ Pending', color: '#f59e0b' },
              { key: 'approved' as TabType, label: '✅ Approved', color: '#10b981' },
              { key: 'rejected' as TabType, label: '❌ Rejected', color: '#ef4444' }
            ].map((tab) => {
              const count = getTabCounts()[tab.key];
              const isActive = activeTab === tab.key;
              
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    padding: '12px 20px',
                    backgroundColor: isActive ? `${tab.color}15` : 'transparent',
                    color: isActive ? tab.color : '#6b7280',
                    border: 'none',
                    borderBottom: isActive ? `3px solid ${tab.color}` : '3px solid transparent',
                    borderRadius: '8px 8px 0 0',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#f9fafb';
                      e.currentTarget.style.color = '#111827';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#6b7280';
                    }
                  }}
                >
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span style={{
                      padding: '2px 8px',
                      backgroundColor: isActive ? tab.color : '#e5e7eb',
                      color: isActive ? 'white' : '#6b7280',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      minWidth: '20px',
                      textAlign: 'center'
                    }}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div>
            {getCurrentAppointments().length === 0 ? (
              <div style={{
                padding: '48px 32px',
                textAlign: 'center'
              }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <svg width="32" height="32" fill="#9ca3af" viewBox="0 0 24 24">
                    <path d="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z"/>
                  </svg>
                </div>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  No {activeTab} appointments
                </h3>
                <p style={{
                  fontSize: '16px',
                  color: '#6b7280',
                  margin: 0
                }}>
                  {activeTab === 'pending' && 'New appointment requests will appear here.'}
                  {activeTab === 'approved' && 'Confirmed appointments will appear here.'}
                  {activeTab === 'rejected' && 'Rejected appointments will appear here.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {getCurrentAppointments().map((appointment) => (
                  <div key={appointment.id} style={{
                    padding: '20px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '12px',
                    border: `2px solid ${
                      activeTab === 'approved' ? '#dcfce7' : 
                      activeTab === 'pending' ? '#fef3c7' : 
                      activeTab === 'rejected' ? '#fee2e2' : '#f3f4f6'
                    }`
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      marginBottom: '12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{
                          width: '48px',
                          height: '48px',
                          backgroundColor: 
                            activeTab === 'approved' ? '#10b981' : 
                            activeTab === 'pending' ? '#f59e0b' : 
                            activeTab === 'rejected' ? '#ef4444' : '#6b7280',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          fontWeight: '600',
                          color: 'white'
                        }}>
                          {appointment.patientName.charAt(0)}
                        </div>
                        <div>
                          <h3 style={{
                            fontSize: '16px',
                            fontWeight: '600',
                            color: '#111827',
                            margin: '0 0 4px 0'
                          }}>
                            {appointment.patientName}
                          </h3>
                          <p style={{
                            fontSize: '14px',
                            color: '#6b7280',
                            margin: '0 0 4px 0'
                          }}>
                            {appointment.patientEmail}
                          </p>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontSize: '14px',
                            color: '#6b7280'
                          }}>
                            <span>{formatDate(appointment.date)}</span>
                            <span>•</span>
                            <span>{formatTime(appointment.time)}</span>
                            <span>•</span>
                            <span>{appointment.duration} min</span>
                            <span>•</span>
                            <span>{appointment.type}</span>
                            <span>•</span>
                            <span>BHD {appointment.fee}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {appointment.notes && (
                      <div style={{
                        padding: '12px',
                        backgroundColor: '#f3f4f6',
                        borderRadius: '8px',
                        marginBottom: '12px'
                      }}>
                        <p style={{
                          fontSize: '14px',
                          color: '#6b7280',
                          margin: 0,
                          fontStyle: 'italic'
                        }}>
                          <strong>Notes:</strong> {appointment.notes}
                        </p>
                      </div>
                    )}

                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      justifyContent: 'flex-end',
                      flexWrap: 'wrap'
                    }}>
                      {activeTab === 'pending' && (
                        <>
                          <button
                            onClick={() => handleAcceptAppointment(appointment.id)}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#dcfce7',
                              color: '#166534',
                              border: '1px solid #bbf7d0',
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#bbf7d0';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#dcfce7';
                            }}
                          >
                            ✓ Accept
                          </button>
                          <button
                            onClick={() => handleRejectAppointment(appointment.id)}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#fecaca';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#fee2e2';
                            }}
                          >
                            ✗ Reject
                          </button>
                        </>
                      )}
                      
                      {activeTab === 'approved' && (
                        <>
                          <button
                            onClick={() => handleCompleteAppointment(appointment.id)}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#0d9488',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#0f766e';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#0d9488';
                            }}
                          >
                            Mark Complete
                          </button>
                          <button
                            onClick={() => handleCancelAppointment(appointment.id)}
                            style={{
                              padding: '8px 16px',
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '6px',
                              fontSize: '14px',
                              fontWeight: '500',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#fecaca';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#fee2e2';
                            }}
                          >
                            Cancel
                          </button>
                        </>
                      )}

                      {activeTab === 'rejected' && (
                        <div style={{
                          padding: '8px 16px',
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '500'
                        }}>
                          Rejected
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Complete Appointment Modal */}
      {showCompleteModal && selectedAppointment && (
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
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#111827',
                margin: 0
              }}>
                Complete Appointment
              </h2>
              <button
                onClick={handleCancelComplete}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  color: '#6b7280',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                ×
              </button>
            </div>

            {/* Appointment Info */}
            <div style={{
              backgroundColor: '#f9fafb',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '24px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '12px'
              }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  backgroundColor: '#0d9488',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  fontWeight: '600',
                  color: 'white'
                }}>
                  {selectedAppointment.patientName.charAt(0)}
                </div>
                <div>
                  <h3 style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#111827',
                    margin: '0 0 4px 0'
                  }}>
                    {selectedAppointment.patientName}
                  </h3>
                  <p style={{
                    fontSize: '14px',
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {selectedAppointment.patientEmail}
                  </p>
                </div>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: '14px',
                color: '#6b7280'
              }}>
                <span>{formatDate(selectedAppointment.date)}</span>
                <span>•</span>
                <span>{formatTime(selectedAppointment.time)}</span>
                <span>•</span>
                <span>{selectedAppointment.duration} min</span>
                <span>•</span>
                <span>{selectedAppointment.type}</span>
              </div>
            </div>

            {/* Appointment Details Form */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '16px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Appointment Summary & Notes
              </label>
              <p style={{
                fontSize: '14px',
                color: '#6b7280',
                marginBottom: '12px'
              }}>
                Please provide details about the consultation, diagnosis, treatment, or any follow-up instructions (maximum 1000 characters).
              </p>
              <textarea
                value={appointmentDetails}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.length <= 1000) {
                    setAppointmentDetails(value);
                  }
                }}
                placeholder="Enter appointment details, diagnosis, treatment provided, medications prescribed, follow-up instructions, etc..."
                maxLength={1000}
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '12px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#0d9488';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
              />
              <div style={{
                fontSize: '12px',
                color: appointmentDetails.length >= 900 ? '#dc2626' : '#6b7280',
                marginTop: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{appointmentDetails.length}/1000 characters</span>
                {appointmentDetails.length >= 900 && (
                  <span style={{ color: '#dc2626', fontSize: '11px' }}>
                    {1000 - appointmentDetails.length} characters remaining
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={handleCancelComplete}
                style={{
                  padding: '12px 24px',
                  backgroundColor: 'transparent',
                  color: '#6b7280',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmComplete}
                disabled={appointmentDetails.trim().length === 0}
                style={{
                  padding: '12px 24px',
                  backgroundColor: appointmentDetails.trim().length === 0 ? '#d1d5db' : '#0d9488',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: appointmentDetails.trim().length === 0 ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  opacity: appointmentDetails.trim().length === 0 ? 0.6 : 1
                }}
                onMouseEnter={(e) => {
                  if (appointmentDetails.trim().length > 0) {
                    e.currentTarget.style.backgroundColor = '#0f766e';
                  }
                }}
                onMouseLeave={(e) => {
                  if (appointmentDetails.trim().length > 0) {
                    e.currentTarget.style.backgroundColor = '#0d9488';
                  }
                }}
              >
                Complete Appointment
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <BackToTopButton />
    </div>
  );
};

export default UpcomingAppointments;