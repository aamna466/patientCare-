import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleNavigation, routes } from '../utils/navigation';
import { useToast } from './Toast';
import { useAuth } from '../hooks/useAuth';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, logout } = useAuth();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (showDropdown) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showDropdown]);

  const handleGetStarted = () => {
    console.log('Navigating to signup page');
    handleNavigation(navigate, routes.signup, false, showToast);
  };

  const handleLogin = () => {
    console.log('Navigating to login page');
    handleNavigation(navigate, routes.login, false, showToast);
  };

  const handleNavClick = (destination: string) => {
    handleNavigation(navigate, destination, false, showToast);
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    showToast('You have been logged out', 'info');
    navigate(routes.home);
    setIsMenuOpen(false);
    setShowDropdown(false);
  };

  return (
    <header style={{ 
      backgroundColor: 'white', 
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      <div style={{ 
        maxWidth: '1200px', 
        margin: '0 auto', 
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '70px'
      }}>
        {/* Logo */}
        <button 
          onClick={() => handleNavClick(routes.home)}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            background: 'none',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <div style={{
            width: '48px',
            height: '48px',
            backgroundColor: '#0d9488',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14h-4v-4h4v4zm0-6h-4V7h4v4z"/>
            </svg>
          </div>
          <div>
            <h1 style={{ 
              fontSize: '24px', 
              fontWeight: '700', 
              color: '#111827',
              margin: 0
            }}>
              PatientCare
            </h1>
          </div>
        </button>

        {/* Desktop Navigation - Centered */}
        <nav style={{ 
          display: window.innerWidth >= 768 ? 'flex' : 'none',
          alignItems: 'center',
          gap: '32px',
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          <button 
            onClick={() => handleNavClick(routes.home)}
            style={{ 
              color: '#6b7280', 
              background: 'none',
              border: 'none',
              fontWeight: '500',
              fontSize: '16px',
              transition: 'color 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
          >
            Home
          </button>
          {user && (
            <>
              {/* Doctor-specific navigation */}
              {user.userType === 'doctor' && (
                <>
                  <button 
                    onClick={() => handleNavClick(routes.pastPatients)}
                    style={{ 
                      color: '#6b7280', 
                      background: 'none',
                      border: 'none',
                      fontWeight: '500',
                      fontSize: '16px',
                      transition: 'color 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
                  >
                    Past Patients
                  </button>
                  <button 
                    onClick={() => handleNavClick(routes.writePrescription)}
                    style={{ 
                      color: '#6b7280', 
                      background: 'none',
                      border: 'none',
                      fontWeight: '500',
                      fontSize: '16px',
                      transition: 'color 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
                  >
                    Write Prescriptions
                  </button>
                </>
              )}
              
              {/* Patient-specific navigation */}
              {user.userType !== 'doctor' && (
                <>
                  <button 
                    onClick={() => handleNavClick(routes.doctors)}
                    style={{ 
                      color: '#6b7280', 
                      background: 'none',
                      border: 'none',
                      fontWeight: '500',
                      fontSize: '16px',
                      transition: 'color 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
                  >
                    Find Doctors
                  </button>
                  <button 
                    onClick={() => handleNavClick('/prescriptions')}
                    style={{ 
                      color: '#6b7280', 
                      background: 'none',
                      border: 'none',
                      fontWeight: '500',
                      fontSize: '16px',
                      transition: 'color 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
                  >
                    Prescriptions
                  </button>
                </>
              )}
              
              {/* Common navigation for all users */}
              <button 
                onClick={() => handleNavClick(routes.appointments)}
                style={{ 
                  color: '#6b7280', 
                  background: 'none',
                  border: 'none',
                  fontWeight: '500',
                  fontSize: '16px',
                  transition: 'color 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
              >
                {user.userType === 'doctor' ? 'My Appointments' : 'My Appointments'}
              </button>
            </>
          )}
          <button 
            onClick={() => handleNavClick(user && user.userType === 'doctor' ? routes.blog : routes.about)}
            style={{ 
              color: '#6b7280', 
              background: 'none',
              border: 'none',
              fontWeight: '500',
              fontSize: '16px',
              transition: 'color 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
          >
            {user && user.userType === 'doctor' ? 'Blog' : 'About'}
          </button>
          <button 
            onClick={() => handleNavClick(routes.contact)}
            style={{ 
              color: '#6b7280', 
              background: 'none',
              border: 'none',
              fontWeight: '500',
              fontSize: '16px',
              transition: 'color 0.2s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#0d9488'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#6b7280'}
          >
            Contact
          </button>
        </nav>

        {/* Desktop CTA Buttons */}
        <div style={{ 
          display: window.innerWidth >= 768 ? 'flex' : 'none',
          alignItems: 'center',
          gap: '12px'
        }}>
          {user ? (
            // Authenticated user profile
            <div style={{ position: 'relative' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDropdown(!showDropdown);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  background: 'none',
                  border: '2px solid transparent',
                  cursor: 'pointer',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0fdfa';
                  e.currentTarget.style.borderColor = '#0d9488';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                title="Click to open profile menu"
              >
                <div style={{ textAlign: 'right' }}>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#111827',
                    margin: 0
                  }}>
                    {user.name}
                  </p>
                  <p style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: 0
                  }}>
                    {user.userType === 'doctor' ? 'Doctor' : 'Patient'}
                  </p>
                </div>
                <div style={{
                  width: '40px',
                  height: '40px',
                  backgroundColor: '#f0fdfa',
                  borderRadius: '50%',
                  border: '2px solid #0d9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}>
                  <span style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#0d9488'
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </button>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div style={{
                  position: 'absolute',
                  top: '50px',
                  right: '0',
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                  border: '1px solid #e5e7eb',
                  minWidth: '200px',
                  zIndex: 1000
                }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6' }}>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#111827',
                      margin: '0 0 4px 0'
                    }}>
                      {user.name}
                    </p>
                    <p style={{
                      fontSize: '12px',
                      color: '#6b7280',
                      margin: 0
                    }}>
                      {user.email}
                    </p>
                  </div>
                  <div style={{ padding: '8px 0' }}>
                    {user.userType === 'doctor' ? (
                      <button
                        onClick={() => {
                          handleNavClick(routes.admin);
                          setShowDropdown(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 16px',
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: '#dc2626',
                          textAlign: 'left',
                          fontSize: '14px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontWeight: '600'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#fef2f2';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>🔧</span>
                        Admin Panel
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          handleNavClick(routes.dashboard);
                          setShowDropdown(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 16px',
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: '#374151',
                          textAlign: 'left',
                          fontSize: '14px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f9fafb';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v2H8V5z" />
                        </svg>
                        Dashboard
                      </button>
                    )}
                    <button
                      onClick={() => {
                        handleNavClick(routes.profile);
                        setShowDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 16px',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: '#374151',
                        textAlign: 'left',
                        fontSize: '14px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f9fafb';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Profile
                    </button>
                    <div style={{ height: '1px', backgroundColor: '#e5e7eb', margin: '8px 0' }}></div>
                    <button
                      onClick={() => {
                        handleLogout();
                        setShowDropdown(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 16px',
                        backgroundColor: 'transparent',
                        border: 'none',
                        color: '#ef4444',
                        textAlign: 'left',
                        fontSize: '14px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fef2f2';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Non-authenticated user buttons
            <>
              <button
                onClick={handleLogin}
                style={{
                  padding: '8px 16px',
                  color: '#0d9488',
                  backgroundColor: 'transparent',
                  border: '1px solid #0d9488',
                  borderRadius: '6px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f0fdfa';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Sign In
              </button>
              <button
                onClick={handleGetStarted}
                style={{
                  padding: '8px 16px',
                  color: 'white',
                  background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '500',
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
                Get Started
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{
            display: window.innerWidth < 768 ? 'block' : 'none',
            padding: '8px',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div style={{
          display: window.innerWidth < 768 ? 'block' : 'none',
          backgroundColor: 'white',
          borderTop: '1px solid #e5e7eb',
          padding: '20px'
        }}>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <button onClick={() => handleNavClick(routes.home)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>Home</button>
            {user && (
              <>
                {/* Doctor-specific mobile navigation */}
                {user.userType === 'doctor' && (
                  <>
                    <button onClick={() => handleNavClick(routes.pastPatients)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>
                      Past Patients
                    </button>
                    <button onClick={() => handleNavClick(routes.writePrescription)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>
                      Write Prescriptions
                    </button>
                  </>
                )}
                
                {/* Patient-specific mobile navigation */}
                {user.userType !== 'doctor' && (
                  <>
                    <button onClick={() => handleNavClick(routes.doctors)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>
                      Find Doctors
                    </button>
                    <button onClick={() => handleNavClick('/prescriptions')} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>
                      Prescriptions
                    </button>
                  </>
                )}
                
                {/* Common mobile navigation */}
                <button onClick={() => handleNavClick(routes.appointments)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>
                  My Appointments
                </button>
              </>
            )}
            <button onClick={() => handleNavClick(user && user.userType === 'doctor' ? routes.blog : routes.about)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>
              {user && user.userType === 'doctor' ? 'Blog' : 'About'}
            </button>
            <button onClick={() => handleNavClick(routes.contact)} style={{ color: '#6b7280', background: 'none', border: 'none', textAlign: 'left', fontWeight: '500', cursor: 'pointer' }}>Contact</button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
              {user ? (
                <>
                  <button 
                    onClick={() => {
                      // Always navigate to profile, even if already there
                      navigate(routes.profile);
                      showToast('Profile page loaded', 'info');
                      setIsMenuOpen(false);
                      // Force scroll to top
                      setTimeout(() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }, 100);
                    }}
                    style={{ 
                      padding: '12px',
                      backgroundColor: '#f0fdfa',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      border: '2px solid #0d9488',
                      cursor: 'pointer',
                      width: '100%',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#ccfbf1';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#f0fdfa';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{
                      width: '24px',
                      height: '24px',
                      backgroundColor: '#0d9488',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: 'white',
                      fontWeight: '600'
                    }}>
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <span style={{ fontSize: '14px', color: '#0d9488', fontWeight: '500' }}>
                      {user.name || 'User'} - View Profile (Always Clickable)
                    </span>
                  </button>
                  <button onClick={handleLogout} style={{
                    padding: '12px',
                    color: '#6b7280',
                    backgroundColor: 'transparent',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button onClick={handleLogin} style={{
                    padding: '12px',
                    color: '#0d9488',
                    backgroundColor: 'transparent',
                    border: '1px solid #0d9488',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}>
                    Sign In
                  </button>
                  <button onClick={handleGetStarted} style={{
                    padding: '12px',
                    color: 'white',
                    background: 'linear-gradient(135deg, #0d9488 0%, #14b8a6 100%)',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}>
                    Get Started
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
      
      {/* CSS Animations */}
      <style>
        {`
          @keyframes pulse {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.1);
              opacity: 0.7;
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
        `}
      </style>
    </header>
  );
};

export default Header;