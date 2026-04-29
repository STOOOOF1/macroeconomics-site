window.MacroStorage = (() => {
  const STORAGE_KEYS = {
    PROGRESS: "macro.progress",
    QUIZ_RESULTS: "macro.quizResults",
    STUDENTS: "macro.students",
    SCHEDULES: "macro.schedules",
    ACTIVE_STUDENT: "macro.activeStudent",
    DOCTOR_PIN: "macro.doctorPin",
    CUSTOM_TOPICS: "macro.customTopics",
    CUSTOM_QUIZZES: "macro.customQuizzes"
  };

  const SESSION_KEY = "macro.doctorSession";

  const safeRead = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  };

  const safeWrite = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
    return value;
  };

  const getProgress = () => safeRead(STORAGE_KEYS.PROGRESS, {});

  const toggleTopicRead = (topicId, nextValue) => {
    const progress = getProgress();
    const resolved = typeof nextValue === "boolean" ? nextValue : !progress[topicId];
    progress[topicId] = resolved;
    safeWrite(STORAGE_KEYS.PROGRESS, progress);
    return resolved;
  };

  const getQuizResults = () => safeRead(STORAGE_KEYS.QUIZ_RESULTS, []);

  const saveQuizResult = (result) => {
    const current = getQuizResults();
    current.push({ ...result, id: result.id || crypto.randomUUID() });
    safeWrite(STORAGE_KEYS.QUIZ_RESULTS, current);
    return current;
  };

  const getStudents = () => safeRead(STORAGE_KEYS.STUDENTS, []);

  const saveStudent = (student) => {
    const students = getStudents();
    const nextStudent = { ...student, id: student.id || crypto.randomUUID() };
    const index = students.findIndex((item) => item.id === nextStudent.id);
    if (index >= 0) {
      students[index] = nextStudent;
    } else {
      students.push(nextStudent);
    }
    safeWrite(STORAGE_KEYS.STUDENTS, students);
    return nextStudent;
  };

  const deleteStudent = (studentId) => {
    const students = getStudents().filter((student) => student.id !== studentId);
    safeWrite(STORAGE_KEYS.STUDENTS, students);
    return students;
  };

  const getSchedules = () => safeRead(STORAGE_KEYS.SCHEDULES, []);

  const saveSchedule = (schedule) => {
    const schedules = getSchedules();
    const nextSchedule = { ...schedule, id: schedule.id || crypto.randomUUID() };
    const index = schedules.findIndex((item) => item.id === nextSchedule.id);
    if (index >= 0) {
      schedules[index] = nextSchedule;
    } else {
      schedules.push(nextSchedule);
    }
    safeWrite(STORAGE_KEYS.SCHEDULES, schedules);
    return nextSchedule;
  };

  const deleteSchedule = (scheduleId) => {
    const schedules = getSchedules().filter((item) => item.id !== scheduleId);
    safeWrite(STORAGE_KEYS.SCHEDULES, schedules);
    return schedules;
  };

  const getActiveStudent = () =>
    safeRead(STORAGE_KEYS.ACTIVE_STUDENT, {
      id: "guest",
      name: "ضيف",
      group: "عام"
    });

  const setActiveStudent = (student) => safeWrite(STORAGE_KEYS.ACTIVE_STUDENT, student);

  const getDoctorPin = () => localStorage.getItem(STORAGE_KEYS.DOCTOR_PIN);

  const setDoctorPin = (pin) => {
    localStorage.setItem(STORAGE_KEYS.DOCTOR_PIN, pin);
    return pin;
  };

  const setDoctorSession = (isUnlocked) => {
    if (isUnlocked) {
      sessionStorage.setItem(SESSION_KEY, "true");
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  };

  const isDoctorUnlocked = () => sessionStorage.getItem(SESSION_KEY) === "true";

  /* ─────────────────── Custom Topics ─────────────────── */

  const getCustomTopics = () => safeRead(STORAGE_KEYS.CUSTOM_TOPICS, []);

  const saveCustomTopic = (chapterId, topic) => {
    const topics = getCustomTopics();
    const nextTopic = {
      ...topic,
      id: topic.id || crypto.randomUUID(),
      chapterId,
      isCustom: true,
      slug: topic.slug || ("custom-" + Date.now())
    };
    const index = topics.findIndex((t) => t.id === nextTopic.id);
    if (index >= 0) {
      topics[index] = nextTopic;
    } else {
      topics.push(nextTopic);
    }
    safeWrite(STORAGE_KEYS.CUSTOM_TOPICS, topics);
    return nextTopic;
  };

  const deleteCustomTopic = (topicId) => {
    const topics = getCustomTopics().filter((t) => t.id !== topicId);
    safeWrite(STORAGE_KEYS.CUSTOM_TOPICS, topics);
    return topics;
  };

  /* ─────────────────── Custom Quiz Items ─────────────────── */

  const getCustomQuizItems = () => safeRead(STORAGE_KEYS.CUSTOM_QUIZZES, []);

  const saveCustomQuizItem = (chapterId, question) => {
    const items = getCustomQuizItems();
    const nextItem = { ...question, id: question.id || crypto.randomUUID(), chapterId };
    const index = items.findIndex((q) => q.id === nextItem.id);
    if (index >= 0) {
      items[index] = nextItem;
    } else {
      items.push(nextItem);
    }
    safeWrite(STORAGE_KEYS.CUSTOM_QUIZZES, items);
    return nextItem;
  };

  const deleteCustomQuizItem = (itemId) => {
    const items = getCustomQuizItems().filter((q) => q.id !== itemId);
    safeWrite(STORAGE_KEYS.CUSTOM_QUIZZES, items);
    return items;
  };

  /* ─────────────────── Bulk operations ─────────────────── */

  const clearAll = () => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    sessionStorage.removeItem(SESSION_KEY);
  };

  const exportAll = () => ({
    progress: getProgress(),
    quizResults: getQuizResults(),
    students: getStudents(),
    schedules: getSchedules(),
    activeStudent: getActiveStudent(),
    doctorPin: getDoctorPin(),
    customTopics: getCustomTopics(),
    customQuizItems: getCustomQuizItems()
  });

  const importAll = (payload) => {
    if (payload.progress) safeWrite(STORAGE_KEYS.PROGRESS, payload.progress);
    if (payload.quizResults) safeWrite(STORAGE_KEYS.QUIZ_RESULTS, payload.quizResults);
    if (payload.students) safeWrite(STORAGE_KEYS.STUDENTS, payload.students);
    if (payload.schedules) safeWrite(STORAGE_KEYS.SCHEDULES, payload.schedules);
    if (payload.activeStudent) safeWrite(STORAGE_KEYS.ACTIVE_STUDENT, payload.activeStudent);
    if (payload.doctorPin) localStorage.setItem(STORAGE_KEYS.DOCTOR_PIN, payload.doctorPin);
    if (payload.customTopics) safeWrite(STORAGE_KEYS.CUSTOM_TOPICS, payload.customTopics);
    if (payload.customQuizItems) safeWrite(STORAGE_KEYS.CUSTOM_QUIZZES, payload.customQuizItems);
  };

  return {
    STORAGE_KEYS,
    getProgress,
    toggleTopicRead,
    getQuizResults,
    saveQuizResult,
    getStudents,
    saveStudent,
    deleteStudent,
    getSchedules,
    saveSchedule,
    deleteSchedule,
    getActiveStudent,
    setActiveStudent,
    getDoctorPin,
    setDoctorPin,
    setDoctorSession,
    isDoctorUnlocked,
    getCustomTopics,
    saveCustomTopic,
    deleteCustomTopic,
    getCustomQuizItems,
    saveCustomQuizItem,
    deleteCustomQuizItem,
    clearAll,
    exportAll,
    importAll
  };
})();
