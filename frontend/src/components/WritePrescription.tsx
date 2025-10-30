import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import BackToTopButton from './BackToTopButton';
import { useToast } from './Toast';
import { prescriptionStorage } from '../utils/prescriptionStorage';
import { appointmentStorage } from '../utils/appointmentStorage';
import { isLoggedIn } from '../utils/navigation';

const WritePrescription: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pastPatients, setPastPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedAppointmentDate, setSelectedAppointmentDate] = useState('');
  const [patientAppointments, setPatientAppointments] = useState<any[]>([]);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [appointmentData, setAppointmentData] = useState<any>(null);
  const [existingPrescription, setExistingPrescription] = useState<any>(null);
  const [medications, setMedications] = useState([
    {
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    }
  ]);

  useEffect(() => {
    // Check if user is logged in and is a doctor
    if (!isLoggedIn()) {
      showToast('Please log in to write prescriptions', 'error');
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
        
        // Check if coming from a specific appointment
        const appointmentInfo = localStorage.getItem('prescriptionAppointment');
        if (appointmentInfo) {
          const appointment = JSON.parse(appointmentInfo);
          setAppointmentData(appointment);
          setSelectedPatient(appointment.patientId);
          
          // Check if prescription already exists for this visit
          const existingPrescriptions = prescriptionStorage.getAllPrescriptions();
          const visitPrescription = existingPrescriptions.find(p => 
            p.patientId === appointment.patientId && 
            p.dateIssued === appointment.visitDate &&
            p.doctorId === (parsedUser.id || parsedUser.email)
          );
          
          if (visitPrescription) {
            setExistingPrescription(visitPrescription);
            setDiagnosis(visitPrescription.diagnosis);
            setNotes(visitPrescription.notes || '');
            setMedications(visitPrescription.medications);
          }
          
          // Clear the appointment data from localStorage
          localStorage.removeItem('prescriptionAppointment');
        } else {
          loadPastPatients(parsedUser.id || parsedUser.email);
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

  const loadPastPatients = (doctorId: string) => {
    const appointments = appointmentStorage.getDoctorAppointments(doctorId);
    // Get unique patients
    const uniquePatients = appointments.reduce((acc: any[], appointment) => {
      const existingPatient = acc.find(p => p.patientId === appointment.patientId);
      if (!existingPatient) {
        acc.push({
          patientId: appointment.patientId,
          patientName: appointment.patientName,
          patientEmail: appointment.patientEmail,
          lastVisit: appointment.date
        });
      }
      return acc;
    }, []);
    setPastPatients(uniquePatients);
  };

  const handlePatientChange = (patientId: string) => {
    setSelectedPatient(patientId);
    setSelectedAppointmentDate('');
    setExistingPrescription(null);
    
    if (patientId && user) {
      // Load appointments for selected patient
      const doctorAppointments = appointmentStorage.getDoctorAppointments(user.id || user.email);
      const patientAppts = doctorAppointments
        .filter(apt => apt.patientId === patientId && apt.status === 'completed')
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Most recent first
      
      setPatientAppointments(patientAppts);
    } else {
      setPatientAppointments([]);
    }
  };

  const handleAppointmentDateChange = (appointmentId: string) => {
    setSelectedAppointmentDate(appointmentId);
    
    if (appointmentId && user) {
      const selectedAppointment = patientAppointments.find(apt => apt.id === appointmentId);
      if (selectedAppointment) {
        // Check if prescription already exists for this visit
        const existingPrescriptions = prescriptionStorage.getAllPrescriptions();
        const visitPrescription = existingPrescriptions.find(p => 
          p.patientId === selectedAppointment.patientId && 
          p.dateIssued === selectedAppointment.date &&
          p.doctorId === (user.id || user.email)
        );
        
        if (visitPrescription) {
          setExistingPrescription(visitPrescription);
          setDiagnosis(visitPrescription.diagnosis);
          setNotes(visitPrescription.notes || '');
          setMedications(visitPrescription.medications);
        } else {
          // Reset form for new prescription
          setExistingPrescription(null);
          setDiagnosis('');
          setNotes('');
          setMedications([{
            name: '',
            dosage: '',
            frequency: '',
            duration: '',
            instructions: ''
          }]);
        }
      }
    }
  };

  const handleMedicationChange = (index: number, field: string, value: string) => {
    const updatedMedications = [...medications];
    updatedMedications[index] = {
      ...updatedMedications[index],
      [field]: value
    };
    setMedications(updatedMedications);
  };

  const addMedication = () => {
    setMedications([
      ...medications,
      {
        name: '',
        dosage: '',
        frequency: '',
        duration: '',
        instructions: ''
      }
    ]);
  };

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPatient || !diagnosis.trim()) {
      showToast('Please select a patient and enter a diagnosis', 'error');
      return;
    }

    // Check if appointment date is required (when not coming from specific appointment)
    if (!appointmentData && !selectedAppointmentDate) {
      showToast('Please select an appointment date', 'error');
      return;
    }

    const validMedications = medications.filter(med => 
      med.name.trim() && med.dosage.trim() && med.frequency.trim() && med.duration.trim()
    );

    if (validMedications.length === 0) {
      showToast('Please add at least one complete medication', 'error');
      return;
    }

    let patientData;
    let prescriptionDate;
    
    if (appointmentData) {
      patientData = {
        patientName: appointmentData.patientName,
        patientEmail: appointmentData.patientEmail
      };
      prescriptionDate = appointmentData.visitDate;
    } else {
      const selectedPatientData = pastPatients.find(p => p.patientId === selectedPatient);
      if (!selectedPatientData) {
        showToast('Selected patient not found', 'error');
        return;
      }
      patientData = selectedPatientData;
      
      // Get the selected appointment date
      const selectedAppointment = patientAppointments.find(apt => apt.id === selectedAppointmentDate);
      if (!selectedAppointment) {
        showToast('Selected appointment not found', 'error');
        return;
      }
      prescriptionDate = selectedAppointment.date;
    }

    try {
      if (existingPrescription) {
        // Update existing prescription
        prescriptionStorage.updatePrescription(existingPrescription.id, {
          medications: validMedications,
          diagnosis: diagnosis.trim(),
          notes: notes.trim(),
          status: 'active'
        });
        showToast('Prescription updated successfully!', 'success');
      } else {
        // Create new prescription
        prescriptionStorage.addPrescription({
          patientId: selectedPatient,
          patientName: patientData.patientName,
          patientEmail: patientData.patientEmail,
          doctorId: user.id || user.email,
          doctorName: user.name,
          medications: validMedications,
          diagnosis: diagnosis.trim(),
          notes: notes.trim(),
          dateIssued: prescriptionDate,
          status: 'active'
        });
        showToast('Prescription created successfully!', 'success');
      }
      
      // Navigate back to past patients if came from there, otherwise reset form
      if (appointmentData) {
        setTimeout(() => {
          navigate('/past-patients');
        }, 1500);
      } else {
        // Reset form
        setSelectedPatient('');
        setSelectedAppointmentDate('');
        setPatientAppointments([]);
        setDiagnosis('');
        setNotes('');
        setExistingPrescription(null);
        setMedications([{
          name: '',
          dosage: '',
          frequency: '',
          duration: '',
          instructions: ''
        }]);
      }
    } catch (error) {
      console.error('Error saving prescription:', error);
      showToast('Error saving prescription', 'error');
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
            {existingPrescription ? 'Edit Prescription' : 'Write Prescription'}
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: 0
          }}>
            {appointmentData 
              ? `${existingPrescription ? 'Edit' : 'Create'} prescription for ${appointmentData.patientName}'s visit on ${new Date(appointmentData.visitDate).toLocaleDateString()}`
              : selectedPatient && selectedAppointmentDate
              ? `${existingPrescription ? 'Edit' : 'Create'} prescription for selected appointment`
              : 'Create and send prescriptions to your patients'
            }
          </p>
          
          {(appointmentData || (selectedPatient && selectedAppointmentDate)) && (
            <div style={{
              marginTop: '16px',
              padding: '16px',
              backgroundColor: '#f0fdfa',
              borderRadius: '8px',
              border: '1px solid #a7f3d0'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '16px',
                fontSize: '14px'
              }}>
                <div>
                  <span style={{ fontWeight: '600', color: '#065f46' }}>Patient: </span>
                  <span style={{ color: '#047857' }}>
                    {appointmentData 
                      ? appointmentData.patientName 
                      : pastPatients.find(p => p.patientId === selectedPatient)?.patientName
                    }
                  </span>
                </div>
                <div>
                  <span style={{ fontWeight: '600', color: '#065f46' }}>Visit Date: </span>
                  <span style={{ color: '#047857' }}>
                    {appointmentData 
                      ? new Date(appointmentData.visitDate).toLocaleDateString()
                      : selectedAppointmentDate 
                      ? new Date(patientAppointments.find(apt => apt.id === selectedAppointmentDate)?.date || '').toLocaleDateString()
                      : ''
                    }
                  </span>
                </div>
                <div>
                  <span style={{ fontWeight: '600', color: '#065f46' }}>Type: </span>
                  <span style={{ color: '#047857', textTransform: 'capitalize' }}>
                    {appointmentData 
                      ? appointmentData.appointmentType
                      : selectedAppointmentDate
                      ? patientAppointments.find(apt => apt.id === selectedAppointmentDate)?.type
                      : ''
                    }
                  </span>
                </div>
              </div>
              {((appointmentData && appointmentData.appointmentNotes) || 
                (selectedAppointmentDate && patientAppointments.find(apt => apt.id === selectedAppointmentDate)?.notes)) && (
                <div style={{ marginTop: '8px' }}>
                  <span style={{ fontWeight: '600', color: '#065f46' }}>Visit Notes: </span>
                  <div style={{ 
                    color: '#047857',
                    marginTop: '4px',
                    wordWrap: 'break-word',
                    wordBreak: 'break-word',
                    overflowWrap: 'break-word',
                    whiteSpace: 'pre-wrap',
                    maxWidth: '100%',
                    overflow: 'hidden'
                  }}>
                    {appointmentData 
                      ? appointmentData.appointmentNotes
                      : patientAppointments.find(apt => apt.id === selectedAppointmentDate)?.notes
                    }
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Prescription Form */}
        <form onSubmit={handleSubmit}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
          }}>
            {/* Patient Selection */}
            {!appointmentData && (
              <>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#111827',
                    marginBottom: '8px'
                  }}>
                    Select Patient *
                  </label>
                  <select
                    value={selectedPatient}
                    onChange={(e) => handlePatientChange(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '16px',
                      backgroundColor: 'white',
                      boxSizing: 'border-box'
                    }}
                    required
                  >
                    <option value="">Choose a patient...</option>
                    {pastPatients.map((patient) => (
                      <option key={patient.patientId} value={patient.patientId}>
                        {patient.patientName} ({patient.patientEmail})
                      </option>
                    ))}
                  </select>
                  {pastPatients.length === 0 && (
                    <p style={{
                      fontSize: '12px',
                      color: '#ef4444',
                      marginTop: '4px'
                    }}>
                      No past patients found. You can only prescribe to patients you've seen before.
                    </p>
                  )}
                </div>

                {/* Appointment Date Selection */}
                {selectedPatient && (
                  <div style={{ marginBottom: '24px' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#111827',
                      marginBottom: '8px'
                    }}>
                      Select Appointment Date *
                    </label>
                    <select
                      value={selectedAppointmentDate}
                      onChange={(e) => handleAppointmentDateChange(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '2px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '16px',
                        backgroundColor: 'white',
                        boxSizing: 'border-box'
                      }}
                      required
                    >
                      <option value="">Choose an appointment date...</option>
                      {patientAppointments.map((appointment) => (
                        <option key={appointment.id} value={appointment.id}>
                          {new Date(appointment.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })} - {appointment.type} ({appointment.time})
                        </option>
                      ))}
                    </select>
                    {patientAppointments.length === 0 && selectedPatient && (
                      <p style={{
                        fontSize: '12px',
                        color: '#ef4444',
                        marginTop: '4px'
                      }}>
                        No completed appointments found for this patient.
                      </p>
                    )}
                    {selectedAppointmentDate && existingPrescription && (
                      <div style={{
                        marginTop: '8px',
                        padding: '12px',
                        backgroundColor: '#fef3c7',
                        borderRadius: '6px',
                        border: '1px solid #fcd34d'
                      }}>
                        <p style={{
                          fontSize: '12px',
                          color: '#92400e',
                          margin: 0,
                          fontWeight: '500'
                        }}>
                          ⚠️ A prescription already exists for this visit. You can edit it below.
                        </p>
                      </div>
                    )}
                    {selectedAppointmentDate && !existingPrescription && (
                      <div style={{
                        marginTop: '8px',
                        padding: '12px',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '6px',
                        border: '1px solid #bbf7d0'
                      }}>
                        <p style={{
                          fontSize: '12px',
                          color: '#166534',
                          margin: 0,
                          fontWeight: '500'
                        }}>
                          ✅ Ready to create a new prescription for this visit.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Diagnosis */}
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Diagnosis *
              </label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Enter the diagnosis"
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
                required
              />
            </div>

            {/* Medications */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px'
              }}>
                <label style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#111827'
                }}>
                  Medications *
                </label>
                <button
                  type="button"
                  onClick={addMedication}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#0d9488',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                  </svg>
                  Add Medication
                </button>
              </div>

              {medications.map((medication, index) => (
                <div key={index} style={{
                  padding: '20px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '16px'
                  }}>
                    <h3 style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#111827',
                      margin: 0
                    }}>
                      Medication {index + 1}
                    </h3>
                    {medications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMedication(index)}
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          border: '1px solid #fecaca',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '500',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Medication Name *
                      </label>
                      <input
                        type="text"
                        value={medication.name}
                        onChange={(e) => handleMedicationChange(index, 'name', e.target.value)}
                        placeholder="e.g., Paracetamol"
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '14px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '500',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Dosage *
                      </label>
                      <input
                        type="text"
                        value={medication.dosage}
                        onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                        placeholder="e.g., 500mg"
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '14px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '16px',
                    marginBottom: '16px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '500',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Frequency *
                      </label>
                      <input
                        type="text"
                        value={medication.frequency}
                        onChange={(e) => handleMedicationChange(index, 'frequency', e.target.value)}
                        placeholder="e.g., 3 times daily"
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '14px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '12px',
                        fontWeight: '500',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Duration *
                      </label>
                      <input
                        type="text"
                        value={medication.duration}
                        onChange={(e) => handleMedicationChange(index, 'duration', e.target.value)}
                        placeholder="e.g., 7 days"
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          border: '1px solid #d1d5db',
                          borderRadius: '6px',
                          fontSize: '14px',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: '500',
                      color: '#6b7280',
                      marginBottom: '4px'
                    }}>
                      Instructions
                    </label>
                    <textarea
                      value={medication.instructions}
                      onChange={(e) => handleMedicationChange(index, 'instructions', e.target.value)}
                      placeholder="e.g., Take with food, avoid alcohol"
                      rows={2}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px',
                        resize: 'vertical',
                        fontFamily: 'inherit',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Notes */}
            <div style={{ marginBottom: '32px' }}>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '8px'
              }}>
                Additional Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional instructions or notes for the patient"
                rows={4}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '16px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0d9488'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
            </div>

            {/* Submit Button */}
            <div style={{ textAlign: 'center' }}>
              <button
                type="submit"
                disabled={!appointmentData && (pastPatients.length === 0 || !selectedPatient || !selectedAppointmentDate)}
                style={{
                  padding: '12px 32px',
                  backgroundColor: (!appointmentData && (pastPatients.length === 0 || !selectedPatient || !selectedAppointmentDate)) ? '#9ca3af' : '#0d9488',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: (!appointmentData && (pastPatients.length === 0 || !selectedPatient || !selectedAppointmentDate)) ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (appointmentData || (pastPatients.length > 0 && selectedPatient && selectedAppointmentDate)) {
                    e.currentTarget.style.backgroundColor = '#0f766e';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (appointmentData || (pastPatients.length > 0 && selectedPatient && selectedAppointmentDate)) {
                    e.currentTarget.style.backgroundColor = '#0d9488';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }
                }}
              >
                {existingPrescription ? 'Update Prescription' : 'Send Prescription'}
              </button>
              <p style={{
                fontSize: '12px',
                color: '#6b7280',
                marginTop: '8px',
                margin: '8px 0 0 0'
              }}>
                {appointmentData 
                  ? `This prescription will be linked to the visit on ${new Date(appointmentData.visitDate).toLocaleDateString()}`
                  : selectedAppointmentDate
                  ? `This prescription will be linked to the visit on ${new Date(patientAppointments.find(apt => apt.id === selectedAppointmentDate)?.date || '').toLocaleDateString()}`
                  : 'Please select a patient and appointment date to continue'
                }
              </p>
            </div>
          </div>
        </form>
      </div>

      <Footer />
      <BackToTopButton />
    </div>
  );
};

export default WritePrescription;