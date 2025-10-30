export interface DayAvailability {
  available: boolean;
  startTime: string;
  endTime: string;
}

export interface WeeklyAvailability {
  sunday: DayAvailability;
  monday: DayAvailability;
  tuesday: DayAvailability;
  wednesday: DayAvailability;
  thursday: DayAvailability;
  friday: DayAvailability;
  saturday: DayAvailability;
}

export interface DateSpecificAvailability {
  date: string; // YYYY-MM-DD format
  available: boolean;
  startTime?: string;
  endTime?: string;
  reason?: string; // Optional reason for unavailability
}

export interface DoctorAvailability {
  doctorId: string;
  availability: WeeklyAvailability;
  dateOverrides: DateSpecificAvailability[]; // Specific date overrides
  updatedAt: string;
}

const AVAILABILITY_STORAGE_KEY = 'patientcare_doctor_availability';

// Default availability for doctors
const defaultAvailability: WeeklyAvailability = {
  sunday: { available: false, startTime: '08:00', endTime: '17:00' },
  monday: { available: true, startTime: '08:00', endTime: '17:00' },
  tuesday: { available: true, startTime: '08:00', endTime: '17:00' },
  wednesday: { available: true, startTime: '08:00', endTime: '17:00' },
  thursday: { available: true, startTime: '08:00', endTime: '17:00' },
  friday: { available: false, startTime: '08:00', endTime: '17:00' },
  saturday: { available: false, startTime: '08:00', endTime: '17:00' }
};

export const availabilityStorage = {
  // Get all doctor availabilities
  getAllAvailabilities: (): DoctorAvailability[] => {
    try {
      const stored = localStorage.getItem(AVAILABILITY_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading availabilities:', error);
      return [];
    }
  },

  // Get availability for a specific doctor
  getDoctorAvailability: (doctorId: string): WeeklyAvailability => {
    const availabilities = availabilityStorage.getAllAvailabilities();
    const doctorAvailability = availabilities.find(av => av.doctorId === doctorId);
    return doctorAvailability ? doctorAvailability.availability : defaultAvailability;
  },

  // Set availability for a doctor
  setDoctorAvailability: (doctorId: string, availability: WeeklyAvailability, dateOverrides?: DateSpecificAvailability[]): boolean => {
    try {
      const availabilities = availabilityStorage.getAllAvailabilities();
      const existingIndex = availabilities.findIndex(av => av.doctorId === doctorId);
      
      const doctorAvailability: DoctorAvailability = {
        doctorId,
        availability,
        dateOverrides: dateOverrides || (existingIndex >= 0 ? availabilities[existingIndex].dateOverrides : []),
        updatedAt: new Date().toISOString()
      };

      if (existingIndex >= 0) {
        availabilities[existingIndex] = doctorAvailability;
      } else {
        availabilities.push(doctorAvailability);
      }

      localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(availabilities));
      return true;
    } catch (error) {
      console.error('Error saving availability:', error);
      return false;
    }
  },

  // Set date-specific availability
  setDateSpecificAvailability: (doctorId: string, dateOverride: DateSpecificAvailability): boolean => {
    try {
      const availabilities = availabilityStorage.getAllAvailabilities();
      const doctorIndex = availabilities.findIndex(av => av.doctorId === doctorId);
      
      if (doctorIndex === -1) {
        // Create new doctor availability if doesn't exist
        const newDoctorAvailability: DoctorAvailability = {
          doctorId,
          availability: defaultAvailability,
          dateOverrides: [dateOverride],
          updatedAt: new Date().toISOString()
        };
        availabilities.push(newDoctorAvailability);
      } else {
        // Update existing doctor availability
        const doctor = availabilities[doctorIndex];
        const existingOverrideIndex = doctor.dateOverrides.findIndex(override => override.date === dateOverride.date);
        
        if (existingOverrideIndex >= 0) {
          doctor.dateOverrides[existingOverrideIndex] = dateOverride;
        } else {
          doctor.dateOverrides.push(dateOverride);
        }
        
        doctor.updatedAt = new Date().toISOString();
      }

      localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(availabilities));
      return true;
    } catch (error) {
      console.error('Error saving date-specific availability:', error);
      return false;
    }
  },

  // Remove date-specific availability (revert to weekly pattern)
  removeDateSpecificAvailability: (doctorId: string, date: string): boolean => {
    try {
      const availabilities = availabilityStorage.getAllAvailabilities();
      const doctorIndex = availabilities.findIndex(av => av.doctorId === doctorId);
      
      if (doctorIndex >= 0) {
        const doctor = availabilities[doctorIndex];
        doctor.dateOverrides = doctor.dateOverrides.filter(override => override.date !== date);
        doctor.updatedAt = new Date().toISOString();
        
        localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(availabilities));
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error removing date-specific availability:', error);
      return false;
    }
  },

  // Get date-specific overrides for a doctor
  getDateOverrides: (doctorId: string): DateSpecificAvailability[] => {
    const availabilities = availabilityStorage.getAllAvailabilities();
    const doctorAvailability = availabilities.find(av => av.doctorId === doctorId);
    return doctorAvailability ? doctorAvailability.dateOverrides : [];
  },

  // Check if doctor is available on a specific date
  isDoctorAvailableOnDate: (doctorId: string, date: string): boolean => {
    // First check for date-specific overrides
    const dateOverrides = availabilityStorage.getDateOverrides(doctorId);
    const dateOverride = dateOverrides.find(override => override.date === date);
    
    if (dateOverride) {
      return dateOverride.available;
    }
    
    // Fall back to weekly pattern
    const availability = availabilityStorage.getDoctorAvailability(doctorId);
    const dayOfWeek = new Date(date).getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek] as keyof WeeklyAvailability;
    
    return availability[dayName].available;
  },

  // Get available time slots for a doctor on a specific date
  getAvailableTimeSlots: (doctorId: string, date: string): string[] => {
    if (!availabilityStorage.isDoctorAvailableOnDate(doctorId, date)) {
      return [];
    }

    // Check for date-specific overrides first
    const dateOverrides = availabilityStorage.getDateOverrides(doctorId);
    const dateOverride = dateOverrides.find(override => override.date === date);
    
    let startTime: string;
    let endTime: string;
    
    if (dateOverride && dateOverride.available) {
      // Use date-specific times if available
      startTime = dateOverride.startTime || '09:00';
      endTime = dateOverride.endTime || '17:00';
    } else {
      // Use weekly pattern
      const availability = availabilityStorage.getDoctorAvailability(doctorId);
      const dayOfWeek = new Date(date).getDay();
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const dayName = dayNames[dayOfWeek] as keyof WeeklyAvailability;
      const dayAvailability = availability[dayName];

      if (!dayAvailability.available) {
        return [];
      }

      startTime = dayAvailability.startTime;
      endTime = dayAvailability.endTime;
    }

    // Generate time slots between start and end time
    const slots: string[] = [];
    
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMinute;
    const endMinutes = endHour * 60 + endMinute;
    
    // Generate 30-minute slots
    for (let minutes = startMinutes; minutes < endMinutes; minutes += 30) {
      const hour = Math.floor(minutes / 60);
      const minute = minutes % 60;
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      slots.push(timeString);
    }
    
    return slots;
  },

  // Get available dates for a doctor (next 90 days)
  getAvailableDates: (doctorId: string): string[] => {
    const availableDates: string[] = [];
    const today = new Date();
    
    // Check next 90 days
    for (let i = 0; i < 90; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() + i);
      const dateString = checkDate.toISOString().split('T')[0];
      
      if (availabilityStorage.isDoctorAvailableOnDate(doctorId, dateString)) {
        availableDates.push(dateString);
      }
    }
    
    return availableDates;
  },

  // Initialize sample availability for demo doctors
  initializeSampleAvailability: (): void => {
    const existingAvailabilities = availabilityStorage.getAllAvailabilities();
    if (existingAvailabilities.length > 0) {
      return; // Already initialized
    }

    // Sample doctor IDs from userStorage
    const sampleDoctors = [
      'dr_sarah_ahmed',
      'dr_mohammed_hassan', 
      'dr_layla_ibrahim',
      'dr_khalid_al_mansoori',
      'doctor-001',
      'doctor-002',
      'doctor-003',
      'doctor-004',
      'doctor-005'
    ];

    const sampleAvailabilities: DoctorAvailability[] = sampleDoctors.map(doctorId => ({
      doctorId,
      availability: {
        sunday: { available: false, startTime: '08:00', endTime: '17:00' },
        monday: { available: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { available: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { available: true, startTime: '09:00', endTime: '17:00' },
        thursday: { available: true, startTime: '09:00', endTime: '17:00' },
        friday: { available: false, startTime: '08:00', endTime: '17:00' },
        saturday: { available: false, startTime: '08:00', endTime: '17:00' }
      },
      dateOverrides: [], // Initialize with empty date overrides
      updatedAt: new Date().toISOString()
    }));

    localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(sampleAvailabilities));
  },

  // Get doctor's unavailable dates (for calendar display)
  getUnavailableDates: (doctorId: string): string[] => {
    const dateOverrides = availabilityStorage.getDateOverrides(doctorId);
    return dateOverrides
      .filter(override => !override.available)
      .map(override => override.date)
      .sort();
  },

  // Set date-specific availability
  setDateAvailability: (doctorId: string, date: string, availability: { available: boolean; startTime?: string; endTime?: string; reason?: string }): boolean => {
    try {
      const availabilities = availabilityStorage.getAllAvailabilities();
      let doctorAvailability = availabilities.find(av => av.doctorId === doctorId);
      
      if (!doctorAvailability) {
        // Create new doctor availability if doesn't exist
        doctorAvailability = {
          doctorId,
          availability: defaultAvailability,
          dateOverrides: [],
          updatedAt: new Date().toISOString()
        };
        availabilities.push(doctorAvailability);
      }

      // Remove existing override for this date
      doctorAvailability.dateOverrides = doctorAvailability.dateOverrides.filter(
        override => override.date !== date
      );

      // Add new override
      doctorAvailability.dateOverrides.push({
        date,
        available: availability.available,
        startTime: availability.startTime,
        endTime: availability.endTime,
        reason: availability.reason
      });

      doctorAvailability.updatedAt = new Date().toISOString();
      
      localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(availabilities));
      return true;
    } catch (error) {
      console.error('Error setting date-specific availability:', error);
      return false;
    }
  },

  // Remove date-specific availability override
  removeDateAvailability: (doctorId: string, date: string): boolean => {
    try {
      const availabilities = availabilityStorage.getAllAvailabilities();
      const doctorAvailability = availabilities.find(av => av.doctorId === doctorId);
      
      if (!doctorAvailability) {
        return false;
      }

      // Remove the date override
      doctorAvailability.dateOverrides = doctorAvailability.dateOverrides.filter(
        override => override.date !== date
      );

      doctorAvailability.updatedAt = new Date().toISOString();
      
      localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(availabilities));
      return true;
    } catch (error) {
      console.error('Error removing date-specific availability:', error);
      return false;
    }
  }
};