window.MacroStorage = (() => {
  const STORAGE_KEYS = {
    PROGRESS: "macro.progress",
    QUIZ_RESULTS: "macro.quizResults",
    DOCTOR_PIN: "macro.doctorPin",
    COURSE_DATA: "macro.courseData",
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

  /* ─────────────────── Course Data ─────────────────── */

  const getCourseData = () => {
    const data = safeRead(STORAGE_KEYS.COURSE_DATA, null);
    if (data) return data;
    // Deep clone the original window.COURSE_DATA
    return JSON.parse(JSON.stringify(window.COURSE_DATA));
  };

  const saveCourseData = (data) => {
    safeWrite(STORAGE_KEYS.COURSE_DATA, data);
    return data;
  };

  /* ─────────────────── Quizzes ─────────────────── */

  const getCustomQuizItems = () => {
    const data = safeRead(STORAGE_KEYS.CUSTOM_QUIZZES, null);
    if (data) return data;
    const arr = [];
    if (window.QUIZZES) {
      for (const [chId, qList] of Object.entries(window.QUIZZES)) {
        qList.forEach(q => arr.push({ ...q, chapterId: chId }));
      }
    }
    return arr;
  };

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
    doctorPin: getDoctorPin(),
    courseData: getCourseData(),
    customQuizItems: getCustomQuizItems()
  });

  const importAll = (payload) => {
    if (payload.progress) safeWrite(STORAGE_KEYS.PROGRESS, payload.progress);
    if (payload.quizResults) safeWrite(STORAGE_KEYS.QUIZ_RESULTS, payload.quizResults);
    if (payload.doctorPin) localStorage.setItem(STORAGE_KEYS.DOCTOR_PIN, payload.doctorPin);
    if (payload.courseData) safeWrite(STORAGE_KEYS.COURSE_DATA, payload.courseData);
    if (payload.customQuizItems) safeWrite(STORAGE_KEYS.CUSTOM_QUIZZES, payload.customQuizItems);
  };

  return {
    STORAGE_KEYS,
    getProgress,
    toggleTopicRead,
    getQuizResults,
    saveQuizResult,
    getDoctorPin,
    setDoctorPin,
    setDoctorSession,
    isDoctorUnlocked,
    getCourseData,
    saveCourseData,
    getCustomQuizItems,
    saveCustomQuizItem,
    deleteCustomQuizItem,
    clearAll,
    exportAll,
    importAll
  };
})();
