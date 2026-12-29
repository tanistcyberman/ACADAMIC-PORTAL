import axios from 'axios';

const isLocalHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV || isLocalHost ? '' : 'https://acadamic-portal.onrender.com'),
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: async (credentials: any) => {
    const res = await api.post('/api/auth/login', credentials);
    return res.data;
  },
  register: async (data: any) => {
    const res = await api.post('/api/auth/register', data);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get('/api/auth/me');
    return res.data;
  },
  changePassword: async (currentPassword: string, newPassword: string) => {
    const res = await api.post('/api/auth/change-password', { currentPassword, newPassword });
    return res.data;
  },
};

export const adminApi = {
  getSchedule: async (grade?: number) => {
    const res = await api.get('/api/admin/schedule', { params: { grade } });
    return res.data;
  },
  saveSchedule: async (data: any) => {
    const res = await api.post('/api/admin/schedule', data);
    return res.data;
  },
  getCourses: async (grade?: number) => {
    const res = await api.get('/api/admin/courses', { params: { grade } });
    return res.data;
  },
  getTeachers: async () => {
    const res = await api.get('/api/admin/teachers');
    return res.data;
  },
  createTeacher: async (data: { username: string; fullName: string; fullNameAmharic: string; phoneNumber: string; password: string; courseIds?: string[] }) => {
    const res = await api.post('/api/admin/teachers', data);
    return res.data;
  },
  assignTeacher: async (courseId: string, teacherId: string | null) => {
    const res = await api.patch(`/api/admin/courses/${courseId}/assign-teacher`, { teacherId });
    return res.data;
  },
  getComplaints: async () => {
    const res = await api.get('/api/admin/complaints');
    return res.data;
  },
  replyComplaint: async (id: string, reply: string) => {
    const res = await api.patch(`/api/admin/complaints/${id}/reply`, { reply });
    return res.data;
  },
  getStudents: async (grade?: number) => {
    const res = await api.get('/api/admin/students', { params: { grade } });
    return res.data;
  },
  createStudent: async (data: {
    fullName: string;
    fullNameAmharic?: string;
    gradeLevel: number;
    gender: 'M' | 'F';
    phoneNumber?: string;
    section?: string | null;
  }) => {
    const res = await api.post('/api/admin/students', data);
    return res.data;
  },
  updateStudent: async (
    id: string,
    data: {
      fullName?: string;
      fullNameAmharic?: string;
      gradeLevel?: number;
      gender?: 'M' | 'F';
      phoneNumber?: string;
      section?: string | null;
    }
  ) => {
    const res = await api.patch(`/api/admin/students/${id}`, data);
    return res.data;
  },
  previewCsv: async (formData: FormData) => {
    const res = await api.post('/api/admin/students/preview-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  previewStudentCsv: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/api/admin/students/preview-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  commitImport: async (rows: any[]) => {
    const res = await api.post('/api/admin/students/import', { rows });
    return res.data;
  },
  commitStudentImport: async (rows: any[]) => {
    const res = await api.post('/api/admin/students/import', { rows });
    return res.data;
  },
  getConsolidatedGrades: async (grade?: number, year?: string) => {
    const res = await api.get('/api/admin/grades/consolidated', { params: { grade, year } });
    return res.data;
  },
  getGradesSummary: async (grade?: number, year?: string) => {
    const res = await api.get('/api/admin/grades/consolidated', { params: { grade, year } });
    return res.data;
  },
  downloadCsv: async (grade?: number, year?: string) => {
    const res = await api.get('/api/admin/grades/export/csv', {
      params: { grade, year },
      responseType: 'blob',
    });
    return res.data;
  },
  downloadExcel: async (grade?: number, year?: string) => {
    const res = await api.get('/api/admin/grades/export/excel', {
      params: { grade, year },
      responseType: 'blob',
    });
    return res.data;
  },
  getPromotionCandidates: async (grade?: number) => {
    const res = await api.get('/api/admin/promotion/candidates', { params: { grade } });
    return res.data;
  },
  executePromotion: async (grade?: number) => {
    const res = await api.post('/api/admin/promotion/execute', { grade });
    return res.data;
  },
  triggerPromotion: async (grade?: number) => {
    const res = await api.post('/api/admin/promotion/execute', { grade });
    return res.data;
  },
};

export const teacherApi = {
  // Course Ownership: returns only courses belonging to the authenticated teacher
  getMyCourses: async () => {
    const res = await api.get('/api/teacher/my-courses');
    return res.data;
  },
  getCourses: async (grade?: number) => {
    const res = await api.get('/api/teacher/courses', { params: { grade } });
    return res.data;
  },
  getCourseStudents: async (courseId: string, year?: string) => {
    const res = await api.get(`/api/teacher/courses/${courseId}/students`, { params: { year } });
    return res.data;
  },
  saveCourseGrade: async (courseId: string, data: any) => {
    const res = await api.post(`/api/teacher/courses/${courseId}/grades`, data);
    return res.data;
  },
  getGradebook: async (courseId: string, grade: number, year?: string) => {
    const res = await api.get('/api/teacher/gradebook', { params: { courseId, grade, year } });
    return res.data;
  },
  updateGrade: async (data: any) => {
    const res = await api.post('/api/teacher/gradebook/update', data);
    return res.data;
  },
  batchUpdateGrades: async (grades: any[]) => {
    const res = await api.post('/api/teacher/gradebook/batch', { grades });
    return res.data;
  },
  getMaterials: async (grade?: number, courseId?: string) => {
    const res = await api.get('/api/teacher/materials', { params: { grade, courseId } });
    return res.data;
  },
  uploadCourseMaterial: async (courseId: string, formData: FormData) => {
    const res = await api.post(`/api/teacher/courses/${courseId}/materials`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  uploadMaterial: async (formData: FormData) => {
    const res = await api.post('/api/teacher/materials/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  deleteMaterial: async (id: string) => {
    const res = await api.delete(`/api/teacher/materials/${id}`);
    return res.data;
  },
};

export const studentApi = {
  getDashboard: async (studentId?: string) => {
    const res = await api.get('/api/student/dashboard', { params: { studentId } });
    return res.data;
  },
  getTimeline: async (studentId?: string) => {
    const res = await api.get('/api/student/timeline', { params: { studentId } });
    return res.data;
  },
  getMaterials: async (studentId?: string) => {
    const res = await api.get('/api/student/materials', { params: { studentId } });
    return res.data;
  },
  getReportCard: async (studentId?: string, year?: string) => {
    const res = await api.get('/api/student/report-card', { params: { studentId, year } });
    return res.data;
  },
  submitComplaint: async (data: { courseId?: string; subject: string; message: string }) => {
    const res = await api.post('/api/student/complaints', data);
    return res.data;
  },
  getComplaints: async () => {
    const res = await api.get('/api/student/complaints');
    return res.data;
  },
};

export const notificationsApi = {
  getStatus: async () => {
    const res = await api.get('/api/notifications/status');
    return res.data as { fcmConfigured: boolean; registeredDevicesCount: number };
  },
  registerToken: async (token: string, platform = 'web') => {
    const res = await api.post('/api/notifications/token', { token, platform });
    return res.data;
  },
  unregisterToken: async (token: string) => {
    const res = await api.delete('/api/notifications/token', { data: { token } });
    return res.data;
  },
  sendTest: async () => {
    const res = await api.post('/api/notifications/test');
    return res.data;
  },
  checkExamReminders: async () => {
    const res = await api.post('/api/notifications/check-exam-reminders');
    return res.data;
  },
};

export default api;
