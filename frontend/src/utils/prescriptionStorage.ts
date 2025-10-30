export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }[];
  diagnosis: string;
  notes?: string;
  dateIssued: string;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

const PRESCRIPTIONS_STORAGE_KEY = 'patientcare_prescriptions';

// Initialize sample prescriptions for demo
const initializeSamplePrescriptions = (): Prescription[] => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);

  return [
    {
      id: 'sample-prescription-1',
      patientId: 'patient-001',
      patientName: 'Sarah Al-Khalifa',
      patientEmail: 'patient@patientcare.bh',
      doctorId: 'doctor-001',
      doctorName: 'Dr. Ahmed Al-Mansouri',
      medications: [
        {
          name: 'Paracetamol',
          dosage: '500mg',
          frequency: '3 times daily',
          duration: '7 days',
          instructions: 'Take with food to avoid stomach upset'
        },
        {
          name: 'Ibuprofen',
          dosage: '400mg',
          frequency: '2 times daily',
          duration: '5 days',
          instructions: 'Take after meals, avoid if you have stomach problems'
        }
      ],
      diagnosis: 'Viral Fever with Body Aches',
      notes: 'Rest well, drink plenty of fluids. Return if symptoms worsen or fever persists beyond 3 days.',
      dateIssued: yesterday.toISOString().split('T')[0],
      status: 'active',
      createdAt: yesterday.toISOString(),
      updatedAt: yesterday.toISOString()
    },
    {
      id: 'sample-prescription-2',
      patientId: 'patient-003',
      patientName: 'Fatema Al-Zahra',
      patientEmail: 'fatema.zahra@outlook.com',
      doctorId: 'doctor-002',
      doctorName: 'Dr. Fatima Al-Zahra',
      medications: [
        {
          name: 'Amoxicillin',
          dosage: '250mg',
          frequency: '3 times daily',
          duration: '10 days',
          instructions: 'Complete the full course even if you feel better'
        }
      ],
      diagnosis: 'Bacterial Throat Infection',
      notes: 'Complete the antibiotic course. Gargle with warm salt water 3 times daily.',
      dateIssued: new Date(Date.now() - 259200000).toISOString().split('T')[0], // 3 days ago
      status: 'active',
      createdAt: new Date(Date.now() - 259200000).toISOString(),
      updatedAt: new Date(Date.now() - 259200000).toISOString()
    },
    {
      id: 'sample-prescription-3',
      patientId: 'patient-006',
      patientName: 'Ali Al-Thani',
      patientEmail: 'ali.thani@hotmail.com',
      doctorId: 'doctor-005',
      doctorName: 'Dr. Hassan Al-Fadhel',
      medications: [
        {
          name: 'Sumatriptan',
          dosage: '50mg',
          frequency: 'As needed for headache',
          duration: '1 month supply',
          instructions: 'Take at first sign of headache, maximum 2 tablets per day'
        },
        {
          name: 'Propranolol',
          dosage: '40mg',
          frequency: 'Twice daily',
          duration: '3 months',
          instructions: 'Take with food, do not stop suddenly'
        }
      ],
      diagnosis: 'Migraine Headaches',
      notes: 'Avoid known triggers. Keep a headache diary. Follow up in 1 month to assess effectiveness.',
      dateIssued: new Date(Date.now() - 1209600000).toISOString().split('T')[0], // 2 weeks ago
      status: 'active',
      createdAt: new Date(Date.now() - 1209600000).toISOString(),
      updatedAt: new Date(Date.now() - 1209600000).toISOString()
    },
    {
      id: 'sample-prescription-4',
      patientId: 'patient-004',
      patientName: 'Mohammed Al-Rashid',
      patientEmail: 'mohammed.rashid@yahoo.com',
      doctorId: 'doctor-003',
      doctorName: 'Dr. Mohammed Al-Khalifa',
      medications: [
        {
          name: 'Diclofenac Gel',
          dosage: '1% topical',
          frequency: '3 times daily',
          duration: '2 weeks',
          instructions: 'Apply to affected area, wash hands after use'
        },
        {
          name: 'Paracetamol',
          dosage: '500mg',
          frequency: 'As needed for pain',
          duration: '1 week',
          instructions: 'Maximum 8 tablets per day'
        }
      ],
      diagnosis: 'Lower Back Pain - Muscle Strain',
      notes: 'Apply heat/cold therapy. Gentle stretching exercises. Avoid heavy lifting for 2 weeks.',
      dateIssued: new Date(Date.now() - 604800000).toISOString().split('T')[0], // 1 week ago
      status: 'completed',
      createdAt: new Date(Date.now() - 604800000).toISOString(),
      updatedAt: new Date(Date.now() - 604800000).toISOString()
    }
  ];
};

export const prescriptionStorage = {
  // Get all prescriptions
  getAllPrescriptions: (): Prescription[] => {
    try {
      const stored = localStorage.getItem(PRESCRIPTIONS_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      // Initialize with sample prescriptions if none exist
      const samplePrescriptions = initializeSamplePrescriptions();
      localStorage.setItem(PRESCRIPTIONS_STORAGE_KEY, JSON.stringify(samplePrescriptions));
      return samplePrescriptions;
    } catch (error) {
      console.error('Error loading prescriptions:', error);
      return [];
    }
  },

  // Get prescriptions for a specific doctor
  getDoctorPrescriptions: (doctorId: string): Prescription[] => {
    const prescriptions = prescriptionStorage.getAllPrescriptions();
    return prescriptions.filter(prescription => prescription.doctorId === doctorId);
  },

  // Get prescriptions for a specific patient
  getPatientPrescriptions: (patientId: string): Prescription[] => {
    const prescriptions = prescriptionStorage.getAllPrescriptions();
    return prescriptions.filter(prescription => prescription.patientId === patientId);
  },

  // Add new prescription
  addPrescription: (prescription: Omit<Prescription, 'id' | 'createdAt' | 'updatedAt'>): Prescription => {
    const prescriptions = prescriptionStorage.getAllPrescriptions();
    const newPrescription: Prescription = {
      ...prescription,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    prescriptions.push(newPrescription);
    localStorage.setItem(PRESCRIPTIONS_STORAGE_KEY, JSON.stringify(prescriptions));
    return newPrescription;
  },

  // Update prescription
  updatePrescription: (id: string, updates: Partial<Prescription>): boolean => {
    try {
      const prescriptions = prescriptionStorage.getAllPrescriptions();
      const index = prescriptions.findIndex(prescription => prescription.id === id);
      
      if (index === -1) return false;
      
      prescriptions[index] = {
        ...prescriptions[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem(PRESCRIPTIONS_STORAGE_KEY, JSON.stringify(prescriptions));
      return true;
    } catch (error) {
      console.error('Error updating prescription:', error);
      return false;
    }
  },

  // Delete prescription
  deletePrescription: (id: string): boolean => {
    try {
      const prescriptions = prescriptionStorage.getAllPrescriptions();
      const filtered = prescriptions.filter(prescription => prescription.id !== id);
      localStorage.setItem(PRESCRIPTIONS_STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting prescription:', error);
      return false;
    }
  }
};