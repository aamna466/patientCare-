import React, { useState, useRef, useEffect } from 'react';

interface InteractiveVideoDemoProps {
  isOpen: boolean;
  onClose: () => void;
}

const InteractiveVideoDemo: React.FC<InteractiveVideoDemoProps> = ({ isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120); // 2 minutes demo
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [showNarration, setShowNarration] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState<HTMLAudioElement | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  const videoContainerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();

  // Video segments with realistic app interactions and narration
  const videoSegments = [
    { 
      start: 0, 
      end: 15, 
      title: "Welcome & Homepage", 
      scene: "homepage",
      narration: "Welcome to PatientCare, Bahrain's most trusted healthcare platform. Here you can see our clean, professional homepage with easy navigation and clear call-to-action buttons."
    },
    { 
      start: 15, 
      end: 30, 
      title: "User Registration", 
      scene: "signup",
      narration: "Creating an account is simple and secure. Just enter your name, email, and password. Our system validates your information in real-time for a smooth registration experience."
    },
    { 
      start: 30, 
      end: 50, 
      title: "Finding Doctors", 
      scene: "findDoctors",
      narration: "Search for doctors by specialty or name. Browse through our network of 200+ licensed specialists. Each doctor profile shows ratings, fees, and real-time availability."
    },
    { 
      start: 50, 
      end: 70, 
      title: "Doctor Profile & Booking", 
      scene: "booking",
      narration: "View detailed doctor profiles with qualifications and patient reviews. Select your preferred date and time slot, then confirm your appointment with just a few clicks."
    },
    { 
      start: 70, 
      end: 90, 
      title: "Patient Dashboard", 
      scene: "dashboard",
      narration: "Your personal dashboard gives you a complete overview of your health journey. Track appointments, view prescriptions, access medical records, and manage your healthcare all in one place."
    },
    { 
      start: 90, 
      end: 110, 
      title: "Appointment Management", 
      scene: "appointments",
      narration: "Easily manage all your appointments in one place. View upcoming visits, check past appointment history, and see real-time status updates from your healthcare providers."
    },
    { 
      start: 110, 
      end: 120, 
      title: "Support & Features", 
      scene: "support",
      narration: "Our 24/7 support team is always ready to help. Contact us via live chat or phone in both Arabic and English. Thank you for choosing PatientCare for your healthcare needs!"
    }
  ];

  // Auto-hide controls after 3 seconds of inactivity
  const resetControlsTimeout = () => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  // Simulate video playback
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentTime < duration) {
      setIsBuffering(false);
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= duration) {
            setIsPlaying(false);
            return duration;
          }
          return prev + 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTime, duration]);

  // Initialize background music
  useEffect(() => {
    // Create a simple background music using Web Audio API
    const createBackgroundMusic = () => {
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Soft, pleasant background tone
        oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // A3 note
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.05, audioContext.currentTime); // Very low volume
        
        return { oscillator, gainNode, audioContext };
      } catch (error) {
        console.log('Web Audio API not supported');
        return null;
      }
    };

    if (isOpen && !backgroundMusic) {
      const music = createBackgroundMusic();
      if (music) {
        setBackgroundMusic(music as any);
      }
    }
  }, [isOpen, backgroundMusic]);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentTime(0);
      setIsPlaying(false);
      setIsFullscreen(false);
      setIsMusicPlaying(false);
      resetControlsTimeout();
    } else {
      // Stop music when closing
      if (backgroundMusic && isMusicPlaying) {
        try {
          (backgroundMusic as any).oscillator.stop();
          setIsMusicPlaying(false);
        } catch (error) {
          // Music already stopped
        }
      }
    }
  }, [isOpen, backgroundMusic, isMusicPlaying]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.code) {
        case 'Space':
          e.preventDefault();
          handlePlayPause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handleRewind();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleSkipForward();
          break;
        case 'KeyF':
          e.preventDefault();
          handleFullscreen();
          break;
        case 'KeyM':
          e.preventDefault();
          handleMute();
          break;
        case 'Escape':
          if (isFullscreen) {
            setIsFullscreen(false);
          } else {
            onClose();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [isOpen, isPlaying, isFullscreen]);

  const playStartSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Happy start sound (C major chord)
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      // Sound not supported
    }
  };

  const handlePlayPause = () => {
    if (!isPlaying) {
      playStartSound();
    }
    setIsPlaying(!isPlaying);
    resetControlsTimeout();
  };

  const handleRewind = () => {
    setCurrentTime(Math.max(0, currentTime - 5));
    resetControlsTimeout();
  };

  const handleSkipForward = () => {
    setCurrentTime(Math.min(duration, currentTime + 5));
    resetControlsTimeout();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    setCurrentTime(Math.max(0, Math.min(duration, newTime)));
    setIsBuffering(true);
    setTimeout(() => setIsBuffering(false), 500);
    resetControlsTimeout();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    resetControlsTimeout();
  };

  const handleMute = () => {
    setIsMuted(!isMuted);
    resetControlsTimeout();
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    resetControlsTimeout();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentSegment = () => {
    return videoSegments.find(segment => 
      currentTime >= segment.start && currentTime < segment.end
    ) || videoSegments[0];
  };

  const getBubbleText = () => {
    const segment = getCurrentSegment();
    const progress = (currentTime - segment.start) / (segment.end - segment.start);
    
    // Return bubbly, fun descriptions for each action
    switch (segment.scene) {
      case 'homepage':
        if (progress < 0.2) return { text: "Welcome to PatientCare! 🏥", position: 'center-top' };
        if (progress < 0.4) return { text: "Look at this beautiful design! ✨", position: 'right' };
        if (progress < 0.6) return { text: "Click 'Get Started' to begin! 👆", position: 'center' };
        if (progress < 0.8) return { text: "Or watch this demo first! 🎬", position: 'center' };
        return { text: "Trusted by thousands in Bahrain! 🇧🇭", position: 'bottom' };
        
      case 'signup':
        if (progress < 0.2) return { text: "Time to create your account! 🎉", position: 'center-top' };
        if (progress < 0.4) return { text: "Type your name here... ✍️", position: 'right' };
        if (progress < 0.6) return { text: "Add your email address 📧", position: 'right' };
        if (progress < 0.8) return { text: "Create a secure password 🔐", position: 'right' };
        return { text: "Account created! Welcome aboard! 🚀", position: 'center' };
        
      case 'findDoctors':
        if (progress < 0.2) return { text: "Let's find you a doctor! 👨‍⚕️", position: 'center-top' };
        if (progress < 0.4) return { text: "Search for 'Cardiology' 🔍", position: 'top' };
        if (progress < 0.6) return { text: "Amazing doctors appear! ⭐", position: 'center' };
        if (progress < 0.8) return { text: "Check their ratings & fees 💰", position: 'left' };
        return { text: "Click to see their profile! 👆", position: 'right' };
        
      case 'booking':
        if (progress < 0.2) return { text: "Meet Dr. Ahmed! Top rated! 🌟", position: 'center-top' };
        if (progress < 0.4) return { text: "Pick your perfect date 📅", position: 'center' };
        if (progress < 0.6) return { text: "Choose a convenient time ⏰", position: 'center' };
        if (progress < 0.8) return { text: "Almost there... 🎯", position: 'center' };
        return { text: "Booked! See you soon! 🎊", position: 'center' };
        
      case 'dashboard':
        if (progress < 0.2) return { text: "Welcome to your dashboard! 🏠", position: 'center-top' };
        if (progress < 0.4) return { text: "All your health info here! 📊", position: 'center' };
        if (progress < 0.6) return { text: "Appointments, records & more! 📋", position: 'left' };
        if (progress < 0.8) return { text: "Everything organized for you! 🗂️", position: 'right' };
        return { text: "Your health journey starts here! 💪", position: 'center' };
        
      case 'appointments':
        if (progress < 0.3) return { text: "Manage all appointments here! 📅", position: 'center-top' };
        if (progress < 0.6) return { text: "Upcoming visits highlighted! 🔥", position: 'center' };
        if (progress < 0.8) return { text: "Past appointments saved! 📚", position: 'left' };
        return { text: "Never miss an appointment! ⏰", position: 'center' };
        
      case 'support':
        if (progress < 0.3) return { text: "Need help? We're here 24/7! 🎧", position: 'center-top' };
        if (progress < 0.6) return { text: "Live chat or call us! 📞", position: 'center' };
        if (progress < 0.8) return { text: "Arabic & English support! 🌍", position: 'center' };
        return { text: "Thanks for choosing PatientCare! 💙", position: 'center' };
        
      default:
        return { text: "Discover PatientCare! 🌟", position: 'center' };
    }
  };

  const getCurrentNarration = () => {
    const segment = getCurrentSegment();
    const progress = (currentTime - segment.start) / (segment.end - segment.start);
    
    // Dynamic narration based on progress within each segment
    switch (segment.scene) {
      case 'homepage':
        if (progress < 0.3) return "Welcome to PatientCare, Bahrain's most trusted healthcare platform.";
        if (progress < 0.6) return "Notice our clean, professional design with easy navigation and clear branding.";
        if (progress < 0.9) return "The 'Get Started' and 'Watch Demo' buttons make it easy for new users to begin.";
        return "Our homepage builds trust with certifications and patient testimonials.";
        
      case 'signup':
        if (progress < 0.2) return "Creating an account is simple and secure with our streamlined registration form.";
        if (progress < 0.4) return "Watch as we fill in the name field - the system provides real-time validation.";
        if (progress < 0.6) return "Next, we enter the email address with automatic format checking.";
        if (progress < 0.8) return "The password field ensures security with strength indicators.";
        return "Account created successfully! Users are immediately ready to start using PatientCare.";
        
      case 'findDoctors':
        if (progress < 0.2) return "Our doctor search makes it easy to find the right healthcare professional.";
        if (progress < 0.4) return "Search by specialty - here we're looking for cardiology specialists.";
        if (progress < 0.6) return "Each doctor card shows key information: ratings, fees, and availability.";
        if (progress < 0.8) return "Real-time availability status helps patients book immediately.";
        return "Click 'View Profile' to see detailed information about any doctor.";
        
      case 'booking':
        if (progress < 0.2) return "Doctor profiles show comprehensive information including qualifications and reviews.";
        if (progress < 0.4) return "The booking calendar displays available dates clearly and intuitively.";
        if (progress < 0.6) return "Select your preferred date - available slots are highlighted in green.";
        if (progress < 0.8) return "Choose from available time slots that fit your schedule.";
        return "Confirm your booking - it's that simple! You'll receive instant confirmation.";
        
      case 'dashboard':
        if (progress < 0.2) return "Your personal dashboard provides a complete overview of your healthcare journey.";
        if (progress < 0.4) return "Quick access cards show appointments, prescriptions, records, and messages.";
        if (progress < 0.6) return "Each section displays real-time counts and status updates.";
        if (progress < 0.8) return "The dashboard adapts to show the most relevant information for each user.";
        return "Recent activity keeps you informed about all your healthcare interactions.";
        
      case 'appointments':
        if (progress < 0.3) return "The appointments section shows all your scheduled and past visits.";
        if (progress < 0.6) return "Upcoming appointments are highlighted with confirmation status and details.";
        if (progress < 0.8) return "Past appointments provide a complete history of your healthcare visits.";
        return "Easy-to-read status indicators keep you informed about each appointment.";
        
      case 'support':
        if (progress < 0.4) return "Our 24/7 support team is always ready to help with any questions.";
        if (progress < 0.7) return "Contact us via live chat or phone in both Arabic and English.";
        if (progress < 0.9) return "PatientCare is committed to providing excellent customer service.";
        return "Thank you for choosing PatientCare for your healthcare needs!";
        
      default:
        return segment.narration;
    }
  };

  const renderVideoFrame = () => {
    const segment = getCurrentSegment();
    const progress = (currentTime - segment.start) / (segment.end - segment.start);

    // Simulate realistic app interactions based on current segment
    switch (segment.scene) {
      case 'homepage':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Simulated Browser Frame */}
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              right: '10px',
              height: '30px',
              backgroundColor: '#f1f5f9',
              borderRadius: '8px 8px 0 0',
              display: 'flex',
              alignItems: 'center',
              padding: '0 12px',
              fontSize: '12px',
              color: '#64748b'
            }}>
              <div style={{ display: 'flex', gap: '6px', marginRight: '12px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></div>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></div>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></div>
              </div>
              <div style={{ flex: 1, backgroundColor: 'white', borderRadius: '4px', padding: '2px 8px' }}>
                patientcare.bh
              </div>
            </div>

            {/* Simulated App Content */}
            <div style={{
              position: 'absolute',
              top: '50px',
              left: '10px',
              right: '10px',
              bottom: '10px',
              backgroundColor: 'white',
              borderRadius: '0 0 8px 8px',
              overflow: 'hidden'
            }}>
              {/* Header */}
              <div style={{
                height: '60px',
                backgroundColor: 'white',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                padding: '0 20px',
                justifyContent: 'space-between'
              }}>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#0d9488'
                }}>PatientCare</div>
                <div style={{ display: 'flex', gap: '16px', fontSize: '14px' }}>
                  <span style={{ color: '#64748b' }}>Find Doctors</span>
                  <span style={{ color: '#64748b' }}>About</span>
                  <span style={{ 
                    backgroundColor: '#0d9488', 
                    color: 'white', 
                    padding: '6px 12px', 
                    borderRadius: '6px',
                    transform: progress > 0.7 ? 'scale(1.05)' : 'scale(1)',
                    transition: 'transform 0.3s ease'
                  }}>Sign Up</span>
                </div>
              </div>

              {/* Hero Section */}
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
              }}>
                <h1 style={{
                  fontSize: '32px',
                  fontWeight: '800',
                  color: '#111827',
                  marginBottom: '16px',
                  opacity: progress > 0.2 ? 1 : 0,
                  transform: progress > 0.2 ? 'translateY(0)' : 'translateY(20px)',
                  transition: 'all 0.5s ease'
                }}>
                  Your Health, <span style={{ color: '#0d9488' }}>Simplified</span>
                </h1>
                <p style={{
                  fontSize: '16px',
                  color: '#6b7280',
                  marginBottom: '24px',
                  opacity: progress > 0.4 ? 1 : 0,
                  transition: 'opacity 0.5s ease'
                }}>
                  Connect with Bahrain's top healthcare professionals
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button style={{
                    padding: '12px 24px',
                    backgroundColor: '#0d9488',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    transform: progress > 0.6 ? 'scale(1.05)' : 'scale(1)',
                    transition: 'transform 0.3s ease'
                  }}>
                    Get Started Free
                  </button>
                  <button style={{
                    padding: '12px 24px',
                    backgroundColor: 'white',
                    color: '#374151',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '500',
                    transform: progress > 0.8 ? 'scale(1.05)' : 'scale(1)',
                    transition: 'transform 0.3s ease'
                  }}>
                    ▶️ Watch Demo
                  </button>
                </div>
              </div>

              {/* Animated cursor */}
              {progress > 0.9 && (
                <div style={{
                  position: 'absolute',
                  top: `${200 + Math.sin(currentTime * 2) * 10}px`,
                  left: `${300 + Math.cos(currentTime * 2) * 20}px`,
                  width: '16px',
                  height: '16px',
                  background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'%23000\'%3E%3Cpath d=\'M7.4 2.5l8.7 8.7-2.1 2.1L7.4 6.7V2.5z\'/%3E%3C/svg%3E")',
                  pointerEvents: 'none',
                  zIndex: 1000,
                  animation: 'cursor-blink 1s infinite'
                }} />
              )}
            </div>
          </div>
        );

      case 'signup':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <div style={{
              width: '400px',
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '32px',
              boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)',
              transform: progress > 0.1 ? 'scale(1)' : 'scale(0.9)',
              opacity: progress > 0.1 ? 1 : 0,
              transition: 'all 0.5s ease'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                textAlign: 'center',
                marginBottom: '24px',
                color: '#111827'
              }}>Create Your Account</h2>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px', display: 'block' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  style={{
                    width: '100%',
                    height: '44px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '0 12px',
                    fontSize: '14px',
                    backgroundColor: progress > 0.3 ? '#f9fafb' : 'white',
                    transition: 'background-color 0.3s ease'
                  }}
                  placeholder={progress > 0.3 ? "Sarah Al-Khalifa" : "Enter your full name"}
                  readOnly
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px', display: 'block' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  style={{
                    width: '100%',
                    height: '44px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '0 12px',
                    fontSize: '14px',
                    backgroundColor: progress > 0.5 ? '#f9fafb' : 'white',
                    transition: 'background-color 0.3s ease'
                  }}
                  placeholder={progress > 0.5 ? "sarah@email.com" : "Enter your email"}
                  readOnly
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '6px', display: 'block' }}>
                  Password
                </label>
                <input
                  type="password"
                  style={{
                    width: '100%',
                    height: '44px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '0 12px',
                    fontSize: '14px',
                    backgroundColor: progress > 0.7 ? '#f9fafb' : 'white',
                    transition: 'background-color 0.3s ease'
                  }}
                  placeholder={progress > 0.7 ? "••••••••" : "Create a password"}
                  readOnly
                />
              </div>

              <button style={{
                width: '100%',
                height: '44px',
                backgroundColor: progress > 0.8 ? '#0d9488' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: progress > 0.8 ? 'pointer' : 'not-allowed',
                transform: progress > 0.9 ? 'scale(1.02)' : 'scale(1)',
                transition: 'all 0.3s ease'
              }}>
                {progress > 0.9 ? '✓ Account Created!' : 'Create Account'}
              </button>
            </div>

            {/* Typing animation cursor */}
            {progress > 0.2 && progress < 0.8 && (
              <div style={{
                position: 'absolute',
                top: `${200 + (progress > 0.3 ? 60 : 0) + (progress > 0.5 ? 60 : 0) + (progress > 0.7 ? 60 : 0)}px`,
                left: `${320 + Math.sin(currentTime * 10) * 2}px`,
                width: '2px',
                height: '20px',
                backgroundColor: '#0d9488',
                animation: 'blink 1s infinite'
              }} />
            )}
          </div>
        );

      case 'findDoctors':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#f8fafc',
            padding: '20px',
            overflow: 'hidden'
          }}>
            {/* Search Header */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '20px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              transform: progress > 0.1 ? 'translateY(0)' : 'translateY(-20px)',
              opacity: progress > 0.1 ? 1 : 0,
              transition: 'all 0.5s ease'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                marginBottom: '16px',
                color: '#111827'
              }}>Find Doctors</h2>
              <div style={{
                display: 'flex',
                gap: '12px',
                alignItems: 'center'
              }}>
                <input
                  type="text"
                  style={{
                    flex: 1,
                    height: '44px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    padding: '0 12px',
                    fontSize: '14px',
                    backgroundColor: progress > 0.3 ? '#f0f9ff' : 'white',
                    borderColor: progress > 0.3 ? '#0d9488' : '#d1d5db'
                  }}
                  placeholder={progress > 0.3 ? "Cardiology" : "Search by specialty or doctor name"}
                  readOnly
                />
                <button style={{
                  height: '44px',
                  padding: '0 20px',
                  backgroundColor: '#0d9488',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  Search
                </button>
              </div>
            </div>

            {/* Doctor Cards */}
            <div style={{
              display: 'grid',
              gap: '16px',
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              {[
                { name: 'Dr. Ahmed Al-Khalifa', specialty: 'Cardiology', rating: '4.8', fee: '35 BHD', available: true },
                { name: 'Dr. Fatima Al-Zahra', specialty: 'Pediatrics', rating: '4.9', fee: '30 BHD', available: true },
                { name: 'Dr. Omar Al-Rashid', specialty: 'Dermatology', rating: '4.7', fee: '40 BHD', available: false }
              ].map((doctor, index) => (
                <div
                  key={index}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    transform: progress > (0.4 + index * 0.2) ? 'translateX(0)' : 'translateX(-50px)',
                    opacity: progress > (0.4 + index * 0.2) ? 1 : 0,
                    transition: 'all 0.5s ease',
                    border: index === 0 && progress > 0.8 ? '2px solid #0d9488' : '1px solid transparent',
                    cursor: index === 0 && progress > 0.8 ? 'pointer' : 'default'
                  }}
                >
                  <div style={{
                    width: '60px',
                    height: '60px',
                    backgroundColor: '#0d9488',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px'
                  }}>
                    👨‍⚕️
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      marginBottom: '4px',
                      color: '#111827'
                    }}>{doctor.name}</h3>
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginBottom: '8px'
                    }}>{doctor.specialty}</p>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '14px',
                      color: '#6b7280'
                    }}>
                      <span>⭐ {doctor.rating}</span>
                      <span>•</span>
                      <span>{doctor.fee}</span>
                      <span>•</span>
                      <span style={{
                        color: doctor.available ? '#10b981' : '#ef4444'
                      }}>
                        {doctor.available ? 'Available' : 'Busy'}
                      </span>
                    </div>
                  </div>
                  <button style={{
                    padding: '8px 16px',
                    backgroundColor: index === 0 && progress > 0.8 ? '#0d9488' : '#f3f4f6',
                    color: index === 0 && progress > 0.8 ? 'white' : '#6b7280',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '500',
                    transform: index === 0 && progress > 0.9 ? 'scale(1.05)' : 'scale(1)',
                    transition: 'all 0.3s ease'
                  }}>
                    {index === 0 && progress > 0.8 ? 'View Profile' : 'View'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'booking':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}>
            <div style={{
              width: '100%',
              maxWidth: '500px',
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '32px',
              boxShadow: '0 20px 25px rgba(0, 0, 0, 0.1)',
              transform: progress > 0.1 ? 'scale(1)' : 'scale(0.95)',
              opacity: progress > 0.1 ? 1 : 0,
              transition: 'all 0.5s ease'
            }}>
              {/* Doctor Info */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                marginBottom: '24px',
                padding: '16px',
                backgroundColor: '#f0f9ff',
                borderRadius: '12px'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  backgroundColor: '#0d9488',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  👨‍⚕️
                </div>
                <div>
                  <h3 style={{
                    fontSize: '20px',
                    fontWeight: '700',
                    marginBottom: '4px',
                    color: '#111827'
                  }}>Dr. Ahmed Al-Khalifa</h3>
                  <p style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>Cardiology • ⭐ 4.8 • 35 BHD</p>
                </div>
              </div>

              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                marginBottom: '24px',
                color: '#111827'
              }}>Book Appointment</h2>

              {/* Date Selection */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px',
                  display: 'block'
                }}>Select Date</label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, 1fr)',
                  gap: '8px'
                }}>
                  {[15, 16, 17, 18, 19, 20, 21].map((day, index) => (
                    <button
                      key={day}
                      style={{
                        height: '44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '14px',
                        fontWeight: '500',
                        backgroundColor: index === 2 && progress > 0.4 ? '#0d9488' : '#f3f4f6',
                        color: index === 2 && progress > 0.4 ? 'white' : '#6b7280',
                        cursor: 'pointer',
                        transform: index === 2 && progress > 0.4 ? 'scale(1.05)' : 'scale(1)',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Selection */}
              <div style={{ marginBottom: '32px' }}>
                <label style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '12px',
                  display: 'block'
                }}>Available Times</label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px'
                }}>
                  {['9:00 AM', '10:30 AM', '2:00 PM'].map((time, index) => (
                    <button
                      key={time}
                      style={{
                        height: '44px',
                        borderRadius: '8px',
                        border: 'none',
                        fontSize: '14px',
                        fontWeight: '500',
                        backgroundColor: index === 1 && progress > 0.6 ? '#0d9488' : '#f3f4f6',
                        color: index === 1 && progress > 0.6 ? 'white' : '#6b7280',
                        cursor: 'pointer',
                        transform: index === 1 && progress > 0.6 ? 'scale(1.05)' : 'scale(1)',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Confirm Button */}
              <button style={{
                width: '100%',
                height: '48px',
                backgroundColor: progress > 0.8 ? '#0d9488' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: progress > 0.8 ? 'pointer' : 'not-allowed',
                transform: progress > 0.9 ? 'scale(1.02)' : 'scale(1)',
                transition: 'all 0.3s ease'
              }}>
                {progress > 0.9 ? '✓ Appointment Booked!' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#f8fafc',
            padding: '20px',
            overflow: 'hidden'
          }}>
            {/* Dashboard Header */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              marginBottom: '20px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              transform: progress > 0.1 ? 'translateY(0)' : 'translateY(-20px)',
              opacity: progress > 0.1 ? 1 : 0,
              transition: 'all 0.5s ease'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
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
                  <h2 style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    marginBottom: '4px',
                    color: '#111827'
                  }}>Welcome back, Sarah!</h2>
                  <p style={{
                    fontSize: '14px',
                    color: '#6b7280'
                  }}>Patient Dashboard</p>
                </div>
              </div>
            </div>

            {/* Dashboard Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '16px',
              marginBottom: '20px'
            }}>
              {[
                { icon: '📅', title: 'Appointments', value: '3', color: '#0d9488', desc: 'Upcoming' },
                { icon: '💊', title: 'Prescriptions', value: '2', color: '#3b82f6', desc: 'Active' },
                { icon: '📋', title: 'Records', value: '5', color: '#7c3aed', desc: 'Medical' },
                { icon: '💬', title: 'Messages', value: '1', color: '#f59e0b', desc: 'New' }
              ].map((card, index) => (
                <div
                  key={card.title}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '20px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    textAlign: 'center',
                    transform: progress > (0.3 + index * 0.1) ? 'scale(1)' : 'scale(0.9)',
                    opacity: progress > (0.3 + index * 0.1) ? 1 : 0,
                    transition: 'all 0.5s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    if (progress > (0.3 + index * 0.1)) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (progress > (0.3 + index * 0.1)) {
                      e.currentTarget.style.transform = 'scale(1)';
                    }
                  }}
                >
                  <div style={{
                    fontSize: '32px',
                    marginBottom: '12px'
                  }}>{card.icon}</div>
                  <div style={{
                    fontSize: '28px',
                    fontWeight: '800',
                    color: card.color,
                    marginBottom: '4px'
                  }}>{card.value}</div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '2px'
                  }}>{card.title}</div>
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>{card.desc}</div>
                </div>
              ))}
            </div>

            {/* Recent Activity */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              transform: progress > 0.7 ? 'translateY(0)' : 'translateY(20px)',
              opacity: progress > 0.7 ? 1 : 0,
              transition: 'all 0.5s ease'
            }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                marginBottom: '16px',
                color: '#111827'
              }}>Recent Activity</h3>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                backgroundColor: '#f0f9ff',
                borderRadius: '8px'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  backgroundColor: '#10b981',
                  borderRadius: '50%'
                }}></div>
                <span style={{ fontSize: '14px', color: '#374151' }}>
                  Appointment booked with Dr. Ahmed Al-Khalifa
                </span>
                <span style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  marginLeft: 'auto'
                }}>Just now</span>
              </div>
            </div>
          </div>
        );

      case 'appointments':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#f8fafc',
            padding: '20px'
          }}>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              height: '100%',
              overflow: 'hidden'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                marginBottom: '20px',
                color: '#111827'
              }}>Your Appointments</h2>

              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px'
              }}>
                {/* Upcoming Appointment */}
                <div style={{
                  padding: '20px',
                  border: '2px solid #10b981',
                  borderRadius: '12px',
                  backgroundColor: '#f0fdf4',
                  transform: progress > 0.2 ? 'translateX(0)' : 'translateX(-50px)',
                  opacity: progress > 0.2 ? 1 : 0,
                  transition: 'all 0.5s ease'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '12px'
                  }}>
                    <h3 style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      color: '#111827'
                    }}>Dr. Ahmed Al-Khalifa</h3>
                    <span style={{
                      padding: '4px 12px',
                      backgroundColor: '#10b981',
                      color: 'white',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500'
                    }}>Confirmed</span>
                  </div>
                  <p style={{
                    fontSize: '14px',
                    color: '#6b7280',
                    marginBottom: '8px'
                  }}>Cardiology Consultation</p>
                  <div style={{
                    display: 'flex',
                    gap: '16px',
                    fontSize: '14px',
                    color: '#374151'
                  }}>
                    <span>📅 Dec 17, 2024</span>
                    <span>🕐 10:30 AM</span>
                    <span>💰 35 BHD</span>
                  </div>
                </div>

                {/* Past Appointments */}
                {[
                  { doctor: 'Dr. Fatima Al-Zahra', specialty: 'Pediatrics', date: 'Dec 10, 2024', status: 'Completed' },
                  { doctor: 'Dr. Omar Al-Rashid', specialty: 'Dermatology', date: 'Nov 28, 2024', status: 'Completed' }
                ].map((apt, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      backgroundColor: 'white',
                      transform: progress > (0.4 + index * 0.2) ? 'translateX(0)' : 'translateX(-30px)',
                      opacity: progress > (0.4 + index * 0.2) ? 1 : 0,
                      transition: 'all 0.5s ease'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <h4 style={{
                        fontSize: '16px',
                        fontWeight: '600',
                        color: '#111827'
                      }}>{apt.doctor}</h4>
                      <span style={{
                        padding: '2px 8px',
                        backgroundColor: '#f3f4f6',
                        color: '#6b7280',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}>{apt.status}</span>
                    </div>
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      marginBottom: '4px'
                    }}>{apt.specialty}</p>
                    <p style={{
                      fontSize: '14px',
                      color: '#374151'
                    }}>📅 {apt.date}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'support':
        return (
          <div style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            textAlign: 'center',
            padding: '40px'
          }}>
            <div style={{
              transform: progress > 0.2 ? 'scale(1)' : 'scale(0.9)',
              opacity: progress > 0.2 ? 1 : 0,
              transition: 'all 0.5s ease'
            }}>
              <div style={{
                fontSize: '64px',
                marginBottom: '24px',
                animation: 'bounce 2s infinite'
              }}>🎧</div>
              <h2 style={{
                fontSize: '32px',
                fontWeight: '700',
                marginBottom: '16px'
              }}>24/7 Support</h2>
              <p style={{
                fontSize: '18px',
                marginBottom: '32px',
                opacity: 0.9,
                maxWidth: '400px'
              }}>
                Our support team is always ready to help you with any questions about PatientCare.
              </p>
              <div style={{
                display: 'flex',
                gap: '16px',
                justifyContent: 'center',
                flexWrap: 'wrap'
              }}>
                <button style={{
                  padding: '12px 24px',
                  backgroundColor: 'white',
                  color: '#0d9488',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transform: progress > 0.6 ? 'scale(1.05)' : 'scale(1)',
                  transition: 'transform 0.3s ease'
                }}>
                  💬 Live Chat
                </button>
                <button style={{
                  padding: '12px 24px',
                  backgroundColor: 'transparent',
                  color: 'white',
                  border: '2px solid white',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transform: progress > 0.8 ? 'scale(1.05)' : 'scale(1)',
                  transition: 'transform 0.3s ease'
                }}>
                  📞 Call Us
                </button>
              </div>
              
              {progress > 0.9 && (
                <div style={{
                  marginTop: '32px',
                  fontSize: '20px',
                  fontWeight: '600',
                  animation: 'fadeIn 1s ease-in'
                }}>
                  Thank you for watching! 🎉
                </div>
              )}
            </div>
          </div>
        );

      default:
        return <div style={{ width: '100%', height: '100%', backgroundColor: '#f8fafc' }}></div>;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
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
        padding: isFullscreen ? '0' : '20px'
      }}
      onMouseMove={resetControlsTimeout}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={videoContainerRef}
        className={`video-player-with-music ${isMusicPlaying ? 'music-active' : ''}`}
        style={{
          position: 'relative',
          width: isFullscreen ? '100vw' : '100%',
          height: isFullscreen ? '100vh' : '80vh',
          maxWidth: isFullscreen ? 'none' : '1200px',
          backgroundColor: '#000',
          borderRadius: isFullscreen ? '0' : '12px',
          overflow: 'hidden',
          cursor: showControls ? 'default' : 'none'
        }}
      >
        {/* Video Content */}
        <div style={{
          width: '100%',
          height: '100%',
          position: 'relative'
        }}>
          {renderVideoFrame()}
          
          {/* Bubbly Animated Text Overlays */}
          {isPlaying && showNarration && (() => {
            const bubbleData = getBubbleText();
            const getPositionStyle = (position: string) => {
              switch (position) {
                case 'center-top':
                  return { top: '15%', left: '50%', transform: 'translateX(-50%)' };
                case 'center':
                  return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
                case 'center-bottom':
                  return { bottom: '15%', left: '50%', transform: 'translateX(-50%)' };
                case 'left':
                  return { top: '40%', left: '10%' };
                case 'right':
                  return { top: '40%', right: '10%' };
                case 'top':
                  return { top: '10%', left: '50%', transform: 'translateX(-50%)' };
                case 'bottom':
                  return { bottom: '10%', left: '50%', transform: 'translateX(-50%)' };
                default:
                  return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
              }
            };

            return (
              <div
                key={`${getCurrentSegment().scene}-${Math.floor((currentTime - getCurrentSegment().start) / 3)}`}
                className="bubble-text"
                style={{
                  position: 'absolute',
                  ...getPositionStyle(bubbleData.position),
                  background: 'linear-gradient(135deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #feca57)',
                  backgroundSize: '300% 300%',
                  animation: 'bubbleGradient 3s ease infinite, bubbleBounce 0.6s ease-out, bubbleFloat 4s ease-in-out infinite',
                  color: 'white',
                  padding: '12px 20px',
                  borderRadius: '25px',
                  fontSize: '18px',
                  fontWeight: '700',
                  textAlign: 'center',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 3px rgba(255, 255, 255, 0.3)',
                  border: '2px solid rgba(255, 255, 255, 0.5)',
                  backdropFilter: 'blur(10px)',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
                  maxWidth: '300px',
                  zIndex: 1000,
                  cursor: 'default',
                  userSelect: 'none'
                }}
              >
                {bubbleData.text}
                
                {/* Sparkle effects */}
                <div style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  width: '10px',
                  height: '10px',
                  background: 'radial-gradient(circle, #fff, transparent)',
                  borderRadius: '50%',
                  animation: 'sparkle 2s ease-in-out infinite'
                }}></div>
                <div style={{
                  position: 'absolute',
                  bottom: '-3px',
                  left: '20%',
                  width: '6px',
                  height: '6px',
                  background: 'radial-gradient(circle, #fff, transparent)',
                  borderRadius: '50%',
                  animation: 'sparkle 2s ease-in-out infinite 0.5s'
                }}></div>
                <div style={{
                  position: 'absolute',
                  top: '10%',
                  left: '-3px',
                  width: '8px',
                  height: '8px',
                  background: 'radial-gradient(circle, #fff, transparent)',
                  borderRadius: '50%',
                  animation: 'sparkle 2s ease-in-out infinite 1s'
                }}></div>
              </div>
            );
          })()}
          
          {/* Buffering Indicator */}
          {isBuffering && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              fontSize: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div style={{
                width: '20px',
                height: '20px',
                border: '2px solid rgba(255,255,255,0.3)',
                borderTop: '2px solid white',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              Buffering...
            </div>
          )}

          {/* Play/Pause Overlay */}
          {!isPlaying && !isBuffering && (
            <div
              style={{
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
                transition: 'all 0.2s',
                opacity: showControls ? 1 : 0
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

          {/* Video Controls */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
              padding: '20px',
              opacity: showControls ? 1 : 0,
              transition: 'opacity 0.3s ease'
            }}
          >
            {/* Progress Bar */}
            <div
              ref={progressBarRef}
              style={{
                width: '100%',
                height: '6px',
                backgroundColor: 'rgba(255,255,255,0.3)',
                borderRadius: '3px',
                cursor: 'pointer',
                marginBottom: '16px',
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
              
              {/* Segment Markers */}
              {videoSegments.map((segment, index) => (
                <div
                  key={index}
                  style={{
                    position: 'absolute',
                    left: `${(segment.start / duration) * 100}%`,
                    top: '-2px',
                    width: '2px',
                    height: '10px',
                    backgroundColor: 'rgba(255,255,255,0.6)',
                    borderRadius: '1px'
                  }}
                />
              ))}
            </div>

            {/* Control Buttons */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              color: 'white'
            }}>
              {/* Play/Pause */}
              <button
                onClick={handlePlayPause}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                  {isPlaying ? (
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                  ) : (
                    <path d="M8 5v14l11-7z"/>
                  )}
                </svg>
              </button>

              {/* Rewind */}
              <button
                onClick={handleRewind}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
                </svg>
                5s
              </button>

              {/* Skip Forward */}
              <button
                onClick={handleSkipForward}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4 13c0 4.42 3.58 8 8 8s8-3.58 8-8h-2c0 3.31-2.69 6-6 6s-6-2.69-6-6 2.69-6 6-6v4l5-5-5-5v4c-4.42 0-8 3.58-8 8z"/>
                </svg>
                5s
              </button>

              {/* Time Display */}
              <div style={{
                fontSize: '14px',
                fontWeight: '500',
                minWidth: '100px'
              }}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </div>

              {/* Current Segment */}
              <div style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.8)',
                flex: 1,
                textAlign: 'center'
              }}>
                {getCurrentSegment().title}
              </div>

              {/* Volume Control */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <button
                  onClick={handleMute}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                    {isMuted || volume === 0 ? (
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                    ) : (
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                    )}
                  </svg>
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  style={{
                    width: '60px',
                    height: '4px',
                    background: `linear-gradient(to right, #0d9488 0%, #0d9488 ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.3) ${(isMuted ? 0 : volume) * 100}%, rgba(255,255,255,0.3) 100%)`,
                    borderRadius: '2px',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                />
              </div>

              {/* Bubble Text Toggle */}
              <button
                onClick={() => {
                  setShowNarration(!showNarration);
                  resetControlsTimeout();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: showNarration ? '#ff6b6b' : 'rgba(255,255,255,0.6)',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title={showNarration ? 'Hide bubble text' : 'Show bubble text'}
              >
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c1.1 0 2-.9 2-2 0-.55-.22-1.05-.59-1.41-.36-.36-.86-.59-1.41-.59H12c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8c0 .55.45 1 1 1s1-.45 1-1c0-5.52-4.48-10-10-10z"/>
                  <circle cx="6.5" cy="11.5" r="1.5"/>
                  <circle cx="9.5" cy="8.5" r="1.5"/>
                  <circle cx="14.5" cy="8.5" r="1.5"/>
                  <circle cx="17.5" cy="11.5" r="1.5"/>
                </svg>
                💬
              </button>

              {/* Background Music Toggle */}
              <button
                onClick={() => {
                  if (backgroundMusic) {
                    try {
                      if (isMusicPlaying) {
                        (backgroundMusic as any).oscillator.stop();
                        setIsMusicPlaying(false);
                      } else {
                        // Create new oscillator since stopped ones can't be restarted
                        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                        const oscillator = audioContext.createOscillator();
                        const gainNode = audioContext.createGain();
                        
                        oscillator.connect(gainNode);
                        gainNode.connect(audioContext.destination);
                        
                        oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
                        oscillator.type = 'sine';
                        gainNode.gain.setValueAtTime(0.03, audioContext.currentTime);
                        
                        oscillator.start();
                        setBackgroundMusic({ oscillator, gainNode, audioContext } as any);
                        setIsMusicPlaying(true);
                      }
                    } catch (error) {
                      console.log('Audio playback failed');
                    }
                  }
                  resetControlsTimeout();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isMusicPlaying ? '#4ecdc4' : 'rgba(255,255,255,0.6)',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title={isMusicPlaying ? 'Stop background music' : 'Play background music'}
              >
                <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                  {isMusicPlaying ? (
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
                  ) : (
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
                  )}
                </svg>
                🎵
              </button>

              {/* Fullscreen */}
              <button
                onClick={handleFullscreen}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '4px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                  {isFullscreen ? (
                    <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                  ) : (
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                  )}
                </svg>
              </button>

              {/* Close Button */}
              {!isFullscreen && (
                <button
                  onClick={onClose}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'white',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '4px',
                    marginLeft: '8px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* Close Button (Top Right) */}
          {!isFullscreen && (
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
                fontSize: '18px',
                zIndex: 10,
                opacity: showControls ? 1 : 0,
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
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractiveVideoDemo;