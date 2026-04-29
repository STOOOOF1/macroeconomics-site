window.addEventListener("DOMContentLoaded", () => {
  if (document.body.dataset.page !== "doctor") {
    return;
  }

  const app = document.querySelector("#doctor-app");
  const base = document.body.dataset.base || "../";
  const link = (path) => `${base}${path}`;
  const storage = window.MacroStorage;
  const utils = window.MacroUtils;

  const shell = (content, activeTab = "students") => `
    <div class="site-shell">
      <header class="site-header">
        <div class="brand-block">
          <div class="brand-seal">⌘</div>
          <div>
            <p class="brand-subtitle">لوحة إدارة المقرر</p>
            <h1 class="brand-title">لوحة الدكتور</h1>
          </div>
        </div>
        <nav class="header-links">
          <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          <button class="button-ghost" id="doctor-logout">تسجيل الخروج</button>
        </nav>
      </header>
      <section class="section-block">
        <div class="tabs">
          <button class="tab-button ${activeTab === "students" ? "active" : ""}" data-tab="students">الطلاب</button>
          <button class="tab-button ${activeTab === "schedule" ? "active" : ""}" data-tab="schedule">الجدولة</button>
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
              <p class="brand-subtitle">حماية محلية برقم PIN</p>
              <h1 class="brand-title">لوحة الدكتور</h1>
            </div>
          </div>
          <nav class="header-links">
            <a class="nav-link" href="${link("index.html")}">الرئيسية</a>
          </nav>
        </header>
        <section class="auth-panel">
          <span class="eyebrow">${hasPin ? "تسجيل الدخول" : "إنشاء PIN لأول مرة"}</span>
          <h2 class="section-title">${hasPin ? "أدخل رقم الـ PIN" : "أنشئ PIN مكوناً من 4 أرقام أو أكثر"}</h2>
          <p class="muted">يُحفظ رقم الـ PIN محلياً في localStorage حسب القرار المعتمد للموقع الثابت.</p>
          <form id="doctor-auth-form" class="content-section">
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

    document.querySelector("#doctor-auth-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const pin = new FormData(event.currentTarget).get("pin")?.toString().trim();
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

  const renderStudents = () => {
    const students = storage.getStudents();
    return `
      <div class="tab-panel active" data-panel="students">
        <div class="cards-grid">
          <div class="panel">
            <h3 class="panel-title">إضافة / تعديل طالب</h3>
            <form id="student-form">
              <input type="hidden" name="id">
              <label>اسم الطالب<input class="field" name="name" required></label>
              <label>المجموعة<input class="field" name="group" required></label>
              <label>ملاحظات<textarea name="notes"></textarea></label>
              <div class="button-row">
                <button type="submit" class="submit-button">حفظ الطالب</button>
                <button type="button" class="button-ghost" id="student-form-reset">تفريغ</button>
              </div>
            </form>
          </div>
          <div class="panel">
            <h3 class="panel-title">قائمة الطلاب</h3>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>الاسم</th><th>المجموعة</th><th>ملاحظات</th><th>إجراءات</th></tr>
                </thead>
                <tbody>
                  ${
                    students.length
                      ? students
                          .map(
                            (student) => `
                              <tr>
                                <td>${student.name}</td>
                                <td>${student.group}</td>
                                <td>${student.notes || "—"}</td>
                                <td>
                                  <div class="action-row">
                                    <button class="button-ghost" data-edit-student="${student.id}">تعديل</button>
                                    <button class="button-ghost" data-activate-student="${student.id}">تفعيل</button>
                                    <button class="button-ghost" data-delete-student="${student.id}">حذف</button>
                                  </div>
                                </td>
                              </tr>
                            `
                          )
                          .join("")
                      : `<tr><td colspan="4">لا توجد بيانات طلاب بعد.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const renderSchedules = () => {
    const schedules = storage.getSchedules();
    const students = storage.getStudents();
    return `
      <div class="tab-panel active" data-panel="schedule">
        <div class="cards-grid">
          <div class="panel">
            <h3 class="panel-title">إضافة مهمة أو جدولة</h3>
            <form id="schedule-form">
              <input type="hidden" name="id">
              <label>العنوان<input class="field" name="title" required></label>
              <label>الفصل
                <select name="chapterId">
                  ${window.COURSE_DATA.chapters.map((chapter) => `<option value="${chapter.id}">${chapter.title}</option>`).join("")}
                </select>
              </label>
              <label>التاريخ<input class="field" type="date" name="date"></label>
              <label>الطلاب المستهدفون
                <select name="studentIds" multiple size="6">
                  ${students.map((student) => `<option value="${student.id}">${student.name} — ${student.group}</option>`).join("")}
                </select>
              </label>
              <label>ملاحظة<textarea name="note"></textarea></label>
              <div class="button-row">
                <button type="submit" class="submit-button">حفظ الجدولة</button>
              </div>
            </form>
          </div>
          <div class="panel">
            <h3 class="panel-title">الجدولات الحالية</h3>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>العنوان</th><th>الفصل</th><th>التاريخ</th><th>الطلاب</th><th>إجراءات</th></tr>
                </thead>
                <tbody>
                  ${
                    schedules.length
                      ? schedules
                          .map((schedule) => {
                            const chapter = utils.getChapterById(schedule.chapterId);
                            const namedStudents = (schedule.studentIds || [])
                              .map((id) => students.find((student) => student.id === id)?.name)
                              .filter(Boolean)
                              .join("، ");
                            return `
                              <tr>
                                <td>${schedule.title}</td>
                                <td>${chapter?.title || "—"}</td>
                                <td>${schedule.date || "—"}</td>
                                <td>${namedStudents || "جميع الطلاب"}</td>
                                <td>
                                  <div class="action-row">
                                    <button class="button-ghost" data-delete-schedule="${schedule.id}">حذف</button>
                                  </div>
                                </td>
                              </tr>
                            `;
                          })
                          .join("")
                      : `<tr><td colspan="5">لا توجد جدولات حتى الآن.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const renderResults = () => {
    const results = storage.getQuizResults();
    const students = storage.getStudents();
    const studentOptions = [`<option value="">كل الطلاب</option>`]
      .concat(students.map((student) => `<option value="${student.id}">${student.name}</option>`))
      .join("");
    const chapterOptions = [`<option value="">كل الفصول</option>`]
      .concat(window.COURSE_DATA.chapters.map((chapter) => `<option value="${chapter.id}">${chapter.title}</option>`))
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
          <div class="form-row" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));margin-bottom:16px;">
            <label>تصفية حسب الفصل<select id="results-chapter-filter">${chapterOptions}</select></label>
            <label>تصفية حسب الطالب<select id="results-student-filter">${studentOptions}</select></label>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>الطالب</th><th>الفصل</th><th>النتيجة</th><th>النسبة</th><th>التاريخ</th></tr>
              </thead>
              <tbody id="results-body">
                ${renderResultsRows(results)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  };

  const renderResultsRows = (results) =>
    results.length
      ? results
          .map(
            (item) => `
              <tr data-result-chapter="${item.chapterId}" data-result-student="${item.studentId}">
                <td>${item.studentName}</td>
                <td>${item.chapterTitle}</td>
                <td>${item.score} / ${item.total}</td>
                <td>${item.percentage}%</td>
                <td>${utils.formatDate(item.date)}</td>
              </tr>
            `
          )
          .join("")
      : `<tr><td colspan="5">لا توجد نتائج محفوظة بعد.</td></tr>`;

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
          <div class="button-row">
            <button class="button-secondary" id="export-json">تصدير JSON</button>
          </div>
          <label>استيراد ملف JSON<input class="field" type="file" id="import-json" accept="application/json"></label>
        </div>
        <div class="panel">
          <h3 class="panel-title">إعادة ضبط كاملة</h3>
          <p class="muted">يحذف جميع بيانات الطلاب والنتائج والتقدم وPIN من التخزين المحلي.</p>
          <div class="button-row">
            <button class="button-ghost" id="reset-all-data">مسح جميع البيانات</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const bindTabs = () => {
    document.querySelectorAll(".tab-button").forEach((button) => {
      button.addEventListener("click", () => {
        renderDashboard(button.dataset.tab);
      });
    });
  };

  const bindStudents = () => {
    const form = document.querySelector("#student-form");
    if (!form) {
      return;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      storage.saveStudent({
        id: data.get("id") || undefined,
        name: data.get("name")?.toString().trim(),
        group: data.get("group")?.toString().trim(),
        notes: data.get("notes")?.toString().trim()
      });
      renderDashboard("students");
    });

    document.querySelector("#student-form-reset").addEventListener("click", () => form.reset());

    document.querySelectorAll("[data-edit-student]").forEach((button) => {
      button.addEventListener("click", () => {
        const student = storage.getStudents().find((item) => item.id === button.dataset.editStudent);
        form.elements.id.value = student.id;
        form.elements.name.value = student.name;
        form.elements.group.value = student.group;
        form.elements.notes.value = student.notes || "";
      });
    });

    document.querySelectorAll("[data-activate-student]").forEach((button) => {
      button.addEventListener("click", () => {
        const student = storage.getStudents().find((item) => item.id === button.dataset.activateStudent);
        storage.setActiveStudent(student);
        renderDashboard("students");
      });
    });

    document.querySelectorAll("[data-delete-student]").forEach((button) => {
      button.addEventListener("click", () => {
        storage.deleteStudent(button.dataset.deleteStudent);
        renderDashboard("students");
      });
    });
  };

  const bindSchedules = () => {
    const form = document.querySelector("#schedule-form");
    if (!form) {
      return;
    }
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const selectedStudents = Array.from(form.querySelector("[name='studentIds']").selectedOptions).map((option) => option.value);
      storage.saveSchedule({
        id: data.get("id") || undefined,
        title: data.get("title")?.toString().trim(),
        chapterId: data.get("chapterId")?.toString(),
        date: data.get("date")?.toString(),
        studentIds: selectedStudents,
        note: data.get("note")?.toString().trim()
      });
      renderDashboard("schedule");
    });

    document.querySelectorAll("[data-delete-schedule]").forEach((button) => {
      button.addEventListener("click", () => {
        storage.deleteSchedule(button.dataset.deleteSchedule);
        renderDashboard("schedule");
      });
    });
  };

  const bindResults = () => {
    const chapterFilter = document.querySelector("#results-chapter-filter");
    const studentFilter = document.querySelector("#results-student-filter");
    const applyFilter = () => {
      const chapterValue = chapterFilter.value;
      const studentValue = studentFilter.value;
      document.querySelectorAll("#results-body tr[data-result-chapter]").forEach((row) => {
        const chapterMatch = !chapterValue || row.dataset.resultChapter === chapterValue;
        const studentMatch = !studentValue || row.dataset.resultStudent === studentValue;
        row.style.display = chapterMatch && studentMatch ? "" : "none";
      });
    };
    chapterFilter?.addEventListener("change", applyFilter);
    studentFilter?.addEventListener("change", applyFilter);
  };

  const bindSettings = () => {
    document.querySelector("#pin-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const pin = new FormData(event.currentTarget).get("pin")?.toString().trim();
      storage.setDoctorPin(pin);
      renderDashboard("settings");
    });

    document.querySelector("#export-json")?.addEventListener("click", () => {
      utils.downloadJson("macro-data.json", storage.exportAll());
    });

    document.querySelector("#import-json")?.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      const text = await file.text();
      storage.importAll(JSON.parse(text));
      renderDashboard("settings");
    });

    document.querySelector("#reset-all-data")?.addEventListener("click", () => {
      storage.clearAll();
      authView();
    });
  };

  const bindLogout = () => {
    document.querySelector("#doctor-logout")?.addEventListener("click", () => {
      storage.setDoctorSession(false);
      authView();
    });
  };

  const renderDashboard = (tab = "students") => {
    const sections = {
      students: renderStudents(),
      schedule: renderSchedules(),
      results: renderResults(),
      settings: renderSettings()
    };
    app.innerHTML = shell(sections[tab], tab);
    bindTabs();
    bindStudents();
    bindSchedules();
    bindResults();
    bindSettings();
    bindLogout();
  };

  if (!storage.getDoctorPin() || !storage.isDoctorUnlocked()) {
    authView();
  } else {
    renderDashboard();
  }
});