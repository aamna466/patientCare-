import React, { useState, useRef, useEffect } from 'react';

interface DemoVideoProps {
  isOpen: boolean;
  onClose: () => void;
}

const DemoVideo: React.FC<DemoVideoProps> = ({ isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Simulated video duration (in seconds)
  const videoDuration = 90; // 1.5 minutes

  useEffect(() => {
    if (isOpen) {
      setCurrentTime(0);
      setDuration(videoDuration);
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [isOpen]);

  // Simulate video progress
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentTime < duration) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            setIsPlaying(false);
            return duration;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTime, duration]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getVideoFrame = () => {
    const progress = currentTime / duration;
    
    // Different frames based on progress
    if (progress < 0.15) {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '32px',
          fontWeight: '700'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🏥</div>
            <div>Welcome to PatientCare</div>
            <div style={{ fontSize: '18px', fontWeight: '400', marginTop: '8px' }}>
              Your Health, Simplified
            </div>
          </div>
        </div>
      );
    } else if (progress < 0.3) {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)',
            textAlign: 'center',
            maxWidth: '400px'
          }}>
            <h3 style={{ fontSize: '24px', marginBottom: '16px', color: '#111827' }}>
              Sign Up or Log In
            </h3>
            <div style={{
              width: '100%',
              height: '48px',
              backgroundColor: '#f3f4f6',
              borderRadius: '8px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px',
              color: '#6b7280'
            }}>
              patient@patientcare.bh
            </div>
            <button style={{
              width: '100%',
              height: '48px',
              backgroundColor: '#0d9488',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600'
            }}>
              Sign In
            </button>
          </div>
        </div>
      );
    } else if (progress < 0.5) {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          padding: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{ width: '100%', maxWidth: '500px' }}>
            <h3 style={{ fontSize: '24px', marginBottom: '24px', textAlign: 'center', color: '#111827' }}>
              Find Top Doctors
            </h3>
            {[
              { name: 'Dr. Ahmed Al-Khalifa', specialty: 'Cardiology', rating: '4.8', fee: '35 BHD' },
              { name: 'Dr. Fatima Al-Zahra', specialty: 'Pediatrics', rating: '4.9', fee: '30 BHD' },
              { name: 'Dr. Omar Al-Rashid', specialty: 'Dermatology', rating: '4.7', fee: '40 BHD' }
            ].map((doctor, index) => (
              <div key={index} style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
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
                }}>
                  👨‍⚕️
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>
                    {doctor.name}
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '14px' }}>
                    {doctor.specialty} • ⭐ {doctor.rating} • {doctor.fee}
                  </div>
                </div>
                <button style={{
                  padding: '8px 16px',
                  backgroundColor: '#0d9488',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  View Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    } else if (progress < 0.7) {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)',
            maxWidth: '400px',
            width: '100%'
          }}>
            <h3 style={{ fontSize: '24px', marginBottom: '24px', textAlign: 'center', color: '#111827' }}>
              Book Appointment
            </h3>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '12px' }}>
                Select Date & Time
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, 1fr)',
                gap: '8px',
                marginBottom: '16px'
              }}>
                {[15, 16, 17, 18, 19, 20, 21].map((day, index) => (
                  <div key={day} style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '8px',
                    backgroundColor: index === 2 ? '#0d9488' : '#f3f4f6',
                    color: index === 2 ? 'white' : '#6b7280',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    {day}
                  </div>
                ))}
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px'
              }}>
                {['9:00 AM', '10:30 AM', '2:00 PM'].map((time, index) => (
                  <div key={time} style={{
                    padding: '12px',
                    borderRadius: '8px',
                    backgroundColor: index === 1 ? '#0d9488' : '#f3f4f6',
                    color: index === 1 ? 'white' : '#6b7280',
                    fontSize: '14px',
                    fontWeight: '500',
                    textAlign: 'center'
                  }}>
                    {time}
                  </div>
                ))}
              </div>
            </div>
            <button style={{
              width: '100%',
              height: '48px',
              backgroundColor: '#0d9488',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600'
            }}>
              Confirm Booking
            </button>
          </div>
        </div>
      );
    } else if (progress < 0.85) {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          padding: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{ width: '100%', maxWidth: '500px' }}>
            <h3 style={{ fontSize: '24px', marginBottom: '24px', textAlign: 'center', color: '#111827' }}>
              Your Dashboard
            </h3>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              marginBottom: '20px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '20px'
              }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  backgroundColor: '#0d9488',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  👤
                </div>
                <div>
                  <div style={{ fontSize: '20px', fontWeight: '600', marginBottom: '4px' }}>
                    Welcome, Sarah
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '14px' }}>
                    Patient Dashboard
                  </div>
                </div>
              </div>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px'
            }}>
              {[
                { icon: '📅', title: 'Appointments', value: '3' },
                { icon: '💊', title: 'Prescriptions', value: '2' },
                { icon: '📋', title: 'Records', value: '5' },
                { icon: '💬', title: 'Messages', value: '1' }
              ].map((item) => (
                <div key={item.title} style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '32px', marginBottom: '12px' }}>{item.icon}</div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#0d9488', marginBottom: '4px' }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>{item.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ fontSize: '64px', marginBottom: '24px' }}>🎉</div>
            <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '16px' }}>
              Ready to Get Started?
            </div>
            <div style={{ fontSize: '18px', marginBottom: '32px', opacity: 0.9 }}>
              Join thousands of patients who trust PatientCare
            </div>
            <button style={{
              padding: '16px 32px',
              backgroundColor: 'white',
              color: '#0d9488',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}>
              Sign Up Now
            </button>
          </div>
        </div>
      );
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
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: '#000',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '900px',
        maxHeight: '90vh',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Video Container */}
        <div style={{
          position: 'relative',
          width: '100%',
          height: '500px',
          backgroundColor: '#000'
        }}>
          {/* Close Button */}
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              zIndex: 10,
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
            }}
          >
            ×
          </button>

          {/* Video Frame */}
          <div style={{
            width: '100%',
            height: '100%',
            position: 'relative'
          }}>
            {getVideoFrame()}
          </div>

          {/* Play/Pause Overlay */}
          {!isPlaying && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={handlePlayPause}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
              e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
              e.currentTarget.style.transform = 'translate(-50%, -50%) scale(1)';
            }}
            >
              <svg width="32" height="32" fill="white" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={{
          backgroundColor: '#1f2937',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          {/* Play/Pause Button */}
          <button
            onClick={handlePlayPause}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: '#0d9488',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px'
            }}
          >
            {isPlaying ? '⏸️' : '▶️'}
          </button>

          {/* Progress Bar */}
          <div style={{ flex: 1 }}>
            <div
              style={{
                width: '100%',
                height: '6px',
                backgroundColor: '#374151',
                borderRadius: '3px',
                cursor: 'pointer',
                position: 'relative'
              }}
              onClick={handleSeek}
            >
              <div style={{
                width: `${(currentTime / duration) * 100}%`,
                height: '100%',
                backgroundColor: '#0d9488',
                borderRadius: '3px',
                transition: 'width 0.1s ease'
              }} />
            </div>
          </div>

          {/* Time Display */}
          <div style={{
            color: 'white',
            fontSize: '14px',
            fontWeight: '500',
            minWidth: '80px'
          }}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemoVideo;