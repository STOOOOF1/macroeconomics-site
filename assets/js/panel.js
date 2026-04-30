window.addEventListener("DOMContentLoaded", () => {
  const initTheme = () => {
    const savedTheme = localStorage.getItem("macro.theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
  };
  initTheme();

  if (document.body.dataset.page !== "admin") return;

  const app = document.querySelector("#admin-app");
  const base = document.body.dataset.base || "../";
  const link = (path) => `${base}${path}`;
  const storage = window.MacroStorage;
  const utils = window.MacroUtils;

  let quillEditor = null;
  let activeEditContext = null; // 'chapter' or 'topic' or null

  const shell = (content, activeTab = "content") => `
    <div class="site-shell">
      <header class="site-header">
        <div class="brand-block">
          <div class="brand-seal">⌘</div>
          <div>
            <p class="brand-subtitle">لوحة التحكم</p>
            <h1 class="brand-title">إدارة المقرر والمحتوى</h1>
          </div>
        </div>
        <nav class="header-links">
          <button class="button-ghost theme-toggle" title="تبديل المظهر" style="padding: 8px; border-radius: 50%;">🌓</button>
          <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          <button class="button-ghost" id="admin-logout">تسجيل الخروج</button>
        </nav>
      </header>
      <section class="section-block">
        <div class="tabs">
          <button class="tab-button ${activeTab === "content" ? "active" : ""}" data-tab="content">المقرر والموضوعات</button>
          <button class="tab-button ${activeTab === "quiz" ? "active" : ""}" data-tab="quiz">أسئلة الاختبار</button>
          <button class="tab-button ${activeTab === "results" ? "active" : ""}" data-tab="results">النتائج</button>
          <button class="tab-button ${activeTab === "settings" ? "active" : ""}" data-tab="settings">الإعدادات</button>
        </div>
        ${content}
      </section>
    </div>
  `;

  const authView = () => {
    const hasPin = !!storage.getDoctorPin();
    app.innerHTML = `
      <div class="site-shell">
        <header class="site-header">
          <div class="brand-block">
            <div class="brand-seal">⌘</div>
            <div>
              <p class="brand-subtitle">لوحة التحكم</p>
              <h1 class="brand-title">إدارة المقرر</h1>
            </div>
          </div>
          <nav class="header-links">
            <button class="button-ghost theme-toggle" title="تبديل المظهر" style="padding: 8px; border-radius: 50%;">🌓</button>
            <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          </nav>
        </header>
        <section class="auth-panel">
          <span class="eyebrow">${hasPin ? "تسجيل الدخول" : "إنشاء PIN لأول مرة"}</span>
          <h2 class="section-title">${hasPin ? "أدخل رقم الـ PIN" : "أنشئ PIN مكوناً من 4 أرقام أو أكثر"}</h2>
          <form id="auth-form" class="content-section">
            <label>
              رقم الـ PIN
              <input class="field" name="pin" type="password" minlength="4" required>
            </label>
            <div class="button-row">
              <button type="submit" class="submit-button">${hasPin ? "دخول" : "حفظ وفتح اللوحة"}</button>
            </div>
            <div id="auth-feedback" class="feedback hidden"></div>
          </form>
        </section>
      </div>
    `;

    document.querySelector("#auth-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const pin = new FormData(e.currentTarget).get("pin")?.toString().trim();
      const feedback = document.querySelector("#auth-feedback");
      if (!hasPin) {
        storage.setDoctorPin(pin);
        storage.setDoctorSession(true);
        renderDashboard();
        return;
      }
      if (pin === storage.getDoctorPin()) {
        storage.setDoctorSession(true);
        renderDashboard();
        return;
      }
      feedback.className = "feedback error";
      feedback.textContent = "رقم PIN غير صحيح.";
    });
  };

  const renderContent = () => {
    const courseData = storage.getCourseData();
    let contentHtml = `
      <div class="tab-panel active" data-panel="content">
        <div class="button-row" style="margin-bottom: 20px;">
          <button class="button" id="btn-add-chapter">إضافة فصل جديد</button>
        </div>
        <div class="cards-grid" style="grid-template-columns: 1fr;">
    `;

    courseData.chapters.forEach((ch) => {
      contentHtml += `
        <div class="panel" style="border-right: 4px solid var(--accent);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h3 class="panel-title" style="margin: 0;">الفصل ${ch.number}: ${ch.title}</h3>
            <div class="action-row">
              <button class="button-ghost btn-add-topic" data-chapter="${ch.id}">إضافة موضوع</button>
              <button class="button-ghost btn-edit-chapter" data-chapter="${ch.id}">تعديل الفصل</button>
              <button class="button-danger btn-delete-chapter" data-chapter="${ch.id}">حذف الفصل</button>
            </div>
          </div>
          <p class="muted">${ch.description}</p>
          <div class="table-wrap" style="margin-top: 16px;">
            <table>
              <thead>
                <tr>
                  <th>الموضوع</th>
                  <th style="width: 150px;">إجراءات</th>
                </tr>
              </thead>
              <tbody>
      `;
      
      if (!ch.topics || ch.topics.length === 0) {
        contentHtml += `<tr><td colspan="2">لا توجد موضوعات في هذا الفصل.</td></tr>`;
      } else {
        ch.topics.forEach((topic) => {
          contentHtml += `
            <tr>
              <td><strong>${topic.title}</strong><br><span class="muted" style="font-size:0.85em">${topic.summary ? topic.summary.substring(0,60)+'...' : ''}</span></td>
              <td>
                <div class="action-row">
                  <button class="button-ghost btn-edit-topic" data-chapter="${ch.id}" data-topic="${topic.id}">تعديل</button>
                  <button class="button-danger btn-delete-topic" data-chapter="${ch.id}" data-topic="${topic.id}">حذف</button>
                </div>
              </td>
            </tr>
          `;
        });
      }

      contentHtml += `
              </tbody>
            </table>
          </div>
        </div>
      `;
    });

    contentHtml += `
        </div>
      </div>
    `;

    return contentHtml;
  };

  const renderEditChapterForm = (chapterId = null) => {
    const courseData = storage.getCourseData();
    let chapter = { id: crypto.randomUUID(), number: courseData.chapters.length + 1, slug: "custom-ch-" + Date.now(), title: "", description: "", learningOutcomes: [], topics: [] };
    if (chapterId) {
      chapter = courseData.chapters.find(c => c.id === chapterId);
    }
    
    return `
      <div class="tab-panel active" data-panel="content">
        <div class="panel">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 class="panel-title">${chapterId ? 'تعديل الفصل' : 'إضافة فصل جديد'}</h3>
            <button class="button-secondary" id="btn-cancel-edit">رجوع</button>
          </div>
          <form id="chapter-form" style="margin-top: 16px;">
            <input type="hidden" name="id" value="${chapter.id}">
            <input type="hidden" name="slug" value="${chapter.slug}">
            <label>رقم الفصل
              <input class="field" type="number" name="number" required value="${chapter.number}">
            </label>
            <label>عنوان الفصل
              <input class="field" name="title" required value="${chapter.title}">
            </label>
            <label>وصف الفصل
              <textarea name="description" required rows="3">${chapter.description}</textarea>
            </label>
            <label>نواتج التعلم (كل ناتج في سطر)
              <textarea name="learningOutcomes" rows="5">${(chapter.learningOutcomes||[]).join('\n')}</textarea>
            </label>
            <div class="button-row">
              <button type="submit" class="submit-button">حفظ الفصل</button>
            </div>
          </form>
        </div>
      </div>
    `;
  };

  const renderEditTopicForm = (chapterId, topicId = null) => {
    const courseData = storage.getCourseData();
    const chapter = courseData.chapters.find(c => c.id === chapterId);
    let topic = { id: crypto.randomUUID(), title: "", summary: "", keyTerms: [], sections: [], takeaways: [], contentHtml: "" };
    if (topicId) {
      topic = chapter.topics.find(t => t.id === topicId);
    }

    // Prepare HTML content for Quill if missing but sections exist
    let initialHtml = topic.contentHtml || "";
    if (!initialHtml && topic.sections && topic.sections.length > 0) {
      initialHtml = topic.sections.map(s => `<h3>${s.heading}</h3>` + (s.paragraphs || []).map(p => `<p>${p}</p>`).join("")).join("");
    }

    return `
      <div class="tab-panel active" data-panel="content">
        <div class="panel">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 class="panel-title">${topicId ? 'تعديل الموضوع' : 'إضافة موضوع جديد'} — ${chapter.title}</h3>
            <button class="button-secondary" id="btn-cancel-edit">رجوع</button>
          </div>
          <form id="topic-form" style="margin-top: 16px;">
            <input type="hidden" name="id" value="${topic.id}">
            <input type="hidden" name="chapterId" value="${chapterId}">
            <label>عنوان الموضوع
              <input class="field" name="title" required value="${topic.title}">
            </label>
            <label>ملخص الموضوع (نص قصير يظهر في البطاقات)
              <textarea name="summary" required rows="2">${topic.summary}</textarea>
            </label>
            <label>المصطلحات الرئيسية (مفصولة بفاصلة ،)
              <input class="field" name="keyTerms" value="${(topic.keyTerms||[]).join('، ')}">
            </label>
            <label>محتوى الموضوع (يُعرض بالتنسيق الكامل)</label>
            <div style="background:#fff; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 16px; color:#1e293b;">
              <div id="quill-editor" style="height: 300px;">${initialHtml}</div>
            </div>
            <label>أفكار ختامية (كل فكرة في سطر)
              <textarea name="takeaways" rows="4">${(topic.takeaways||[]).join('\n')}</textarea>
            </label>
            <div class="button-row">
              <button type="submit" class="submit-button">حفظ الموضوع</button>
            </div>
          </form>
        </div>
      </div>
    `;
  };

  const renderQuiz = () => {
    const courseData = storage.getCourseData();
    const customQuizItems = storage.getCustomQuizItems();
    const chapterOptions = courseData.chapters
      .map((ch) => `<option value="${ch.id}">${ch.title}</option>`)
      .join("");

    return `
      <div class="tab-panel active" data-panel="quiz">
        <div class="cards-grid">
          <div class="panel">
            <h3 class="panel-title">إضافة سؤال اختبار</h3>
            <form id="custom-quiz-form">
              <input type="hidden" name="id">
              <label>الفصل
                <select name="chapterId" required>${chapterOptions}</select>
              </label>
              <label>نوع السؤال
                <select name="type" id="quiz-type-select">
                  <option value="mcq">اختيار متعدد</option>
                  <option value="truefalse">صح / خطأ</option>
                </select>
              </label>
              <label>نص السؤال
                <textarea name="prompt" required placeholder="اكتب نص السؤال هنا..."></textarea>
              </label>
              <div id="mcq-options-block">
                <label>الخيار أ<input class="field" name="opt0" placeholder="الخيار الأول"></label>
                <label>الخيار ب<input class="field" name="opt1" placeholder="الخيار الثاني"></label>
                <label>الخيار ج<input class="field" name="opt2" placeholder="الخيار الثالث"></label>
                <label>الخيار د<input class="field" name="opt3" placeholder="الخيار الرابع"></label>
                <label>الإجابة الصحيحة
                  <select name="mcqAnswer">
                    <option value="0">أ — الخيار الأول</option>
                    <option value="1">ب — الخيار الثاني</option>
                    <option value="2">ج — الخيار الثالث</option>
                    <option value="3">د — الخيار الرابع</option>
                  </select>
                </label>
              </div>
              <div id="tf-options-block" class="hidden">
                <label>الإجابة الصحيحة
                  <select name="tfAnswer">
                    <option value="true">صح</option>
                    <option value="false">خطأ</option>
                  </select>
                </label>
              </div>
              <label>التفسير / الشرح (اختياري)
                <textarea name="explanation" placeholder="اشرح سبب الإجابة الصحيحة..."></textarea>
              </label>
              <div class="button-row">
                <button type="submit" class="submit-button">حفظ السؤال</button>
                <button type="button" class="button-ghost" id="custom-quiz-reset">مسح الحقول</button>
              </div>
            </form>
          </div>
          <div class="panel">
            <h3 class="panel-title">قائمة الأسئلة والاختبارات</h3>
            ${
              customQuizItems.length
                ? `<div class="table-wrap">
                    <table>
                      <thead>
                        <tr><th>السؤال</th><th>الفصل</th><th>النوع</th><th>إجراءات</th></tr>
                      </thead>
                      <tbody>
                        ${customQuizItems
                          .map((q) => {
                            const ch = courseData.chapters.find((c) => c.id === q.chapterId);
                            const short = q.prompt.length > 45 ? q.prompt.slice(0, 45) + "…" : q.prompt;
                            return `
                              <tr>
                                <td>${short}</td>
                                <td>${ch?.title || q.chapterId}</td>
                                <td>${q.type === "mcq" ? "اختيار متعدد" : "صح/خطأ"}</td>
                                <td>
                                  <div class="action-row">
                                    <button class="button-ghost btn-edit-custom-quiz" data-id="${q.id}">تعديل</button>
                                    <button class="button-danger" data-delete-custom-quiz="${q.id}">حذف</button>
                                  </div>
                                </td>
                              </tr>
                            `;
                          })
                          .join("")}
                      </tbody>
                    </table>
                  </div>`
                : `<div class="empty-state">لم تُضف أسئلة بعد.</div>`
            }
          </div>
        </div>
      </div>
    `;
  };

  const renderResults = () => {
    const results = storage.getQuizResults();
    const courseData = storage.getCourseData();
    const chapterOptions = [`<option value="">كل الفصول</option>`]
      .concat(courseData.chapters.map((chapter) => `<option value="${chapter.id}">${chapter.title}</option>`))
      .join("");
    const average = results.length
      ? Math.round(results.reduce((sum, item) => sum + item.percentage, 0) / results.length)
      : 0;

    return `
      <div class="tab-panel active" data-panel="results">
        <div class="summary-grid">
          <div class="panel">
            <div class="stat-value">${results.length}</div>
            <div class="muted">محاولات محفوظة</div>
          </div>
          <div class="panel">
            <div class="stat-value">${average}%</div>
            <div class="muted">متوسط الدرجات</div>
          </div>
        </div>
        <div class="panel">
          <h3 class="panel-title">النتائج</h3>
          <div class="form-row" style="margin-bottom:16px;">
            <label>تصفية حسب الفصل<select id="results-chapter-filter">${chapterOptions}</select></label>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>الفصل</th><th>النتيجة</th><th>النسبة</th><th>التاريخ</th></tr>
              </thead>
              <tbody id="results-body">
                ${results.length ? results.map((item) => `
                  <tr data-result-chapter="${item.chapterId}">
                    <td>${item.chapterTitle}</td>
                    <td>${item.score} / ${item.total}</td>
                    <td>${item.percentage}%</td>
                    <td>${utils.formatDate(item.date)}</td>
                  </tr>
                `).join("") : `<tr><td colspan="4">لا توجد نتائج محفوظة بعد.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  };

  const renderSettings = () => `
    <div class="tab-panel active" data-panel="settings">
      <div class="settings-grid">
        <div class="panel">
          <h3 class="panel-title">تغيير PIN</h3>
          <form id="pin-form">
            <label>PIN جديد<input class="field" type="password" name="pin" minlength="4" required></label>
            <div class="button-row">
              <button type="submit" class="submit-button">حفظ PIN الجديد</button>
            </div>
          </form>
        </div>
        <div class="panel">
          <h3 class="panel-title">تصدير / استيراد البيانات</h3>
          <div class="button-row" style="margin-bottom: 12px;">
            <button class="button-secondary" id="export-json">تصدير JSON</button>
          </div>
          <label>استيراد ملف JSON (لتحديث المحتوى والإعدادات)
            <input class="field" type="file" id="import-json" accept="application/json">
          </label>
        </div>
        <div class="panel" style="border: 1px solid rgba(239, 68, 68, 0.4);">
          <h3 class="panel-title" style="color: #ef4444;">استعادة المحتوى الافتراضي</h3>
          <p class="muted">سيقوم هذا الخيار بمسح كافة تعديلاتك على الفصول والموضوعات والعودة للنسخة الأصلية المبرمجة للمقرر.</p>
          <div class="button-row">
            <button class="button-danger" id="restore-default-content">استعادة المحتوى الافتراضي</button>
          </div>
        </div>
        <div class="panel" style="border: 1px solid rgba(239, 68, 68, 0.4);">
          <h3 class="panel-title" style="color: #ef4444;">إعادة ضبط كاملة</h3>
          <p class="muted">يحذف جميع بيانات الموقع والتقدم وPIN من التخزين المحلي.</p>
          <div class="button-row">
            <button class="button-danger" id="reset-all-data">مسح جميع البيانات</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const bindFormsAndLists = () => {
    // Add Chapter
    document.querySelector("#btn-add-chapter")?.addEventListener("click", () => {
      activeEditContext = { type: "chapter", id: null };
      renderDashboard("content");
    });
    
    // Edit Chapter
    document.querySelectorAll(".btn-edit-chapter").forEach(btn => {
      btn.addEventListener("click", () => {
        activeEditContext = { type: "chapter", id: btn.dataset.chapter };
        renderDashboard("content");
      });
    });

    // Delete Chapter
    document.querySelectorAll(".btn-delete-chapter").forEach(btn => {
      btn.addEventListener("click", () => {
        if(confirm("هل أنت متأكد من حذف هذا الفصل بجميع موضوعاته؟")) {
          const courseData = storage.getCourseData();
          courseData.chapters = courseData.chapters.filter(c => c.id !== btn.dataset.chapter);
          storage.saveCourseData(courseData);
          renderDashboard("content");
        }
      });
    });

    // Add Topic
    document.querySelectorAll(".btn-add-topic").forEach(btn => {
      btn.addEventListener("click", () => {
        activeEditContext = { type: "topic", chapterId: btn.dataset.chapter, topicId: null };
        renderDashboard("content");
      });
    });

    // Edit Topic
    document.querySelectorAll(".btn-edit-topic").forEach(btn => {
      btn.addEventListener("click", () => {
        activeEditContext = { type: "topic", chapterId: btn.dataset.chapter, topicId: btn.dataset.topic };
        renderDashboard("content");
      });
    });

    // Delete Topic
    document.querySelectorAll(".btn-delete-topic").forEach(btn => {
      btn.addEventListener("click", () => {
        if(confirm("هل أنت متأكد من حذف هذا الموضوع؟")) {
          const courseData = storage.getCourseData();
          const chapter = courseData.chapters.find(c => c.id === btn.dataset.chapter);
          if (chapter) {
            chapter.topics = chapter.topics.filter(t => t.id !== btn.dataset.topic);
            storage.saveCourseData(courseData);
          }
          renderDashboard("content");
        }
      });
    });

    // Cancel Edit
    document.querySelector("#btn-cancel-edit")?.addEventListener("click", () => {
      activeEditContext = null;
      renderDashboard("content");
    });

    // Submit Chapter Form
    document.querySelector("#chapter-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const courseData = storage.getCourseData();
      const id = data.get("id");
      const isNew = activeEditContext && activeEditContext.id === null;
      
      const updatedChapter = {
        id,
        number: parseInt(data.get("number")),
        slug: data.get("slug"),
        title: data.get("title").toString().trim(),
        description: data.get("description").toString().trim(),
        learningOutcomes: data.get("learningOutcomes").toString().split("\n").map(l => l.trim()).filter(Boolean),
        topics: isNew ? [] : (courseData.chapters.find(c => c.id === id)?.topics || [])
      };

      if (isNew) {
        courseData.chapters.push(updatedChapter);
        courseData.chapters.sort((a,b) => a.number - b.number);
      } else {
        const index = courseData.chapters.findIndex(c => c.id === id);
        if (index > -1) courseData.chapters[index] = updatedChapter;
      }
      
      storage.saveCourseData(courseData);
      activeEditContext = null;
      renderDashboard("content");
    });

    // Submit Topic Form
    document.querySelector("#topic-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const courseData = storage.getCourseData();
      const chapterId = data.get("chapterId");
      const topicId = data.get("id");
      const chapter = courseData.chapters.find(c => c.id === chapterId);
      const isNew = activeEditContext && activeEditContext.topicId === null;
      
      const keyTerms = data.get("keyTerms").toString().split(/[،,]/).map(t => t.trim()).filter(Boolean);
      const takeaways = data.get("takeaways").toString().split("\n").map(t => t.trim()).filter(Boolean);
      
      const contentHtml = quillEditor ? quillEditor.root.innerHTML : "";

      const updatedTopic = {
        id: topicId,
        slug: "topic-" + Date.now(),
        title: data.get("title").toString().trim(),
        summary: data.get("summary").toString().trim(),
        keyTerms,
        takeaways,
        contentHtml,
        sections: [], // Clean sections since we use contentHtml now
        formulas: [],
        charts: [],
        quickQuiz: []
      };

      if (!chapter.topics) chapter.topics = [];
      if (isNew) {
        chapter.topics.push(updatedTopic);
      } else {
        const index = chapter.topics.findIndex(t => t.id === topicId);
        if (index > -1) chapter.topics[index] = { ...chapter.topics[index], ...updatedTopic };
      }
      
      storage.saveCourseData(courseData);
      activeEditContext = null;
      renderDashboard("content");
    });

    // Initialize Quill if the topic form is rendered
    const quillContainer = document.querySelector("#quill-editor");
    if (quillContainer && window.Quill) {
      quillEditor = new Quill('#quill-editor', {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ 'header': [2, 3, 4, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            [{ 'direction': 'rtl' }, { 'align': [] }],
            ['clean']
          ]
        }
      });
      quillEditor.format('direction', 'rtl');
      quillEditor.format('align', 'right');
    }
  };

  const bindQuiz = () => {
    /* Quiz type toggle */
    const quizTypeSelect = document.getElementById("quiz-type-select");
    const mcqBlock = document.getElementById("mcq-options-block");
    const tfBlock = document.getElementById("tf-options-block");
    quizTypeSelect?.addEventListener("change", () => {
      const isMcq = quizTypeSelect.value === "mcq";
      mcqBlock?.classList.toggle("hidden", !isMcq);
      tfBlock?.classList.toggle("hidden", isMcq);
    });

    const quizForm = document.querySelector("#custom-quiz-form");
    quizForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(quizForm);
      const chapterId = data.get("chapterId")?.toString();
      const type = data.get("type")?.toString();
      let question;
      if (type === "mcq") {
        const opts = ["opt0", "opt1", "opt2", "opt3"].map(k => data.get(k)?.toString().trim()).filter(Boolean);
        question = {
          id: data.get("id")?.toString() || undefined,
          type: "mcq",
          prompt: data.get("prompt")?.toString().trim() || "",
          options: opts,
          answer: parseInt(data.get("mcqAnswer")?.toString() || "0", 10),
          explanation: data.get("explanation")?.toString().trim() || ""
        };
      } else {
        question = {
          id: data.get("id")?.toString() || undefined,
          type: "truefalse",
          prompt: data.get("prompt")?.toString().trim() || "",
          answer: data.get("tfAnswer")?.toString() === "true",
          explanation: data.get("explanation")?.toString().trim() || ""
        };
      }
      storage.saveCustomQuizItem(chapterId, question);
      renderDashboard("quiz");
    });

    document.querySelector("#custom-quiz-reset")?.addEventListener("click", () => quizForm?.reset());

    document.querySelectorAll("[data-delete-custom-quiz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if(confirm("هل أنت متأكد من حذف هذا السؤال؟")) {
          storage.deleteCustomQuizItem(btn.dataset.deleteCustomQuiz);
          renderDashboard("quiz");
        }
      });
    });

    document.querySelectorAll(".btn-edit-custom-quiz").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const q = storage.getCustomQuizItems().find(x => x.id === id);
        if (!q || !quizForm) return;

        quizForm.elements.id.value = q.id;
        quizForm.elements.chapterId.value = q.chapterId;
        quizForm.elements.type.value = q.type;
        quizForm.elements.prompt.value = q.prompt;
        quizForm.elements.explanation.value = q.explanation || "";

        const isMcq = q.type === "mcq";
        mcqBlock?.classList.toggle("hidden", !isMcq);
        tfBlock?.classList.toggle("hidden", isMcq);

        if (isMcq) {
          quizForm.elements.opt0.value = q.options[0] || "";
          quizForm.elements.opt1.value = q.options[1] || "";
          quizForm.elements.opt2.value = q.options[2] || "";
          quizForm.elements.opt3.value = q.options[3] || "";
          quizForm.elements.mcqAnswer.value = q.answer;
        } else {
          quizForm.elements.tfAnswer.value = q.answer ? "true" : "false";
        }
        
        quizForm.scrollIntoView({ behavior: "smooth" });
      });
    });
  };

  const bindResults = () => {
    const chapterFilter = document.querySelector("#results-chapter-filter");
    chapterFilter?.addEventListener("change", () => {
      const chapterValue = chapterFilter.value;
      document.querySelectorAll("#results-body tr[data-result-chapter]").forEach((row) => {
        row.style.display = (!chapterValue || row.dataset.resultChapter === chapterValue) ? "" : "none";
      });
    });
  };

  const bindSettings = () => {
    document.querySelector("#pin-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pin = new FormData(e.currentTarget).get("pin")?.toString().trim();
      storage.setDoctorPin(pin);
      renderDashboard("settings");
    });

    document.querySelector("#export-json")?.addEventListener("click", () => {
      utils.downloadJson("macro-data.json", storage.exportAll());
    });

    document.querySelector("#import-json")?.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      storage.importAll(JSON.parse(text));
      renderDashboard("settings");
    });

    document.querySelector("#restore-default-content")?.addEventListener("click", () => {
      if(confirm("تحذير: سيتم مسح كافة تعديلاتك على الفصول والموضوعات الحالية واستعادة المقرر الأصلي. هل تريد الاستمرار؟")) {
        localStorage.removeItem("macro.courseData");
        renderDashboard("content");
      }
    });

    document.querySelector("#reset-all-data")?.addEventListener("click", () => {
      if(confirm("تحذير: سيتم مسح كافة البيانات بما في ذلك المحتوى والنتائج وPIN. هل تريد الاستمرار؟")) {
        storage.clearAll();
        authView();
      }
    });
  };

  const bindTabs = () => {
    document.querySelectorAll(".tab-button[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeEditContext = null; // Clear edit context when changing tabs
        renderDashboard(btn.dataset.tab);
      });
    });
  };

  const bindLogout = () => {
    document.querySelector("#admin-logout")?.addEventListener("click", () => {
      storage.setDoctorSession(false);
      activeEditContext = null;
      authView();
    });
  };

  const bindThemeToggle = () => {
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      // Remove old event listeners by cloning if needed, or just add once
      // Actually, since we re-render we can just attach it normally
      btn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("macro.theme", newTheme);
      });
    });
  };

  const renderDashboard = (tab = "content") => {
    let contentSection = "";
    if (tab === "content") {
      if (activeEditContext) {
        if (activeEditContext.type === "chapter") contentSection = renderEditChapterForm(activeEditContext.id);
        else if (activeEditContext.type === "topic") contentSection = renderEditTopicForm(activeEditContext.chapterId, activeEditContext.topicId);
      } else {
        contentSection = renderContent();
      }
    } else if (tab === "quiz") {
      contentSection = renderQuiz();
    } else if (tab === "results") {
      contentSection = renderResults();
    } else if (tab === "settings") {
      contentSection = renderSettings();
    }

    app.innerHTML = shell(contentSection, tab);
    bindTabs();
    if (tab === "content") bindFormsAndLists();
    if (tab === "quiz") bindQuiz();
    if (tab === "results") bindResults();
    if (tab === "settings") bindSettings();
    bindLogout();
    bindThemeToggle();
  };

  if (!storage.getDoctorPin() || !storage.isDoctorUnlocked()) {
    authView();
    bindThemeToggle();
  } else {
    renderDashboard();
  }
});
