window.addEventListener("DOMContentLoaded", () => {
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
    studentLabel,
    getMergedTopicsForChapter
  } = window.MacroUtils;

  const renderHeader = (activeLabel = "") => {
    const student = window.MacroStorage.getActiveStudent();
    return `
      <header class="site-header">
        <div class="brand-block">
          <div class="brand-seal">∑</div>
          <div>
            <p class="brand-subtitle">منصة تعليمية ثابتة</p>
            <h1 class="brand-title">${window.COURSE_DATA.title}</h1>
          </div>
        </div>
        <nav class="header-links">
          <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          <a class="nav-link" href="${link("doctor/index.html")}">لوحة الدكتور</a>
          <span class="chip">${activeLabel || "تصفح المقرر"}</span>
          <span class="chip">الطالب: ${studentLabel(student)}</span>
        </nav>
      </header>
    `;
  };

  const renderFooter = () => `
    <footer class="site-footer">
      <div class="summary-grid">
        <div>
          <strong>${window.COURSE_DATA.title}</strong>
          <p class="muted">${window.COURSE_DATA.author} — ${window.COURSE_DATA.institution}</p>
        </div>
        <div>
          <strong>البنية التعليمية</strong>
          <p class="muted">فصول متعددة الصفحات، سلايدات Reveal.js، اختبارات محلية، ولوحة دكتور محمية برقم PIN في localStorage.</p>
        </div>
      </div>
      <div class="footer-copy">
        <span>© ${new Date().getFullYear()} — تأليف المقرر: <strong>د. السيد السعيد صقر</strong></span>
        <span class="footer-sep">|</span>
        <span>تصميم وبرمجة الموقع: <a class="footer-link" href="https://zarraqai.com" target="_blank" rel="noopener noreferrer">مصطفى عبدالقادر الزراق</a></span>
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
    const chaptersMarkup = window.COURSE_DATA.chapters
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
              <a class="button-secondary" href="${link(`${chapter.slug}/slides.html`)}">السلايدات</a>
              <a class="button-ghost" href="${link(`${chapter.slug}/quiz.html`)}">اختبار الفصل</a>
            </div>
          </article>
        `;
      })
      .join("");

    mount.innerHTML = `
      ${renderHeader("الصفحة الرئيسية")}
      <section class="hero">
        <div>
          <span class="eyebrow">مقرر جامعي — عربي RTL</span>
          <h2 class="hero-title">${window.COURSE_DATA.title}</h2>
          <p class="hero-copy">${window.COURSE_DATA.description}</p>
          <div class="button-row">
            <a class="button" href="${link("chapter1/index.html")}">ابدأ من الفصل الأول</a>
            <a class="button-secondary" href="${link("doctor/index.html")}">لوحة الدكتور</a>
          </div>
          ${renderProgress(progress.readCount, progress.total, progress.percent, "التقدم الكلي")}
        </div>
        <div class="glass-box">
          <div class="stat-grid">
            <div class="stat">
              <div class="stat-value">${window.COURSE_DATA.chapters.length}</div>
              <div class="muted">فصول رئيسية</div>
            </div>
            <div class="stat">
              <div class="stat-value">${window.COURSE_DATA.chapters.reduce((sum, chapter) => sum + chapter.topics.length, 0)}</div>
              <div class="muted">صفحات موضوعات</div>
            </div>
            <div class="stat">
              <div class="stat-value">5</div>
              <div class="muted">عروض Reveal.js</div>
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
            <p class="muted">اختر الفصل ثم انتقل إلى الموضوعات أو السلايدات أو الاختبار.</p>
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
        ${(topic.sections || []).map((sec) => `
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
          <a class="button" href="${link(`${chapter.slug}/slides.html`)}">عرض السلايدات</a>
          <a class="button-secondary" href="${link(`${chapter.slug}/quiz.html`)}">بدء اختبار الفصل</a>
          <a class="button-ghost" href="${link("index.html")}">العودة للرئيسية</a>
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
          <a class="button-secondary" href="${link(`${chapter.slug}/slides.html#/${topicIndex + 1}`)}">سلايدات الموضوع</a>
          <a class="button-ghost" href="${link(`${chapter.slug}/quiz.html`)}">اختبار الفصل</a>
        </div>
      </section>
      <section class="topic-layout">
        <div class="topic-main">
          ${topic.sections
            .map(
              (section) => `
                <article class="content-section">
                  <h3>${section.heading}</h3>
                  ${section.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("")}
                </article>
              `
            )
            .join("")}
          ${
            topic.formulas.length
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

  const renderSlides = () => {
    const chapter = getChapterById(chapterId);
    /* Include custom topics in slides too */
    const allTopics = getMergedTopicsForChapter(chapterId);
    const slides = allTopics.flatMap((topic, index) => [
      {
        title: topic.title,
        bullets: [topic.summary, ...(topic.takeaways || []).slice(0, 3)],
        label: `الموضوع ${index + 1}`
      },
      ...(topic.slides || []).map((slide) => ({ ...slide, label: topic.title }))
    ]);

    const mount = $("#slides-mount");
    if (!mount) return;

    mount.innerHTML = slides
      .map(
        (slide) => `
          <section>
            <div class="slide-card">
              <p class="eyebrow">${slide.label}</p>
              <h2>${slide.title}</h2>
              <ul>
                ${(slide.bullets || []).map((bullet) => `<li>${bullet}</li>`).join("")}
              </ul>
            </div>
          </section>
        `
      )
      .join("");

    /* Initialize Reveal.js — it is loaded before site.js in slides.html */
    const initReveal = () => {
      if (!window.Reveal) return;
      try {
        window.Reveal.initialize({
          embedded: true,
          hash: true,
          rtl: true,
          controls: true,
          controlsTutorial: true,
          progress: true,
          center: true,
          slideNumber: "c/t",
          width: "100%",
          height: 540,
          margin: 0.04,
          minScale: 0.2,
          maxScale: 2.0,
          transition: "slide"
        });
      } catch (e) {
        /* Reveal may already be initialized on re-render; sync instead */
        try { window.Reveal.sync(); } catch (_) {}
      }
    };

    /* Use setTimeout to ensure DOM is flushed before Reveal scans sections */
    setTimeout(initReveal, 0);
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

  if (page === "home") {
    renderHome();
  }
  if (page === "chapter") {
    renderChapter();
  }
  if (page === "topic") {
    renderTopic();
  }
  if (page === "slides") {
    renderSlides();
  }
  if (page === "quiz") {
    renderQuiz();
  }
});
