import React, { useState, useEffect } from 'react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  // Demo steps with animations
  const demoSteps = [
    {
      title: "Welcome to PatientCare",
      subtitle: "Your trusted healthcare platform in Bahrain",
      duration: 3000,
      animation: "welcome"
    },
    {
      title: "Sign Up or Log In",
      subtitle: "Create your account or access existing profile",
      duration: 4000,
      animation: "login"
    },
    {
      title: "Find Top Doctors",
      subtitle: "Browse 100+ verified specialists by specialty",
      duration: 4000,
      animation: "findDoctors"
    },
    {
      title: "View Doctor Profiles",
      subtitle: "Check qualifications, ratings, and availability",
      duration: 4000,
      animation: "doctorProfile"
    },
    {
      title: "Book Appointments",
      subtitle: "Schedule your visit in just 30 seconds",
      duration: 4000,
      animation: "booking"
    },
    {
      title: "Access Your Dashboard",
      subtitle: "Manage appointments, records, and prescriptions",
      duration: 4000,
      animation: "dashboard"
    },
    {
      title: "24/7 Support",
      subtitle: "Get help whenever you need it",
      duration: 3000,
      animation: "support"
    }
  ];

  // Auto-advance demo steps
  useEffect(() => {
    if (!isPlaying || !isOpen) return;

    const stepDuration = demoSteps[currentStep]?.duration || 4000;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + (100 / (stepDuration / 100));
        if (newProgress >= 100) {
          setCurrentStep((prevStep) => {
            const nextStep = prevStep + 1;
            if (nextStep >= demoSteps.length) {
              setIsPlaying(false);
              return 0; // Reset to beginning
            }
            return nextStep;
          });
          return 0;
        }
        return newProgress;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentStep, isPlaying, isOpen, demoSteps]);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      setProgress(0);
      setIsPlaying(true);
    }
  }, [isOpen]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStepClick = (stepIndex: number) => {
    setCurrentStep(stepIndex);
    setProgress(0);
  };

  const renderAnimation = (animationType: string) => {
    const baseStyle = {
      width: '100%',
      height: '300px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative' as const,
      overflow: 'hidden',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
    };

    switch (animationType) {
      case 'welcome':
        return (
          <div style={baseStyle}>
            <div style={{
              textAlign: 'center',
              animation: 'fadeInScale 2s ease-out'
            }}>
              <div style={{
                fontSize: '64px',
                marginBottom: '16px',
                animation: 'bounce 2s infinite'
              }}>🏥</div>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#0d9488',
                marginBottom: '8px'
              }}>PatientCare</div>
              <div style={{
                fontSize: '16px',
                color: '#6b7280'
              }}>Healthcare Simplified</div>
            </div>
          </div>
        );

      case 'login':
        return (
          <div style={baseStyle}>
            <div style={{
              width: '280px',
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
              animation: 'slideInUp 1s ease-out'
            }}>
              <div style={{
                fontSize: '20px',
                fontWeight: '600',
                marginBottom: '20px',
                textAlign: 'center',
                color: '#111827'
              }}>Sign In</div>
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{
                  width: '100%',
                  height: '40px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 12px',
                  animation: 'typing 2s ease-in-out infinite'
                }}>
                  <span style={{ color: '#6b7280', fontSize: '14px' }}>patient@patientcare.bh</span>
                </div>
              </div>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{
                  width: '100%',
                  height: '40px',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 12px'
                }}>
                  <span style={{ color: '#6b7280', fontSize: '14px' }}>••••••••</span>
                </div>
              </div>
              
              <button style={{
                width: '100%',
                height: '40px',
                backgroundColor: '#0d9488',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer',
                animation: 'pulse 2s infinite'
              }}>
                Sign In
              </button>
            </div>
          </div>
        );

      case 'findDoctors':
        return (
          <div style={baseStyle}>
            <div style={{
              width: '100%',
              maxWidth: '400px',
              animation: 'slideInLeft 1s ease-out'
            }}>
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '16px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '12px'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#0d9488',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>👨‍⚕️</div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '16px' }}>Dr. Ahmed Al-Khalifa</div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>Cardiology</div>
                  </div>
                  <div style={{
                    marginLeft: 'auto',
                    backgroundColor: '#ecfdf5',
                    color: '#065f46',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>Available</div>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  color: '#6b7280'
                }}>
                  <span>⭐ 4.8</span>
                  <span>•</span>
                  <span>35 BHD</span>
                  <span>•</span>
                  <span>12 years exp</span>
                </div>
              </div>

              {/* More doctor cards with stagger animation */}
              {[1, 2].map((i) => (
                <div key={i} style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '16px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  opacity: 0.7,
                  animation: `slideInLeft 1s ease-out ${i * 0.2}s both`
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: '#3b82f6',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px'
                    }}>👩‍⚕️</div>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '16px' }}>Dr. Fatima Al-Zahra</div>
                      <div style={{ color: '#6b7280', fontSize: '14px' }}>Pediatrics</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'doctorProfile':
        return (
          <div style={baseStyle}>
            <div style={{
              width: '100%',
              maxWidth: '350px',
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
              animation: 'zoomIn 1s ease-out'
            }}>
              <div style={{
                textAlign: 'center',
                marginBottom: '20px'
              }}>
                <div style={{
                  width: '80px',
                  height: '80px',
                  backgroundColor: '#0d9488',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  margin: '0 auto 12px'
                }}>👨‍⚕️</div>
                <div style={{ fontWeight: '700', fontSize: '20px', marginBottom: '4px' }}>
                  Dr. Ahmed Al-Khalifa
                </div>
                <div style={{ color: '#6b7280', fontSize: '16px' }}>Cardiology Specialist</div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#0d9488' }}>4.8</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Rating</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#0d9488' }}>12</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Years Exp</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#0d9488' }}>35</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>BHD Fee</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>✓</div>
                  <div style={{ fontSize: '12px', color: '#6b7280' }}>Available</div>
                </div>
              </div>

              <button style={{
                width: '100%',
                height: '44px',
                backgroundColor: '#0d9488',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                animation: 'pulse 2s infinite'
              }}>
                Book Appointment
              </button>
            </div>
          </div>
        );

      case 'booking':
        return (
          <div style={baseStyle}>
            <div style={{
              width: '100%',
              maxWidth: '320px',
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
              animation: 'slideInUp 1s ease-out'
            }}>
              <div style={{
                fontSize: '18px',
                fontWeight: '600',
                marginBottom: '20px',
                textAlign: 'center'
              }}>Book Appointment</div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>Select Date</div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gap: '4px'
                }}>
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                    <div key={day} style={{
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '6px',
                      backgroundColor: day === 3 ? '#0d9488' : '#f3f4f6',
                      color: day === 3 ? 'white' : '#6b7280',
                      fontSize: '12px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      animation: day === 3 ? 'pulse 2s infinite' : 'none'
                    }}>
                      {day + 14}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>Available Times</div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px'
                }}>
                  {['9:00 AM', '10:30 AM', '2:00 PM'].map((time, index) => (
                    <div key={time} style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      backgroundColor: index === 1 ? '#0d9488' : '#f3f4f6',
                      color: index === 1 ? 'white' : '#6b7280',
                      fontSize: '12px',
                      fontWeight: '500',
                      textAlign: 'center',
                      cursor: 'pointer',
                      animation: index === 1 ? 'pulse 2s infinite' : 'none'
                    }}>
                      {time}
                    </div>
                  ))}
                </div>
              </div>

              <button style={{
                width: '100%',
                height: '40px',
                backgroundColor: '#0d9488',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '500',
                cursor: 'pointer',
                animation: 'pulse 2s infinite'
              }}>
                Confirm Booking
              </button>
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <div style={baseStyle}>
            <div style={{
              width: '100%',
              maxWidth: '400px',
              animation: 'fadeInUp 1s ease-out'
            }}>
              {/* Dashboard Header */}
              <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '16px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    backgroundColor: '#0d9488',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>👤</div>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '18px' }}>Welcome, Sarah</div>
                    <div style={{ color: '#6b7280', fontSize: '14px' }}>Patient Dashboard</div>
                  </div>
                </div>
              </div>

              {/* Dashboard Cards */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px'
              }}>
                {[
                  { icon: '📅', title: 'Appointments', value: '3', color: '#0d9488' },
                  { icon: '💊', title: 'Prescriptions', value: '2', color: '#3b82f6' },
                  { icon: '📋', title: 'Records', value: '5', color: '#7c3aed' },
                  { icon: '💬', title: 'Messages', value: '1', color: '#f59e0b' }
                ].map((card, index) => (
                  <div key={card.title} style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    padding: '16px',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                    textAlign: 'center',
                    animation: `slideInUp 1s ease-out ${index * 0.1}s both`
                  }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>{card.icon}</div>
                    <div style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      color: card.color,
                      marginBottom: '4px'
                    }}>{card.value}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>{card.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'support':
        return (
          <div style={baseStyle}>
            <div style={{
              textAlign: 'center',
              animation: 'fadeInScale 1s ease-out'
            }}>
              <div style={{
                fontSize: '64px',
                marginBottom: '20px',
                animation: 'bounce 2s infinite'
              }}>🎧</div>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#0d9488',
                marginBottom: '12px'
              }}>24/7 Support</div>
              <div style={{
                fontSize: '16px',
                color: '#6b7280',
                marginBottom: '24px',
                maxWidth: '300px',
                margin: '0 auto 24px'
              }}>
                Our support team is always ready to help you with any questions or concerns.
              </div>
              <div style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'center'
              }}>
                <div style={{
                  padding: '12px 20px',
                  backgroundColor: '#0d9488',
                  color: 'white',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                  animation: 'pulse 2s infinite'
                }}>Live Chat</div>
                <div style={{
                  padding: '12px 20px',
                  backgroundColor: 'white',
                  color: '#0d9488',
                  border: '2px solid #0d9488',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>Call Us</div>
              </div>
            </div>
          </div>
        );

      default:
        return <div style={baseStyle}></div>;
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '800px',
        maxHeight: '90vh',
        overflow: 'hidden',
        position: 'relative',
        animation: 'modalSlideIn 0.3s ease-out'
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 24px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <h2 style={{
              fontSize: '24px',
              fontWeight: '700',
              color: '#111827',
              margin: 0,
              marginBottom: '4px'
            }}>
              PatientCare Demo
            </h2>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              See how easy healthcare can be
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: '#f3f4f6',
              color: '#6b7280',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e5e7eb';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
          >
            ×
          </button>
        </div>

        {/* Progress Bar */}
        <div style={{
          padding: '0 24px',
          marginTop: '16px'
        }}>
          <div style={{
            width: '100%',
            height: '4px',
            backgroundColor: '#e5e7eb',
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${((currentStep / demoSteps.length) * 100) + (progress / demoSteps.length)}%`,
              height: '100%',
              backgroundColor: '#0d9488',
              transition: 'width 0.1s ease'
            }} />
          </div>
        </div>

        {/* Content */}
        <div style={{
          padding: '24px',
          minHeight: '400px'
        }}>
          {/* Step Title */}
          <div style={{
            textAlign: 'center',
            marginBottom: '24px'
          }}>
            <h3 style={{
              fontSize: '28px',
              fontWeight: '700',
              color: '#111827',
              margin: 0,
              marginBottom: '8px'
            }}>
              {demoSteps[currentStep]?.title}
            </h3>
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              margin: 0
            }}>
              {demoSteps[currentStep]?.subtitle}
            </p>
          </div>

          {/* Animation */}
          {renderAnimation(demoSteps[currentStep]?.animation || 'welcome')}
        </div>

        {/* Controls */}
        <div style={{
          padding: '0 24px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {/* Step Indicators */}
          <div style={{
            display: 'flex',
            gap: '8px'
          }}>
            {demoSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => handleStepClick(index)}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: currentStep === index ? '#0d9488' : '#d1d5db',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              />
            ))}
          </div>

          {/* Play/Pause Button */}
          <button
            onClick={handlePlayPause}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              backgroundColor: isPlaying ? '#dc2626' : '#0d9488',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
          >
            {isPlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoModal;