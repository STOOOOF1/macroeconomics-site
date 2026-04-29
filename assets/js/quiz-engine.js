window.MacroQuiz = (() => {
  const { escapeHtml, formatDate, getMergedQuizForChapter } = window.MacroUtils;

  const buildChoices = (question) => {
    if (question.type === "truefalse") {
      return [
        { value: "true", label: "صح" },
        { value: "false", label: "خطأ" }
      ];
    }
    return (question.options || []).map((option, index) => ({
      value: String(index),
      label: option
    }));
  };

  const resolveCorrectValue = (question) =>
    question.type === "truefalse" ? String(question.answer) : String(question.answer);

  const gradeAnswers = (questions, formData) =>
    questions.map((question) => {
      const answer = formData.get(question.id);
      const correct = resolveCorrectValue(question);
      return {
        ...question,
        selected: answer,
        isCorrect: answer === correct,
        correctValue: correct
      };
    });

  const renderQuestionMarkup = (question, prefix = "quiz") => {
    const choices = buildChoices(question);
    return `
      <div class="question-card">
        <h3>${escapeHtml(question.prompt)}</h3>
        <div class="choice-list">
          ${choices
            .map(
              (choice) => `
                <label class="choice">
                  <input type="radio" name="${question.id}" value="${escapeHtml(choice.value)}">
                  <span>${escapeHtml(choice.label)}</span>
                </label>
              `
            )
            .join("")}
        </div>
        <div class="feedback hidden" data-feedback="${question.id}"></div>
      </div>
    `;
  };

  const attachQuestionFeedback = (mount, graded) => {
    graded.forEach((question) => {
      const feedback = mount.querySelector(`[data-feedback="${question.id}"]`);
      if (!feedback) {
        return;
      }
      feedback.classList.remove("hidden");
      feedback.classList.toggle("success", question.isCorrect);
      feedback.classList.toggle("error", !question.isCorrect);
      feedback.textContent = question.isCorrect
        ? `إجابة صحيحة. ${question.explanation || ""}`
        : `إجابة غير دقيقة. التفسير: ${question.explanation || ""}`;
    });
  };

  const renderQuickQuiz = (mount, topic) => {
    if (!topic.quickQuiz?.length) {
      mount.innerHTML = `<div class="empty-state">لا توجد أسئلة سريعة لهذا الموضوع.</div>`;
      return;
    }

    mount.innerHTML = `
      <form id="quick-quiz-form">
        ${topic.quickQuiz.map((question) => renderQuestionMarkup(question, "quick")).join("")}
        <div class="button-row">
          <button type="submit" class="submit-button">تصحيح الأسئلة السريعة</button>
        </div>
      </form>
      <div id="quick-quiz-summary" class="feedback hidden"></div>
    `;

    mount.querySelector("#quick-quiz-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const graded = gradeAnswers(topic.quickQuiz, new FormData(event.currentTarget));
      attachQuestionFeedback(mount, graded);
      const score = graded.filter((item) => item.isCorrect).length;
      const summary = mount.querySelector("#quick-quiz-summary");
      summary.classList.remove("hidden");
      summary.className = `feedback ${score === graded.length ? "success" : ""}`;
      summary.textContent = `النتيجة: ${score} من ${graded.length}`;
    });
  };

  const renderChapterQuiz = (chapterId, mount) => {
    const chapter = window.MacroUtils.getChapterById(chapterId);
    /* Use merged questions (base + custom doctor-added questions) */
    const questions = getMergedQuizForChapter
      ? getMergedQuizForChapter(chapterId)
      : ((window.QUIZZES || {})[chapterId] || []);

    if (!questions.length) {
      mount.innerHTML = `
        <section class="chapter-hero card">
          <div class="meta-line"><span class="eyebrow">اختبار الفصل ${chapter.number}</span></div>
          <h1 class="chapter-title">اختبار ${chapter.title}</h1>
          <p class="hero-copy">لا توجد أسئلة لهذا الفصل بعد. يمكن للدكتور إضافة أسئلة من لوحة الإدارة.</p>
        </section>
      `;
      return;
    }

    mount.innerHTML = `
      <section class="chapter-hero card">
        <div class="meta-line">
          <span class="eyebrow">اختبار الفصل ${chapter.number}</span>
          <span class="chip">عدد الأسئلة: ${questions.length}</span>
        </div>
        <h1 class="chapter-title">اختبار ${chapter.title}</h1>
        <p class="hero-copy">أجب عن الأسئلة التالية ثم احفظ نتيجتك في السجل المحلي ليظهر ملخصها في لوحة الدكتور.</p>
      </section>
      <section class="quiz-card card">
        <form id="chapter-quiz-form">
          ${questions.map((question) => renderQuestionMarkup(question, "chapter")).join("")}
          <div class="button-row">
            <button type="submit" class="submit-button">تصحيح وحفظ النتيجة</button>
          </div>
        </form>
        <div id="quiz-summary" class="feedback hidden"></div>
      </section>
    `;

    mount.querySelector("#chapter-quiz-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const graded = gradeAnswers(questions, new FormData(event.currentTarget));
      attachQuestionFeedback(mount, graded);
      const score = graded.filter((item) => item.isCorrect).length;
      const percentage = Math.round((score / questions.length) * 100);
      const student = window.MacroStorage.getActiveStudent();
      const record = {
        chapterId,
        chapterTitle: chapter.title,
        score,
        total: questions.length,
        percentage,
        studentId: student.id,
        studentName: student.name,
        group: student.group,
        answers: graded.map((item) => ({
          questionId: item.id,
          selected: item.selected,
          isCorrect: item.isCorrect
        })),
        date: new Date().toISOString()
      };
      window.MacroStorage.saveQuizResult(record);
      const summary = mount.querySelector("#quiz-summary");
      summary.classList.remove("hidden");
      summary.className = `feedback ${percentage >= 70 ? "success" : ""}`;
      summary.innerHTML = `
        تم حفظ نتيجتك بنجاح.<br>
        الطالب: ${escapeHtml(student.name)}<br>
        الدرجة: ${score} / ${questions.length} (${percentage}%)<br>
        الوقت: ${formatDate(record.date)}
      `;
    });
  };

  return {
    renderQuickQuiz,
    renderChapterQuiz
  };
})();
