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

interface PatientRecord {
  patientId: string;
  patientName: string;
  patientEmail: string;
  phoneNumber: string;
  cpr: string; // Civil Personal Record number
  appointments: Appointment[];
  prescriptions: any[];
  medicalHistory: string[];
  medicalProblems: MedicalProblem[];
  lastVisit: string;
  totalVisits: number;
  age: number;
  gender: 'male' | 'female';
  bloodType: string;
  height: string; // in cm
  weight: string; // in kg
  allergies: string[];
  photoIcon: string; // emoji or icon representing the patient
  summaryDiagnosis: string; // primary/summary diagnosis
}

const PatientRecords: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [patientRecords, setPatientRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);

  useEffect(() => {
    // Check if user is logged in and is a doctor or admin
    if (!isLoggedIn()) {
      showToast('Please log in to view patient records', 'error');
      navigate('/login');
      return;
    }

    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        if (parsedUser.userType !== 'doctor' && parsedUser.userType !== 'admin') {
          showToast('Access denied. Doctors and admins only.', 'error');
          navigate('/');
          return;
        }
        setUser(parsedUser);
        loadPatientRecords(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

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

  // Sample patient data with comprehensive information
  const getSamplePatientData = () => [
    {
      patientId: 'patient-001',
      patientName: 'Sarah Al-Khalifa',
      patientEmail: 'patient@patientcare.bh',
      phoneNumber: '+973-3456-7890',
      cpr: '850312-1234',
      age: 39,
      gender: 'female' as const,
      bloodType: 'A+',
      height: '165',
      weight: '62',
      photoIcon: '👩🏻‍⚕️',
      summaryDiagnosis: 'Hypertension with High Cholesterol',
      allergies: ['Penicillin', 'Shellfish'],
      medicalProblems: [
        getMedicalProblems()[0], // Hypertension
        getMedicalProblems()[6], // High Cholesterol
        getMedicalProblems()[7]  // Allergic Rhinitis
      ]
    },
    {
      patientId: 'patient-002',
      patientName: 'Ahmed Al-Mahmood',
      patientEmail: 'ahmed.mahmood@gmail.com',
      phoneNumber: '+973-3567-8901',
      cpr: '920815-5678',
      age: 32,
      gender: 'male' as const,
      bloodType: 'O+',
      height: '178',
      weight: '85',
      photoIcon: '👨🏻‍💼',
      summaryDiagnosis: 'Type 2 Diabetes with Arthritis',
      allergies: ['Dust mites'],
      medicalProblems: [
        getMedicalProblems()[1], // Diabetes Type 2
        getMedicalProblems()[4]  // Arthritis
      ]
    },
    {
      patientId: 'patient-003',
      patientName: 'Fatima Al-Zahra',
      patientEmail: 'fatima.zahra@email.com',
      phoneNumber: '+973-3678-9012',
      cpr: '880425-9012',
      age: 36,
      gender: 'female' as const,
      bloodType: 'B+',
      height: '160',
      weight: '58',
      photoIcon: '👩🏻‍🎓',
      summaryDiagnosis: 'Asthma with Anxiety Disorder',
      allergies: ['Latex'],
      medicalProblems: [
        getMedicalProblems()[2], // Asthma
        getMedicalProblems()[5], // Anxiety
        getMedicalProblems()[9]  // Insomnia
      ]
    },
    {
      patientId: 'patient-004',
      patientName: 'Omar Al-Rashid',
      patientEmail: 'omar.rashid@company.com',
      phoneNumber: '+973-3789-0123',
      cpr: '750920-3456',
      age: 49,
      gender: 'male' as const,
      bloodType: 'AB+',
      height: '175',
      weight: '92',
      photoIcon: '👨🏻‍💻',
      summaryDiagnosis: 'Hypertension, Diabetes, and GERD',
      allergies: ['Aspirin', 'Iodine'],
      medicalProblems: [
        getMedicalProblems()[0], // Hypertension
        getMedicalProblems()[1], // Diabetes Type 2
        getMedicalProblems()[8]  // GERD
      ]
    },
    {
      patientId: 'patient-005',
      patientName: 'Maryam Al-Sabah',
      patientEmail: 'maryam.sabah@university.edu',
      phoneNumber: '+973-3890-1234',
      cpr: '950607-7890',
      age: 29,
      gender: 'female' as const,
      bloodType: 'O-',
      height: '168',
      weight: '55',
      photoIcon: '👩🏻‍🎨',
      summaryDiagnosis: 'Chronic Migraine with Eczema',
      allergies: ['Pollen'],
      medicalProblems: [
        getMedicalProblems()[3], // Migraine
        getMedicalProblems()[10] // Eczema
      ]
    },
    {
      patientId: 'patient-006',
      patientName: 'Khalid Al-Mansoori',
      patientEmail: 'khalid.mansoori@business.bh',
      phoneNumber: '+973-3901-2345',
      cpr: '820203-2468',
      age: 42,
      gender: 'male' as const,
      bloodType: 'A-',
      height: '172',
      weight: '78',
      photoIcon: '👨🏻‍🏭',
      summaryDiagnosis: 'Arthritis with High Cholesterol and Osteoporosis',
      allergies: ['Sulfa drugs'],
      medicalProblems: [
        getMedicalProblems()[4], // Arthritis
        getMedicalProblems()[6], // High Cholesterol
        getMedicalProblems()[11] // Osteoporosis
      ]
    }
  ];

  const loadPatientRecords = (currentUser: any) => {
    const allAppointments = appointmentStorage.getAllAppointments();
    const allPrescriptions = prescriptionStorage.getAllPrescriptions();
    const samplePatients = getSamplePatientData();
    
    // Filter appointments based on user type
    const relevantAppointments = currentUser.userType === 'admin' 
      ? allAppointments 
      : allAppointments.filter(apt => apt.doctorId === (currentUser.id || currentUser.email));

    // Group appointments by patient
    const patientMap = new Map<string, PatientRecord>();
    
    // Initialize with sample patient data
    samplePatients.forEach(samplePatient => {
      patientMap.set(samplePatient.patientId, {
        ...samplePatient,
        appointments: [],
        prescriptions: [],
        medicalHistory: [],
        lastVisit: '',
        totalVisits: 0
      });
    });
    
    relevantAppointments.forEach(appointment => {
      const patientId = appointment.patientId;
      
      if (!patientMap.has(patientId)) {
        // Create basic patient record if not in sample data
        const randomGender = Math.random() > 0.5 ? 'female' : 'male';
        const photoIcons = randomGender === 'female' 
          ? ['👩🏻‍⚕️', '👩🏻‍🎓', '👩🏻‍💼', '👩🏻‍🎨', '👩🏻‍🔬'] 
          : ['👨🏻‍⚕️', '👨🏻‍💼', '👨🏻‍💻', '👨🏻‍🏭', '👨🏻‍🔬'];
        
        patientMap.set(patientId, {
          patientId,
          patientName: appointment.patientName,
          patientEmail: appointment.patientEmail,
          phoneNumber: `+973-${Math.floor(Math.random() * 9000) + 1000}-${Math.floor(Math.random() * 9000) + 1000}`,
          cpr: `${Math.floor(Math.random() * 900000) + 100000}-${Math.floor(Math.random() * 9000) + 1000}`,
          age: Math.floor(Math.random() * 50) + 20,
          gender: randomGender,
          bloodType: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'][Math.floor(Math.random() * 8)],
          height: (Math.floor(Math.random() * 30) + 150).toString(),
          weight: (Math.floor(Math.random() * 40) + 50).toString(),
          photoIcon: photoIcons[Math.floor(Math.random() * photoIcons.length)],
          summaryDiagnosis: 'General Health Assessment',
          allergies: ['None known'],
          medicalProblems: [],
          appointments: [],
          prescriptions: [],
          medicalHistory: [],
          lastVisit: '',
          totalVisits: 0
        });
      }
      
      const record = patientMap.get(patientId)!;
      record.appointments.push(appointment);
    });

    // Add prescription data and medical history
    patientMap.forEach((record, patientId) => {
      // Get prescriptions for this patient
      record.prescriptions = allPrescriptions.filter(p => p.patientId === patientId);
      
      // Sort appointments by date (most recent first)
      record.appointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      // Extract medical history from completed appointments with notes
      record.medicalHistory = record.appointments
        .filter(apt => apt.status === 'completed' && apt.notes)
        .map(apt => `${apt.date}: ${apt.notes} (${apt.type})`)
        .slice(0, 10); // Limit to last 10 entries
      
      // Set last visit and total visits
      record.lastVisit = record.appointments.length > 0 ? record.appointments[0].date : '';
      record.totalVisits = record.appointments.filter(apt => apt.status === 'completed').length;
    });

    setPatientRecords(Array.from(patientMap.values()));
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

  const filteredRecords = patientRecords.filter(record =>
    record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.patientEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        maxWidth: '1400px',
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
            Patient Records & Medical History
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: 0
          }}>
            View comprehensive patient records, medical history, and treatment notes
          </p>
        </div>

        {/* Search */}
        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
        }}>
          <input
            type="text"
            placeholder="Search patients by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '16px 20px',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '16px',
              transition: 'border-color 0.2s',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => e.target.style.borderColor = '#0d9488'}
            onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
          />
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
              {patientRecords.length}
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
              {patientRecords.reduce((total, record) => total + record.totalVisits, 0)}
            </p>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              Total Visits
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
              {patientRecords.reduce((total, record) => total + record.prescriptions.length, 0)}
            </p>
            <p style={{
              fontSize: '14px',
              color: '#6b7280',
              margin: 0
            }}>
              Total Prescriptions
            </p>
          </div>
        </div>

        {/* Patient Records List */}
        {filteredRecords.length === 0 ? (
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
              No patient records found
            </h3>
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              margin: 0
            }}>
              {searchTerm ? 'Try adjusting your search criteria.' : 'Patient records will appear here.'}
            </p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: selectedPatient ? '1fr 1fr' : '1fr',
            gap: '24px'
          }}>
            {/* Patient List */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              maxHeight: '800px',
              overflowY: 'auto'
            }}>
              <h2 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '16px'
              }}>
                Patient Records ({filteredRecords.length})
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {filteredRecords.map((record) => (
                  <div
                    key={record.patientId}
                    onClick={() => setSelectedPatient(record)}
                    style={{
                      padding: '20px',
                      backgroundColor: selectedPatient?.patientId === record.patientId ? '#f0fdfa' : 'white',
                      borderRadius: '16px',
                      border: '2px solid',
                      borderColor: selectedPatient?.patientId === record.patientId ? '#0d9488' : '#e5e7eb',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      boxShadow: selectedPatient?.patientId === record.patientId 
                        ? '0 8px 25px -5px rgba(13, 148, 136, 0.1)' 
                        : '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    onMouseEnter={(e) => {
                      if (selectedPatient?.patientId !== record.patientId) {
                        e.currentTarget.style.borderColor = '#0d9488';
                        e.currentTarget.style.backgroundColor = '#f0fdfa';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 8px 25px -5px rgba(13, 148, 136, 0.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedPatient?.patientId !== record.patientId) {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.backgroundColor = 'white';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                      }
                    }}
                  >
                    {/* Patient Header */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      marginBottom: '16px'
                    }}>
                      <div style={{
                        width: '64px',
                        height: '64px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '32px',
                        border: '3px solid #0d9488',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                      }}>
                        {record.photoIcon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{
                          fontSize: '18px',
                          fontWeight: '700',
                          color: '#111827',
                          margin: '0 0 4px 0'
                        }}>
                          {record.patientName}
                        </h3>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '13px',
                          color: '#6b7280',
                          marginBottom: '4px'
                        }}>
                          <span><strong>CPR:</strong> {record.cpr}</span>
                          <span>•</span>
                          <span>{record.age} years</span>
                          <span>•</span>
                          <span>{record.gender === 'female' ? '♀' : '♂'} {record.gender}</span>
                        </div>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '12px',
                          color: '#6b7280'
                        }}>
                          <span>📧 {record.patientEmail}</span>
                          <span>•</span>
                          <span>📞 {record.phoneNumber}</span>
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#0d9488',
                          fontWeight: '500',
                          marginTop: '4px'
                        }}>
                          {record.summaryDiagnosis}
                        </div>
                      </div>
                      <div style={{
                        textAlign: 'right'
                      }}>
                        <div style={{
                          fontSize: '24px',
                          fontWeight: '700',
                          color: '#0d9488'
                        }}>
                          {record.totalVisits}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          fontWeight: '500'
                        }}>
                          Total Visits
                        </div>
                      </div>
                    </div>

                    {/* Medical Problems */}
                    {record.medicalProblems.length > 0 && (
                      <div style={{ marginBottom: '16px' }}>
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
                          {record.medicalProblems.slice(0, 4).map((problem) => (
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
                          {record.medicalProblems.length > 4 && (
                            <div style={{
                              padding: '6px 12px',
                              backgroundColor: '#f3f4f6',
                              border: '1px solid #d1d5db',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: '500',
                              color: '#6b7280'
                            }}>
                              +{record.medicalProblems.length - 4} more
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Patient Stats */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr',
                      gap: '12px',
                      padding: '12px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px'
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#0d9488'
                        }}>
                          {record.totalVisits}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          fontWeight: '500'
                        }}>
                          Visits
                        </div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#0d9488'
                        }}>
                          {record.bloodType}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          fontWeight: '500'
                        }}>
                          Blood
                        </div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#0d9488'
                        }}>
                          {record.height}cm
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          fontWeight: '500'
                        }}>
                          Height
                        </div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#0d9488'
                        }}>
                          {record.weight}kg
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          fontWeight: '500'
                        }}>
                          Weight
                        </div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#0d9488'
                        }}>
                          {record.prescriptions.length}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: '#6b7280',
                          fontWeight: '500'
                        }}>
                          Rx
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Patient Details */}
            {selectedPatient && (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                maxHeight: '800px',
                overflowY: 'auto'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px'
                }}>
                  <h2 style={{
                    fontSize: '20px',
                    fontWeight: '600',
                    color: '#111827',
                    margin: 0
                  }}>
                    {selectedPatient.patientName}
                  </h2>
                  <button
                    onClick={() => setSelectedPatient(null)}
                    style={{
                      padding: '6px',
                      backgroundColor: '#f3f4f6',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    <svg width="16" height="16" fill="#6b7280" viewBox="0 0 24 24">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </div>

                {/* Patient Info */}
                <div style={{
                  padding: '20px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '12px',
                  marginBottom: '24px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <h4 style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#374151',
                        margin: '0 0 8px 0'
                      }}>
                        Personal Information
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>CPR:</strong> {selectedPatient.cpr}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Email:</strong> {selectedPatient.patientEmail}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Phone:</strong> {selectedPatient.phoneNumber}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Age:</strong> {selectedPatient.age} years
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Gender:</strong> {selectedPatient.gender === 'female' ? '♀ Female' : '♂ Male'}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#374151',
                        margin: '0 0 8px 0'
                      }}>
                        Medical Information
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Blood Type:</strong> {selectedPatient.bloodType}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Height:</strong> {selectedPatient.height} cm
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Weight:</strong> {selectedPatient.weight} kg
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Total Visits:</strong> {selectedPatient.totalVisits}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Last Visit:</strong> {selectedPatient.lastVisit ? formatDate(selectedPatient.lastVisit) : 'Never'}
                        </p>
                        <p style={{
                          fontSize: '13px',
                          color: '#6b7280',
                          margin: 0
                        }}>
                          <strong>Allergies:</strong> {selectedPatient.allergies.join(', ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary Diagnosis */}
                  <div style={{
                    padding: '16px',
                    backgroundColor: '#f0fdfa',
                    borderRadius: '8px',
                    marginBottom: '16px',
                    border: '1px solid #a7f3d0'
                  }}>
                    <h4 style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#065f46',
                      margin: '0 0 8px 0'
                    }}>
                      Summary Diagnosis
                    </h4>
                    <p style={{
                      fontSize: '14px',
                      color: '#047857',
                      margin: 0,
                      fontWeight: '500'
                    }}>
                      {selectedPatient.summaryDiagnosis}
                    </p>
                  </div>

                  <div>
                    <div>
                    </div>
                  </div>

                  {/* Medical Problems */}
                  {selectedPatient.medicalProblems.length > 0 && (
                    <div>
                      <h4 style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#374151',
                        margin: '0 0 12px 0'
                      }}>
                        Current Medical Conditions
                      </h4>
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px'
                      }}>
                        {selectedPatient.medicalProblems.map((problem) => (
                          <div
                            key={problem.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              padding: '8px 12px',
                              backgroundColor: `${problem.color}10`,
                              border: `2px solid ${problem.color}30`,
                              borderRadius: '8px',
                              fontSize: '13px',
                              fontWeight: '500',
                              color: problem.color
                            }}
                            title={problem.description}
                          >
                            <span style={{ fontSize: '16px' }}>{problem.icon}</span>
                            <div>
                              <div>{problem.name}</div>
                              <div style={{
                                fontSize: '11px',
                                opacity: 0.8,
                                textTransform: 'capitalize'
                              }}>
                                {problem.severity} • {problem.category}
                              </div>
                            </div>
                            {problem.severity === 'high' && (
                              <div style={{
                                width: '8px',
                                height: '8px',
                                backgroundColor: '#ef4444',
                                borderRadius: '50%',
                                marginLeft: '4px'
                              }}></div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Medical History */}
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '12px'
                  }}>
                    Medical History & Notes
                  </h3>
                  
                  {selectedPatient.medicalHistory.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedPatient.medicalHistory.map((entry, index) => (
                        <div
                          key={index}
                          style={{
                            padding: '12px',
                            backgroundColor: '#f0fdf4',
                            borderRadius: '8px',
                            border: '1px solid #bbf7d0'
                          }}
                        >
                          <p style={{
                            fontSize: '13px',
                            color: '#166534',
                            margin: 0,
                            lineHeight: '1.4'
                          }}>
                            {entry}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      fontStyle: 'italic',
                      margin: 0
                    }}>
                      No medical history available
                    </p>
                  )}
                </div>

                {/* Recent Prescriptions */}
                <div>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '12px'
                  }}>
                    Recent Prescriptions
                  </h3>
                  
                  {selectedPatient.prescriptions.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedPatient.prescriptions.slice(0, 5).map((prescription, index) => (
                        <div
                          key={index}
                          style={{
                            padding: '12px',
                            backgroundColor: '#fef3c7',
                            borderRadius: '8px',
                            border: '1px solid #fcd34d'
                          }}
                        >
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '4px'
                          }}>
                            <p style={{
                              fontSize: '14px',
                              fontWeight: '600',
                              color: '#92400e',
                              margin: 0
                            }}>
                              {prescription.diagnosis}
                            </p>
                            <span style={{
                              fontSize: '11px',
                              color: '#6b7280',
                              backgroundColor: 'white',
                              padding: '2px 6px',
                              borderRadius: '4px'
                            }}>
                              {formatDate(prescription.dateIssued)}
                            </span>
                          </div>
                          <p style={{
                            fontSize: '12px',
                            color: '#92400e',
                            margin: 0
                          }}>
                            {prescription.medications.length} medication{prescription.medications.length !== 1 ? 's' : ''} • Status: {prescription.status}
                          </p>
                        </div>
                      ))}
                      {selectedPatient.prescriptions.length > 5 && (
                        <p style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          textAlign: 'center',
                          margin: '8px 0 0 0',
                          fontStyle: 'italic'
                        }}>
                          +{selectedPatient.prescriptions.length - 5} more prescriptions
                        </p>
                      )}
                    </div>
                  ) : (
                    <p style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      fontStyle: 'italic',
                      margin: 0
                    }}>
                      No prescriptions on record
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
      <BackToTopButton />
    </div>
  );
};

export default PatientRecords;