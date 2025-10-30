// Utility functions for managing user credentials in localStorage
// In a real application, this would be handled by a backend API

export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // In real app, this would be hashed
  userType: 'patient' | 'doctor';
  cpr: string;
  status: 'active' | 'pending_verification' | 'verified';
  createdAt: string;
  // Doctor-specific fields
  specialization?: string;
  specializations?: string[];
  consultationFee?: number;
  experience?: string;
  qualifications?: string;
  availability?: {
    [key: string]: {
      available: boolean;
      startTime: string;
      endTime: string;
    };
  };
  rating?: number;
  reviewCount?: number;
  totalReviews?: number;
  profilePicture?: string;
  bio?: string;
  languages?: string[];
  phone?: string;
  hospital?: string;
  location?: string;
  clinicAddress?: string;
}

export const userStorage = {
  // Get all registered users
  getAllUsers: (): User[] => {
    try {
      return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    } catch {
      return [];
    }
  },

  // Add a new user
  addUser: (user: User): boolean => {
    try {
      const users = userStorage.getAllUsers();
      
      // Check if user already exists
      if (users.some(existingUser => existingUser.email === user.email)) {
        return false; // User already exists
      }

      users.push(user);
      localStorage.setItem('registeredUsers', JSON.stringify(users));
      return true;
    } catch {
      return false;
    }
  },

  // Find user by email and password
  findUser: (email: string, password: string, userType?: string): User | null => {
    try {
      const users = userStorage.getAllUsers();
      return users.find(user => 
        user.email === email && 
        user.password === password &&
        (!userType || user.userType === userType)
      ) || null;
    } catch {
      return null;
    }
  },

  // Check if user exists by email
  userExists: (email: string): boolean => {
    try {
      const users = userStorage.getAllUsers();
      return users.some(user => user.email === email);
    } catch {
      return false;
    }
  },

  // Update user status (for doctor verification)
  updateUserStatus: (email: string, status: User['status']): boolean => {
    try {
      const users = userStorage.getAllUsers();
      const userIndex = users.findIndex(user => user.email === email);
      
      if (userIndex !== -1) {
        users[userIndex].status = status;
        localStorage.setItem('registeredUsers', JSON.stringify(users));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  // Clear all users (for testing/demo purposes)
  clearAllUsers: (): void => {
    localStorage.removeItem('registeredUsers');
  },

  // Get user count by type
  getUserCount: (): { patients: number; doctors: number; total: number } => {
    try {
      const users = userStorage.getAllUsers();
      const patients = users.filter(user => user.userType === 'patient').length;
      const doctors = users.filter(user => user.userType === 'doctor').length;
      return { patients, doctors, total: users.length };
    } catch {
      return { patients: 0, doctors: 0, total: 0 };
    }
  }
};

// Default demo users for testing
export const initializeDemoUsers = (): void => {
  const demoUsers: User[] = [
    // 15 Patient Users
    {
      id: 'patient-001',
      name: 'Sarah Al-Khalifa',
      email: 'patient@patientcare.bh',
      password: 'password',
      userType: 'patient',
      cpr: '123456789',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-1234-5678',
      location: 'Manama, Bahrain'
    },
    {
      id: 'patient-002',
      name: 'Ahmed Al-Mahmood',
      email: 'ahmed.mahmood@gmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '234567890',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-2345-6789',
      location: 'Riffa, Bahrain'
    },
    {
      id: 'patient-003',
      name: 'Fatema Al-Zahra',
      email: 'fatema.zahra@outlook.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '345678901',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-3456-7890',
      location: 'Muharraq, Bahrain'
    },
    {
      id: 'patient-004',
      name: 'Mohammed Al-Rashid',
      email: 'mohammed.rashid@yahoo.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '456789012',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-4567-8901',
      location: 'Hamad Town, Bahrain'
    },
    {
      id: 'patient-005',
      name: 'Maryam Al-Sabah',
      email: 'maryam.sabah@gmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '567890123',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-5678-9012',
      location: 'Isa Town, Bahrain'
    },
    {
      id: 'patient-006',
      name: 'Ali Al-Thani',
      email: 'ali.thani@hotmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '678901234',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-6789-0123',
      location: 'Sitra, Bahrain'
    },
    {
      id: 'patient-007',
      name: 'Noora Al-Khalil',
      email: 'noora.khalil@gmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '789012345',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-7890-1234',
      location: 'Budaiya, Bahrain'
    },
    {
      id: 'patient-008',
      name: 'Hassan Al-Fadhel',
      email: 'hassan.fadhel@outlook.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '890123456',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-8901-2345',
      location: 'Jidhafs, Bahrain'
    },
    {
      id: 'patient-009',
      name: 'Zahra Al-Mutawa',
      email: 'zahra.mutawa@yahoo.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '901234567',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-9012-3456',
      location: 'Tubli, Bahrain'
    },
    {
      id: 'patient-010',
      name: 'Omar Al-Dosari',
      email: 'omar.dosari@gmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '012345678',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-0123-4567',
      location: 'Seef, Bahrain'
    },
    {
      id: 'patient-011',
      name: 'Aisha Al-Mannai',
      email: 'aisha.mannai@hotmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '123450987',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-1234-0987',
      location: 'Adliya, Bahrain'
    },
    {
      id: 'patient-012',
      name: 'Khalid Al-Ansari',
      email: 'khalid.ansari@outlook.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '234509876',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-2345-0987',
      location: 'Zinj, Bahrain'
    },
    {
      id: 'patient-013',
      name: 'Latifa Al-Zayani',
      email: 'latifa.zayani@gmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '345098765',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-3450-9876',
      location: 'Sanabis, Bahrain'
    },
    {
      id: 'patient-014',
      name: 'Yusuf Al-Hawaj',
      email: 'yusuf.hawaj@yahoo.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '450987654',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-4509-8765',
      location: 'Gudaibiya, Bahrain'
    },
    {
      id: 'patient-015',
      name: 'Huda Al-Baharna',
      email: 'huda.baharna@hotmail.com',
      password: 'patient123',
      userType: 'patient',
      cpr: '509876543',
      status: 'active',
      createdAt: new Date().toISOString(),
      phone: '+973-5098-7654',
      location: 'Juffair, Bahrain'
    },

    // 15 Doctor Users
    {
      id: 'doctor-001',
      name: 'Dr. Ahmed Al-Mansouri',
      email: 'doctor@patientcare.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '987654321',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Cardiology',
      specializations: ['Cardiology', 'Internal Medicine'],
      consultationFee: 50,
      experience: '15 years',
      qualifications: 'MD, FACC, Board Certified Cardiologist',
      rating: 4.8,
      reviewCount: 127,
      totalReviews: 127,
      bio: 'Experienced cardiologist specializing in heart disease prevention and treatment.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1001',
      hospital: 'Bahrain Specialist Hospital',
      location: 'Juffair, Bahrain',
      clinicAddress: 'Building 2345, Road 2830, Juffair 428',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-002',
      name: 'Dr. Fatima Al-Zahra',
      email: 'fatima.zahra@bmc.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '876543210',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Pediatrics',
      specializations: ['Pediatrics', 'Child Development'],
      consultationFee: 40,
      experience: '12 years',
      qualifications: 'MD, FAAP, Pediatric Specialist',
      rating: 4.9,
      reviewCount: 89,
      totalReviews: 89,
      bio: 'Dedicated pediatrician with expertise in child healthcare and development.',
      languages: ['Arabic', 'English', 'French'],
      phone: '+973-1700-1002',
      hospital: 'Bahrain Medical Center',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 1234, Road 1234, Manama 317',
      availability: {
        sunday: { available: true, startTime: '08:00', endTime: '16:00' },
        monday: { available: true, startTime: '08:00', endTime: '16:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '16:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '08:00', endTime: '16:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '09:00', endTime: '13:00' }
      }
    },
    {
      id: 'doctor-003',
      name: 'Dr. Mohammed Al-Khalifa',
      email: 'mohammed.khalifa@kims.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '765432109',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Orthopedics',
      specializations: ['Orthopedics', 'Sports Medicine'],
      consultationFee: 60,
      experience: '18 years',
      qualifications: 'MD, MS Orthopedics, Fellowship in Sports Medicine',
      rating: 4.7,
      reviewCount: 156,
      totalReviews: 156,
      bio: 'Orthopedic surgeon specializing in joint replacement and sports injuries.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1003',
      hospital: 'King Hamad University Hospital',
      location: 'Busaiteen, Bahrain',
      clinicAddress: 'Building 2435, Road 2835, Busaiteen 235',
      availability: {
        sunday: { available: true, startTime: '10:00', endTime: '18:00' },
        monday: { available: true, startTime: '10:00', endTime: '18:00' },
        tuesday: { available: true, startTime: '10:00', endTime: '18:00' },
        wednesday: { available: true, startTime: '10:00', endTime: '18:00' },
        thursday: { available: true, startTime: '10:00', endTime: '18:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-004',
      name: 'Dr. Aisha Al-Mannai',
      email: 'aisha.mannai@awali.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '654321098',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Dermatology',
      specializations: ['Dermatology', 'Cosmetic Dermatology'],
      consultationFee: 45,
      experience: '10 years',
      qualifications: 'MD, Dermatology Specialist, Aesthetic Medicine Certificate',
      rating: 4.6,
      reviewCount: 73,
      totalReviews: 73,
      bio: 'Dermatologist specializing in skin conditions and aesthetic treatments.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1004',
      hospital: 'Awali Hospital',
      location: 'Awali, Bahrain',
      clinicAddress: 'Building 567, Road 567, Awali 230',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '10:00', endTime: '14:00' }
      }
    },
    {
      id: 'doctor-005',
      name: 'Dr. Hassan Al-Fadhel',
      email: 'hassan.fadhel@smcbh.com',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '543210987',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Neurology',
      specializations: ['Neurology', 'Epilepsy'],
      consultationFee: 70,
      experience: '20 years',
      qualifications: 'MD, DM Neurology, Fellowship in Epilepsy',
      rating: 4.9,
      reviewCount: 94,
      totalReviews: 94,
      bio: 'Neurologist with expertise in treating neurological disorders and epilepsy.',
      languages: ['Arabic', 'English', 'German'],
      phone: '+973-1700-1005',
      hospital: 'Salmaniya Medical Complex',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 890, Road 890, Manama 315',
      availability: {
        sunday: { available: true, startTime: '08:00', endTime: '16:00' },
        monday: { available: true, startTime: '08:00', endTime: '16:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '16:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '08:00', endTime: '16:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-006',
      name: 'Dr. Noora Al-Khalil',
      email: 'noora.khalil@ibnalnafees.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '432109876',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Gynecology',
      specializations: ['Gynecology', 'Obstetrics'],
      consultationFee: 55,
      experience: '14 years',
      qualifications: 'MD, MS Gynecology, FRCOG',
      rating: 4.8,
      reviewCount: 112,
      totalReviews: 112,
      bio: 'Gynecologist and obstetrician providing comprehensive women\'s healthcare.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1006',
      hospital: 'Ibn Al-Nafees Hospital',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 1122, Road 1122, Manama 319',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '09:00', endTime: '13:00' }
      }
    },
    {
      id: 'doctor-007',
      name: 'Dr. Ali Al-Thani',
      email: 'ali.thani@royalbh.com',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '321098765',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Psychiatry',
      specializations: ['Psychiatry', 'Psychology'],
      consultationFee: 65,
      experience: '16 years',
      qualifications: 'MD, DPM, Fellowship in Child Psychiatry',
      rating: 4.7,
      reviewCount: 68,
      totalReviews: 68,
      bio: 'Psychiatrist specializing in mental health and behavioral disorders.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1007',
      hospital: 'Royal Bahrain Hospital',
      location: 'Riffa, Bahrain',
      clinicAddress: 'Building 3344, Road 3344, Riffa 901',
      availability: {
        sunday: { available: true, startTime: '10:00', endTime: '18:00' },
        monday: { available: true, startTime: '10:00', endTime: '18:00' },
        tuesday: { available: true, startTime: '10:00', endTime: '18:00' },
        wednesday: { available: true, startTime: '10:00', endTime: '18:00' },
        thursday: { available: true, startTime: '10:00', endTime: '18:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-008',
      name: 'Dr. Zahra Al-Mutawa',
      email: 'zahra.mutawa@americanmission.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '210987654',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Ophthalmology',
      specializations: ['Ophthalmology', 'Retinal Surgery'],
      consultationFee: 75,
      experience: '22 years',
      qualifications: 'MD, MS Ophthalmology, Fellowship in Vitreoretinal Surgery',
      rating: 4.9,
      reviewCount: 145,
      totalReviews: 145,
      bio: 'Ophthalmologist specializing in retinal diseases and eye surgery.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1008',
      hospital: 'American Mission Hospital',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 5566, Road 5566, Manama 321',
      availability: {
        sunday: { available: true, startTime: '08:00', endTime: '16:00' },
        monday: { available: true, startTime: '08:00', endTime: '16:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '16:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '08:00', endTime: '16:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-009',
      name: 'Dr. Omar Al-Dosari',
      email: 'omar.dosari@noor.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '109876543',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Urology',
      specializations: ['Urology', 'Kidney Stones'],
      consultationFee: 60,
      experience: '13 years',
      qualifications: 'MD, MS Urology, Fellowship in Endourology',
      rating: 4.6,
      reviewCount: 87,
      totalReviews: 87,
      bio: 'Urologist specializing in kidney stones and minimally invasive procedures.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1009',
      hospital: 'Noor Specialist Hospital',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 7788, Road 7788, Manama 323',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '10:00', endTime: '14:00' }
      }
    },
    {
      id: 'doctor-010',
      name: 'Dr. Khalid Al-Ansari',
      email: 'khalid.ansari@gulf.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '098765432',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'ENT',
      specializations: ['ENT', 'Head and Neck Surgery'],
      consultationFee: 50,
      experience: '11 years',
      qualifications: 'MD, MS ENT, Fellowship in Head and Neck Surgery',
      rating: 4.5,
      reviewCount: 76,
      totalReviews: 76,
      bio: 'ENT specialist focusing on ear, nose, throat, and head & neck conditions.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1010',
      hospital: 'Gulf Dental & Medical Center',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 9900, Road 9900, Manama 325',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-011',
      name: 'Dr. Latifa Al-Zayani',
      email: 'latifa.zayani@joslin.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '987654320',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Endocrinology',
      specializations: ['Endocrinology', 'Diabetes'],
      consultationFee: 65,
      experience: '17 years',
      qualifications: 'MD, DM Endocrinology, Diabetes Specialist',
      rating: 4.8,
      reviewCount: 103,
      totalReviews: 103,
      bio: 'Endocrinologist specializing in diabetes management and hormonal disorders.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1011',
      hospital: 'Joslin Diabetes Center',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 1010, Road 1010, Manama 327',
      availability: {
        sunday: { available: true, startTime: '08:00', endTime: '16:00' },
        monday: { available: true, startTime: '08:00', endTime: '16:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '16:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '08:00', endTime: '16:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '09:00', endTime: '13:00' }
      }
    },
    {
      id: 'doctor-012',
      name: 'Dr. Yusuf Al-Hawaj',
      email: 'yusuf.hawaj@alkindy.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '876543209',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Gastroenterology',
      specializations: ['Gastroenterology', 'Hepatology'],
      consultationFee: 70,
      experience: '19 years',
      qualifications: 'MD, DM Gastroenterology, Fellowship in Hepatology',
      rating: 4.7,
      reviewCount: 91,
      totalReviews: 91,
      bio: 'Gastroenterologist specializing in digestive system and liver diseases.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1012',
      hospital: 'Al-Kindy Medical Center',
      location: 'Riffa, Bahrain',
      clinicAddress: 'Building 1212, Road 1212, Riffa 903',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-013',
      name: 'Dr. Huda Al-Baharna',
      email: 'huda.baharna@alahli.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '765432108',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Rheumatology',
      specializations: ['Rheumatology', 'Arthritis'],
      consultationFee: 55,
      experience: '14 years',
      qualifications: 'MD, DM Rheumatology, Arthritis Specialist',
      rating: 4.6,
      reviewCount: 82,
      totalReviews: 82,
      bio: 'Rheumatologist specializing in arthritis and autoimmune diseases.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1013',
      hospital: 'Al-Ahli Hospital',
      location: 'Manama, Bahrain',
      clinicAddress: 'Building 1414, Road 1414, Manama 329',
      availability: {
        sunday: { available: true, startTime: '10:00', endTime: '18:00' },
        monday: { available: true, startTime: '10:00', endTime: '18:00' },
        tuesday: { available: true, startTime: '10:00', endTime: '18:00' },
        wednesday: { available: true, startTime: '10:00', endTime: '18:00' },
        thursday: { available: true, startTime: '10:00', endTime: '18:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '10:00', endTime: '14:00' }
      }
    },
    {
      id: 'doctor-014',
      name: 'Dr. Abdulla Al-Mahmeed',
      email: 'abdulla.mahmeed@alfarabi.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '654321087',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Pulmonology',
      specializations: ['Pulmonology', 'Respiratory Medicine'],
      consultationFee: 60,
      experience: '16 years',
      qualifications: 'MD, DM Pulmonology, Sleep Medicine Certificate',
      rating: 4.8,
      reviewCount: 95,
      totalReviews: 95,
      bio: 'Pulmonologist specializing in respiratory diseases and sleep disorders.',
      languages: ['Arabic', 'English'],
      phone: '+973-1700-1014',
      hospital: 'Al-Farabi Medical Center',
      location: 'Sitra, Bahrain',
      clinicAddress: 'Building 1616, Road 1616, Sitra 240',
      availability: {
        sunday: { available: true, startTime: '08:00', endTime: '16:00' },
        monday: { available: true, startTime: '08:00', endTime: '16:00' },
        tuesday: { available: true, startTime: '08:00', endTime: '16:00' },
        wednesday: { available: true, startTime: '08:00', endTime: '16:00' },
        thursday: { available: true, startTime: '08:00', endTime: '16:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: false, startTime: '', endTime: '' }
      }
    },
    {
      id: 'doctor-015',
      name: 'Dr. Mariam Al-Qassemi',
      email: 'mariam.qassemi@almoayyed.bh',
      password: 'doctor123',
      userType: 'doctor',
      cpr: '543210986',
      status: 'verified',
      createdAt: new Date().toISOString(),
      specialization: 'Oncology',
      specializations: ['Oncology', 'Hematology'],
      consultationFee: 80,
      experience: '21 years',
      qualifications: 'MD, DM Oncology, Fellowship in Hematology',
      rating: 4.9,
      reviewCount: 134,
      totalReviews: 134,
      bio: 'Oncologist specializing in cancer treatment and blood disorders.',
      languages: ['Arabic', 'English', 'French'],
      phone: '+973-1700-1015',
      hospital: 'Al-Moayyed Medical Center',
      location: 'Seef, Bahrain',
      clinicAddress: 'Building 1818, Road 1818, Seef 436',
      availability: {
        sunday: { available: true, startTime: '09:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '', endTime: '' },
        saturday: { available: true, startTime: '10:00', endTime: '14:00' }
      }
    }
  ];

  // Add demo users if they don't already exist
  const existingUsers = userStorage.getAllUsers();
  demoUsers.forEach(user => {
    // Only add if this specific user doesn't already exist
    if (!existingUsers.some(existingUser => existingUser.email === user.email)) {
      userStorage.addUser(user);
    }
  });
};

// Force initialize all demo users (for testing/reset purposes)
export const forceInitializeDemoUsers = (): void => {
  const demoUsers: User[] = [
    // Same user array as above - but we'll just reference the main function
  ];
  
  // Clear existing users and add all demo users
  userStorage.clearAllUsers();
  initializeDemoUsers();
};