export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number; // in minutes
  type: 'consultation' | 'follow-up' | 'check-up' | 'emergency';
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  notes?: string;
  fee: number;
  createdAt: string;
  updatedAt: string;
}

const APPOINTMENTS_STORAGE_KEY = 'patientcare_appointments';

// Default appointments for demo - using real user IDs from userStorage
const defaultAppointments: Appointment[] = [
  {
    id: '1',
    patientId: 'patient-001',
    patientName: 'Sarah Al-Khalifa',
    patientEmail: 'patient@patientcare.bh',
    doctorId: 'doctor-001',
    doctorName: 'Dr. Ahmed Al-Mansouri',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    time: '09:00',
    duration: 30,
    type: 'consultation',
    status: 'completed',
    notes: 'Consultation for viral fever symptoms',
    fee: 50,
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '2',
    patientId: 'patient-002',
    patientName: 'Ahmed Al-Mahmood',
    patientEmail: 'ahmed.mahmood@gmail.com',
    doctorId: 'doctor-001',
    doctorName: 'Dr. Ahmed Al-Mansouri',
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
    time: '10:30',
    duration: 30,
    type: 'consultation',
    status: 'completed',
    notes: 'Chest pain evaluation',
    fee: 50,
    createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
    updatedAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: '3',
    patientId: 'patient-003',
    patientName: 'Fatema Al-Zahra',
    patientEmail: 'fatema.zahra@outlook.com',
    doctorId: 'doctor-002',
    doctorName: 'Dr. Fatima Al-Zahra',
    date: new Date(Date.now() - 259200000).toISOString().split('T')[0], // 3 days ago
    time: '14:00',
    duration: 30,
    type: 'consultation',
    status: 'completed',
    notes: 'Pediatric consultation for throat infection',
    fee: 40,
    createdAt: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
    updatedAt: new Date(Date.now() - 259200000).toISOString()
  },
  {
    id: '4',
    patientId: 'patient-004',
    patientName: 'Mohammed Al-Rashid',
    patientEmail: 'mohammed.rashid@yahoo.com',
    doctorId: 'doctor-003',
    doctorName: 'Dr. Mohammed Al-Khalifa',
    date: new Date(Date.now() - 604800000).toISOString().split('T')[0], // 1 week ago
    time: '11:00',
    duration: 45,
    type: 'consultation',
    status: 'completed',
    notes: 'Orthopedic consultation for back pain',
    fee: 60,
    createdAt: new Date(Date.now() - 691200000).toISOString(), // 8 days ago
    updatedAt: new Date(Date.now() - 604800000).toISOString()
  },
  {
    id: '5',
    patientId: 'patient-005',
    patientName: 'Maryam Al-Sabah',
    patientEmail: 'maryam.sabah@gmail.com',
    doctorId: 'doctor-004',
    doctorName: 'Dr. Aisha Al-Mannai',
    date: new Date(Date.now() - 432000000).toISOString().split('T')[0], // 5 days ago
    time: '15:30',
    duration: 30,
    type: 'consultation',
    status: 'completed',
    notes: 'Dermatology consultation for skin condition',
    fee: 45,
    createdAt: new Date(Date.now() - 518400000).toISOString(), // 6 days ago
    updatedAt: new Date(Date.now() - 432000000).toISOString()
  },
  {
    id: '6',
    patientId: 'patient-006',
    patientName: 'Ali Al-Thani',
    patientEmail: 'ali.thani@hotmail.com',
    doctorId: 'doctor-005',
    doctorName: 'Dr. Hassan Al-Fadhel',
    date: new Date(Date.now() - 1209600000).toISOString().split('T')[0], // 2 weeks ago
    time: '09:30',
    duration: 45,
    type: 'consultation',
    status: 'completed',
    notes: 'Neurology consultation for headaches',
    fee: 70,
    createdAt: new Date(Date.now() - 1296000000).toISOString(), // 15 days ago
    updatedAt: new Date(Date.now() - 1209600000).toISOString()
  },
  // Additional completed appointments for main patient user to test reviews
  {
    id: 'completed_1',
    patientId: 'patient-001',
    patientName: 'Sarah Al-Khalifa',
    patientEmail: 'patient@patientcare.bh',
    doctorId: 'dr_sarah_ahmed',
    doctorName: 'Dr. Sarah Ahmed',
    date: new Date(Date.now() - 604800000).toISOString().split('T')[0], // 1 week ago
    time: '14:00',
    duration: 30,
    type: 'consultation',
    status: 'completed',
    notes: 'Cardiology consultation - excellent care received',
    fee: 75,
    createdAt: new Date(Date.now() - 691200000).toISOString(),
    updatedAt: new Date(Date.now() - 604800000).toISOString()
  },
  {
    id: 'completed_2',
    patientId: 'patient-001',
    patientName: 'Sarah Al-Khalifa',
    patientEmail: 'patient@patientcare.bh',
    doctorId: 'dr_mohammed_hassan',
    doctorName: 'Dr. Mohammed Hassan',
    date: new Date(Date.now() - 1209600000).toISOString().split('T')[0], // 2 weeks ago
    time: '10:30',
    duration: 45,
    type: 'consultation',
    status: 'completed',
    notes: 'Pediatric consultation for family member',
    fee: 60,
    createdAt: new Date(Date.now() - 1296000000).toISOString(),
    updatedAt: new Date(Date.now() - 1209600000).toISOString()
  },
  // Upcoming appointments for testing
  {
    id: 'upcoming_1',
    patientId: 'patient-007',
    patientName: 'Omar Al-Rashid',
    patientEmail: 'omar.rashid@gmail.com',
    doctorId: 'doctor-001',
    doctorName: 'Dr. Ahmed Al-Mansouri',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    time: '10:00',
    duration: 30,
    type: 'consultation',
    status: 'confirmed',
    notes: 'Follow-up consultation',
    fee: 50,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'upcoming_2',
    patientId: 'patient-008',
    patientName: 'Layla Al-Zahra',
    patientEmail: 'layla.zahra@outlook.com',
    doctorId: 'doctor-002',
    doctorName: 'Dr. Fatima Al-Zahra',
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
    time: '14:30',
    duration: 45,
    type: 'check-up',
    status: 'confirmed',
    notes: 'Annual health check-up',
    fee: 60,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pending_1',
    patientId: 'patient-009',
    patientName: 'Khalid Al-Mansoori',
    patientEmail: 'khalid.mansoori@yahoo.com',
    doctorId: 'doctor-001',
    doctorName: 'Dr. Ahmed Al-Mansouri',
    date: new Date(Date.now() + 259200000).toISOString().split('T')[0], // 3 days from now
    time: '09:30',
    duration: 30,
    type: 'consultation',
    status: 'pending',
    notes: 'New patient consultation',
    fee: 50,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'pending_2',
    patientId: 'patient-010',
    patientName: 'Amina Al-Sabah',
    patientEmail: 'amina.sabah@gmail.com',
    doctorId: 'doctor-003',
    doctorName: 'Dr. Mohammed Al-Khalifa',
    date: new Date(Date.now() + 345600000).toISOString().split('T')[0], // 4 days from now
    time: '11:15',
    duration: 30,
    type: 'follow-up',
    status: 'pending',
    notes: 'Follow-up for back pain treatment',
    fee: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'thismonth_1',
    patientId: 'patient-011',
    patientName: 'Hassan Al-Thani',
    patientEmail: 'hassan.thani@hotmail.com',
    doctorId: 'doctor-004',
    doctorName: 'Dr. Aisha Al-Mannai',
    date: new Date().toISOString().split('T')[0], // Today
    time: '16:00',
    duration: 30,
    type: 'consultation',
    status: 'completed',
    notes: 'Dermatology consultation completed today',
    fee: 55,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'thismonth_2',
    patientId: 'patient-012',
    patientName: 'Noor Al-Khalifa',
    patientEmail: 'noor.khalifa@gmail.com',
    doctorId: 'doctor-005',
    doctorName: 'Dr. Hassan Al-Fadhel',
    date: new Date(Date.now() - 432000000).toISOString().split('T')[0], // 5 days ago (this month)
    time: '13:45',
    duration: 45,
    type: 'consultation',
    status: 'completed',
    notes: 'Neurology consultation for migraines',
    fee: 70,
    createdAt: new Date(Date.now() - 518400000).toISOString(),
    updatedAt: new Date(Date.now() - 432000000).toISOString()
  }
];

export const appointmentStorage = {
  // Get all appointments
  getAllAppointments: (): Appointment[] => {
    try {
      const stored = localStorage.getItem(APPOINTMENTS_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      // Initialize with default appointments if none exist
      localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(defaultAppointments));
      return defaultAppointments;
    } catch (error) {
      console.error('Error loading appointments:', error);
      return [];
    }
  },

  // Get appointments for a specific doctor
  getDoctorAppointments: (doctorId: string): Appointment[] => {
    const appointments = appointmentStorage.getAllAppointments();
    return appointments.filter(apt => apt.doctorId === doctorId);
  },

  // Get appointments for a specific patient
  getPatientAppointments: (patientId: string): Appointment[] => {
    const appointments = appointmentStorage.getAllAppointments();
    return appointments.filter(apt => apt.patientId === patientId);
  },

  // Get appointments by status
  getAppointmentsByStatus: (status: Appointment['status']): Appointment[] => {
    const appointments = appointmentStorage.getAllAppointments();
    return appointments.filter(apt => apt.status === status);
  },

  // Get appointments for a specific date
  getAppointmentsByDate: (date: string): Appointment[] => {
    const appointments = appointmentStorage.getAllAppointments();
    return appointments.filter(apt => apt.date === date);
  },

  // Get doctor's appointments by date and status
  getDoctorAppointmentsByDateAndStatus: (doctorId: string, date: string, status?: Appointment['status']): Appointment[] => {
    const appointments = appointmentStorage.getDoctorAppointments(doctorId);
    let filtered = appointments.filter(apt => apt.date === date);
    if (status) {
      filtered = filtered.filter(apt => apt.status === status);
    }
    return filtered.sort((a, b) => a.time.localeCompare(b.time));
  },

  // Add new appointment
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Appointment => {
    const appointments = appointmentStorage.getAllAppointments();
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    appointments.push(newAppointment);
    localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(appointments));
    return newAppointment;
  },

  // Update appointment
  updateAppointment: (id: string, updates: Partial<Appointment>): boolean => {
    try {
      const appointments = appointmentStorage.getAllAppointments();
      const index = appointments.findIndex(apt => apt.id === id);
      
      if (index === -1) return false;
      
      appointments[index] = {
        ...appointments[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(appointments));
      return true;
    } catch (error) {
      console.error('Error updating appointment:', error);
      return false;
    }
  },

  // Delete appointment
  deleteAppointment: (id: string): boolean => {
    try {
      const appointments = appointmentStorage.getAllAppointments();
      const filtered = appointments.filter(apt => apt.id !== id);
      localStorage.setItem(APPOINTMENTS_STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch (error) {
      console.error('Error deleting appointment:', error);
      return false;
    }
  },

  // Confirm appointment
  confirmAppointment: (id: string): boolean => {
    return appointmentStorage.updateAppointment(id, { status: 'confirmed' });
  },

  // Cancel appointment
  cancelAppointment: (id: string, reason?: string): boolean => {
    return appointmentStorage.updateAppointment(id, { 
      status: 'cancelled',
      notes: reason ? `Cancelled: ${reason}` : 'Cancelled'
    });
  },

  // Complete appointment
  completeAppointment: (id: string, notes?: string): boolean => {
    return appointmentStorage.updateAppointment(id, { 
      status: 'completed',
      notes: notes || 'Appointment completed'
    });
  },

  // Get upcoming appointments (today and future)
  getUpcomingAppointments: (doctorId?: string): Appointment[] => {
    const appointments = doctorId 
      ? appointmentStorage.getDoctorAppointments(doctorId)
      : appointmentStorage.getAllAppointments();
    
    const today = new Date().toISOString().split('T')[0];
    return appointments
      .filter(apt => apt.date >= today && apt.status !== 'cancelled' && apt.status !== 'completed')
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare === 0) {
          return a.time.localeCompare(b.time);
        }
        return dateCompare;
      });
  },

  // Get past appointments
  getPastAppointments: (doctorId?: string): Appointment[] => {
    const appointments = doctorId 
      ? appointmentStorage.getDoctorAppointments(doctorId)
      : appointmentStorage.getAllAppointments();
    
    const today = new Date().toISOString().split('T')[0];
    return appointments
      .filter(apt => apt.date < today || apt.status === 'completed')
      .sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date); // Most recent first
        if (dateCompare === 0) {
          return b.time.localeCompare(a.time);
        }
        return dateCompare;
      });
  }
};