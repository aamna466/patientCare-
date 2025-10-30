export interface Review {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  appointmentId: string;
  rating: number; // 1-5 stars
  comment: string; // max 100 characters, English only
  createdAt: string;
}

class ReviewStorage {
  private storageKey = 'patientcare_reviews';

  getAllReviews(): Review[] {
    try {
      const reviews = localStorage.getItem(this.storageKey);
      return reviews ? JSON.parse(reviews) : [];
    } catch (error) {
      console.error('Error loading reviews:', error);
      return [];
    }
  }

  getReviewsByDoctorId(doctorId: string): Review[] {
    return this.getAllReviews().filter(review => review.doctorId === doctorId);
  }

  getReviewByAppointmentId(appointmentId: string): Review | null {
    return this.getAllReviews().find(review => review.appointmentId === appointmentId) || null;
  }

  addReview(review: Omit<Review, 'id' | 'createdAt'>): Review {
    const reviews = this.getAllReviews();
    
    // Check if review already exists for this appointment
    const existingReview = reviews.find(r => r.appointmentId === review.appointmentId);
    if (existingReview) {
      throw new Error('Review already exists for this appointment');
    }

    // Validate comment (English characters only, max 100 chars)
    if (!this.isValidComment(review.comment)) {
      throw new Error('Comment must be 100 characters or less and contain only English letters, numbers, and basic punctuation');
    }

    // Validate rating
    if (review.rating < 1 || review.rating > 5) {
      throw new Error('Rating must be between 1 and 5 stars');
    }

    const newReview: Review = {
      ...review,
      id: this.generateId(),
      createdAt: new Date().toISOString()
    };

    reviews.push(newReview);
    localStorage.setItem(this.storageKey, JSON.stringify(reviews));
    
    return newReview;
  }

  updateReview(reviewId: string, updates: Partial<Pick<Review, 'rating' | 'comment'>>): Review {
    const reviews = this.getAllReviews();
    const reviewIndex = reviews.findIndex(r => r.id === reviewId);
    
    if (reviewIndex === -1) {
      throw new Error('Review not found');
    }

    if (updates.comment && !this.isValidComment(updates.comment)) {
      throw new Error('Comment must be 100 characters or less and contain only English letters, numbers, and basic punctuation');
    }

    if (updates.rating && (updates.rating < 1 || updates.rating > 5)) {
      throw new Error('Rating must be between 1 and 5 stars');
    }

    reviews[reviewIndex] = { ...reviews[reviewIndex], ...updates };
    localStorage.setItem(this.storageKey, JSON.stringify(reviews));
    
    return reviews[reviewIndex];
  }

  deleteReview(reviewId: string): boolean {
    const reviews = this.getAllReviews();
    const filteredReviews = reviews.filter(r => r.id !== reviewId);
    
    if (filteredReviews.length === reviews.length) {
      return false; // Review not found
    }

    localStorage.setItem(this.storageKey, JSON.stringify(filteredReviews));
    return true;
  }

  getDoctorRatingStats(doctorId: string): { averageRating: number; totalReviews: number } {
    const reviews = this.getReviewsByDoctorId(doctorId);
    
    if (reviews.length === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = Math.round((totalRating / reviews.length) * 10) / 10; // Round to 1 decimal
    
    return { averageRating, totalReviews: reviews.length };
  }

  private isValidComment(comment: string): boolean {
    // Check length
    if (comment.length > 100) {
      return false;
    }

    // Check for English characters only (letters, numbers, spaces, basic punctuation)
    const englishOnlyRegex = /^[a-zA-Z0-9\s.,!?'"()-]*$/;
    return englishOnlyRegex.test(comment);
  }

  private generateId(): string {
    return 'review_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Initialize with some sample reviews for demo purposes
  initializeSampleReviews(): void {
    const existingReviews = this.getAllReviews();
    if (existingReviews.length > 0) {
      return; // Already initialized
    }

    const sampleReviews: Omit<Review, 'id' | 'createdAt'>[] = [
      {
        doctorId: 'dr_sarah_ahmed',
        patientId: 'patient_1',
        patientName: 'Ahmed Al-Rashid',
        appointmentId: 'sample_appointment_1',
        rating: 5,
        comment: 'Excellent doctor, very professional and caring. Highly recommend for cardiology consultations.'
      },
      {
        doctorId: 'dr_sarah_ahmed',
        patientId: 'patient_2',
        patientName: 'Fatima Al-Zahra',
        appointmentId: 'sample_appointment_2',
        rating: 4,
        comment: 'Great experience, thorough examination and clear explanations of the treatment plan.'
      },
      {
        doctorId: 'dr_mohammed_hassan',
        patientId: 'patient_3',
        patientName: 'Omar Al-Mansouri',
        appointmentId: 'sample_appointment_3',
        rating: 5,
        comment: 'Outstanding pediatrician, my children love visiting Dr Hassan. Very patient and gentle.'
      },
      {
        doctorId: 'dr_layla_ibrahim',
        patientId: 'patient_4',
        patientName: 'Maryam Al-Khalifa',
        appointmentId: 'sample_appointment_4',
        rating: 4,
        comment: 'Professional dermatologist with modern equipment. Effective treatment for skin conditions.'
      },
      {
        doctorId: 'dr_khalid_al_mansoori',
        patientId: 'patient_5',
        patientName: 'Hassan Al-Bahrani',
        appointmentId: 'sample_appointment_5',
        rating: 5,
        comment: 'Exceptional orthopedic surgeon, successful knee surgery with excellent post care support.'
      }
    ];

    sampleReviews.forEach(review => {
      try {
        this.addReview(review);
      } catch (error) {
        console.log('Sample review already exists or invalid:', error);
      }
    });
  }
}

export const reviewStorage = new ReviewStorage();