import { Role } from '../types';

// Storage Keys
const USERS_KEY = 'nexus_users';
const DEPTS_KEY = 'nexus_depts';
const ATTENDANCE_KEY = 'nexus_attendance';
const LEAVES_KEY = 'nexus_leaves';
const SALARIES_KEY = 'nexus_salaries';
const TASKS_KEY = 'nexus_tasks';

// Initial Mock Data
const initialUsers = [
  {
    _id: 'EMP001',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@nexus.com',
    role: Role.ADMIN,
    dateOfJoining: '2023-01-01',
    salary: 0,
    password: 'password', // Default password
    designation: 'System Administrator'
  },
  {
    _id: 'EMP002',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah@nexus.com',
    role: Role.MANAGER,
    departmentId: 'DEPT001',
    designation: 'Engineering Manager',
    dateOfJoining: '2023-03-15',
    salary: 120000,
    password: 'password'
  },
  {
    _id: 'EMP003',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@nexus.com',
    role: Role.EMPLOYEE,
    departmentId: 'DEPT001',
    designation: 'Software Engineer',
    dateOfJoining: '2023-04-01',
    salary: 95000,
    password: 'password'
  }
];

const initialDepartments = [
  { _id: 'DEPT001', name: 'Engineering', description: 'Product Development & Engineering', managerId: 'EMP002' },
  { _id: 'DEPT002', name: 'Human Resources', description: 'Talent Acquisition & Employee Relations', managerId: 'EMP001' },
  { _id: 'DEPT003', name: 'Sales', description: 'Global Sales & Marketing', managerId: '' }
];

// generic CRUD helper
const createCRUD = (key) => {
  const load = () => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  };

  const saveAll = (data) => localStorage.setItem(key, JSON.stringify(data));

  return {
    getAll: () => load(),
    getById: (id) => load().find(item => item._id === id),
    save: (item) => {
      const items = load();
      const index = items.findIndex(i => i._id === item._id);
      if (index >= 0) {
        items[index] = item;
      } else {
        items.push(item);
      }
      saveAll(items);
      return item;
    },
    delete: (id) => {
      const items = load();
      const filtered = items.filter(i => i._id !== id);
      saveAll(filtered);
    }
  };
};

export const initializeData = () => {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(initialUsers));
  }
  if (!localStorage.getItem(DEPTS_KEY)) {
    localStorage.setItem(DEPTS_KEY, JSON.stringify(initialDepartments));
  }
  if (!localStorage.getItem(ATTENDANCE_KEY)) {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(LEAVES_KEY)) {
    localStorage.setItem(LEAVES_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(SALARIES_KEY)) {
    localStorage.setItem(SALARIES_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(TASKS_KEY)) {
    localStorage.setItem(TASKS_KEY, JSON.stringify([]));
  }
};

export const db = {
  users: createCRUD(USERS_KEY),
  departments: createCRUD(DEPTS_KEY),
  attendance: createCRUD(ATTENDANCE_KEY),
  leaves: createCRUD(LEAVES_KEY),
  salaries: createCRUD(SALARIES_KEY),
  tasks: createCRUD(TASKS_KEY)
};

// API base:
// - In dev, prefer relative URLs so Vite can proxy `/api` to the backend.
// - In production, default to same-origin unless explicitly overridden.
const defaultApiBase = '';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || defaultApiBase).replace(/\/+$/, '');

// Helper to determine if an id looks like a Mongo ObjectId (24 hex chars)
const isValidObjectId = (id) => typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);

async function apiRequest(path, options = {}) {
  const { method = 'GET', body, requireAuth = false } = options;
  const headers = { 'Content-Type': 'application/json' };
  if (requireAuth) {
    // Support both key names used by different frontends for compatibility
    const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  // Debug logging for network requests (dev only)
  if (import.meta.env.DEV) {
    console.log(`[apiRequest] ${method} ${API_BASE}${path}`, { headers, body });
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (networkErr) {
    // Network error (server not running or CORS issues)
    console.error('[apiRequest] network error', networkErr);
    throw networkErr;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // If token is invalid or expired, clear local session immediately
    if (res.status === 401) {
      localStorage.removeItem('nexus_auth_token');
      localStorage.removeItem('nexus_user_session');
    }
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    throw err;
  }

  return data;
}

export const backend = {
  login: async (email, password) => {
    try {
      const data = await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
      // Map backend role (admin, employee, manager) to frontend role format (ADMIN, EMPLOYEE, MANAGER)
      let mappedRole = Role.EMPLOYEE;
      if (data.role === 'admin') mappedRole = Role.ADMIN;
      else if (data.role === 'employee') mappedRole = Role.EMPLOYEE;
      else if (data.role === 'manager') mappedRole = Role.MANAGER;
      
      const user = { 
        id: data.id, 
        name: data.name, 
        email: data.email, 
        role: mappedRole,
        // Add firstName/lastName from name for compatibility
        firstName: data.name?.split(' ')[0] || '',
        lastName: data.name?.split(' ').slice(1).join(' ') || ''
      };
      return { user, token: data.token };
    } catch (err) {
      // If network error (no status), fall back to local mock for dev convenience
      if (!err.status) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const users = db.users.getAll();
            const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (user && (user.password === password || password === 'password')) {
              resolve({ user, token: 'mock-jwt-token-' + Date.now() });
            } else {
              const e = new Error('Invalid credentials');
              e.status = 401;
              reject(e);
            }
          }, 600);
        });
      }
      throw err;
    }
  },

  register: async (userData, password) => {
    const name = userData.name || `${userData.firstName || ''} ${userData.lastName || ''}`.trim();
    try {
      const data = await apiRequest('/api/auth/register', { method: 'POST', body: { name, email: userData.email, password } });
      // Map backend role (admin, employee, manager) to frontend role format (ADMIN, EMPLOYEE, MANAGER)
      let mappedRole = Role.EMPLOYEE;
      if (data.role === 'admin') mappedRole = Role.ADMIN;
      else if (data.role === 'employee') mappedRole = Role.EMPLOYEE;
      else if (data.role === 'manager') mappedRole = Role.MANAGER;
      
      const user = { 
        id: data.id, 
        name: data.name, 
        email: data.email, 
        role: mappedRole,
        // Add firstName/lastName from name for compatibility
        firstName: data.name?.split(' ')[0] || '',
        lastName: data.name?.split(' ').slice(1).join(' ') || '',
        _id: data.id,
        dateOfJoining: new Date().toISOString().split('T')[0],
        salary: 0,
        avatar: ''
      };
      return { user, token: data.token };
    } catch (err) {
      if (!err.status) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const users = db.users.getAll();
            if (users.find(u => u.email === userData.email)) {
              const e = new Error('User already exists');
              e.status = 400;
              reject(e);
              return;
            }

            const newUser = {
              ...userData,
              _id: 'EMP' + Date.now(),
              role: Role.EMPLOYEE,
              dateOfJoining: new Date().toISOString().split('T')[0],
              salary: 0,
              password: password,
              avatar: ''
            };

            db.users.save(newUser);
            resolve({ user: newUser, token: 'mock-jwt-token-' + Date.now() });
          }, 600);
        });
      }
      throw err;
    }
  },

  getProfile: async () => {
    const data = await apiRequest('/api/auth/profile', { method: 'GET', requireAuth: true });
    // Map backend role (admin, employee, manager) to frontend role format (ADMIN, EMPLOYEE, MANAGER)
    let mappedRole = Role.EMPLOYEE;
    if (data.role === 'admin') mappedRole = Role.ADMIN;
    else if (data.role === 'employee') mappedRole = Role.EMPLOYEE;
    else if (data.role === 'manager') mappedRole = Role.MANAGER;
    
    return { 
      id: data.id, 
      name: data.name, 
      email: data.email, 
      role: mappedRole,
      // Add firstName/lastName from name for compatibility
      firstName: data.name?.split(' ')[0] || '',
      lastName: data.name?.split(' ').slice(1).join(' ') || ''
    };
  },

  // Create employee (admin only)
  createEmployee: async (employeeData) => {
    try {
      const data = await apiRequest('/api/users', { 
        method: 'POST', 
        body: employeeData,
        requireAuth: true 
      });
      return data;
    } catch (err) {
      // If network error, fall back to local storage
      if (!err.status) {
        return new Promise((resolve) => {
          setTimeout(() => {
            const newUser = {
              ...employeeData,
              _id: 'EMP' + Date.now(),
              role: employeeData.role || Role.EMPLOYEE,
              dateOfJoining: employeeData.dateOfJoining || new Date().toISOString().split('T')[0],
              salary: employeeData.salary || 0,
              password: employeeData.password || 'password',
              avatar: employeeData.avatar || ''
            };
            db.users.save(newUser);
            resolve(newUser);
          }, 600);
        });
      }
      throw err;
    }
  },

  // Get all employees
  getEmployees: async () => {
    try {
      const data = await apiRequest('/api/users', { method: 'GET', requireAuth: true });
      return data;
    } catch (err) {
      // If network error, fall back to local storage
      if (!err.status) {
        return db.users.getAll().filter(u => u.role !== Role.ADMIN);
      }
      throw err;
    }
  },

  // Update employee (admin only)
  updateEmployee: async (id, employeeData) => {
    console.log('[backend] updateEmployee called', { id, employeeData });

    // If the id doesn't look like a Mongo ObjectId, it's likely a local-only record
    // Avoid sending a PUT to the backend with invalid ids (prevents server CastError / 500s)
    if (!isValidObjectId(id)) {
      console.warn('[backend] updateEmployee skipped: not a server id', id);
      const err = new Error('Local-only record; server update skipped');
      // No status -> treated like a network error by caller so local fallback will apply
      throw err;
    }

    try {
      const data = await apiRequest(`/api/users/${id}`, { 
        method: 'PUT', 
        body: employeeData,
        requireAuth: true 
      });
      console.log('[backend] updateEmployee response', data);
      return data;
    } catch (err) {
      // Log the error to help debugging (network/CORS/401/etc.) and re-throw for caller fallback
      console.error('[backend] updateEmployee error', err);
      throw err;
    }
  },

  // Delete employee (admin only)
  deleteEmployee: async (id) => {
    try {
      const data = await apiRequest(`/api/users/${id}`, { 
        method: 'DELETE',
        requireAuth: true 
      });
      return data;
    } catch (err) {
      // If network error, throw to allow fallback
      throw err;
    }
  },

  // ============================================
  // ATTENDANCE API METHODS
  // ============================================

  // Get all attendance records (Admin only)
  getAllAttendance: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const data = await apiRequest(`/api/attendance?${params.toString()}`, {
        method: 'GET',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        const records = db.attendance.getAll();
        let filtered = records;
        
        if (filters.userId) {
          filtered = filtered.filter(r => r.userId === filters.userId);
        }
        if (filters.status) {
          filtered = filtered.filter(r => r.status === filters.status);
        }
        if (filters.startDate && filters.endDate) {
          filtered = filtered.filter(r => r.date >= filters.startDate && r.date <= filters.endDate);
        }
        
        return { success: true, data: filtered.sort((a, b) => new Date(b.date) - new Date(a.date)) };
      }
      throw err;
    }
  },

  // Get my attendance records
  getMyAttendance: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const data = await apiRequest(`/api/attendance/my?${params.toString()}`, {
        method: 'GET',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        const token = localStorage.getItem('nexus_auth_token') || localStorage.getItem('token');
        const userSession = JSON.parse(localStorage.getItem('nexus_user_session') || '{}');
        const userId = userSession._id || userSession.id;
        
        const records = db.attendance.getAll().filter(r => r.userId === userId);
        let filtered = records;
        
        if (filters.startDate && filters.endDate) {
          filtered = filtered.filter(r => r.date >= filters.startDate && r.date <= filters.endDate);
        }
        
        return { success: true, data: filtered.sort((a, b) => new Date(b.date) - new Date(a.date)) };
      }
      throw err;
    }
  },

  // Get today's attendance record
  getTodayAttendance: async () => {
    try {
      const data = await apiRequest('/api/attendance/today', {
        method: 'GET',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        const userSession = JSON.parse(localStorage.getItem('nexus_user_session') || '{}');
        const userId = userSession._id || userSession.id;
        const today = new Date().toISOString().split('T')[0];
        
        const record = db.attendance.getAll().find(r => r.userId === userId && r.date === today);
        return { success: true, data: record || null };
      }
      throw err;
    }
  },

  // Clock in
  clockIn: async () => {
    try {
      const data = await apiRequest('/api/attendance/clock-in', {
        method: 'POST',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const userSession = JSON.parse(localStorage.getItem('nexus_user_session') || '{}');
            const userId = userSession._id || userSession.id;
            const today = new Date().toISOString().split('T')[0];
            
            // Check if already clocked in
            const existing = db.attendance.getAll().find(r => r.userId === userId && r.date === today);
            if (existing) {
              const e = new Error('You have already clocked in today');
              e.status = 400;
              reject(e);
              return;
            }
            
            const newRecord = {
              _id: Date.now().toString(),
              userId: userId,
              date: today,
              clockIn: new Date().toISOString(),
              clockOut: null,
              status: 'PRESENT',
              createdBy: userId
            };
            
            db.attendance.save(newRecord);
            resolve({ success: true, message: 'Clocked in successfully', data: newRecord });
          }, 300);
        });
      }
      throw err;
    }
  },

  // Clock out
  clockOut: async (attendanceId) => {
    try {
      const data = await apiRequest(`/api/attendance/clock-out/${attendanceId}`, {
        method: 'PUT',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const record = db.attendance.getById(attendanceId);
            if (!record) {
              const e = new Error('Attendance record not found');
              e.status = 404;
              reject(e);
              return;
            }
            
            if (record.clockOut) {
              const e = new Error('Already clocked out');
              e.status = 400;
              reject(e);
              return;
            }
            
            const updated = {
              ...record,
              clockOut: new Date().toISOString()
            };
            
            db.attendance.save(updated);
            resolve({ success: true, message: 'Clocked out successfully', data: updated });
          }, 300);
        });
      }
      throw err;
    }
  },

  // Create attendance record (Admin only)
  createAttendance: async (attendanceData) => {
    try {
      const data = await apiRequest('/api/attendance', {
        method: 'POST',
        body: attendanceData,
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const { userId, date } = attendanceData;
            
            // Check if record already exists
            const existing = db.attendance.getAll().find(r => r.userId === userId && r.date === date);
            if (existing) {
              const e = new Error('Attendance record already exists for this date');
              e.status = 400;
              reject(e);
              return;
            }
            
            const newRecord = {
              _id: Date.now().toString(),
              ...attendanceData,
              clockIn: new Date(attendanceData.clockIn).toISOString(),
              clockOut: attendanceData.clockOut ? new Date(attendanceData.clockOut).toISOString() : null,
              isManualEntry: true
            };
            
            db.attendance.save(newRecord);
            resolve({ success: true, message: 'Attendance record created successfully', data: newRecord });
          }, 300);
        });
      }
      throw err;
    }
  },

  // Update attendance record (Admin only)
  updateAttendance: async (id, attendanceData) => {
    try {
      const data = await apiRequest(`/api/attendance/${id}`, {
        method: 'PUT',
        body: attendanceData,
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            const record = db.attendance.getById(id);
            if (!record) {
              const e = new Error('Attendance record not found');
              e.status = 404;
              reject(e);
              return;
            }
            
            const updated = {
              ...record,
              ...attendanceData,
              clockIn: attendanceData.clockIn ? new Date(attendanceData.clockIn).toISOString() : record.clockIn,
              clockOut: attendanceData.clockOut ? new Date(attendanceData.clockOut).toISOString() : record.clockOut
            };
            
            db.attendance.save(updated);
            resolve({ success: true, message: 'Attendance record updated successfully', data: updated });
          }, 300);
        });
      }
      throw err;
    }
  },

  // Delete attendance record (Admin only)
  deleteAttendance: async (id) => {
    try {
      const data = await apiRequest(`/api/attendance/${id}`, {
        method: 'DELETE',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        return new Promise((resolve) => {
          setTimeout(() => {
            db.attendance.delete(id);
            resolve({ success: true, message: 'Attendance record deleted successfully' });
          }, 300);
        });
      }
      throw err;
    }
  },

  // Get attendance statistics (Admin only)
  getAttendanceStats: async (userId, startDate, endDate) => {
    try {
      const params = new URLSearchParams({ userId });
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const data = await apiRequest(`/api/attendance/stats?${params.toString()}`, {
        method: 'GET',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        const records = db.attendance.getAll().filter(r => r.userId === userId);
        let filtered = records;
        
        if (startDate && endDate) {
          filtered = filtered.filter(r => r.date >= startDate && r.date <= endDate);
        }
        
        const stats = {
          totalDays: filtered.length,
          present: filtered.filter(r => r.status === 'PRESENT').length,
          absent: filtered.filter(r => r.status === 'ABSENT').length,
          halfDay: filtered.filter(r => r.status === 'HALF_DAY').length,
          late: filtered.filter(r => r.status === 'LATE').length,
          onLeave: filtered.filter(r => r.status === 'ON_LEAVE').length
        };
        
        return { success: true, data: { stats } };
      }
      throw err;
    }
  },

  // Get attendance summary (Admin only)
  getAttendanceSummary: async (date) => {
    try {
      const params = date ? `?date=${date}` : '';
      const data = await apiRequest(`/api/attendance/summary${params}`, {
        method: 'GET',
        requireAuth: true
      });
      return data;
    } catch (err) {
      // Fallback to localStorage
      if (!err.status) {
        const targetDate = date || new Date().toISOString().split('T')[0];
        const records = db.attendance.getAll().filter(r => r.date === targetDate);
        const allUsers = db.users.getAll().filter(u => u.role !== 'ADMIN');
        
        const summary = {
          date: targetDate,
          totalEmployees: allUsers.length,
          present: records.filter(r => r.status === 'PRESENT').length,
          absent: allUsers.length - records.length,
          halfDay: records.filter(r => r.status === 'HALF_DAY').length,
          late: records.filter(r => r.status === 'LATE').length,
          onLeave: records.filter(r => r.status === 'ON_LEAVE').length,
          records: records
        };
        
        return { success: true, data: summary };
      }
      throw err;
    }
  }
};
