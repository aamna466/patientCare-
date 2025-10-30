import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useToast } from './Toast';
import { prescriptionStorage, Prescription } from '../utils/prescriptionStorage';
import { isLoggedIn } from '../utils/navigation';

const ViewPrescriptions: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    if (!isLoggedIn()) {
      showToast('Please log in to view prescriptions', 'error');
      navigate('/login');
      return;
    }

    const userData = localStorage.getItem('userData');
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        loadPrescriptions(parsedUser.id || parsedUser.email);
      } catch (error) {
        console.error('Error parsing user data:', error);
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate, showToast]);

  const loadPrescriptions = (patientId: string) => {
    const userPrescriptions = prescriptionStorage.getPatientPrescriptions(patientId);
    // Sort by date issued (newest first)
    userPrescriptions.sort((a, b) => new Date(b.dateIssued).getTime() - new Date(a.dateIssued).getTime());
    setPrescriptions(userPrescriptions);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return { bg: '#ecfdf5', border: '#d1fae5', text: '#065f46' };
      case 'completed':
        return { bg: '#f3f4f6', border: '#d1d5db', text: '#374151' };
      case 'cancelled':
        return { bg: '#fef2f2', border: '#fecaca', text: '#dc2626' };
      default:
        return { bg: '#f3f4f6', border: '#d1d5db', text: '#374151' };
    }
  };

  const handleViewPrescription = (prescription: Prescription) => {
    setSelectedPrescription(prescription);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedPrescription(null);
  };

  const handlePrintPrescription = (prescription: Prescription) => {
    // Show loading toast
    showToast('Preparing prescription for printing...', 'info');
    
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) {
      showToast('Please allow pop-ups to print prescriptions', 'error');
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Prescription - ${prescription.patientName}</title>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            margin: 0;
            padding: 30px;
            background: white;
            color: #111827;
            line-height: 1.6;
            font-size: 14px;
          }
          
          .prescription-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border: 2px solid #0d9488;
            border-radius: 12px;
            overflow: hidden;
          }
          
          .header {
            background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%);
            color: white;
            text-align: center;
            padding: 25px;
          }
          
          .logo {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 8px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          .subtitle {
            font-size: 18px;
            font-weight: 500;
            opacity: 0.9;
          }
          
          .content {
            padding: 30px;
          }
          
          .prescription-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 25px;
            margin-bottom: 30px;
            padding: 20px;
            background: #f8fafc;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
          }
          
          .info-section h3 {
            font-size: 16px;
            font-weight: 700;
            color: #0d9488;
            margin-bottom: 15px;
            border-bottom: 2px solid #0d9488;
            padding-bottom: 5px;
          }
          
          .info-item {
            margin-bottom: 12px;
          }
          
          .label {
            font-weight: 600;
            color: #374151;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          
          .value {
            color: #111827;
            font-size: 15px;
            font-weight: 500;
            margin-top: 2px;
          }
          
          .diagnosis {
            background: #ecfdf5;
            border: 2px solid #10b981;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
          }
          
          .diagnosis-title {
            font-weight: 700;
            color: #065f46;
            font-size: 18px;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
          }
          
          .diagnosis-title::before {
            content: "🩺";
            margin-right: 8px;
            font-size: 20px;
          }
          
          .diagnosis-text {
            color: #166534;
            font-size: 16px;
            font-weight: 500;
          }
          
          .medications {
            margin-bottom: 30px;
          }
          
          .medications-title {
            font-size: 20px;
            font-weight: 700;
            color: #111827;
            margin-bottom: 20px;
            border-bottom: 2px solid #0d9488;
            padding-bottom: 8px;
            display: flex;
            align-items: center;
          }
          
          .medications-title::before {
            content: "💊";
            margin-right: 10px;
            font-size: 22px;
          }
          
          .medication {
            background: #f0fdf4;
            border: 2px solid #22c55e;
            border-radius: 8px;
            padding: 18px;
            margin-bottom: 16px;
            page-break-inside: avoid;
          }
          
          .medication-name {
            font-size: 18px;
            font-weight: 700;
            color: #166534;
            margin-bottom: 12px;
            border-bottom: 1px solid #22c55e;
            padding-bottom: 6px;
          }
          
          .medication-details {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 12px;
            margin-bottom: 10px;
          }
          
          .medication-detail {
            font-size: 14px;
            color: #166534;
            background: white;
            padding: 8px 12px;
            border-radius: 6px;
            border: 1px solid #22c55e;
          }
          
          .medication-detail strong {
            color: #065f46;
          }
          
          .medication-instructions {
            font-style: italic;
            color: #166534;
            font-size: 14px;
            margin-top: 10px;
            padding: 10px;
            background: white;
            border-radius: 6px;
            border-left: 4px solid #22c55e;
          }
          
          .notes {
            background: #fef3c7;
            border: 2px solid #f59e0b;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
          }
          
          .notes-title {
            font-weight: 700;
            color: #92400e;
            font-size: 16px;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
          }
          
          .notes-title::before {
            content: "📝";
            margin-right: 8px;
            font-size: 18px;
          }
          
          .notes-text {
            color: #92400e;
            font-size: 14px;
            line-height: 1.6;
          }
          
          .footer {
            background: #f8fafc;
            text-align: center;
            border-top: 2px solid #e5e7eb;
            padding: 20px;
            color: #6b7280;
            font-size: 12px;
          }
          
          .footer p {
            margin-bottom: 5px;
          }
          
          .prescription-id {
            font-weight: 700;
            color: #0d9488;
            font-size: 13px;
          }
          
          /* Print-specific styles */
          @media print {
            body { 
              margin: 0; 
              padding: 15px;
              font-size: 12px;
            }
            
            .prescription-container {
              border: 1px solid #000;
              box-shadow: none;
            }
            
            .header {
              background: #0d9488 !important;
              -webkit-print-color-adjust: exact;
              color-adjust: exact;
            }
            
            .diagnosis, .medication, .notes {
              border: 1px solid #000;
              -webkit-print-color-adjust: exact;
              color-adjust: exact;
            }
            
            .medication {
              page-break-inside: avoid;
            }
            
            .no-print { 
              display: none !important; 
            }
            
            /* Ensure colors print correctly */
            * {
              -webkit-print-color-adjust: exact;
              color-adjust: exact;
            }
          }
          
          @page {
            margin: 0.5in;
            size: A4;
          }
        </style>
      </head>
      <body>
        <div class="prescription-container">
          <div class="header">
            <div class="logo">PatientCare</div>
            <div class="subtitle">Official Medical Prescription</div>
          </div>

          <div class="content">
            <div class="prescription-info">
              <div class="info-section">
                <h3>Patient Information</h3>
                <div class="info-item">
                  <div class="label">Full Name</div>
                  <div class="value">${prescription.patientName}</div>
                </div>
                <div class="info-item">
                  <div class="label">Email Address</div>
                  <div class="value">${prescription.patientEmail}</div>
                </div>
              </div>
              <div class="info-section">
                <h3>Prescription Details</h3>
                <div class="info-item">
                  <div class="label">Prescribing Doctor</div>
                  <div class="value">${prescription.doctorName}</div>
                </div>
                <div class="info-item">
                  <div class="label">Date Issued</div>
                  <div class="value">${formatDate(prescription.dateIssued)}</div>
                </div>
              </div>
            </div>

            <div class="diagnosis">
              <div class="diagnosis-title">Medical Diagnosis</div>
              <div class="diagnosis-text">${prescription.diagnosis}</div>
            </div>

            <div class="medications">
              <div class="medications-title">Prescribed Medications</div>
              ${prescription.medications.map(medication => `
                <div class="medication">
                  <div class="medication-name">${medication.name}</div>
                  <div class="medication-details">
                    <div class="medication-detail"><strong>Dosage:</strong> ${medication.dosage}</div>
                    <div class="medication-detail"><strong>Frequency:</strong> ${medication.frequency}</div>
                    <div class="medication-detail"><strong>Duration:</strong> ${medication.duration}</div>
                  </div>
                  ${medication.instructions ? `<div class="medication-instructions"><strong>Special Instructions:</strong> ${medication.instructions}</div>` : ''}
                </div>
              `).join('')}
            </div>

            ${prescription.notes ? `
              <div class="notes">
                <div class="notes-title">Additional Notes</div>
                <div class="notes-text">${prescription.notes}</div>
              </div>
            ` : ''}
          </div>

          <div class="footer">
            <p>This prescription was issued through the PatientCare digital platform.</p>
            <p>For any questions or concerns, please contact your healthcare provider.</p>
            <p class="prescription-id">Prescription ID: ${prescription.id}</p>
            <p>Printed on: ${new Date().toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
        </div>

        <script>
          // Auto-print when page loads with better error handling
          window.onload = function() {
            // Small delay to ensure content is fully loaded
            setTimeout(function() {
              try {
                window.print();
              } catch (error) {
                console.error('Print failed:', error);
                alert('Printing failed. Please try using your browser\\'s print function (Ctrl+P).');
              }
            }, 500);
            
            // Close window after printing or if user cancels
            window.onafterprint = function() {
              setTimeout(function() {
                window.close();
              }, 1000);
            };
            
            // Fallback: close window if print dialog is cancelled
            setTimeout(function() {
              if (!window.closed) {
                var shouldClose = confirm('Print completed? Click OK to close this window.');
                if (shouldClose) {
                  window.close();
                }
              }
            }, 10000);
          };
          
          // Handle keyboard shortcuts
          document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'p') {
              e.preventDefault();
              window.print();
            }
            if (e.key === 'Escape') {
              window.close();
            }
          });
        </script>
      </body>
      </html>
    `;

    try {
      printWindow.document.write(printContent);
      printWindow.document.close();
      
      // Focus the print window
      printWindow.focus();
      
    } catch (error) {
      console.error('Error creating print window:', error);
      showToast('Failed to open print window. Please check your browser settings.', 'error');
      printWindow.close();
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
        maxWidth: '1000px',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              backgroundColor: '#ecfdf5',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="24" height="24" fill="none" stroke="#0d9488" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 style={{
                fontSize: '32px',
                fontWeight: '700',
                color: '#111827',
                marginBottom: '4px'
              }}>
                My Prescriptions
              </h1>
              <p style={{
                fontSize: '16px',
                color: '#6b7280',
                margin: 0
              }}>
                View and manage your medical prescriptions
              </p>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '16px',
            marginTop: '24px'
          }}>
            <div style={{
              padding: '16px',
              backgroundColor: '#f0fdf4',
              borderRadius: '12px',
              border: '1px solid #dcfce7'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#166534'
              }}>
                {prescriptions.filter(p => p.status === 'active').length}
              </div>
              <div style={{
                fontSize: '14px',
                color: '#166534'
              }}>
                Active Prescriptions
              </div>
            </div>
            <div style={{
              padding: '16px',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              border: '1px solid #e5e7eb'
            }}>
              <div style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#374151'
              }}>
                {prescriptions.length}
              </div>
              <div style={{
                fontSize: '14px',
                color: '#374151'
              }}>
                Total Prescriptions
              </div>
            </div>
          </div>
        </div>

        {/* Prescriptions List */}
        {prescriptions.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '64px 32px',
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
              margin: '0 auto 24px'
            }}>
              <svg width="32" height="32" fill="none" stroke="#9ca3af" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: '#111827',
              marginBottom: '8px'
            }}>
              No prescriptions yet
            </h3>
            <p style={{
              fontSize: '16px',
              color: '#6b7280',
              marginBottom: '24px'
            }}>
              Your prescriptions from doctors will appear here once they're issued.
            </p>
            <button
              onClick={() => navigate('/doctors')}
              style={{
                padding: '12px 24px',
                backgroundColor: '#0d9488',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#0f766e';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#0d9488';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              Find Doctors
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gap: '20px'
          }}>
            {prescriptions.map((prescription) => {
              const statusColors = getStatusColor(prescription.status);
              return (
                <div
                  key={prescription.id}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '24px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #f3f4f6',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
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
                        fontWeight: '600',
                        color: '#111827',
                        marginBottom: '4px'
                      }}>
                        {prescription.diagnosis}
                      </h3>
                      <p style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        marginBottom: '8px'
                      }}>
                        Prescribed by {prescription.doctorName}
                      </p>
                      <p style={{
                        fontSize: '14px',
                        color: '#9ca3af'
                      }}>
                        Issued on {formatDate(prescription.dateIssued)}
                      </p>
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <span style={{
                        padding: '4px 12px',
                        backgroundColor: statusColors.bg,
                        color: statusColors.text,
                        border: `1px solid ${statusColors.border}`,
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '500',
                        textTransform: 'capitalize'
                      }}>
                        {prescription.status}
                      </span>
                    </div>
                  </div>

                  {/* Medications Preview */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: '#374151',
                      marginBottom: '8px'
                    }}>
                      Medications ({prescription.medications.length})
                    </h4>
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      {prescription.medications.slice(0, 3).map((medication, index) => (
                        <span
                          key={index}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#f0fdf4',
                            color: '#166534',
                            border: '1px solid #dcfce7',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '500'
                          }}
                        >
                          {medication.name} - {medication.dosage}
                        </span>
                      ))}
                      {prescription.medications.length > 3 && (
                        <span style={{
                          padding: '4px 8px',
                          backgroundColor: '#f3f4f6',
                          color: '#6b7280',
                          border: '1px solid #e5e7eb',
                          borderRadius: '12px',
                          fontSize: '12px'
                        }}>
                          +{prescription.medications.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{
                    display: 'flex',
                    gap: '12px'
                  }}>
                    <button
                      onClick={() => handleViewPrescription(prescription)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#0d9488',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#0f766e';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#0d9488';
                      }}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View Details
                    </button>
                    <button
                      onClick={() => handlePrintPrescription(prescription)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: 'white',
                        color: '#6b7280',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f9fafb';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'white';
                      }}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      Print
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Prescription Detail Modal */}
      {showModal && selectedPrescription && (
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
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px',
              paddingBottom: '16px',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#111827',
                margin: 0
              }}>
                Prescription Details
              </h2>
              <button
                onClick={handleCloseModal}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: '#f3f4f6',
                  color: '#6b7280',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#e5e7eb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Prescription Info */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '16px'
              }}>
                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '500',
                    color: '#6b7280',
                    marginBottom: '4px',
                    display: 'block'
                  }}>
                    Doctor
                  </label>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#111827'
                  }}>
                    {selectedPrescription.doctorName}
                  </div>
                </div>
                <div>
                  <label style={{
                    fontSize: '12px',
                    fontWeight: '500',
                    color: '#6b7280',
                    marginBottom: '4px',
                    display: 'block'
                  }}>
                    Date Issued
                  </label>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#111827'
                  }}>
                    {formatDate(selectedPrescription.dateIssued)}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: '#6b7280',
                  marginBottom: '4px',
                  display: 'block'
                }}>
                  Diagnosis
                </label>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#111827',
                  padding: '12px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  {selectedPrescription.diagnosis}
                </div>
              </div>
            </div>

            {/* Medications */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '16px'
              }}>
                Medications
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {selectedPrescription.medications.map((medication, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '16px',
                      backgroundColor: '#f0fdf4',
                      borderRadius: '12px',
                      border: '1px solid #dcfce7'
                    }}
                  >
                    <div style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      color: '#166534',
                      marginBottom: '8px'
                    }}>
                      {medication.name}
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                      gap: '8px',
                      marginBottom: '8px'
                    }}>
                      <div>
                        <span style={{
                          fontSize: '12px',
                          color: '#166534',
                          fontWeight: '500'
                        }}>
                          Dosage: {medication.dosage}
                        </span>
                      </div>
                      <div>
                        <span style={{
                          fontSize: '12px',
                          color: '#166534',
                          fontWeight: '500'
                        }}>
                          Frequency: {medication.frequency}
                        </span>
                      </div>
                      <div>
                        <span style={{
                          fontSize: '12px',
                          color: '#166534',
                          fontWeight: '500'
                        }}>
                          Duration: {medication.duration}
                        </span>
                      </div>
                    </div>
                    {medication.instructions && (
                      <div style={{
                        fontSize: '14px',
                        color: '#166534',
                        fontStyle: 'italic'
                      }}>
                        Instructions: {medication.instructions}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            {selectedPrescription.notes && (
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#111827',
                  marginBottom: '8px'
                }}>
                  Additional Notes
                </h3>
                <div style={{
                  padding: '12px',
                  backgroundColor: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  fontSize: '14px',
                  color: '#374151',
                  lineHeight: '1.5'
                }}>
                  {selectedPrescription.notes}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
              paddingTop: '16px',
              borderTop: '1px solid #e5e7eb'
            }}>
              <button
                onClick={() => handlePrintPrescription(selectedPrescription)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'white',
                  color: '#6b7280',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                Print Prescription
              </button>
              <button
                onClick={handleCloseModal}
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
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ViewPrescriptions;