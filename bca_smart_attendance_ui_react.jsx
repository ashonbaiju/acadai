import React, { useState, useEffect, useMemo } from 'react';

// Pre-seeded students database for high-fidelity demonstration (Full 3-Year, 6-Semester curriculum)
const DEFAULT_STUDENTS = [
  {
    id: 'BCA-2026-001',
    name: 'Midhun Raj',
    semester: 'Semester 1',
    attendance: 91,
    assignment: 20,
    seminar: 10,
    viva: 9,
  },
  {
    id: 'BCA-2026-002',
    name: 'Devika S',
    semester: 'Semester 1',
    attendance: 78,
    assignment: 16,
    seminar: 8,
    viva: 7,
  },
  {
    id: 'BCA-2026-003',
    name: 'Rohan Matthew',
    semester: 'Semester 2',
    attendance: 85,
    assignment: 17,
    seminar: 9,
    viva: 8,
  },
  {
    id: 'BCA-2026-004',
    name: 'Priya Nair',
    semester: 'Semester 2',
    attendance: 73,
    assignment: 14,
    seminar: 7,
    viva: 6,
  },
  {
    id: 'BCA-2026-005',
    name: 'Alen Joseph',
    semester: 'Semester 3',
    attendance: 82,
    assignment: 18,
    seminar: 9,
    viva: 8,
  },
  {
    id: 'BCA-2026-006',
    name: 'Anjali Sharma',
    semester: 'Semester 3',
    attendance: 88,
    assignment: 17,
    seminar: 8,
    viva: 8,
  },
  {
    id: 'BCA-2026-007',
    name: 'Sandra K',
    semester: 'Semester 4',
    attendance: 74,
    assignment: 15,
    seminar: 8,
    viva: 7,
  },
  {
    id: 'BCA-2026-008',
    name: 'Kiran Kumar',
    semester: 'Semester 4',
    attendance: 92,
    assignment: 19,
    seminar: 9,
    viva: 9,
  },
  {
    id: 'BCA-2026-009',
    name: 'Rahul Krishna',
    semester: 'Semester 5',
    attendance: 68,
    assignment: 12,
    seminar: 6,
    viva: 5,
  },
  {
    id: 'BCA-2026-010',
    name: 'Gautham J',
    semester: 'Semester 5',
    attendance: 62,
    assignment: 10,
    seminar: 5,
    viva: 4,
  },
  {
    id: 'BCA-2026-011',
    name: 'Abhiram P',
    semester: 'Semester 6',
    attendance: 95,
    assignment: 19,
    seminar: 10,
    viva: 10,
  },
  {
    id: 'BCA-2026-012',
    name: 'Meera Nair',
    semester: 'Semester 6',
    attendance: 86,
    assignment: 18,
    seminar: 9,
    viva: 8,
  }
];

const SUBJECTS = [
  { code: 'BCA301', name: 'Data Structures', percent: 84 },
  { code: 'BCA302', name: 'Java Programming', percent: 78 },
  { code: 'BCA303', name: 'Operating System', percent: 92 },
];

export default function BCASmartAttendance() {
  // --- STATE ---
  const [currentTab, setCurrentTab] = useState('Dashboard');
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('bca_smart_students');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Force migration to full 12-student seed dataset
        if (parsed.length < 12) {
          localStorage.setItem('bca_smart_students', JSON.stringify(DEFAULT_STUDENTS));
          return DEFAULT_STUDENTS;
        }
        return parsed;
      }
      return DEFAULT_STUDENTS;
    } catch (e) {
      console.warn('[React Storage] LocalStorage read failed. Falling back to default list:', e);
      return DEFAULT_STUDENTS;
    }
  });
  
  const [currentUser, setCurrentUser] = useState(null);
  const [loginRole, setLoginRole] = useState('student');
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [facultyUser, setFacultyUser] = useState('');
  const [facultyPass, setFacultyPass] = useState('');
  const [studentRollId, setStudentRollId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Predictor standalone inputs (Optimized scales)
  const [predAtt, setPredAtt] = useState(80);
  const [predAssign, setPredAssign] = useState(16);
  const [predSem, setPredSem] = useState(8);
  const [predViva, setPredViva] = useState(8);

  // Attendance marking inputs (High efficiency)
  const [attSubject, setAttSubject] = useState('Data Structures');
  const [attSemester, setAttSemester] = useState('Semester 3');
  const [attDate, setAttDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [attSearchQuery, setAttSearchQuery] = useState('');
  const [attRecords, setAttRecords] = useState({});

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [notification, setNotification] = useState(null);

  // Add Student form state (Scaled inputs)
  const [newStudent, setNewStudent] = useState({
    name: '',
    id: '',
    semester: 'Semester 3',
    attendance: 80,
    assignment: 15,
    seminar: 8,
    viva: 8
  });

  // --- PERSISTENCE ---
  useEffect(() => {
    try {
      localStorage.setItem('bca_smart_students', JSON.stringify(students));
    } catch (e) {
      console.warn('[React Storage] Failed to update LocalStorage:', e);
    }
  }, [students]);

  // --- NOTIFICATION HELPER ---
  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // --- CALCULATION FORMULAS (Optimized 50-mark scaled system) ---
  const calculatePredicted = useMemo(() => {
    return (student) => {
      // 1. Attendance marks (Max 10)
      let attScore = 0;
      const att = Number(student.attendance);
      if (att >= 90) attScore = 10;
      else if (att >= 85) attScore = 8;
      else if (att >= 80) attScore = 6;
      else if (att >= 75) attScore = 4;
      else attScore = 0;

      // 2. Assignment points (Max 20)
      const assignScore = Number(student.assignment);

      // 3. Seminar points (Max 10)
      const seminarScore = Number(student.seminar);

      // 4. Viva / Class Performance (Max 10)
      const vivaScore = Number(student.viva);

      const total = Math.round(attScore + assignScore + seminarScore + vivaScore);

      let status = 'Safe';
      if (att < 75 || total < 25) {
        status = 'Risk';
      } else if (att >= 90 && total >= 44) {
        status = 'Excellent';
      }

      return {
        total,
        status,
        attScore,
        assignScore,
        seminarScore,
        vivaScore
      };
    };
  }, []);

  // Enrich students with computed details
  const enrichedStudents = useMemo(() => {
    return students.map(student => {
      const pred = calculatePredicted(student);
      return {
        ...student,
        predicted: `${pred.total}/50`,
        predictedVal: pred.total,
        status: pred.status,
      };
    });
  }, [students, calculatePredicted]);

  // Dashboard Stats Calculations
  const stats = useMemo(() => {
    const total = enrichedStudents.length;
    const atRisk = enrichedStudents.filter(s => s.status === 'Risk').length;
    const avgAttendance = total > 0 
      ? Math.round(enrichedStudents.reduce((acc, s) => acc + Number(s.attendance), 0) / total) 
      : 0;
    
    return [
      { title: 'Total Students', value: total.toString() },
      { title: 'Faculty Members', value: '24' },
      { title: 'Avg Attendance', value: `${avgAttendance}%` },
      { title: 'Students at Risk', value: atRisk.toString() },
    ];
  }, [enrichedStudents]);

  // Filter and Search student list
  const filteredStudents = useMemo(() => {
    return enrichedStudents.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            student.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSem = semesterFilter === 'All' || student.semester === semesterFilter;
      const matchesStatus = statusFilter === 'All' || student.status === statusFilter;
      
      return matchesSearch && matchesSem && matchesStatus;
    });
  }, [enrichedStudents, searchQuery, semesterFilter, statusFilter]);

  // --- INITIALIZE ATTENDANCE SHEET ---
  useEffect(() => {
    const semStudents = students.filter(s => s.semester === attSemester);
    const initialRecords = {};
    semStudents.forEach(s => {
      initialRecords[s.id] = true; // Default present
    });
    setAttRecords(initialRecords);
    setAttSearchQuery(''); // Reset filter
  }, [attSemester, students]);

  // Derived attendance stats
  const activeSemStudents = useMemo(() => {
    return students.filter(s => s.semester === attSemester);
  }, [students, attSemester]);

  const attendanceCounters = useMemo(() => {
    const total = activeSemStudents.length;
    const present = activeSemStudents.filter(s => attRecords[s.id] !== false).length;
    const absent = total - present;
    return { total, present, absent };
  }, [activeSemStudents, attRecords]);

  // Search filtered roll-call list
  const filteredRollCallStudents = useMemo(() => {
    return activeSemStudents.filter(s => 
      s.name.toLowerCase().includes(attSearchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(attSearchQuery.toLowerCase())
    );
  }, [activeSemStudents, attSearchQuery]);

  // --- ACTIONS ---
  
  // Submit Marked Attendance
  const handleSaveAttendance = () => {
    const updatedStudents = students.map(student => {
      if (student.semester === attSemester) {
        const isPresent = attRecords[student.id] !== false;
        const currentAtt = Number(student.attendance);
        let newAtt = currentAtt;
        if (isPresent) {
          newAtt = Math.min(100, Math.round(((currentAtt * 30) + 100) / 31));
        } else {
          newAtt = Math.max(0, Math.round((currentAtt * 30) / 31));
        }
        return { ...student, attendance: newAtt };
      }
      return student;
    });
    
    setStudents(updatedStudents);
    showToast(`Attendance for ${attSubject} (${attSemester}) saved successfully!`);
    setCurrentTab('Dashboard');
  };

  // Add new student
  const handleAddStudent = (e) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.id) {
      showToast('Please fill in Name and Student ID!', 'error');
      return;
    }
    if (students.some(s => s.id === newStudent.id)) {
      showToast('Student ID already exists!', 'error');
      return;
    }

    setStudents([...students, newStudent]);
    setIsAddOpen(false);
    setNewStudent({
      name: '',
      id: '',
      semester: 'Semester 3',
      attendance: 80,
      assignment: 15,
      seminar: 8,
      viva: 8
    });
    showToast('New student added successfully!');
  };

  // Edit existing student
  const handleEditStudent = (e) => {
    e.preventDefault();
    setStudents(students.map(s => s.id === editingStudent.id ? editingStudent : s));
    setIsEditOpen(false);
    setEditingStudent(null);
    showToast('Student updated successfully!');
  };

  // Delete student
  const handleDeleteStudent = (id) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      setStudents(students.filter(s => s.id !== id));
      showToast('Student removed from registry.', 'error');
    }
  };

  // Dedicated Predictor Score Calculation (Optimized scaled criteria)
  const customPrediction = useMemo(() => {
    let attScore = 0;
    const att = Number(predAtt);
    if (att >= 90) attScore = 10;
    else if (att >= 85) attScore = 8;
    else if (att >= 80) attScore = 6;
    else if (att >= 75) attScore = 4;
    else attScore = 0;
    
    const assignScore = Number(predAssign);
    const seminarScore = Number(predSem);
    const vivaScore = Number(predViva);

    const total = Math.round(attScore + assignScore + seminarScore + vivaScore);

    let status = 'Safe';
    let suggestion = 'Maintain attendance above 80% and submit all class assignments consistently.';
    let colorClass = 'text-green-400';

    if (att < 75) {
      status = 'Risk';
      suggestion = 'CRITICAL: Attendance is below 75% threshold! Academic condonation required. Attend all upcoming classes immediately.';
      colorClass = 'text-red-400';
    } else if (total < 25) {
      status = 'Risk';
      suggestion = 'Internal marks projected to be below 25/50. Requires significant improvements in assignments and class viva.';
      colorClass = 'text-red-400';
    } else if (total >= 44) {
      status = 'Excellent';
      suggestion = 'Outstanding Performance! You are on track to secure a top grade. Continue this consistent work.';
      colorClass = 'text-cyan-400';
    }

    return { total, status, attScore, assignScore, seminarScore, vivaScore, suggestion, colorClass };
  }, [predAtt, predAssign, predSem, predViva]);

  // --- LOGOUT METHOD ---
  const handleLogout = () => {
    setCurrentUser(null);
    setStudentRollId('');
    setAdminUser('');
    setAdminPass('');
    setFacultyUser('');
    setFacultyPass('');
    showToast('Logged out successfully.');
  };

  // --- CONDITIONAL AUTH PORTAL MOUNTING ---
  if (!currentUser) {
    const handleLoginSubmit = (e) => {
      e.preventDefault();
      if (loginRole === 'admin') {
        if (adminUser.trim() === 'admin' && adminPass.trim() === 'admin123') {
          setCurrentUser({ role: 'admin', name: 'Alen Joseph', details: 'System Administrator' });
          showToast('Welcome back, System Administrator!');
        } else {
          showToast('Invalid Administrator credentials!', 'error');
        }
      } else if (loginRole === 'faculty') {
        if (facultyUser.trim() === 'faculty' && facultyPass.trim() === 'faculty123') {
          setCurrentUser({ role: 'faculty', name: 'Dr. Elizabeth', details: 'BCA Faculty Member' });
          showToast('Welcome back, Faculty Member!');
        } else {
          showToast('Invalid Faculty credentials!', 'error');
        }
      } else if (loginRole === 'student') {
        const found = students.find(s => s.id.toLowerCase() === studentRollId.trim().toLowerCase());
        if (found) {
          setCurrentUser({ role: 'student', name: found.name, studentId: found.id, student: found });
          // Synchronize simulated sliders to current scores
          setPredAtt(found.attendance);
          setPredAssign(found.assignment);
          setPredSem(found.seminar);
          setPredViva(found.viva);
          showToast(`Welcome back, ${found.name}!`);
        } else {
          showToast('Student Roll ID not found in roster!', 'error');
        }
      }
    };

    return (
      <div className="min-h-screen w-full bg-gray-950 text-white flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-cyan-500 selection:text-black">
        {/* Glowing background decorative blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />

        {/* Dynamic Toast Notifications */}
        {notification && (
          <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl border transition-all duration-300 transform translate-y-0 flex items-center gap-3 backdrop-blur-xl ${
            notification.type === 'error' 
              ? 'bg-red-950/80 border-red-800 text-red-300' 
              : 'bg-emerald-950/80 border-emerald-800 text-emerald-300'
          }`}>
            <div className={`w-3 h-3 rounded-full ${notification.type === 'error' ? 'bg-red-500 animate-ping' : 'bg-emerald-500 animate-ping'}`} />
            <span className="font-semibold">{notification.message}</span>
          </div>
        )}

        <div className="glass-card rounded-3xl p-8 max-w-md w-full border border-gray-800/80 shadow-2xl relative z-10 space-y-6 bg-gray-900/40 backdrop-blur-md">
          <div className="text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-emerald-400 flex items-center justify-center font-extrabold text-black shadow-lg shadow-cyan-500/20 text-xl animate-bounce">
              BCA
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white">BCA Smart Portal</h2>
            <p className="text-gray-400 text-xs font-semibold">Select your role and authenticate to enter</p>
          </div>

          {/* Role selector tab bars */}
          <div className="flex bg-gray-950 p-1 rounded-2xl border border-gray-800">
            {['student', 'faculty', 'admin'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setLoginRole(role)}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all capitalize ${
                  loginRole === role
                    ? 'text-cyan-400 bg-gray-900 border border-gray-800/60 shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {role === 'student' ? '👨‍🎓 Student' : role === 'faculty' ? '👩‍🏫 Faculty' : '🛠️ Admin'}
              </button>
            ))}
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {loginRole === 'student' && (
              <div>
                <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Student Roll ID</label>
                <input
                  type="text"
                  required
                  value={studentRollId}
                  onChange={(e) => setStudentRollId(e.target.value)}
                  placeholder="BCA-2026-005"
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-mono text-white text-sm"
                />
                <div className="bg-slate-900/60 border border-slate-800/80 p-3 rounded-xl mt-3 space-y-1.5">
                  <p className="text-[9px] uppercase font-extrabold tracking-wider text-slate-500">💡 Quick Seed Demo Accounts</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['BCA-2026-005', 'BCA-2026-001', 'BCA-2026-011'].map((demoId) => (
                      <span
                        key={demoId}
                        className="text-[9px] px-2 py-0.5 rounded bg-gray-950 hover:bg-slate-850 border border-gray-800 text-cyan-400 font-mono cursor-pointer hover:border-cyan-500 transition-all"
                        onClick={() => setStudentRollId(demoId)}
                      >
                        {demoId}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {loginRole === 'faculty' && (
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Faculty Username</label>
                  <input
                    type="text"
                    required
                    value={facultyUser}
                    onChange={(e) => setFacultyUser(e.target.value)}
                    placeholder="faculty"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Password</label>
                  <input
                    type="password"
                    required
                    value={facultyPass}
                    onChange={(e) => setFacultyPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 text-white text-sm"
                  />
                  <p className="text-[10px] text-gray-500 mt-1.5 leading-normal">
                    💡 Demo credentials: <span className="text-gray-400 font-bold">faculty</span> / <span className="text-gray-400 font-bold">faculty123</span>
                  </p>
                </div>
              </div>
            )}

            {loginRole === 'admin' && (
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Admin Username</label>
                  <input
                    type="text"
                    required
                    value={adminUser}
                    onChange={(e) => setAdminUser(e.target.value)}
                    placeholder="admin"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Password</label>
                  <input
                    type="password"
                    required
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 text-white text-sm"
                  />
                  <p className="text-[10px] text-gray-500 mt-1.5 leading-normal">
                    💡 Demo credentials: <span className="text-gray-400 font-bold">admin</span> / <span className="text-gray-400 font-bold">admin123</span>
                  </p>
                </div>
              </div>
            )}

            <button type="submit" className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/20 transition-all active:scale-[0.97] mt-2">
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  // --- CONDITIONAL STUDENT WORKSPACE MOUNTING ---
  if (currentUser.role === 'student') {
    const s = currentUser.student;
    
    let attPoints = 0;
    if (predAtt >= 90) attPoints = 10;
    else if (predAtt >= 85) attPoints = 8;
    else if (predAtt >= 80) attPoints = 6;
    else if (predAtt >= 75) attPoints = 4;
    else attPoints = 0;

    const totalSim = Math.round(attPoints + predAssign + predSem + predViva);
    let statusSim = 'Risk';
    let statusColor = 'text-red-400';
    let statusBadge = "bg-red-500/10 text-red-400 border border-red-500/20";
    if (totalSim >= 44) {
      statusSim = 'Excellent';
      statusColor = 'text-cyan-400';
      statusBadge = "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20";
    } else if (totalSim >= 25) {
      statusSim = 'Safe';
      statusColor = 'text-emerald-400';
      statusBadge = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
    }

    const dsPerc = s.attendance;
    const javaPerc = Math.max(0, s.attendance - 6);
    const osPerc = Math.min(100, s.attendance + 8);

    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col font-sans antialiased overflow-y-auto selection:bg-cyan-500 selection:text-black">
        {/* Toast Notification */}
        {notification && (
          <div className="fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl border transition-all duration-300 transform translate-y-0 flex items-center gap-3 backdrop-blur-xl bg-emerald-950/80 border-emerald-800 text-emerald-300">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <span className="font-semibold">{notification.message}</span>
          </div>
        )}

        <header className="border-b border-gray-800/80 bg-gray-900/30 backdrop-blur-md sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-400 flex items-center justify-center font-bold text-black shadow">
                B
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-white">BCA Student Portal</h1>
                <p className="text-[10px] text-gray-500 font-bold uppercase">Smart Attendance & Grading</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-red-400 text-slate-300 text-xs font-bold rounded-xl transition-all active:scale-[0.97]"
            >
              🚪 Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full p-6 md:p-10 space-y-8">
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-gradient-to-tr from-cyan-950/20 to-slate-900/40 p-6 rounded-3xl border border-cyan-800/20 relative overflow-hidden glow-cyan">
            <div>
              <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                Welcome back, {s.name}!
              </h2>
              <p className="text-slate-400 mt-1 text-sm font-semibold">
                {s.id} • {s.semester} • Course Tracker Workspace
              </p>
            </div>
          </div>

          {/* Student Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gray-900/40 rounded-2xl p-5 border border-gray-800/80 shadow-md">
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Attendance Ratio</p>
              <h3 className="text-3xl font-extrabold mt-1 text-white">{s.attendance}%</h3>
              <div className="w-full bg-gray-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-cyan-500 h-full rounded-full transition-all duration-500" style={{ width: `${s.attendance}%` }} />
              </div>
            </div>
            <div className="bg-gray-900/40 rounded-2xl p-5 border border-gray-800/80 shadow-md">
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Assignments Score</p>
              <h3 className="text-3xl font-extrabold mt-1 text-white">{s.assignment}/20</h3>
              <p className="text-[9px] text-gray-500 mt-2 font-bold uppercase">Max limit: 20 marks</p>
            </div>
            <div className="bg-gray-900/40 rounded-2xl p-5 border border-gray-800/80 shadow-md">
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Seminar Presentation</p>
              <h3 className="text-3xl font-extrabold mt-1 text-white">{s.seminar}/10</h3>
              <p className="text-[9px] text-gray-500 mt-2 font-bold uppercase">Max limit: 10 marks</p>
            </div>
            <div className="bg-gray-900/40 rounded-2xl p-5 border border-gray-800/80 shadow-md">
              <p className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Viva Voce & Conduct</p>
              <h3 className="text-3xl font-extrabold mt-1 text-white">{s.viva}/10</h3>
              <p className="text-[9px] text-gray-500 mt-2 font-bold uppercase">Max limit: 10 marks</p>
            </div>
          </div>

          {/* Predictor Split and Performance Status */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            
            {/* Student Performance Analysis Card */}
            <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 space-y-6 relative overflow-hidden glow-cyan shadow-xl">
              <div className="flex justify-between items-center border-b border-gray-800/60 pb-4">
                <h4 className="font-extrabold text-white text-base flex items-center gap-2">
                  <span>📈</span> My Internal Marks Projection
                </h4>
                <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                  s.attendance >= 90 ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {s.attendance >= 90 ? 'Excellent' : 'Safe'}
                </span>
              </div>

              <div className="flex items-center gap-6">
                <div className="relative flex items-center justify-center shrink-0 w-32 h-32 rounded-full border border-cyan-800/20 bg-cyan-950/20 shadow-inner">
                  <div className="text-center">
                    <h3 className="text-4xl font-extrabold text-cyan-400">
                      {Math.round(attPoints + s.assignment + s.seminar + s.viva)}
                    </h3>
                    <p className="text-[9px] text-gray-500 font-bold uppercase mt-1">out of 50</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <h5 className="text-sm font-bold text-white">Academic Status Assessment</h5>
                  <p className="text-xs text-gray-400 leading-normal">
                    {s.attendance >= 75 
                      ? 'You are tracking safe. Maintain attendance levels above 80% to retain full internal marks points.' 
                      : 'Alert: Your current attendance level is under 75%. Please attend additional lectures to restore your internal points.'}
                  </p>
                </div>
              </div>

              {/* Subject attendance logs */}
              <div className="border-t border-gray-800/60 pt-4 space-y-4">
                <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Estimated Subject Statuses</h5>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1.5 text-xs font-semibold">
                      <span className="text-gray-300">Data Structures (BCA301)</span>
                      <span className="text-cyan-400 font-bold">{dsPerc}% ({dsPerc >= 75 ? 'Safe' : 'Risk'})</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${dsPerc}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1.5 text-xs font-semibold">
                      <span className="text-gray-300">Java Programming (BCA302)</span>
                      <span className="text-cyan-400 font-bold">{javaPerc}% ({javaPerc >= 75 ? 'Safe' : 'Risk'})</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${javaPerc}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1.5 text-xs font-semibold">
                      <span className="text-gray-300">Operating System (BCA303)</span>
                      <span className="text-cyan-400 font-bold">{osPerc}% ({osPerc >= 75 ? 'Safe' : 'Risk'})</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500" style={{ width: `${osPerc}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Personal Interactive Predictor Sliders Card */}
            <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 flex flex-col justify-between shadow-xl">
              <div>
                <div className="border-b border-gray-800/60 pb-4 mb-6">
                  <h4 className="font-extrabold text-white text-base flex items-center gap-2">
                    <span>🔮</span> Grade Simulation Predictor
                  </h4>
                  <p className="text-gray-400 text-xs mt-1">Simulate variations in your marks to project your internal grade scores.</p>
                </div>

                <div className="space-y-5">
                  {/* Attendance Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span className="text-gray-300">Attendance Level</span>
                      <span className="text-cyan-400 font-bold">{predAtt}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={predAtt}
                      onChange={(e) => setPredAtt(Number(e.target.value))}
                      className="w-full cursor-pointer accent-cyan-500 bg-gray-800 rounded-lg h-1.5 outline-none"
                    />
                    <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                      <span>0%</span>
                      <span>75% (Min Req)</span>
                      <span>100%</span>
                    </div>
                  </div>

                  {/* Assignment Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span className="text-gray-300">Class Assignments Score (Max 20)</span>
                      <span className="text-cyan-400 font-bold">{predAssign}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      value={predAssign}
                      onChange={(e) => setPredAssign(Number(e.target.value))}
                      className="w-full cursor-pointer accent-cyan-500 bg-gray-800 rounded-lg h-1.5 outline-none"
                    />
                    <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                      <span>0</span>
                      <span>10</span>
                      <span>20</span>
                    </div>
                  </div>

                  {/* Seminar Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span className="text-gray-300">Academic Seminar (Max 10)</span>
                      <span className="text-cyan-400 font-bold">{predSem}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={predSem}
                      onChange={(e) => setPredSem(Number(e.target.value))}
                      className="w-full cursor-pointer accent-cyan-500 bg-gray-800 rounded-lg h-1.5 outline-none"
                    />
                    <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                      <span>0</span>
                      <span>5</span>
                      <span>10</span>
                    </div>
                  </div>

                  {/* Viva Slider */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span className="text-gray-300">Viva Voce & Class Conduct (Max 10)</span>
                      <span className="text-cyan-400 font-bold">{predViva}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={predViva}
                      onChange={(e) => setPredViva(Number(e.target.value))}
                      className="w-full cursor-pointer accent-cyan-500 bg-gray-800 rounded-lg h-1.5 outline-none"
                    />
                    <div className="flex justify-between text-[9px] text-gray-500 font-mono mt-1">
                      <span>0</span>
                      <span>5</span>
                      <span>10</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 mt-6 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Predicted Score</p>
                  <p className="text-2xl font-extrabold text-white mt-0.5">{totalSim} / 50</p>
                </div>
                <div className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wide bg-slate-900 border border-slate-800 ${statusColor}`}>
                  {statusSim}
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex font-sans antialiased selection:bg-cyan-500 selection:text-black">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl border transition-all duration-300 transform translate-y-0 flex items-center gap-3 backdrop-blur-xl ${
          notification.type === 'error' 
            ? 'bg-red-950/80 border-red-800 text-red-300' 
            : 'bg-emerald-950/80 border-emerald-800 text-emerald-300'
        }`}>
          <div className={`w-3 h-3 rounded-full ${notification.type === 'error' ? 'bg-red-500 animate-ping' : 'bg-emerald-500 animate-ping'}`} />
          <span className="font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-72 bg-gray-900/40 backdrop-blur-md border-r border-gray-800/80 p-6 hidden md:flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-10">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-cyan-600 to-emerald-400 flex items-center justify-center font-bold text-black shadow-lg shadow-cyan-500/20">
              BCA
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Smart Attendance
              </h1>
              <p className="text-xs text-gray-500">BCA Department</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'Dashboard', icon: '📊' },
              { id: 'Attendance', icon: '📅' },
              { id: 'Students', icon: '👥' },
              { id: 'Internal Predictor', icon: '🔮' },
              { id: 'Analytics', icon: '📈' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full text-left transition-all duration-200 rounded-2xl px-5 py-3.5 flex items-center gap-4 font-semibold ${
                  currentTab === item.id
                    ? 'bg-gradient-to-r from-cyan-500/10 to-transparent text-cyan-400 border-l-4 border-cyan-400 shadow-md shadow-cyan-500/5'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.id}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 bg-gray-800/25 border border-gray-800/60 rounded-3xl space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-cyan-950 border border-cyan-800 flex items-center justify-center font-bold text-cyan-400">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-white truncate">{currentUser.name}</h4>
              <p className="text-xs text-gray-500 truncate">{currentUser.details}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-slate-950 hover:bg-slate-900 hover:text-red-400 text-slate-400 font-bold text-[10px] uppercase tracking-wider rounded-xl transition-all border border-slate-900 active:scale-[0.97]"
          >
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Mobile Header */}
        <header className="flex justify-between items-center md:hidden mb-8 bg-gray-900/50 p-4 rounded-3xl border border-gray-800 gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-400 flex items-center justify-center font-bold text-black text-sm">
              B
            </div>
            <h1 className="text-lg font-bold tracking-tight text-white">BCA Smart</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <select 
              value={currentTab} 
              onChange={(e) => setCurrentTab(e.target.value)}
              className="bg-gray-800 border border-gray-700 text-white rounded-xl py-1.5 px-3 text-xs font-semibold focus:outline-none focus:border-cyan-500"
            >
              <option value="Dashboard">Dashboard</option>
            <option value="Attendance">Attendance</option>
            <option value="Students">Students</option>
            <option value="Internal Predictor">Predictor</option>
            <option value="Analytics">Analytics</option>
          </select>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-red-400 hover:text-red-300 text-[10px] font-bold uppercase transition-all shrink-0 active:scale-[0.97]"
          >
            🚪 Out
          </button>
          </div>
        </header>

        {/* Dynamic Screens */}

        {/* 1. DASHBOARD TAB */}
        {currentTab === 'Dashboard' && (
          <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                  BCA Department Dashboard
                </h2>
                <p className="text-gray-400 mt-1.5 text-sm">
                  Smart Attendance & Internal Mark Predictor Engine
                </p>
              </div>

              <button 
                onClick={() => setCurrentTab('Attendance')}
                className="bg-cyan-500 hover:bg-cyan-400 text-black px-6 py-3.5 rounded-2xl font-bold shadow-lg shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              >
                📅 Mark Attendance
              </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
              {stats.map((stat, i) => (
                <div
                  key={stat.title}
                  className="bg-gray-900/50 rounded-3xl p-6 border border-gray-800/80 shadow-xl hover:border-gray-700/80 transition-all duration-300 relative group overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-all duration-300" />
                  <p className="text-gray-400 mb-2 text-sm font-medium">{stat.title}</p>
                  <h3 className="text-4xl font-extrabold tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                    {stat.value}
                  </h3>
                  <div className="w-12 h-1 bg-gradient-to-r from-cyan-500 to-transparent rounded-full mt-4 opacity-50" />
                </div>
              ))}
            </div>

            {/* Core Visual Elements Split */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-10">
              {/* Left Column: Attendance Overview */}
              <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span>📊</span> Subject Attendance Overview
                  </h3>
                  <span className="text-xs text-gray-500">Current Semester</span>
                </div>

                <div className="space-y-6">
                  {SUBJECTS.map((item) => (
                    <div key={item.subject || item.name} className="group">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold text-gray-300 group-hover:text-white transition-colors">
                          {item.name}
                        </span>
                        <span className="text-cyan-400 font-bold">{item.percent}%</span>
                      </div>

                      <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Dynamic Quick Predictor */}
              <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span>🔮</span> Quick Internal Marks Evaluator
                  </h3>
                  <button 
                    onClick={() => setCurrentTab('Internal Predictor')}
                    className="text-xs text-cyan-400 font-semibold hover:underline"
                  >
                    Open Full Tool
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div className="col-span-2">
                    <label className="text-xs text-gray-400 font-medium">Attendance %</label>
                    <input
                      type="number"
                      value={predAtt}
                      onChange={(e) => setPredAtt(Math.min(100, Math.max(0, e.target.value)))}
                      className="w-full bg-gray-850 border border-gray-800 rounded-xl p-2.5 text-white outline-none focus:border-cyan-500 mt-1 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 font-medium">Assignment (Max 20)</label>
                    <input
                      type="number"
                      value={predAssign}
                      onChange={(e) => setPredAssign(Math.min(20, Math.max(0, e.target.value)))}
                      className="w-full bg-gray-850 border border-gray-800 rounded-xl p-2.5 text-white outline-none focus:border-cyan-500 mt-1 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 font-medium">Seminar (Max 10)</label>
                    <input
                      type="number"
                      value={predSem}
                      onChange={(e) => setPredSem(Math.min(10, Math.max(0, e.target.value)))}
                      className="w-full bg-gray-850 border border-gray-800 rounded-xl p-2.5 text-white outline-none focus:border-cyan-500 mt-1 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="bg-gray-800/40 rounded-2xl p-4 border border-gray-800/80 flex justify-between items-center gap-4">
                  <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Predicted Score</p>
                    <h2 className="text-3xl font-extrabold text-cyan-400 mt-1">
                      {customPrediction.total} <span className="text-sm font-normal text-gray-500">/ 50</span>
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                      customPrediction.status === 'Safe' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : customPrediction.status === 'Excellent'
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {customPrediction.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Students Snapshot Table */}
            <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 shadow-xl overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-xl font-bold">Top Performing Students</h3>
                <button 
                  onClick={() => setCurrentTab('Students')}
                  className="text-xs text-cyan-400 font-semibold hover:underline"
                >
                  Manage All Students &rarr;
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-800 text-gray-500 text-xs font-semibold uppercase tracking-wider">
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Semester</th>
                      <th className="pb-3">Attendance</th>
                      <th className="pb-3">Predicted Internals</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/40">
                    {enrichedStudents.slice(0, 3).map((student) => (
                      <tr
                        key={student.id}
                        className="hover:bg-gray-800/20 transition-all"
                      >
                        <td className="py-4 font-semibold text-gray-200">{student.name}</td>
                        <td className="py-4 text-gray-400 text-sm">{student.semester}</td>
                        <td className="py-4 text-sm font-semibold">
                          <span className={`${student.attendance < 75 ? 'text-red-400' : 'text-gray-300'}`}>
                            {student.attendance}%
                          </span>
                        </td>
                        <td className="py-4 font-bold text-cyan-400 text-sm">{student.predicted}</td>
                        <td className="py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              student.status === 'Safe'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : student.status === 'Excellent'
                                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}
                          >
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. ATTENDANCE REGISTER TAB (Optimized & Grouped) */}
        {currentTab === 'Attendance' && (
          <div className="bg-gray-900/40 rounded-3xl p-6 md:p-8 border border-gray-800/80 shadow-xl max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div>
                <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                  Daily Attendance Register
                </h2>
                <p className="text-gray-400 text-xs mt-1">
                  Commit real-time lectures and automatically compute student percentages.
                </p>
              </div>

              {/* Dynamic Counters Card */}
              <div className="px-4 py-2.5 bg-gray-800/50 border border-gray-700/80 rounded-2xl flex items-center gap-4 text-xs font-bold shadow-inner">
                <div className="text-cyan-400">Total: {attendanceCounters.total}</div>
                <div className="w-1 h-3 bg-gray-700 rounded-full"></div>
                <div className="text-emerald-400">Present: {attendanceCounters.present}</div>
                <div className="w-1 h-3 bg-gray-700 rounded-full"></div>
                <div className="text-red-400">Absent: {attendanceCounters.absent}</div>
              </div>
            </div>

            {/* Filter Headers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Subject Class</label>
                <select
                  value={attSubject}
                  onChange={(e) => setAttSubject(e.target.value)}
                  className="w-full bg-gray-850 border border-gray-800 rounded-xl p-3 mt-1.5 outline-none focus:border-cyan-500 font-semibold text-white text-xs"
                >
                  {SUBJECTS.map(sub => (
                    <option key={sub.code} value={sub.name}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Target Semester</label>
                <select
                  value={attSemester}
                  onChange={(e) => setAttSemester(e.target.value)}
                  className="w-full bg-gray-850 border border-gray-800 rounded-xl p-3 mt-1.5 outline-none focus:border-cyan-500 font-semibold text-white text-xs"
                >
                  <optgroup label="Year 1">
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                  </optgroup>
                  <optgroup label="Year 2">
                    <option value="Semester 3">Semester 3</option>
                    <option value="Semester 4">Semester 4</option>
                  </optgroup>
                  <optgroup label="Year 3">
                    <option value="Semester 5">Semester 5</option>
                    <option value="Semester 6">Semester 6</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Lecture Date</label>
                <input
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="w-full bg-gray-850 border border-gray-800 rounded-xl p-3 mt-1.5 outline-none focus:border-cyan-500 font-semibold text-white text-xs"
                />
              </div>
            </div>

            {/* Optimized Ledger Panel */}
            <div className="border border-gray-800/80 rounded-2xl overflow-hidden mb-6 bg-gray-950/20 shadow-inner">
              <div className="bg-gray-900/60 p-4 border-b border-gray-800/80 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <span className="font-bold text-white text-sm">Roll Call Ledger</span>
                  <input
                    type="text"
                    placeholder="Quick search student name..."
                    value={attSearchQuery}
                    onChange={(e) => setAttSearchQuery(e.target.value)}
                    className="bg-gray-850 border border-gray-800 rounded-xl px-3 py-1.5 outline-none text-xs font-semibold text-white focus:border-cyan-500 w-full sm:w-56"
                  />
                </div>
                
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      const allPresent = {};
                      activeSemStudents.forEach(s => allPresent[s.id] = true);
                      setAttRecords(allPresent);
                    }}
                    className="text-[10px] px-2.5 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 text-cyan-400 font-bold rounded-lg transition-all"
                  >
                    Present All
                  </button>
                  <button 
                    onClick={() => {
                      const allAbsent = {};
                      activeSemStudents.forEach(s => allAbsent[s.id] = false);
                      setAttRecords(allAbsent);
                    }}
                    className="text-[10px] px-2.5 py-1.5 bg-red-950/30 hover:bg-red-950/80 border border-red-900/40 text-red-400 font-bold rounded-lg transition-all"
                  >
                    Absent All
                  </button>
                </div>
              </div>

              {/* Compact 2-Column Responsive Student Toggles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 max-h-[350px] overflow-y-auto bg-gray-900/10">
                {filteredRollCallStudents.length === 0 ? (
                  <div className="col-span-2 p-12 text-center text-gray-500 font-medium">
                    No registered students found matching your criteria.
                  </div>
                ) : (
                  filteredRollCallStudents.map(student => {
                    const isPresent = attRecords[student.id] !== false;
                    return (
                      <div 
                        key={student.id} 
                        className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between group ${
                          isPresent 
                            ? 'bg-cyan-950/5 border-gray-800 hover:border-cyan-500/20' 
                            : 'bg-red-950/5 border-gray-800 hover:border-red-500/20'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-gray-200 text-sm truncate group-hover:text-white transition-colors">{student.name}</p>
                          <p className="text-[10px] text-gray-500 font-semibold truncate mt-0.5">
                            {student.id} • <span className={student.attendance < 75 ? 'text-red-400' : 'text-gray-400'}>{student.attendance}%</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setAttRecords({
                            ...attRecords,
                            [student.id]: !isPresent
                          })}
                          className={`h-9 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md active:scale-95 ${
                            isPresent
                              ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-cyan-500/5 hover:bg-cyan-500/20'
                              : 'bg-red-500/10 border border-red-500/30 text-red-400 shadow-red-500/5 hover:bg-red-500/20'
                          }`}
                        >
                          <span className="text-[10px]">{isPresent ? '🟢' : '🔴'}</span>
                          {isPresent ? 'Present' : 'Absent'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex justify-end gap-4">
              <button
                onClick={() => setCurrentTab('Dashboard')}
                className="px-5 py-2.5 rounded-xl bg-gray-850 hover:bg-gray-800 text-gray-300 text-xs font-bold transition-all border border-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAttendance}
                disabled={activeSemStudents.length === 0}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Commit Attendance Logs
              </button>
            </div>
          </div>
        )}

        {/* 3. STUDENTS TAB (COMPREHENSIVE DIRECTORY) */}
        {currentTab === 'Students' && (
          <div className="bg-gray-900/40 rounded-3xl p-6 md:p-8 border border-gray-800/80 shadow-xl">
            {/* Toolbar header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                  BCA Student Registry
                </h2>
                <p className="text-gray-400 mt-1 text-sm">
                  Add, edit, examine, or remove students from the registry.
                </p>
              </div>

              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setIsAddOpen(true)}
                  className="bg-cyan-500 hover:bg-cyan-400 text-black px-5 py-3 rounded-2xl font-bold shadow-lg shadow-cyan-500/20 hover:scale-[1.02] transition-all flex items-center gap-2"
                >
                  <span>➕</span> Add New Student
                </button>
              )}
            </div>

            {/* Filter Panel */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div>
                <input
                  type="text"
                  placeholder="Search by Name or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-800 rounded-xl px-4 py-3 outline-none focus:border-cyan-500 text-white font-medium text-sm"
                />
              </div>

              <div>
                <select
                  value={semesterFilter}
                  onChange={(e) => setSemesterFilter(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-800 rounded-xl px-4 py-3 outline-none focus:border-cyan-500 text-gray-300 font-semibold text-sm"
                >
                  <option value="All">All Semesters</option>
                  <optgroup label="Year 1">
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                  </optgroup>
                  <optgroup label="Year 2">
                    <option value="Semester 3">Semester 3</option>
                    <option value="Semester 4">Semester 4</option>
                  </optgroup>
                  <optgroup label="Year 3">
                    <option value="Semester 5">Semester 5</option>
                    <option value="Semester 6">Semester 6</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-800 rounded-xl px-4 py-3 outline-none focus:border-cyan-500 text-gray-300 font-semibold text-sm"
                >
                  <option value="All">All Statuses</option>
                  <option value="Excellent">Excellent</option>
                  <option value="Safe">Safe</option>
                  <option value="Risk">Risk</option>
                </select>
              </div>
            </div>

            {/* Student Table */}
            <div className="overflow-x-auto border border-gray-800/80 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-800 text-gray-400 text-xs font-bold uppercase tracking-wider border-b border-gray-800/80">
                    <th className="p-4">ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Semester</th>
                    <th className="p-4">Attendance</th>
                    <th className="p-4">Predicted Marks</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/40 bg-gray-900/10">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-12 text-center text-gray-500 font-medium">
                        No students found matching filters.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map(student => (
                      <tr key={student.id} className="hover:bg-gray-800/10 transition-colors">
                        <td className="p-4 font-mono text-xs text-gray-400 font-bold">{student.id}</td>
                        <td className="p-4 font-semibold text-white">{student.name}</td>
                        <td className="p-4 text-gray-300 text-sm">{student.semester}</td>
                        <td className="p-4 text-sm font-semibold">
                          <span className={`${student.attendance < 75 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {student.attendance}%
                          </span>
                        </td>
                        <td className="p-4 text-cyan-400 font-bold text-sm">{student.predicted}</td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              student.status === 'Safe'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : student.status === 'Excellent'
                                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            }`}
                          >
                            {student.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => {
                                setEditingStudent(student);
                                setIsEditOpen(true);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-semibold transition-all border border-gray-700"
                            >
                              ✏️ Edit
                            </button>
                            {currentUser.role === 'admin' && (
                              <button
                                onClick={() => handleDeleteStudent(student.id)}
                                className="px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-950/80 text-red-400 text-xs font-semibold transition-all border border-red-900/30"
                              >
                                🗑️ Remove
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. DEDICATED PREDICTOR TAB */}
        {currentTab === 'Internal Predictor' && (
          <div className="bg-gray-900/40 rounded-3xl p-8 border border-gray-800/80 shadow-xl max-w-4xl mx-auto">
            <h2 className="text-3xl font-extrabold mb-1 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Interactive Internal Mark Predictor
            </h2>
            <p className="text-gray-400 mb-8 text-sm">
              Use standard sliders to estimate internal scores out of 50 based on academic criteria.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Sliders Area */}
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold text-gray-300">Attendance Percentage</span>
                    <span className="text-cyan-400 font-bold">{predAtt}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={predAtt}
                    onChange={(e) => setPredAtt(e.target.value)}
                    className="w-full accent-cyan-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>50%</span>
                    <span>75% (Min Criteria)</span>
                    <span>100%</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold text-gray-300">Assignment Score</span>
                    <span className="text-cyan-400 font-bold">{predAssign} / 20</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={predAssign}
                    onChange={(e) => setPredAssign(e.target.value)}
                    className="w-full accent-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-400 font-semibold">Seminar Mark (10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={predSem}
                      onChange={(e) => setPredSem(Math.min(10, Math.max(0, e.target.value)))}
                      className="w-full bg-gray-850 border border-gray-800 rounded-xl p-2.5 mt-1 outline-none text-center font-bold text-white focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 font-semibold">Viva / Conduct (10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={predViva}
                      onChange={(e) => setPredViva(Math.min(10, Math.max(0, e.target.value)))}
                      className="w-full bg-gray-850 border border-gray-800 rounded-xl p-2.5 mt-1 outline-none text-center font-bold text-white focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              {/* Output Result Card */}
              <div className="bg-gray-800/60 rounded-3xl p-6 border border-gray-800 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">Predicted Internal Mark</p>
                  
                  <div className="flex items-baseline gap-2 mt-3">
                    <h2 className="text-6xl font-extrabold text-cyan-400">{customPrediction.total}</h2>
                    <span className="text-xl text-gray-500">/ 50</span>
                  </div>

                  <div className="mt-4">
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                      customPrediction.status === 'Safe' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : customPrediction.status === 'Excellent'
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      Academic Status: {customPrediction.status}
                    </span>
                  </div>

                  <div className="mt-6 border-t border-gray-800/80 pt-6">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Detailed Grade Weight Breakdown</h4>
                    <ul className="space-y-2 text-xs text-gray-400 font-medium">
                      <li className="flex justify-between">
                        <span>Attendance Weightage (Max 10)</span>
                        <span className="text-cyan-400 font-bold">{customPrediction.attScore}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Assignment Submissions (Max 20)</span>
                        <span className="text-cyan-400 font-bold">{predAssign}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Academic Seminar (Max 10)</span>
                        <span className="text-cyan-400 font-bold">{predSem}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Viva & Class Conduct (Max 10)</span>
                        <span className="text-cyan-400 font-bold">{predViva}</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gray-900/60 p-4 border border-gray-800 rounded-2xl mt-6">
                  <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Smart Advice</p>
                  <p className="text-sm mt-1 text-gray-300 leading-relaxed font-medium">
                    {customPrediction.suggestion}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. ANALYTICS TAB */}
        {currentTab === 'Analytics' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-extrabold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                System Analytics
              </h2>
              <p className="text-gray-400 mt-1 text-sm">
                Visual grade spreads, attendance distribution, and performance analysis.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pass Ratio Circular Widget */}
              <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 flex flex-col justify-between items-center text-center shadow-xl min-h-[300px]">
                <h4 className="font-bold text-white text-base">Course Eligibility Ratio</h4>
                
                {/* SVG Progress Circle */}
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle 
                      cx="72" cy="72" r="60" 
                      className="stroke-gray-800" 
                      strokeWidth="10" 
                      fill="transparent" 
                    />
                    <circle 
                      cx="72" cy="72" r="60" 
                      className="stroke-cyan-400" 
                      strokeWidth="10" 
                      fill="transparent" 
                      strokeDasharray={376.8}
                      strokeDashoffset={376.8 * (1 - (students.filter(s => s.attendance >= 75).length / Math.max(1, students.length)))}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <h2 className="text-3xl font-extrabold text-white">
                      {Math.round((students.filter(s => s.attendance >= 75).length / Math.max(1, students.length)) * 100)}%
                    </h2>
                    <span className="text-xs text-gray-500 font-bold uppercase">Eligible</span>
                  </div>
                </div>

                <p className="text-xs text-gray-400 px-4 leading-normal">
                  {students.filter(s => s.attendance < 75).length} student(s) currently fail to meet the mandatory 75% attendance threshold.
                </p>
              </div>

              {/* Attendance Average Bar Widget */}
              <div className="bg-gray-900/40 rounded-3xl p-6 border border-gray-800/80 shadow-xl col-span-2 flex flex-col justify-between">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="font-bold text-white text-base">Class Performance Spread</h4>
                  <span className="text-xs text-cyan-400 font-semibold bg-cyan-950/40 border border-cyan-800 px-2.5 py-1 rounded-lg">
                    Avg Grade: {Math.round(enrichedStudents.reduce((acc, s) => acc + s.predictedVal, 0) / Math.max(1, enrichedStudents.length))} / 50
                  </span>
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'High Achievers (>= 44 marks)', count: enrichedStudents.filter(s => s.predictedVal >= 44).length, color: 'bg-cyan-400' },
                    { label: 'Average Performers (25 - 43 marks)', count: enrichedStudents.filter(s => s.predictedVal >= 25 && s.predictedVal < 44).length, color: 'bg-emerald-400' },
                    { label: 'Risk Cases (< 25 marks)', count: enrichedStudents.filter(s => s.predictedVal < 25).length, color: 'bg-red-400' }
                  ].map(tier => {
                    const pct = Math.max(5, Math.round((tier.count / Math.max(1, students.length)) * 100));
                    return (
                      <div key={tier.label}>
                        <div className="flex justify-between text-xs font-semibold text-gray-400 mb-1.5">
                          <span>{tier.label}</span>
                          <span>{tier.count} Student(s) ({pct}%)</span>
                        </div>
                        <div className="w-full bg-gray-800 h-4 rounded-lg overflow-hidden">
                          <div className={`${tier.color} h-full rounded-lg transition-all duration-700`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-xs text-gray-500 mt-6 leading-normal">
                  Grades correspond directly to the computed internal predictive scores combining attendance, assignments, and seminar variables.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* --- ADD STUDENT MODAL --- */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-2xl font-bold mb-1 text-white">Register New Student</h3>
            <p className="text-gray-400 text-xs mb-6">Enter academic metrics to initialize logs.</p>

            <form onSubmit={handleAddStudent} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                    placeholder="Enter full name"
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Student ID (Roll No)</label>
                  <input
                    type="text"
                    required
                    value={newStudent.id}
                    onChange={(e) => setNewStudent({...newStudent, id: e.target.value})}
                    placeholder="BCA-2026-XYZ"
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-mono text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Active Semester</label>
                  <select
                    value={newStudent.semester}
                    onChange={(e) => setNewStudent({...newStudent, semester: e.target.value})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-semibold text-white text-sm"
                  >
                    <optgroup label="Year 1">
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                    </optgroup>
                    <optgroup label="Year 2">
                      <option value="Semester 3">Semester 3</option>
                      <option value="Semester 4">Semester 4</option>
                    </optgroup>
                    <optgroup label="Year 3">
                      <option value="Semester 5">Semester 5</option>
                      <option value="Semester 6">Semester 6</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Starting Attendance %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newStudent.attendance}
                    onChange={(e) => setNewStudent({...newStudent, attendance: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Assignment (Max 20)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={newStudent.assignment}
                    onChange={(e) => setNewStudent({...newStudent, assignment: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Seminar Mark (Max 10)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newStudent.seminar}
                    onChange={(e) => setNewStudent({...newStudent, seminar: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Viva Performance (Max 10)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={newStudent.viva}
                    onChange={(e) => setNewStudent({...newStudent, viva: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-5 py-3 rounded-xl bg-gray-850 hover:bg-gray-800 text-gray-300 text-sm font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-bold shadow-lg transition-all"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT STUDENT MODAL --- */}
      {isEditOpen && editingStudent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <h3 className="text-2xl font-bold mb-1 text-white">Modify Student Entry</h3>
            <p className="text-gray-400 text-xs mb-6">Modify records for {editingStudent.name}</p>

            <form onSubmit={handleEditStudent} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.name}
                    onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})}
                    placeholder="Enter full name"
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Student ID (Cannot Edit)</label>
                  <input
                    type="text"
                    disabled
                    value={editingStudent.id}
                    className="w-full bg-gray-800 border border-gray-800 rounded-xl p-3 outline-none mt-1.5 font-mono text-gray-500 cursor-not-allowed text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Active Semester</label>
                  <select
                    value={editingStudent.semester}
                    onChange={(e) => setEditingStudent({...editingStudent, semester: e.target.value})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-semibold text-white text-sm"
                  >
                    <optgroup label="Year 1">
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                    </optgroup>
                    <optgroup label="Year 2">
                      <option value="Semester 3">Semester 3</option>
                      <option value="Semester 4">Semester 4</option>
                    </optgroup>
                    <optgroup label="Year 3">
                      <option value="Semester 5">Semester 5</option>
                      <option value="Semester 6">Semester 6</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Attendance Percentage</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingStudent.attendance}
                    onChange={(e) => setEditingStudent({...editingStudent, attendance: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Assignment (Max 20)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={editingStudent.assignment}
                    onChange={(e) => setEditingStudent({...editingStudent, assignment: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 font-semibold uppercase">Seminar Mark (Max 10)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={editingStudent.seminar}
                    onChange={(e) => setEditingStudent({...editingStudent, seminar: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>

                <div className="col-span-2">
                  <label className="text-xs text-gray-400 font-semibold uppercase">Viva Performance (Max 10)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={editingStudent.viva}
                    onChange={(e) => setEditingStudent({...editingStudent, viva: Number(e.target.value)})}
                    className="w-full bg-gray-850 border border-gray-800/80 rounded-xl p-3 outline-none mt-1.5 focus:border-cyan-500 font-medium text-white text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditOpen(false);
                    setEditingStudent(null);
                  }}
                  className="px-5 py-3 rounded-xl bg-gray-800 hover:bg-gray-800 text-gray-300 text-sm font-semibold transition-all border border-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-sm font-bold shadow-lg transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
