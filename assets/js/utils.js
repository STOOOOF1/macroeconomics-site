window.MacroUtils = (() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const flattenTopics = () =>
    window.COURSE_DATA.chapters.flatMap((chapter) =>
      chapter.topics.map((topic, index) => ({
        ...topic,
        chapterId: chapter.id,
        chapterNumber: chapter.number,
        chapterTitle: chapter.title,
        chapterSlug: chapter.slug,
        topicIndex: index
      }))
    );

  const getChapterById = (chapterId) =>
    window.COURSE_DATA.chapters.find((chapter) => chapter.id === chapterId);

  const getTopicById = (topicId) => flattenTopics().find((topic) => topic.id === topicId);

  const getTopic = (chapterId, topicId) => {
    const chapter = getChapterById(chapterId);
    if (!chapter) {
      return null;
    }
    const topic = chapter.topics.find((item) => item.id === topicId);
    return topic ? { ...topic, chapter, topicIndex: chapter.topics.findIndex((item) => item.id === topicId) } : null;
  };

  const getProgressMeta = () => {
    const progress = window.MacroStorage.getProgress();
    const topics = flattenTopics();
    const readCount = topics.filter((topic) => progress[topic.id]).length;
    const total = topics.length;
    const percent = total ? Math.round((readCount / total) * 100) : 0;
    return { readCount, total, percent };
  };

  const getChapterProgress = (chapterId) => {
    const chapter = getChapterById(chapterId);
    const progress = window.MacroStorage.getProgress();
    const total = chapter.topics.length;
    const readCount = chapter.topics.filter((topic) => progress[topic.id]).length;
    const percent = total ? Math.round((readCount / total) * 100) : 0;
    return { total, readCount, percent };
  };

  /* Return base topics merged with custom topics from localStorage */
  const getMergedTopicsForChapter = (chapterId) => {
    const chapter = getChapterById(chapterId);
    if (!chapter) return [];
    const customTopics = (window.MacroStorage.getCustomTopics() || [])
      .filter((t) => t.chapterId === chapterId);
    return [...chapter.topics, ...customTopics];
  };

  /* Return base quiz questions merged with custom questions from localStorage */
  const getMergedQuizForChapter = (chapterId) => {
    const baseItems = (window.QUIZZES || {})[chapterId] || [];
    const customItems = (window.MacroStorage.getCustomQuizItems() || [])
      .filter((q) => q.chapterId === chapterId);
    return [...baseItems, ...customItems];
  };

  const percent = (value, total) => (total ? Math.round((value / total) * 100) : 0);

  const chapterPath = (chapter) => `${chapter.slug}/index.html`;
  const topicPath = (chapter, topic) => `${chapter.slug}/${topic.slug}.html`;
  const slidesPath = (chapter) => `${chapter.slug}/slides.html`;
  const quizPath = (chapter) => `${chapter.slug}/quiz.html`;

  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const formatDate = (value) =>
    new Intl.DateTimeFormat("ar-EG", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(value));

  const downloadJson = (fileName, payload) => {
    const data = encodeURIComponent(JSON.stringify(payload, null, 2));
    const link = document.createElement("a");
    link.href = `data:application/json;charset=utf-8,${data}`;
    link.download = fileName;
    link.click();
  };

  const studentLabel = (student) => `${student?.name || "ضيف"}${student?.group ? ` — ${student.group}` : ""}`;

  return {
    $,
    $$,
    flattenTopics,
    getChapterById,
    getTopicById,
    getTopic,
    getProgressMeta,
    getChapterProgress,
    getMergedTopicsForChapter,
    getMergedQuizForChapter,
    percent,
    chapterPath,
    topicPath,
    slidesPath,
    quizPath,
    escapeHtml,
    formatDate,
    downloadJson,
    studentLabel
  };
})();
