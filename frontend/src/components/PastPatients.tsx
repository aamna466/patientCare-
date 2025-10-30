import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BackToTopButton from './BackToTopButton';
import { appointmentStorage, Appointment } from '../utils/appointmentStorage';
import { prescriptionStorage } from '../utils/prescriptionStorage';
import { useToast } from './Toast';
import { isLoggedIn } from '../utils/navigation';

interface MedicalProblem {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high';
  category: 'chronic' | 'acute' | 'preventive';
  icon: string;
  color: string;
  description?: string;
}

interface EnhancedPatient {
  patientId: string;
  patientName: string;
  patientEmail: string;
  cpr: string;
  age: number;
  gender: 'male' | 'female';
  bloodType: string;
  allergies: string[];
  medicalProblems: MedicalProblem[];
  totalVisits: number;
  lastVisit: string;
}

const PastPatients: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [pastPatients, setPastPatients] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [enhancedPatients, setEnhancedPatients] = useState<EnhancedPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  // Sample medical problems database
  const getMedicalProblems = (): MedicalProblem[] => [
    { id: '1', name: 'Hypertension', severity: 'high', category: 'chronic', icon: '🫀', color: '#ef4444', description: 'High blood pressure' },
    { id: '2', name: 'Diabetes Type 2', severity: 'high', category: 'chronic', icon: '🩸', color: '#dc2626', description: 'Blood sugar management' },
    { id: '3', name: 'Asthma', severity: 'medium', category: 'chronic', icon: '🫁', color: '#f59e0b', description: 'Respiratory condition' },
    { id: '4', name: 'Migraine', severity: 'medium', category: 'chronic', icon: '🧠', color: '#8b5cf6', description: 'Recurring headaches' },
    { id: '5', name: 'Arthritis', severity: 'medium', category: 'chronic', icon: '🦴', color: '#f97316', description: 'Joint inflammation' },
    { id: '6', name: 'Anxiety', severity: 'medium', category: 'chronic', icon: '💭', color: '#06b6d4', description: 'Mental health condition' },
    { id: '7', name: 'High Cholesterol', severity: 'medium', category: 'chronic', icon: '🧪', color: '#eab308', description: 'Lipid management' },
    { id: '8', name: 'Allergic Rhinitis', severity: 'low', category: 'chronic', icon: '🤧', color: '#10b981', description: 'Seasonal allergies' },
    { id: '9', name: 'GERD', severity: 'medium', category: 'chronic', icon: '🔥', color: '#f59e0b', description: 'Acid reflux disease' },
    { id: '10', name: 'Insomnia', severity: 'low', category: 'chronic', icon: '😴', color: '#6366f1', description: 'Sleep disorder' },
    { id: '11', name: 'Eczema', severity: 'low', category: 'chronic', icon: '🧴', color: '#ec4899', description: 'Skin condition' },
    { id: '12', name: 'Osteoporosis', severity: 'high', category: 'chronic', icon: '🦴', color: '#dc2626', description: 'Bone density loss' }
  ];

  // Sample enhanced patient data
  const getEnhancedPatientData = (): EnhancedPatient[] => [
    {
      patientId: 'patient-001',
      patientName: 'Sarah Al-Khalifa',
      patientEmail: 'patient@patientcare.bh',
      cpr: '850312-1234',
      age: 39,
      gender: 'female',
      bloodType: 'A+',
      allergies: ['Penicillin', 'Shellfish'],
      medicalProblems: [
        getMedicalProblems()[0], // Hypertension
        getMedicalProblems()[6], // High Cholesterol
        getMedicalProblems()[7]  // Allergic Rhinitis
      ],
      totalVisits: 12,
      lastVisit: '2024-12-15'
    },
    {
      patientId: 'patient-002',
      patientName: 'Ahmed Al-Mahmood',
      patientEmail: 'ahmed.mahmood@gmail.com',
      cpr: '920815-5678',
      age: 32,
      gender: 'male',
      bloodType: 'O+',
      allergies: ['Dust mites'],
      medicalProblems: [
        getMedicalProblems()[1], // Diabetes Type 2
        getMedicalProblems()[4]  // Arthritis
      ],
      totalVisits: 8,
      lastVisit: '2024-12-10'
    },
    {
      patientId: 'patient-003',
      patientName: 'Fatima Al-Zahra',
      patientEmail: 'fatima.zahra@email.com',
      cpr: '880425-9012',
      age: 36,
      gender: 'female',
      bloodType: 'B+',
      allergies: ['Latex'],
      medicalProblems: [
        getMedicalProblems()[2], // Asthma
        getMedicalProblems()[5], // Anxiety
        getMedicalProblems()[9]  // Insomnia
      ],
      totalVisits: 15,
      lastVisit: '2024-12-08'
    },
    {
      patientId: 'patient-004',
      patientName: 'Omar Al-Rashid',
      patientEmail: 'omar.rashid@company.com',
      cpr: '750920-3456',
      age: 49,
      gender: 'male',
      bloodType: 'AB+',
      allergies: ['Aspirin', 'Iodine'],
      medicalProblems: [
        getMedicalProblems()[0], // Hypertension
        getMedicalProblems()[1], // Diabetes Type 2
        getMedicalProblems()[8]  // GERD
      ],
      totalVisits: 22,
      lastVisit: '2024-12-05'
    },
    {
      patientId: 'patient-005',
      patientName: 'Maryam Al-Sabah',
      patientEmail: 'maryam.sabah@university.edu',
      cpr: '950607-7890',
      age: 29,
      gender: 'female',
      bloodType: 'O-',
      allergies: ['Pollen'],
      medicalProblems: [
        getMedicalProblems()[3], // Migraine
        getMedicalProblems()[10] // Eczema
      ],
      totalVisits: 6,
      lastVisit: '2024-12-03'
    },
    {
      patientId: 'patient-006',
      patientName: 'Khalid Al-Mansoori',
      patientEmail: 'khalid.mansoori@business.bh',
      cpr: '820203-2468',
      age: 42,
      gender: 'male',
      bloodType: 'A-',
      allergies: ['Sulfa drugs'],
      medicalProblems: [
        getMedicalProblems()[4], // Arthritis
        getMedicalProblems()[6], // High Cholesterol
        getMedicalProblems()[11] // Osteoporosis
      ],
      totalVisits: 18,
      lastVisit: '2024-11-28'
    }
  ];

  useEffect(() => {
    // Check if user is logged in and is a doctor
    if (!isLoggedIn()) {
      showToast('Please log in to view patient records', 'error');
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
        loadPastPatients(parsedUser.id || parsedUser.email);
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

  const loadPastPatients = (doctorId: string) => {
    const appointments = appointmentStorage.getPastAppointments(doctorId);
    setPastPatients(appointments);
    
    // Load prescriptions for this doctor
    const doctorPrescriptions = prescriptionStorage.getDoctorPrescriptions(doctorId);
    setPrescriptions(doctorPrescriptions);

    // Load enhanced patient data
    const enhancedData = getEnhancedPatientData();
    setEnhancedPatients(enhancedData);
  };

  // Get enhanced patient info for a given patient ID
  const getEnhancedPatientInfo = (patientId: string): EnhancedPatient | null => {
    return enhancedPatients.find(patient => patient.patientId === patientId) || null;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Filter patients based on search term and selected month
  const filteredPatients = pastPatients.filter(appointment => {
    const matchesSearch = appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.patientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMonth = !selectedMonth || appointment.date.startsWith(selectedMonth);
    
    return matchesSearch && matchesMonth;
  });

  // Get unique months from appointments for filter dropdown
  const getAvailableMonths = () => {
    const months = [...new Set(pastPatients.map(apt => apt.date.substring(0, 7)))];
    return months.sort().reverse(); // Most recent first
  };

  // Group patients by month
  const groupedPatients = filteredPatients.reduce((groups: { [key: string]: Appointment[] }, appointment) => {
    const month = appointment.date.substring(0, 7);
    if (!groups[month]) {
      groups[month] = [];
    }
    groups[month].push(appointment);
    return groups;
  }, {});

  const getMonthName = (monthString: string) => {
    const [year, month] = monthString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };



  const handleWritePrescription = (appointment: Appointment) => {
    // Store the appointment data for the prescription form
    localStorage.setItem('prescriptionAppointment', JSON.stringify({
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      patientName: appointment.patientName,
      patientEmail: appointment.patientEmail,
      visitDate: appointment.date,
      appointmentType: appointment.type,
      appointmentNotes: appointment.notes
    }));
    
    // Navigate to write prescription page
    navigate('/write-prescription');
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
            Past Patients
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: 0
          }}>
            Review your patient history and completed appointments
          </p>
        </div>

        {/* Search and Filter */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            gap: '16px',
            alignItems: 'center'
          }}>
            <div>
              <input
                type="text"
                placeholder="Search patients by name, email, or appointment type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '16px',
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0d9488'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>
            <div>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '16px',
                  backgroundColor: 'white',
                  minWidth: '200px'
                }}
              >
                <option value="">All Months</option>
                {getAvailableMonths().map(month => (
                  <option key={month} value={month}>
                    {getMonthName(month)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <p style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#0d9488',
              margin: '0 0 8px 0'
            }}>
              {pastPatients.length}
            </p>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              Total Patients
            </p>
          </div>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <p style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#0d9488',
              margin: '0 0 8px 0'
            }}>
              {pastPatients.filter(apt => apt.status === 'completed').length}
            </p>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              Completed
            </p>
          </div>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          }}>
            <p style={{
              fontSize: '32px',
              fontWeight: '700',
              color: '#0d9488',
              margin: '0 0 8px 0'
            }}>
              BHD {pastPatients.reduce((total, apt) => total + apt.fee, 0)}
            </p>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              Total Revenue
            </p>
          </div>
        </div>

        {/* Patients List */}
        {filteredPatients.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '48px 32px',
            textAlign: 'center',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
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
                <path d="M16 4c0-1.11.89-2 2-2s2 .89 2 2-.89 2-2 2-2-.89-2-2zM4 18v-4h3v4h2v-7.5c0-.83.67-1.5 1.5-1.5S12 9.67 12 10.5V11h2v-.5c0-.83.67-1.5 1.5-1.5S17 9.67 17 10.5V18h2v2H4v-2z"/>
              </svg>
            </div>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '8px'
            }}>
              {searchTerm || selectedMonth ? 'No patients found' : 'No past patients yet'}
            </h3>
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              margin: 0
            }}>
              {searchTerm || selectedMonth 
                ? 'Try adjusting your search criteria or filters.'
                : 'Completed appointments will appear here.'
              }
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {Object.entries(groupedPatients)
              .sort(([a], [b]) => b.localeCompare(a)) // Most recent first
              .map(([month, appointments]) => (
              <div key={month} style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
              }}>
                <h2 style={{
                  fontSize: '20px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>{getMonthName(month)}</span>
                  <span style={{
                    fontSize: '14px',
                    color: '#6b7280',
                    fontWeight: '400'
                  }}>
                    ({appointments.length} patient{appointments.length !== 1 ? 's' : ''})
                  </span>
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {appointments
                    .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
                    .map((appointment) => {
                      const enhancedPatient = getEnhancedPatientInfo(appointment.patientId);
                      
                      return (
                        <div key={appointment.id} style={{
                          padding: '24px',
                          backgroundColor: 'white',
                          borderRadius: '16px',
                          border: '2px solid #e5e7eb',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#0d9488';
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 25px -5px rgba(13, 148, 136, 0.1)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#e5e7eb';
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                        }}
                        >
                          {/* Patient Header */}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '20px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                              <div style={{
                                width: '64px',
                                height: '64px',
                                backgroundColor: enhancedPatient?.gender === 'female' ? '#ec4899' : '#3b82f6',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '24px',
                                fontWeight: '700',
                                color: 'white',
                                border: '3px solid white',
                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                              }}>
                                {appointment.patientName.charAt(0)}
                              </div>
                              <div>
                                <h3 style={{
                                  fontSize: '20px',
                                  fontWeight: '700',
                                  color: '#111827',
                                  margin: '0 0 4px 0'
                                }}>
                                  {appointment.patientName}
                                </h3>
                                {enhancedPatient && (
                                  <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    fontSize: '14px',
                                    color: '#6b7280',
                                    marginBottom: '4px'
                                  }}>
                                    <span><strong>CPR:</strong> {enhancedPatient.cpr}</span>
                                    <span>•</span>
                                    <span>{enhancedPatient.age} years</span>
                                    <span>•</span>
                                    <span>{enhancedPatient.gender === 'female' ? '♀' : '♂'} {enhancedPatient.gender}</span>
                                    <span>•</span>
                                    <span><strong>Blood:</strong> {enhancedPatient.bloodType}</span>
                                  </div>
                                )}
                                <p style={{
                                  fontSize: '14px',
                                  color: '#6b7280',
                                  margin: 0
                                }}>
                                  {appointment.patientEmail}
                                </p>
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{
                                fontSize: '24px',
                                fontWeight: '700',
                                color: '#0d9488',
                                marginBottom: '4px'
                              }}>
                                BHD {appointment.fee}
                              </div>
                              <span style={{
                                padding: '6px 12px',
                                backgroundColor: appointment.status === 'completed' ? '#dcfce7' : '#f3f4f6',
                                color: appointment.status === 'completed' ? '#166534' : '#6b7280',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: '600',
                                textTransform: 'capitalize'
                              }}>
                                {appointment.status}
                              </span>
                            </div>
                          </div>

                          {/* Medical Problems */}
                          {enhancedPatient && enhancedPatient.medicalProblems.length > 0 && (
                            <div style={{ marginBottom: '20px' }}>
                              <h4 style={{
                                fontSize: '14px',
                                fontWeight: '600',
                                color: '#374151',
                                margin: '0 0 8px 0'
                              }}>
                                Medical Conditions
                              </h4>
                              <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '8px'
                              }}>
                                {enhancedPatient.medicalProblems.slice(0, 4).map((problem) => (
                                  <div
                                    key={problem.id}
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px',
                                      padding: '6px 12px',
                                      backgroundColor: `${problem.color}15`,
                                      border: `1px solid ${problem.color}30`,
                                      borderRadius: '20px',
                                      fontSize: '12px',
                                      fontWeight: '500',
                                      color: problem.color
                                    }}
                                    title={problem.description}
                                  >
                                    <span style={{ fontSize: '14px' }}>{problem.icon}</span>
                                    <span>{problem.name}</span>
                                    {problem.severity === 'high' && (
                                      <span style={{
                                        width: '6px',
                                        height: '6px',
                                        backgroundColor: '#ef4444',
                                        borderRadius: '50%'
                                      }}></span>
                                    )}
                                  </div>
                                ))}
                                {enhancedPatient.medicalProblems.length > 4 && (
                                  <div style={{
                                    padding: '6px 12px',
                                    backgroundColor: '#f3f4f6',
                                    border: '1px solid #d1d5db',
                                    borderRadius: '20px',
                                    fontSize: '12px',
                                    fontWeight: '500',
                                    color: '#6b7280'
                                  }}>
                                    +{enhancedPatient.medicalProblems.length - 4} more
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Appointment Details */}
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr 1fr',
                            gap: '16px',
                            marginBottom: '20px',
                            padding: '16px',
                            backgroundColor: '#f8fafc',
                            borderRadius: '12px'
                          }}>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#0d9488'
                              }}>
                                {formatDate(appointment.date)}
                              </div>
                              <div style={{
                                fontSize: '11px',
                                color: '#6b7280',
                                fontWeight: '500'
                              }}>
                                Visit Date
                              </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#0d9488'
                              }}>
                                {formatTime(appointment.time)}
                              </div>
                              <div style={{
                                fontSize: '11px',
                                color: '#6b7280',
                                fontWeight: '500'
                              }}>
                                {appointment.duration} min
                              </div>
                            </div>
                            <div style={{ textAlign: 'center' }}>
                              <div style={{
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#0d9488',
                                textTransform: 'capitalize'
                              }}>
                                {appointment.type}
                              </div>
                              <div style={{
                                fontSize: '11px',
                                color: '#6b7280',
                                fontWeight: '500'
                              }}>
                                Appointment Type
                              </div>
                            </div>
                          </div>

                          {/* Patient Information & Actions */}
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: enhancedPatient ? '1fr 1fr 1fr' : '1fr 1fr',
                            gap: '16px'
                          }}>
                            {/* Patient Stats */}
                            {enhancedPatient && (
                              <div style={{
                                padding: '16px',
                                backgroundColor: '#f0f9ff',
                                borderRadius: '12px',
                                border: '1px solid #bae6fd'
                              }}>
                                <h5 style={{
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  color: '#0369a1',
                                  margin: '0 0 8px 0'
                                }}>
                                  Patient Stats
                                </h5>
                                <div style={{ fontSize: '12px', color: '#0369a1' }}>
                                  <div style={{ marginBottom: '4px' }}>
                                    <strong>Total Visits:</strong> {enhancedPatient.totalVisits}
                                  </div>
                                  <div style={{ marginBottom: '4px' }}>
                                    <strong>Allergies:</strong> {enhancedPatient.allergies.join(', ')}
                                  </div>
                                  <div>
                                    <strong>Last Visit:</strong> {formatDate(enhancedPatient.lastVisit)}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Appointment Notes */}
                            {appointment.notes && (
                              <div style={{
                                padding: '16px',
                                backgroundColor: '#f3f4f6',
                                borderRadius: '12px',
                                border: '1px solid #d1d5db'
                              }}>
                                <h5 style={{
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  color: '#374151',
                                  margin: '0 0 8px 0'
                                }}>
                                  Appointment Notes
                                </h5>
                                <p style={{
                                  fontSize: '13px',
                                  color: '#6b7280',
                                  margin: 0,
                                  lineHeight: '1.4',
                                  wordWrap: 'break-word',
                                  wordBreak: 'break-word',
                                  overflowWrap: 'break-word',
                                  whiteSpace: 'pre-wrap',
                                  maxWidth: '100%',
                                  overflow: 'hidden'
                                }}>
                                  {appointment.notes}
                                </p>
                              </div>
                            )}

                            {/* Prescriptions */}
                            {(() => {
                              const visitPrescriptions = prescriptions.filter(prescription => 
                                prescription.patientId === appointment.patientId && 
                                prescription.dateIssued === appointment.date
                              );
                              
                              return (
                                <div style={{
                                  padding: '16px',
                                  backgroundColor: '#f0fdfa',
                                  borderRadius: '12px',
                                  border: '1px solid #a7f3d0'
                                }}>
                                  <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '8px'
                                  }}>
                                    <h5 style={{
                                      fontSize: '12px',
                                      fontWeight: '600',
                                      color: '#065f46',
                                      margin: 0
                                    }}>
                                      Prescription
                                    </h5>
                                    <button
                                      onClick={() => handleWritePrescription(appointment)}
                                      style={{
                                        padding: '4px 8px',
                                        backgroundColor: visitPrescriptions.length > 0 ? '#6b7280' : '#0d9488',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontSize: '10px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = visitPrescriptions.length > 0 ? '#4b5563' : '#0f766e';
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = visitPrescriptions.length > 0 ? '#6b7280' : '#0d9488';
                                      }}
                                    >
                                      {visitPrescriptions.length > 0 ? 'Edit' : 'Write'}
                                    </button>
                                  </div>
                                  
                                  {visitPrescriptions.length > 0 ? (
                                    visitPrescriptions.map((prescription, idx) => (
                                      <div key={idx} style={{ marginBottom: '6px' }}>
                                        <p style={{
                                          fontSize: '12px',
                                          fontWeight: '600',
                                          color: '#065f46',
                                          margin: '0 0 2px 0'
                                        }}>
                                          {prescription.diagnosis}
                                        </p>
                                        <p style={{
                                          fontSize: '11px',
                                          color: '#6b7280',
                                          margin: 0
                                        }}>
                                          {prescription.medications.length} medication{prescription.medications.length !== 1 ? 's' : ''} • {prescription.status}
                                        </p>
                                      </div>
                                    ))
                                  ) : (
                                    <p style={{
                                      fontSize: '11px',
                                      color: '#6b7280',
                                      margin: 0,
                                      fontStyle: 'italic'
                                    }}>
                                      No prescription for this visit
                                    </p>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
      <BackToTopButton />
    </div>
  );
};

export default PastPatients;