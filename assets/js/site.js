window.addEventListener("DOMContentLoaded", () => {
  const initTheme = () => {
    const savedTheme = localStorage.getItem("macro.theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
  };
  initTheme();

  const page = document.body.dataset.page;
  const base = document.body.dataset.base || "";
  const chapterId = document.body.dataset.chapter;
  const topicId = document.body.dataset.topic;

  const link = (path) => `${base}${path}`;
  const {
    $,
    $$,
    getChapterById,
    getTopic,
    getProgressMeta,
    getChapterProgress,
    getMergedTopicsForChapter
  } = window.MacroUtils;

  const renderHeader = (activeLabel = "") => {
    return `
      <header class="site-header">
        <div class="brand-block">
          <div class="brand-seal">∑</div>
          <div>
            <h1 class="brand-title">${window.MacroStorage.getCourseData().title}</h1>
          </div>
        </div>
        <nav class="header-links">
          <button class="button-ghost theme-toggle" title="تبديل المظهر" style="padding: 8px; border-radius: 50%;">🌓</button>
          <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          <a class="nav-link" href="${link("admin/index.html")}">لوحة التحكم</a>
          <span class="chip">${activeLabel || "تصفح المقرر"}</span>
        </nav>
      </header>
    `;
  };

  const renderFooter = () => `
    <footer class="site-footer">
      <div class="footer-copy" style="flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 1rem; border-top: none; padding-top: 0; gap: 8px;">
        <span>جميع الحقوق محفوظة للمؤلف : <strong>د. السيد السعيد صقر</strong></span>
        <span style="font-size: 0.9rem; color: var(--muted);">تصميم وإعداد : <a class="footer-link" href="https://zarraqai.com" target="_blank" rel="noopener noreferrer">مصطفى عبد القادر الزراق</a></span>
      </div>
    </footer>
  `;

  const renderProgress = (readCount, total, percent, label) => `
    <div class="progress-wrap">
      <div class="meta-line">
        <strong>${label}</strong>
        <span class="muted">${readCount} / ${total} — ${percent}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${percent}%"></div>
      </div>
    </div>
  `;

  const renderHome = () => {
    const mount = $("#app");
    const progress = getProgressMeta();
    const chaptersMarkup = window.MacroStorage.getCourseData().chapters
      .map((chapter) => {
        const chapterProgress = getChapterProgress(chapter.id);
        return `
          <article class="card chapter-card">
            <div class="meta-line">
              <span class="eyebrow">الفصل ${chapter.number}</span>
              <span class="chip">${chapter.topics.length} موضوعات</span>
            </div>
            <h3 class="card-title">${chapter.title}</h3>
            <p class="muted">${chapter.description}</p>
            ${renderProgress(chapterProgress.readCount, chapterProgress.total, chapterProgress.percent, "تقدّم هذا الفصل")}
            <div class="button-row">
              <a class="button" href="${link(`${chapter.slug}/index.html`)}">دخول الفصل</a>
              <a class="button-secondary" href="${link(`${chapter.slug}/quiz.html`)}">اختبار الفصل</a>
            </div>
          </article>
        `;
      })
      .join("");

    mount.innerHTML = `
      ${renderHeader("الصفحة الرئيسية")}
      <section class="hero">
        <div>
          <h2 class="hero-title">${window.MacroStorage.getCourseData().title}</h2>
          <p class="hero-copy">${window.MacroStorage.getCourseData().description}</p>
          <div class="button-row">
            <a class="button" href="${link("chapter1/index.html")}">ابدأ من الفصل الأول</a>
            <a class="button-secondary" href="${link("admin/index.html")}">لوحة التحكم</a>
          </div>
          ${renderProgress(progress.readCount, progress.total, progress.percent, "التقدم الكلي")}
        </div>
        <div class="glass-box">
          <div class="stat-grid">
            <div class="stat">
              <div class="stat-value">${window.MacroStorage.getCourseData().chapters.length}</div>
              <div class="muted">فصول رئيسية</div>
            </div>
            <div class="stat">
              <div class="stat-value">${window.MacroStorage.getCourseData().chapters.reduce((sum, chapter) => sum + chapter.topics.length, 0)}</div>
              <div class="muted">صفحات موضوعات</div>
            </div>
            <div class="stat">
              <div class="stat-value">5</div>
              <div class="muted">اختبارات فصلية</div>
            </div>
          </div>
        </div>
      </section>
      <section class="section-block">
        <div class="section-head">
          <div>
            <h2 class="section-title">الفصول الدراسية</h2>
            <p class="muted">اختر الفصل ثم انتقل إلى الموضوعات أو الاختبار.</p>
          </div>
        </div>
        <div class="chapter-grid">${chaptersMarkup}</div>
      </section>
      ${renderFooter()}
    `;
  };

  /* Renders an inline-expandable card for custom (doctor-added) topics */
  const renderCustomTopicCard = (topic, index) => `
    <article class="card topic-card">
      <div class="meta-line">
        <span class="chip">الموضوع ${index + 1}</span>
        <span class="chip" style="background:var(--accent-soft);color:var(--accent);border-color:rgba(77,214,194,0.3)">مُضاف</span>
      </div>
      <h3 class="topic-card-title">${topic.title}</h3>
      <p class="muted">${topic.summary || ""}</p>
      <div class="tag-list">
        ${(topic.keyTerms || []).slice(0, 4).map((term) => `<span class="tag">${term}</span>`).join("")}
      </div>
      <div class="button-row">
        <button class="button" data-toggle-topic="${topic.id}">قراءة الموضوع ▼</button>
      </div>
      <div class="hidden custom-topic-expand" id="cte-${topic.id}">
        ${topic.contentHtml ? `<div class="content-section" style="margin-top:12px">${topic.contentHtml}</div>` : 
          (topic.sections || []).map((sec) => `
          <div class="content-section" style="margin-top:12px">
            <h4>${sec.heading}</h4>
            ${(sec.paragraphs || []).map((p) => `<p>${p}</p>`).join("")}
          </div>
        `).join("")}
        ${(topic.takeaways || []).length ? `
          <div class="content-section" style="margin-top:12px">
            <h4>أفكار ختامية</h4>
            <ul>${(topic.takeaways || []).map((t) => `<li>${t}</li>`).join("")}</ul>
          </div>
        ` : ""}
      </div>
    </article>
  `;

  const renderChapter = () => {
    const chapter = getChapterById(chapterId);
    const allTopics = getMergedTopicsForChapter(chapterId);
    const progress = getChapterProgress(chapter.id);
    const mount = $("#app");

    mount.innerHTML = `
      ${renderHeader(chapter.title)}
      <section class="chapter-hero card">
        <div class="meta-line">
          <span class="eyebrow">الفصل ${chapter.number}</span>
          <span class="chip">${allTopics.length} موضوعات</span>
        </div>
        <h2 class="chapter-title">${chapter.title}</h2>
        <p class="hero-copy">${chapter.description}</p>
        ${renderProgress(progress.readCount, progress.total, progress.percent, "تقدّم الفصل")}
        <div class="button-row">
          <a class="button" href="${link(`${chapter.slug}/quiz.html`)}">بدء اختبار الفصل</a>
          <a class="button-secondary" href="${link("index.html")}">العودة للرئيسية</a>
        </div>
      </section>
      <section class="section-block">
        <div class="section-head">
          <div>
            <h2 class="section-title">نواتج التعلّم</h2>
            <p class="muted">أهداف هذا الفصل كما استخلصت من الملف المصدر والخطة المعتمدة.</p>
          </div>
        </div>
        <div class="cards-grid">
          ${chapter.learningOutcomes.map((item) => `<div class="card"><strong>${item}</strong></div>`).join("")}
        </div>
      </section>
      <section class="section-block">
        <div class="section-head">
          <div>
            <h2 class="section-title">موضوعات الفصل</h2>
            <p class="muted">كل موضوع صفحة مستقلة مع ملخص ومفاهيم ورسوم وأسئلة سريعة. الموضوعات المُضافة تُعرض هنا أيضاً.</p>
          </div>
        </div>
        <div class="topics-grid">
          ${allTopics.map((topic, index) => {
            if (topic.isCustom) {
              return renderCustomTopicCard(topic, index);
            }
            return `
              <article class="card topic-card">
                <div class="meta-line">
                  <span class="chip">الموضوع ${index + 1}</span>
                  <span class="chip">${(topic.keyTerms || []).length} مصطلحات</span>
                </div>
                <h3 class="topic-card-title">${topic.title}</h3>
                <p class="muted">${topic.summary}</p>
                <div class="tag-list">
                  ${(topic.keyTerms || []).slice(0, 4).map((term) => `<span class="tag">${term}</span>`).join("")}
                </div>
                <div class="button-row">
                  <a class="button" href="${link(`${chapter.slug}/${topic.slug}.html`)}">فتح الموضوع</a>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>
      ${renderFooter()}
    `;

    /* Bind toggle buttons for custom topics */
    $$("[data-toggle-topic]", mount).forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleTopic;
        const content = document.getElementById(`cte-${id}`);
        if (content) {
          content.classList.toggle("hidden");
          btn.textContent = content.classList.contains("hidden") ? "قراءة الموضوع ▼" : "إخفاء الموضوع ▲";
        }
      });
    });
  };

  const renderTopic = () => {
    const resolved = getTopic(chapterId, topicId);
    if (!resolved) {
      return;
    }
    const { chapter, ...topic } = resolved;
    const mount = $("#app");
    const progress = window.MacroStorage.getProgress();
    const isRead = !!progress[topic.id];
    const topicIndex = chapter.topics.findIndex((item) => item.id === topic.id);
    const prevTopic = topicIndex > 0 ? chapter.topics[topicIndex - 1] : null;
    const nextTopic = topicIndex < chapter.topics.length - 1 ? chapter.topics[topicIndex + 1] : null;

    mount.innerHTML = `
      ${renderHeader(topic.title)}
      <section class="chapter-hero card">
        <div class="breadcrumb">
          <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          <a class="nav-link" href="${link(`${chapter.slug}/index.html`)}">${chapter.title}</a>
          <span class="chip">${topic.title}</span>
        </div>
        <h2 class="topic-title">${topic.title}</h2>
        <p class="hero-copy">${topic.summary}</p>
        <div class="tag-list">
          ${topic.keyTerms.map((term) => `<span class="tag">${term}</span>`).join("")}
        </div>
        <div class="button-row">
          <button class="button" id="mark-read-button">${isRead ? "إلغاء تمّت القراءة" : "تحديد كمقروء"}</button>
          <a class="button-secondary" href="${link(`${chapter.slug}/quiz.html`)}">اختبار الفصل</a>
        </div>
      </section>
      <section class="topic-layout">
        <div class="content-body ${resolved.contentHtml ? 'ql-editor' : ''}">
          ${resolved.contentHtml ? resolved.contentHtml : 
            (resolved.sections || []).map(
              (sec) => `
                <div class="content-section">
                  <h3 class="section-title">${sec.heading}</h3>
                  ${(sec.paragraphs || []).map((p) => `<p>${p}</p>`).join("")}
                </div>
              `
            ).join("")}
        </div>
        <aside class="topic-side">
          ${
            topic.formulas && topic.formulas.length
              ? `
                <article class="content-section">
                  <h3>معادلات وصيغ أساسية</h3>
                  <div class="formula-list">
                    ${topic.formulas.map((formula) => `<div class="formula-item">${formula}</div>`).join("")}
                  </div>
                </article>
              `
              : ""
          }
          <article class="content-section">
            <h3>أفكار ختامية</h3>
            <ul>
              ${topic.takeaways.map((point) => `<li>${point}</li>`).join("")}
            </ul>
          </article>
          <article class="content-section">
            <h3>الرسوم التعليمية</h3>
            <div id="topic-charts"></div>
          </article>
        </div>
        <aside class="topic-side">
          <article class="content-section">
            <h3>تنقل سريع</h3>
            <div class="button-row">
              ${prevTopic ? `<a class="button-ghost" href="${link(`${chapter.slug}/${prevTopic.slug}.html`)}">← ${prevTopic.title}</a>` : ""}
              ${nextTopic ? `<a class="button-ghost" href="${link(`${chapter.slug}/${nextTopic.slug}.html`)}">${nextTopic.title} →</a>` : ""}
            </div>
          </article>
          <article class="quick-quiz card">
            <h3>أسئلة سريعة</h3>
            <div id="quick-quiz-mount"></div>
          </article>
        </aside>
      </section>
      ${renderFooter()}
    `;

    $("#mark-read-button").addEventListener("click", () => {
      const nextValue = window.MacroStorage.toggleTopicRead(topic.id);
      const button = $("#mark-read-button");
      button.textContent = nextValue ? "إلغاء تمّت القراءة" : "تحديد كمقروء";
    });

    window.MacroCharts.renderCharts(topic.charts, $("#topic-charts"));
    window.MacroQuiz.renderQuickQuiz($("#quick-quiz-mount"), topic);
  };


  const renderQuiz = () => {
    const chapter = getChapterById(chapterId);
    const mount = $("#app");
    /* Render header, then quiz content, then a back-link and footer */
    mount.innerHTML = renderHeader(chapter?.title || "الاختبار");
    const quizMount = document.createElement("div");
    mount.appendChild(quizMount);
    window.MacroQuiz.renderChapterQuiz(chapterId, quizMount);
    mount.insertAdjacentHTML(
      "beforeend",
      `<div class="button-row" style="margin-top:20px">
         <a class="button-ghost" href="${link(`${chapter?.slug}/index.html`)}">← العودة للفصل</a>
         <a class="button-ghost" href="${link("index.html")}">الرئيسية</a>
       </div>
       ${renderFooter()}`
    );
  };

  const bindThemeToggle = () => {
    const toggleBtn = document.querySelector(".theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", newTheme);
        localStorage.setItem("macro.theme", newTheme);
      });
    }
  };

  if (page === "home") {
    renderHome();
    bindThemeToggle();
  }
  if (page === "chapter") {
    renderChapter();
    bindThemeToggle();
  }
  if (page === "topic") {
    renderTopic();
    bindThemeToggle();
  }
  if (page === "quiz") {
    renderQuiz();
    bindThemeToggle();
  }
});
