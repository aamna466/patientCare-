import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BackToTopButton from './BackToTopButton';
import { useToast } from './Toast';
import { isLoggedIn } from '../utils/navigation';
import { availabilityStorage, WeeklyAvailability } from '../utils/availabilityStorage';

const ManageAvailability: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [availability, setAvailability] = useState<WeeklyAvailability>({
    sunday: { available: false, startTime: '08:00', endTime: '17:00' },
    monday: { available: true, startTime: '08:00', endTime: '17:00' },
    tuesday: { available: true, startTime: '08:00', endTime: '17:00' },
    wednesday: { available: true, startTime: '08:00', endTime: '17:00' },
    thursday: { available: true, startTime: '08:00', endTime: '17:00' },
    friday: { available: false, startTime: '08:00', endTime: '17:00' },
    saturday: { available: false, startTime: '08:00', endTime: '17:00' }
  });
  
  // Calendar-specific state
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [unavailableDates, setUnavailableDates] = useState<string[]>([]);
  const [leaveReason, setLeaveReason] = useState('');

  const daysOfWeek = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  useEffect(() => {
    // Check if user is logged in and is a doctor
    if (!isLoggedIn()) {
      showToast('Please log in to manage availability', 'error');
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
        
        // Initialize sample availability data
        availabilityStorage.initializeSampleAvailability();
        
        // Load existing availability from storage
        const doctorAvailability = availabilityStorage.getDoctorAvailability(parsedUser.id || parsedUser.email);
        setAvailability(doctorAvailability);
        
        // Load existing unavailable dates
        const doctorUnavailableDates = availabilityStorage.getUnavailableDates(parsedUser.id || parsedUser.email);
        setUnavailableDates(doctorUnavailableDates);
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

  const handleDayToggle = (dayKey: string) => {
    setSelectedDays(prev => {
      if (prev.includes(dayKey)) {
        return prev.filter(d => d !== dayKey);
      } else {
        return [...prev, dayKey];
      }
    });
  };

  const handleApplyToSelected = () => {
    if (selectedDays.length === 0) {
      showToast('Please select at least one day', 'info');
      return;
    }

    const newAvailability = { ...availability };
    selectedDays.forEach(dayKey => {
      newAvailability[dayKey as keyof WeeklyAvailability] = {
        available: true,
        startTime,
        endTime
      };
    });

    setAvailability(newAvailability);
    setSelectedDays([]);
    showToast(`Applied schedule to ${selectedDays.length} day${selectedDays.length > 1 ? 's' : ''}`, 'success');
  };

  const handleSave = () => {
    if (!user) return;

    try {
      const success = availabilityStorage.setDoctorAvailability(user.id || user.email, availability);
      
      if (success) {
        showToast('Availability updated successfully!', 'success');
        // Redirect to home page after successful save
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        showToast('Error updating availability', 'error');
      }
    } catch (error) {
      console.error('Error saving availability:', error);
      showToast('Error saving availability', 'error');
    }
  };

  const handleQuickSet = (preset: string) => {
    let newAvailability = { ...availability };
    
    switch (preset) {
      case 'weekdays':
        newAvailability = {
          sunday: { available: false, startTime: '08:00', endTime: '17:00' },
          monday: { available: true, startTime: '08:00', endTime: '17:00' },
          tuesday: { available: true, startTime: '08:00', endTime: '17:00' },
          wednesday: { available: true, startTime: '08:00', endTime: '17:00' },
          thursday: { available: true, startTime: '08:00', endTime: '17:00' },
          friday: { available: false, startTime: '08:00', endTime: '17:00' },
          saturday: { available: false, startTime: '08:00', endTime: '17:00' }
        };
        break;
      case 'everyday':
        Object.keys(newAvailability).forEach(day => {
          newAvailability[day as keyof typeof newAvailability] = {
            available: true,
            startTime: '08:00',
            endTime: '17:00'
          };
        });
        break;
      case 'none':
        Object.keys(newAvailability).forEach(day => {
          newAvailability[day as keyof typeof newAvailability] = {
            available: false,
            startTime: '08:00',
            endTime: '17:00'
          };
        });
        break;
    }
    
    setAvailability(newAvailability);
  };

  // Calendar helper functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDateString = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateString = formatDateString(clickedDate);
    
    // Don't allow selecting past dates
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (clickedDate < today) {
      showToast('Cannot select past dates', 'info');
      return;
    }

    setSelectedDates(prev => {
      if (prev.includes(dateString)) {
        return prev.filter(d => d !== dateString);
      } else {
        return [...prev, dateString];
      }
    });
  };

  const handleMarkUnavailable = () => {
    if (selectedDates.length === 0) {
      showToast('Please select at least one date', 'info');
      return;
    }

    if (!leaveReason.trim()) {
      showToast('Please provide a reason for unavailability', 'info');
      return;
    }

    // Add selected dates to unavailable dates
    setUnavailableDates(prev => {
      const newUnavailable = [...prev];
      selectedDates.forEach(date => {
        if (!newUnavailable.includes(date)) {
          newUnavailable.push(date);
        }
      });
      return newUnavailable.sort();
    });

    // Save to storage with reason
    if (user) {
      selectedDates.forEach(date => {
        availabilityStorage.setDateAvailability(user.id || user.email, date, {
          available: false,
          reason: leaveReason.trim()
        });
      });
    }

    showToast(`Marked ${selectedDates.length} date${selectedDates.length > 1 ? 's' : ''} as unavailable`, 'success');
    setSelectedDates([]);
    setLeaveReason('');
  };

  const handleRemoveUnavailable = (dateToRemove: string) => {
    setUnavailableDates(prev => prev.filter(date => date !== dateToRemove));
    
    if (user) {
      availabilityStorage.removeDateAvailability(user.id || user.email, dateToRemove);
    }
    
    showToast('Date availability restored', 'success');
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} style={{ padding: '12px' }}></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
      const dateString = formatDateString(date);
      const isSelected = selectedDates.includes(dateString);
      const isUnavailable = unavailableDates.includes(dateString);
      const isPast = date < today;
      const isToday = date.toDateString() === today.toDateString();

      days.push(
        <button
          key={day}
          onClick={() => handleDateClick(day)}
          disabled={isPast}
          style={{
            padding: '12px',
            border: '2px solid',
            borderColor: isSelected ? '#0d9488' : isUnavailable ? '#ef4444' : isToday ? '#f59e0b' : '#e5e7eb',
            backgroundColor: isSelected ? '#0d9488' : isUnavailable ? '#fee2e2' : isToday ? '#fef3c7' : isPast ? '#f9fafb' : 'white',
            color: isSelected ? 'white' : isUnavailable ? '#dc2626' : isToday ? '#92400e' : isPast ? '#9ca3af' : '#374151',
            borderRadius: '8px',
            cursor: isPast ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'all 0.2s',
            position: 'relative',
            minHeight: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => {
            if (!isPast && !isSelected && !isUnavailable) {
              e.currentTarget.style.borderColor = '#0d9488';
              e.currentTarget.style.backgroundColor = '#f0fdfa';
            }
          }}
          onMouseLeave={(e) => {
            if (!isPast && !isSelected && !isUnavailable) {
              e.currentTarget.style.borderColor = isToday ? '#f59e0b' : '#e5e7eb';
              e.currentTarget.style.backgroundColor = isToday ? '#fef3c7' : 'white';
            }
          }}
        >
          {day}
          {isSelected && (
            <div style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              width: '12px',
              height: '12px',
              backgroundColor: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="8" height="8" fill="#0d9488" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
          )}
          {isUnavailable && (
            <div style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              width: '12px',
              height: '12px',
              backgroundColor: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="8" height="8" fill="#dc2626" viewBox="0 0 24 24">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </div>
          )}
        </button>
      );
    }

    return days;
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
        maxWidth: '800px',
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
            Doctor Availability Calendar
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: 0
          }}>
            Select multiple days and set your availability schedule with our interactive calendar
          </p>
        </div>

        {/* Interactive Multi-Select Calendar */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '20px'
          }}>
            Select Days & Set Hours
          </h2>
          
          <p style={{
            fontSize: '14px',
            color: '#6b7280',
            marginBottom: '24px'
          }}>
            Click on multiple days to select them, then set your availability hours and apply to all selected days at once.
          </p>

          {/* Day Selection Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '12px',
            marginBottom: '32px'
          }}>
            {daysOfWeek.map(({ key, label }) => {
              const isSelected = selectedDays.includes(key);
              const isAvailable = availability[key as keyof WeeklyAvailability].available;
              
              return (
                <button
                  key={key}
                  onClick={() => handleDayToggle(key)}
                  style={{
                    padding: '16px 12px',
                    borderRadius: '12px',
                    border: '2px solid',
                    borderColor: isSelected ? '#0d9488' : isAvailable ? '#10b981' : '#e5e7eb',
                    backgroundColor: isSelected ? '#0d9488' : isAvailable ? '#f0fdf4' : '#f9fafb',
                    color: isSelected ? 'white' : isAvailable ? '#059669' : '#6b7280',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontSize: '14px',
                    fontWeight: '600',
                    textAlign: 'center',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = '#0d9488';
                      e.currentTarget.style.backgroundColor = '#f0fdfa';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = isAvailable ? '#10b981' : '#e5e7eb';
                      e.currentTarget.style.backgroundColor = isAvailable ? '#f0fdf4' : '#f9fafb';
                    }
                  }}
                >
                  <div>{label}</div>
                  {isAvailable && !isSelected && (
                    <div style={{
                      fontSize: '11px',
                      marginTop: '4px',
                      opacity: 0.8
                    }}>
                      {availability[key as keyof WeeklyAvailability].startTime} - {availability[key as keyof WeeklyAvailability].endTime}
                    </div>
                  )}
                  {isSelected && (
                    <div style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      width: '16px',
                      height: '16px',
                      backgroundColor: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="10" height="10" fill="#0d9488" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Time Selection */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            marginBottom: '24px',
            padding: '20px',
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                minWidth: '80px'
              }}>
                Start Time:
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minWidth: '120px'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0d9488'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#374151',
                minWidth: '80px'
              }}>
                End Time:
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                style={{
                  padding: '8px 12px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  minWidth: '120px'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0d9488'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            <button
              onClick={handleApplyToSelected}
              disabled={selectedDays.length === 0}
              style={{
                padding: '10px 20px',
                backgroundColor: selectedDays.length > 0 ? '#0d9488' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: selectedDays.length > 0 ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s',
                minWidth: '140px'
              }}
              onMouseEnter={(e) => {
                if (selectedDays.length > 0) {
                  e.currentTarget.style.backgroundColor = '#0f766e';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedDays.length > 0) {
                  e.currentTarget.style.backgroundColor = '#0d9488';
                }
              }}
            >
              Apply to Selected
              {selectedDays.length > 0 && ` (${selectedDays.length})`}
            </button>
          </div>

          {/* Quick Presets */}
          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '20px'
          }}>
            <span style={{
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              alignSelf: 'center'
            }}>
              Quick presets:
            </span>
            <button
              onClick={() => handleQuickSet('weekdays')}
              style={{
                padding: '6px 12px',
                backgroundColor: '#f0fdfa',
                color: '#0d9488',
                border: '1px solid #0d9488',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#0d9488';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f0fdfa';
                e.currentTarget.style.color = '#0d9488';
              }}
            >
              Weekdays Only
            </button>
            <button
              onClick={() => handleQuickSet('everyday')}
              style={{
                padding: '6px 12px',
                backgroundColor: '#f0fdfa',
                color: '#0d9488',
                border: '1px solid #0d9488',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#0d9488';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#f0fdfa';
                e.currentTarget.style.color = '#0d9488';
              }}
            >
              Every Day
            </button>
            <button
              onClick={() => handleQuickSet('none')}
              style={{
                padding: '6px 12px',
                backgroundColor: '#fee2e2',
                color: '#dc2626',
                border: '1px solid #dc2626',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#dc2626';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#fee2e2';
                e.currentTarget.style.color = '#dc2626';
              }}
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Specific Dates Calendar - Leave Management */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '8px'
          }}>
            Specific Dates - Leave Management
          </h2>
          <p style={{
            fontSize: '14px',
            color: '#6b7280',
            marginBottom: '24px'
          }}>
            Select specific dates when you'll be unavailable (holidays, leave, conferences, etc.). Click multiple dates to select them.
          </p>

          {/* Calendar Navigation */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            padding: '16px 20px',
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <button
              onClick={() => navigateMonth('prev')}
              style={{
                padding: '8px 12px',
                backgroundColor: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0d9488';
                e.currentTarget.style.backgroundColor = '#f0fdfa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              ← Previous
            </button>
            
            <h3 style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#111827',
              margin: 0
            }}>
              {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            
            <button
              onClick={() => navigateMonth('next')}
              style={{
                padding: '8px 12px',
                backgroundColor: 'white',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#0d9488';
                e.currentTarget.style.backgroundColor = '#f0fdfa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.backgroundColor = 'white';
              }}
            >
              Next →
            </button>
          </div>

          {/* Calendar Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '4px',
            marginBottom: '24px'
          }}>
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} style={{
                padding: '12px',
                textAlign: 'center',
                fontSize: '12px',
                fontWeight: '600',
                color: '#6b7280',
                backgroundColor: '#f9fafb',
                borderRadius: '6px'
              }}>
                {day}
              </div>
            ))}
            
            {/* Calendar days */}
            {renderCalendar()}
          </div>

          {/* Legend */}
          <div style={{
            display: 'flex',
            gap: '20px',
            marginBottom: '24px',
            padding: '16px',
            backgroundColor: '#f8fafc',
            borderRadius: '8px',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#0d9488',
                borderRadius: '4px'
              }}></div>
              <span style={{ fontSize: '12px', color: '#374151' }}>Selected</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#fee2e2',
                border: '2px solid #ef4444',
                borderRadius: '4px'
              }}></div>
              <span style={{ fontSize: '12px', color: '#374151' }}>Unavailable</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#fef3c7',
                border: '2px solid #f59e0b',
                borderRadius: '4px'
              }}></div>
              <span style={{ fontSize: '12px', color: '#374151' }}>Today</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '16px',
                height: '16px',
                backgroundColor: '#f9fafb',
                border: '2px solid #d1d5db',
                borderRadius: '4px'
              }}></div>
              <span style={{ fontSize: '12px', color: '#374151' }}>Past (disabled)</span>
            </div>
          </div>

          {/* Leave Reason and Actions */}
          {selectedDates.length > 0 && (
            <div style={{
              padding: '20px',
              backgroundColor: '#f0fdfa',
              borderRadius: '12px',
              border: '2px solid #0d9488',
              marginBottom: '16px'
            }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#0d9488',
                marginBottom: '12px'
              }}>
                Mark {selectedDates.length} date{selectedDates.length > 1 ? 's' : ''} as unavailable
              </h4>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '8px'
                }}>
                  Reason for unavailability:
                </label>
                <input
                  type="text"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="e.g., Annual leave, Conference, Medical leave, Holiday..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#0d9488'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={handleMarkUnavailable}
                  disabled={!leaveReason.trim()}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: leaveReason.trim() ? '#0d9488' : '#9ca3af',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: leaveReason.trim() ? 'pointer' : 'not-allowed',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    if (leaveReason.trim()) {
                      e.currentTarget.style.backgroundColor = '#0f766e';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (leaveReason.trim()) {
                      e.currentTarget.style.backgroundColor = '#0d9488';
                    }
                  }}
                >
                  Mark as Unavailable
                </button>
                
                <button
                  onClick={() => {
                    setSelectedDates([]);
                    setLeaveReason('');
                  }}
                  style={{
                    padding: '10px 20px',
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
                  Cancel Selection
                </button>
              </div>
            </div>
          )}

          {/* Current Unavailable Dates */}
          {unavailableDates.length > 0 && (
            <div style={{
              padding: '20px',
              backgroundColor: '#fef2f2',
              borderRadius: '12px',
              border: '1px solid #fecaca'
            }}>
              <h4 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#dc2626',
                marginBottom: '12px'
              }}>
                Currently Unavailable Dates ({unavailableDates.length})
              </h4>
              
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px'
              }}>
                {unavailableDates.map(date => (
                  <div key={date} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    backgroundColor: 'white',
                    borderRadius: '6px',
                    border: '1px solid #fecaca',
                    fontSize: '12px'
                  }}>
                    <span style={{ color: '#374151', fontWeight: '500' }}>
                      {new Date(date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                    <button
                      onClick={() => handleRemoveUnavailable(date)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#dc2626',
                        cursor: 'pointer',
                        fontSize: '14px',
                        padding: '2px',
                        borderRadius: '2px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fee2e2';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                      title="Remove unavailability"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Current Schedule Overview */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#111827',
            marginBottom: '16px'
          }}>
            Current Weekly Schedule
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {daysOfWeek.map(({ key, label }) => {
              const daySchedule = availability[key as keyof WeeklyAvailability];
              return (
                <div key={key} style={{
                  padding: '12px 16px',
                  backgroundColor: daySchedule.available ? '#f0fdf4' : '#f9fafb',
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: daySchedule.available ? '#bbf7d0' : '#e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151'
                  }}>
                    {label}
                  </span>
                  <span style={{
                    fontSize: '13px',
                    color: daySchedule.available ? '#059669' : '#6b7280',
                    fontWeight: '500'
                  }}>
                    {daySchedule.available 
                      ? `${daySchedule.startTime} - ${daySchedule.endTime}`
                      : 'Not Available'
                    }
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Save Button */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          textAlign: 'center'
        }}>
          <button
            onClick={handleSave}
            style={{
              padding: '16px 48px',
              backgroundColor: '#0d9488',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '18px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#0f766e';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(13, 148, 136, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0d9488';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(13, 148, 136, 0.3)';
            }}
          >
            Save Availability & Return Home
          </button>
          <p style={{
            fontSize: '14px',
            color: '#6b7280',
            marginTop: '16px',
            margin: '16px 0 0 0'
          }}>
            Your availability will be visible to patients when booking appointments
          </p>
        </div>
      </div>

      <Footer />
      <BackToTopButton />
    </div>
  );
};

export default ManageAvailability;