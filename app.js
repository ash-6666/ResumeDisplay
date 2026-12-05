(() => {
  const STORAGE_KEY = "driver_reports_v3";

  const REPORT_TYPES = {
    hire_car: {
      label: "Hire Car",
      isFourStep: true,
      hasKm: false,
    },
    personal_km: {
      label: "Personal KM only",
      isFourStep: false,
      hasKm: true,
    },
    personal_km_time: {
      label: "Personal KM Time",
      isFourStep: true,
      hasKm: true,
    },
  };

  const TIME_STEPS = [
    {
      dateKey: "date1",
      timeKey: "time1",
      shortLabel: "Leaves home",
      title: "Time driver leaves home",
      hint: "Enter the date and time you departed from home.",
    },
    {
      dateKey: "date2",
      timeKey: "time2",
      shortLabel: "Arrives at location",
      title: "Time driver arrives at location",
      hint: "Enter the date and time you arrived at the job location.",
    },
    {
      dateKey: "date3",
      timeKey: "time3",
      shortLabel: "Leaves location",
      title: "Time driver leaves location",
      hint: "Enter the date and time you departed from the job location.",
    },
    {
      dateKey: "date4",
      timeKey: "time4",
      shortLabel: "Reaches home",
      title: "Time driver reaches home",
      hint: "Enter the date and time you arrived back home.",
    },
  ];

  const state = {
    view: "select", // "select" | "timeStep" | "kmOnly" | "confirm4Step" | "success" | "history"
    previousViewBeforeHistory: "select",
    selectedType: null,
    stepIndex: 0, // 0..3 for 4-step flows
    isEditingConfirm: false,
    draft: createEmptyDraft(),
    reports: loadReports(),
  };

  function createEmptyDraft() {
    return {
      date1: "",
      time1: "",
      date2: "",
      time2: "",
      date3: "",
      time3: "",
      date4: "",
      time4: "",
      kmStart: "",
      kmEnd: "",
    };
  }

  // Views
  const views = {
    select: document.getElementById("viewSelect"),
    timeStep: document.getElementById("viewTimeStep"),
    kmOnly: document.getElementById("viewPersonalKmOnly"),
    confirm4Step: document.getElementById("viewConfirm4Step"),
    success: document.getElementById("viewSuccess"),
    history: document.getElementById("viewHistory"),
  };

  // Header & Footer
  const backBtn = document.getElementById("backBtn");
  const historyBtn = document.getElementById("historyBtn");
  const progressBarWrap = document.getElementById("progressBarWrap");
  const progressModeLabel = document.getElementById("progressModeLabel");
  const progressStepLabel = document.getElementById("progressStepLabel");
  const progressFill = document.getElementById("progressFill");
  const footerActions = document.getElementById("footerActions");
  const primaryBtn = document.getElementById("primaryBtn");
  const secondaryBtn = document.getElementById("secondaryBtn");

  // Screen 1
  const optionCards = Array.from(document.querySelectorAll(".option-card"));
  const selectError = document.getElementById("selectError");

  // 4-step Entry View
  const stepNumberPill = document.getElementById("stepNumberPill");
  const changeTypeFromStepBtn = document.getElementById("changeTypeFromStepBtn");
  const stepPromptTitle = document.getElementById("stepPromptTitle");
  const stepPromptHint = document.getElementById("stepPromptHint");
  const stepDateInput = document.getElementById("stepDateInput");
  const stepTimeInput = document.getElementById("stepTimeInput");
  const useNowBtn = document.getElementById("useNowBtn");
  const stepKmGroup = document.getElementById("stepKmGroup");
  const stepKmLabel = document.getElementById("stepKmLabel");
  const stepKmInput = document.getElementById("stepKmInput");
  const stepKmStartHint = document.getElementById("stepKmStartHint");
  const miniRecap = document.getElementById("miniRecap");
  const timeStepError = document.getElementById("timeStepError");

  // Personal KM Only View
  const changeTypeFromKmBtn = document.getElementById("changeTypeFromKmBtn");
  const kmOnlyStart = document.getElementById("kmOnlyStart");
  const kmOnlyEnd = document.getElementById("kmOnlyEnd");
  const kmOnlyTotal = document.getElementById("kmOnlyTotal");
  const kmOnlyError = document.getElementById("kmOnlyError");

  // Confirmation View (4-step flows)
  const confirmTypeBadge = document.getElementById("confirmTypeBadge");
  const confirmSubtitle = document.getElementById("confirmSubtitle");
  const drive1Card = document.getElementById("drive1Card");
  const drive2Card = document.getElementById("drive2Card");
  const drive1Duration = document.getElementById("drive1Duration");
  const drive2Duration = document.getElementById("drive2Duration");
  const confirmKmSummary = document.getElementById("confirmKmSummary");
  const confirmKmStartVal = document.getElementById("confirmKmStartVal");
  const confirmKmEndVal = document.getElementById("confirmKmEndVal");
  const confirmKmTotalVal = document.getElementById("confirmKmTotalVal");
  const editModeTag = document.getElementById("editModeTag");
  const confirmReadList = document.getElementById("confirmReadList");
  const confirmEditList = document.getElementById("confirmEditList");
  const editKmFields = document.getElementById("editKmFields");
  const sumTimeEls = [
    document.getElementById("sumTime1"),
    document.getElementById("sumTime2"),
    document.getElementById("sumTime3"),
    document.getElementById("sumTime4"),
  ];
  const editDateEls = [
    document.getElementById("editDate1"),
    document.getElementById("editDate2"),
    document.getElementById("editDate3"),
    document.getElementById("editDate4"),
  ];
  const editTimeEls = [
    document.getElementById("editTime1"),
    document.getElementById("editTime2"),
    document.getElementById("editTime3"),
    document.getElementById("editTime4"),
  ];
  const editKmStart = document.getElementById("editKmStart");
  const editKmEnd = document.getElementById("editKmEnd");
  const confirmError = document.getElementById("confirmError");

  // Success & History
  const submittedRef = document.getElementById("submittedRef");
  const submittedSummary = document.getElementById("submittedSummary");
  const newReportBtn = document.getElementById("newReportBtn");
  const historyList = document.getElementById("historyList");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  // Over-12h Warning Modal
  const longDurationModal = document.getElementById("longDurationModal");
  const longDurationList = document.getElementById("longDurationList");
  const modalEditBtn = document.getElementById("modalEditBtn");
  const modalConfirmBtn = document.getElementById("modalConfirmBtn");

  // Init
  render();

  // Screen 1 card selection
  optionCards.forEach((card) => {
    card.addEventListener("click", () => {
      selectType(card.dataset.type);
    });
  });

  document.querySelector(".option-list").addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    const currentIdx = optionCards.findIndex((c) => c.dataset.type === state.selectedType);
    const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (currentIdx + delta + optionCards.length) % optionCards.length;
    const nextCard = optionCards[nextIdx];
    selectType(nextCard.dataset.type);
    nextCard.focus();
  });

  // Use Current Date & Time button
  useNowBtn.addEventListener("click", () => {
    stepDateInput.value = getTodayDateStr();
    stepTimeInput.value = getCurrentTimeStr();
    timeStepError.classList.add("hidden");
  });

  // Clear inline errors on input
  stepDateInput.addEventListener("input", () => timeStepError.classList.add("hidden"));
  stepTimeInput.addEventListener("input", () => timeStepError.classList.add("hidden"));
  stepKmInput.addEventListener("input", () => timeStepError.classList.add("hidden"));

  // Live KM calculation on Personal KM only
  [kmOnlyStart, kmOnlyEnd].forEach((input) => {
    input.addEventListener("input", () => {
      kmOnlyError.classList.add("hidden");
      updateKmOnlyTotal();
    });
  });

  // Live duration/KM preview while editing on Confirm screen
  [...editDateEls, ...editTimeEls, editKmStart, editKmEnd].forEach((input) => {
    input.addEventListener("input", () => {
      confirmError.classList.add("hidden");
      if (state.isEditingConfirm) {
        updateConfirmLivePreviewFromEditInputs();
      }
    });
  });

  // Navigation buttons
  primaryBtn.addEventListener("click", handlePrimary);
  secondaryBtn.addEventListener("click", handleSecondary);
  backBtn.addEventListener("click", handleHeaderBack);
  changeTypeFromStepBtn.addEventListener("click", () => goToView("select"));
  changeTypeFromKmBtn.addEventListener("click", () => goToView("select"));

  historyBtn.addEventListener("click", () => {
    if (state.view === "history") {
      goToView(state.previousViewBeforeHistory || "select");
    } else {
      state.previousViewBeforeHistory = state.view;
      renderHistory();
      goToView("history");
    }
  });

  newReportBtn.addEventListener("click", resetAll);
  exportCsvBtn.addEventListener("click", exportReportsCsv);

  modalConfirmBtn.addEventListener("click", () => {
    closeLongDurationModal();
    submitCurrentReport();
  });

  modalEditBtn.addEventListener("click", () => {
    closeLongDurationModal();
    state.isEditingConfirm = true;
    enterConfirmEditMode();
    render();
  });

  longDurationModal.addEventListener("click", (e) => {
    if (e.target === longDurationModal) closeLongDurationModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !longDurationModal.classList.contains("hidden")) {
      closeLongDurationModal();
    }
  });

  function selectType(type) {
    if (state.selectedType !== type) {
      state.draft = createEmptyDraft();
      state.stepIndex = 0;
      state.isEditingConfirm = false;
    }
    state.selectedType = type;
    selectError.classList.add("hidden");
    optionCards.forEach((c) => c.setAttribute("aria-checked", String(c.dataset.type === type)));
    primaryBtn.disabled = false;
  }

  function handlePrimary() {
    if (state.view === "select") {
      if (!state.selectedType) {
        selectError.classList.remove("hidden");
        return;
      }
      if (state.selectedType === "personal_km") {
        loadKmOnlyView();
        goToView("kmOnly");
      } else {
        state.stepIndex = 0;
        loadTimeStepView();
        goToView("timeStep");
      }
      return;
    }

    if (state.view === "timeStep") {
      if (!saveAndValidateCurrentTimeStep()) return;
      if (state.stepIndex < 3) {
        state.stepIndex += 1;
        loadTimeStepView();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        state.isEditingConfirm = false;
        loadConfirm4StepView();
        goToView("confirm4Step");
      }
      return;
    }

    if (state.view === "kmOnly") {
      const start = parseFloat(kmOnlyStart.value);
      const end = parseFloat(kmOnlyEnd.value);
      if (!Number.isFinite(start) || start < 0) {
        showError(kmOnlyError, "Please enter a valid KM Start.");
        return;
      }
      if (!Number.isFinite(end) || end < 0) {
        showError(kmOnlyError, "Please enter a valid KM End.");
        return;
      }
      if (end < start) {
        showError(kmOnlyError, "KM End cannot be less than KM Start.");
        return;
      }
      state.draft.kmStart = kmOnlyStart.value;
      state.draft.kmEnd = kmOnlyEnd.value;
      submitCurrentReport();
      return;
    }

    if (state.view === "confirm4Step") {
      if (state.isEditingConfirm) {
        if (!saveConfirmEdits()) return;
        state.isEditingConfirm = false;
        loadConfirm4StepView();
        render();
      } else {
        // Validate non-decreasing order (same or later) across all 4 date+time entries on Confirm
        const entries = [
          { date: state.draft.date1, time: state.draft.time1 },
          { date: state.draft.date2, time: state.draft.time2 },
          { date: state.draft.date3, time: state.draft.time3 },
          { date: state.draft.date4, time: state.draft.time4 },
        ];
        const orderErr = validateIncreasingDateTimes(entries, true);
        if (orderErr) {
          showError(confirmError, orderErr);
          return;
        }
        const warnings = getOver12HourWarnings(entries);
        if (warnings.length > 0) {
          openLongDurationModal(warnings);
          return;
        }
        submitCurrentReport();
      }
    }
  }

  function handleSecondary() {
    if (state.view === "timeStep") {
      saveCurrentStepDraftSilently();
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        loadTimeStepView();
        render();
      } else {
        goToView("select");
      }
      return;
    }

    if (state.view === "kmOnly") {
      goToView("select");
      return;
    }

    if (state.view === "confirm4Step") {
      if (state.isEditingConfirm) {
        state.isEditingConfirm = false;
        confirmError.classList.add("hidden");
        loadConfirm4StepView();
        render();
      } else {
        state.isEditingConfirm = true;
        enterConfirmEditMode();
        render();
      }
    }
  }

  function handleHeaderBack() {
    if (state.view === "history") {
      goToView(state.previousViewBeforeHistory || "select");
      return;
    }
    if (state.view === "confirm4Step") {
      if (state.isEditingConfirm) {
        state.isEditingConfirm = false;
        loadConfirm4StepView();
        render();
      } else {
        state.stepIndex = 3;
        loadTimeStepView();
        goToView("timeStep");
      }
      return;
    }
    handleSecondary();
  }

  function loadTimeStepView() {
    const cfg = REPORT_TYPES[state.selectedType];
    const stepCfg = TIME_STEPS[state.stepIndex];

    stepNumberPill.textContent = `Entry ${state.stepIndex + 1} of 4`;
    stepPromptTitle.textContent = stepCfg.title;
    stepPromptHint.textContent = stepCfg.hint;

    const prevDate = state.stepIndex > 0 ? state.draft[TIME_STEPS[state.stepIndex - 1].dateKey] : "";
    stepDateInput.value = state.draft[stepCfg.dateKey] || prevDate || getTodayDateStr();
    stepTimeInput.value = state.draft[stepCfg.timeKey] || "";
    timeStepError.classList.add("hidden");

    const showKmStart = cfg.hasKm && state.stepIndex === 0;
    const showKmEnd = cfg.hasKm && state.stepIndex === 3;

    stepKmGroup.classList.toggle("hidden", !showKmStart && !showKmEnd);
    stepKmStartHint.classList.add("hidden");

    if (showKmStart) {
      stepKmLabel.innerHTML = 'KM Start <span class="req">*</span>';
      stepKmInput.placeholder = "e.g. 84520";
      stepKmInput.value = state.draft.kmStart || "";
    } else if (showKmEnd) {
      stepKmLabel.innerHTML = 'KM End <span class="req">*</span>';
      stepKmInput.placeholder = "e.g. 84595";
      stepKmInput.value = state.draft.kmEnd || "";
      if (state.draft.kmStart) {
        stepKmStartHint.textContent = `Starting KM recorded on step 1: ${state.draft.kmStart} km`;
        stepKmStartHint.classList.remove("hidden");
      }
    }

    renderMiniRecap();
  }

  function renderMiniRecap() {
    const items = [];
    for (let i = 0; i < state.stepIndex; i++) {
      const s = TIME_STEPS[i];
      if (state.draft[s.dateKey] && state.draft[s.timeKey]) {
        items.push([
          `${i + 1}. ${s.shortLabel}`,
          formatDateTimeDisplay(state.draft[s.dateKey], state.draft[s.timeKey]),
        ]);
      }
    }
    if (REPORT_TYPES[state.selectedType].hasKm && state.stepIndex > 0 && state.draft.kmStart) {
      items.push(["KM Start", `${state.draft.kmStart} km`]);
    }

    if (items.length === 0) {
      miniRecap.classList.add("hidden");
      miniRecap.innerHTML = "";
      return;
    }

    miniRecap.classList.remove("hidden");
    miniRecap.innerHTML = `
      <span class="mini-recap-title">Entered so far</span>
      ${items
        .map(
          ([label, val]) =>
            `<div class="mini-recap-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(val)}</strong></div>`
        )
        .join("")}
    `;
  }

  function saveCurrentStepDraftSilently() {
    const stepCfg = TIME_STEPS[state.stepIndex];
    state.draft[stepCfg.dateKey] = stepDateInput.value;
    state.draft[stepCfg.timeKey] = stepTimeInput.value;
    if (REPORT_TYPES[state.selectedType].hasKm) {
      if (state.stepIndex === 0) state.draft.kmStart = stepKmInput.value;
      if (state.stepIndex === 3) state.draft.kmEnd = stepKmInput.value;
    }
  }

  function saveAndValidateCurrentTimeStep() {
    const cfg = REPORT_TYPES[state.selectedType];
    const stepCfg = TIME_STEPS[state.stepIndex];

    if (!stepDateInput.value) {
      showError(timeStepError, `Please select the date for ${stepCfg.shortLabel.toLowerCase()}.`);
      return false;
    }
    if (!stepTimeInput.value) {
      showError(timeStepError, `Please enter the ${stepCfg.title.toLowerCase()}.`);
      return false;
    }

    if (cfg.hasKm && state.stepIndex === 0) {
      const start = parseFloat(stepKmInput.value);
      if (!Number.isFinite(start) || start < 0) {
        showError(timeStepError, "Please enter a valid KM Start.");
        return false;
      }
      state.draft.kmStart = stepKmInput.value;
    }

    if (cfg.hasKm && state.stepIndex === 3) {
      const end = parseFloat(stepKmInput.value);
      const start = parseFloat(state.draft.kmStart);
      if (!Number.isFinite(end) || end < 0) {
        showError(timeStepError, "Please enter a valid KM End.");
        return false;
      }
      if (Number.isFinite(start) && end < start) {
        showError(timeStepError, `KM End cannot be less than KM Start (${state.draft.kmStart}).`);
        return false;
      }
      state.draft.kmEnd = stepKmInput.value;
    }

    state.draft[stepCfg.dateKey] = stepDateInput.value;
    state.draft[stepCfg.timeKey] = stepTimeInput.value;
    timeStepError.classList.add("hidden");
    return true;
  }

  function loadKmOnlyView() {
    kmOnlyStart.value = state.draft.kmStart || "";
    kmOnlyEnd.value = state.draft.kmEnd || "";
    kmOnlyError.classList.add("hidden");
    updateKmOnlyTotal();
  }

  function updateKmOnlyTotal() {
    const start = parseFloat(kmOnlyStart.value);
    const end = parseFloat(kmOnlyEnd.value);
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
      kmOnlyTotal.textContent = `${(end - start).toFixed(1)} km`;
    } else {
      kmOnlyTotal.textContent = "0.0 km";
    }
  }

  function loadConfirm4StepView() {
    const cfg = REPORT_TYPES[state.selectedType];
    confirmTypeBadge.textContent = cfg.label;
    confirmSubtitle.textContent = cfg.hasKm
      ? "Review all 4 date & time entries, drive durations, and KM."
      : "Review all 4 date & time entries and drive durations.";

    editModeTag.classList.add("hidden");
    confirmReadList.classList.remove("hidden");
    confirmEditList.classList.add("hidden");
    confirmError.classList.add("hidden");

    sumTimeEls[0].textContent = formatDateTimeDisplay(state.draft.date1, state.draft.time1);
    sumTimeEls[1].textContent = formatDateTimeDisplay(state.draft.date2, state.draft.time2);
    sumTimeEls[2].textContent = formatDateTimeDisplay(state.draft.date3, state.draft.time3);
    sumTimeEls[3].textContent = formatDateTimeDisplay(state.draft.date4, state.draft.time4);

    updateDurationCards(
      { date: state.draft.date1, time: state.draft.time1 },
      { date: state.draft.date2, time: state.draft.time2 },
      { date: state.draft.date3, time: state.draft.time3 },
      { date: state.draft.date4, time: state.draft.time4 }
    );

    if (cfg.hasKm) {
      confirmKmSummary.classList.remove("hidden");
      updateKmSummaryCard(state.draft.kmStart, state.draft.kmEnd);
    } else {
      confirmKmSummary.classList.add("hidden");
    }
  }

  function enterConfirmEditMode() {
    const cfg = REPORT_TYPES[state.selectedType];
    editModeTag.classList.remove("hidden");
    confirmReadList.classList.add("hidden");
    confirmEditList.classList.remove("hidden");
    confirmError.classList.add("hidden");

    editDateEls[0].value = state.draft.date1;
    editDateEls[1].value = state.draft.date2;
    editDateEls[2].value = state.draft.date3;
    editDateEls[3].value = state.draft.date4;

    editTimeEls[0].value = state.draft.time1;
    editTimeEls[1].value = state.draft.time2;
    editTimeEls[2].value = state.draft.time3;
    editTimeEls[3].value = state.draft.time4;

    editKmFields.classList.toggle("hidden", !cfg.hasKm);
    if (cfg.hasKm) {
      editKmStart.value = state.draft.kmStart;
      editKmEnd.value = state.draft.kmEnd;
    }
  }

  function updateConfirmLivePreviewFromEditInputs() {
    updateDurationCards(
      { date: editDateEls[0].value, time: editTimeEls[0].value },
      { date: editDateEls[1].value, time: editTimeEls[1].value },
      { date: editDateEls[2].value, time: editTimeEls[2].value },
      { date: editDateEls[3].value, time: editTimeEls[3].value }
    );
    if (REPORT_TYPES[state.selectedType].hasKm) {
      updateKmSummaryCard(editKmStart.value, editKmEnd.value);
    }
  }

  function saveConfirmEdits() {
    const cfg = REPORT_TYPES[state.selectedType];
    const entries = [];
    for (let i = 0; i < 4; i++) {
      if (!editDateEls[i].value || !editTimeEls[i].value) {
        showError(confirmError, `Please enter both date and time for entry ${i + 1}: ${TIME_STEPS[i].shortLabel}.`);
        return false;
      }
      entries.push({ date: editDateEls[i].value, time: editTimeEls[i].value });
    }

    const orderErr = validateIncreasingDateTimes(entries, false);
    if (orderErr) {
      showError(confirmError, orderErr);
      return false;
    }

    if (cfg.hasKm) {
      const start = parseFloat(editKmStart.value);
      const end = parseFloat(editKmEnd.value);
      if (!Number.isFinite(start) || start < 0 || !Number.isFinite(end) || end < 0) {
        showError(confirmError, "Please enter valid KM Start and KM End values.");
        return false;
      }
      if (end < start) {
        showError(confirmError, "KM End cannot be less than KM Start.");
        return false;
      }
      state.draft.kmStart = editKmStart.value;
      state.draft.kmEnd = editKmEnd.value;
    }

    state.draft.date1 = editDateEls[0].value;
    state.draft.date2 = editDateEls[1].value;
    state.draft.date3 = editDateEls[2].value;
    state.draft.date4 = editDateEls[3].value;
    state.draft.time1 = editTimeEls[0].value;
    state.draft.time2 = editTimeEls[1].value;
    state.draft.time3 = editTimeEls[2].value;
    state.draft.time4 = editTimeEls[3].value;
    return true;
  }

  function validateIncreasingDateTimes(entries, suggestEdit) {
    const suffix = suggestEdit ? " Tap Edit to update it before confirming." : "";
    for (let i = 0; i < 4; i++) {
      const ts = parseDateTimeMs(entries[i].date, entries[i].time);
      if (ts === null) {
        return `Entry ${i + 1} (${TIME_STEPS[i].shortLabel}) is missing a valid date or time.${suffix}`;
      }
      if (i > 0) {
        const prevTs = parseDateTimeMs(entries[i - 1].date, entries[i - 1].time);
        if (ts < prevTs) {
          return `Entry ${i + 1} (${TIME_STEPS[i].shortLabel}) cannot be earlier than Entry ${i} (${TIME_STEPS[i - 1].shortLabel}).${suffix}`;
        }
      }
    }
    return null;
  }

  function getOver12HourWarnings(entries) {
    const MAX_MINS = 12 * 60;
    const checks = [
      ["Drive 1 (1 → 2)", calcDateTimeMinutesDiff(entries[0].date, entries[0].time, entries[1].date, entries[1].time)],
      ["At location (2 → 3)", calcDateTimeMinutesDiff(entries[1].date, entries[1].time, entries[2].date, entries[2].time)],
      ["Drive 2 (3 → 4)", calcDateTimeMinutesDiff(entries[2].date, entries[2].time, entries[3].date, entries[3].time)],
      ["Total trip (1 → 4)", calcDateTimeMinutesDiff(entries[0].date, entries[0].time, entries[3].date, entries[3].time)],
    ];
    return checks
      .filter(([, mins]) => mins !== null && mins > MAX_MINS)
      .map(([label, mins]) => ({ label, duration: formatDuration(mins) }));
  }

  function openLongDurationModal(warnings) {
    longDurationList.innerHTML = warnings
      .map(
        (w) => `<li><span>${escapeHtml(w.label)}</span><strong>${escapeHtml(w.duration)}</strong></li>`
      )
      .join("");
    longDurationModal.classList.remove("hidden");
    modalConfirmBtn.focus();
  }

  function closeLongDurationModal() {
    longDurationModal.classList.add("hidden");
  }

  function updateDurationCards(e1, e2, e3, e4) {
    const d1Mins = calcDateTimeMinutesDiff(e1.date, e1.time, e2.date, e2.time);
    const d2Mins = calcDateTimeMinutesDiff(e3.date, e3.time, e4.date, e4.time);

    if (d1Mins === null || d1Mins < 0) {
      drive1Card.classList.add("invalid");
      drive1Duration.textContent = d1Mins === null ? "—" : "Invalid order";
    } else {
      drive1Card.classList.remove("invalid");
      drive1Duration.textContent = formatDuration(d1Mins);
    }

    if (d2Mins === null || d2Mins < 0) {
      drive2Card.classList.add("invalid");
      drive2Duration.textContent = d2Mins === null ? "—" : "Invalid order";
    } else {
      drive2Card.classList.remove("invalid");
      drive2Duration.textContent = formatDuration(d2Mins);
    }
  }

  function updateKmSummaryCard(startStr, endStr) {
    const start = parseFloat(startStr);
    const end = parseFloat(endStr);
    confirmKmStartVal.textContent = Number.isFinite(start) ? `${start}` : "—";
    confirmKmEndVal.textContent = Number.isFinite(end) ? `${end}` : "—";
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
      confirmKmTotalVal.textContent = `${(end - start).toFixed(1)} km`;
    } else {
      confirmKmTotalVal.textContent = "0.0 km";
    }
  }

  function submitCurrentReport() {
    const cfg = REPORT_TYPES[state.selectedType];
    const d1Mins = cfg.isFourStep
      ? calcDateTimeMinutesDiff(state.draft.date1, state.draft.time1, state.draft.date2, state.draft.time2)
      : null;
    const d2Mins = cfg.isFourStep
      ? calcDateTimeMinutesDiff(state.draft.date3, state.draft.time3, state.draft.date4, state.draft.time4)
      : null;
    const totalKm = cfg.hasKm
      ? (parseFloat(state.draft.kmEnd) - parseFloat(state.draft.kmStart)).toFixed(1)
      : "";

    const report = {
      id: `DR-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      dateLabel: cfg.isFourStep ? formatDateDisplay(state.draft.date1) : new Date().toLocaleDateString(),
      typeKey: state.selectedType,
      typeLabel: cfg.label,
      date1: cfg.isFourStep ? state.draft.date1 : "",
      time1: cfg.isFourStep ? state.draft.time1 : "",
      date2: cfg.isFourStep ? state.draft.date2 : "",
      time2: cfg.isFourStep ? state.draft.time2 : "",
      date3: cfg.isFourStep ? state.draft.date3 : "",
      time3: cfg.isFourStep ? state.draft.time3 : "",
      date4: cfg.isFourStep ? state.draft.date4 : "",
      time4: cfg.isFourStep ? state.draft.time4 : "",
      drive1Duration: cfg.isFourStep ? formatDuration(d1Mins) : "",
      drive2Duration: cfg.isFourStep ? formatDuration(d2Mins) : "",
      kmStart: cfg.hasKm ? state.draft.kmStart : "",
      kmEnd: cfg.hasKm ? state.draft.kmEnd : "",
      totalKm,
    };

    state.reports.unshift(report);
    saveReports(state.reports);

    submittedRef.textContent = `#${report.id}`;
    renderSubmittedSummary(report);
    goToView("success");
  }

  function renderSubmittedSummary(r) {
    const rows = [["Report Type", r.typeLabel]];
    if (r.time1) {
      rows.push(["1. Leaves home", formatDateTimeDisplay(r.date1, r.time1)]);
      rows.push(["2. Arrives at location", formatDateTimeDisplay(r.date2, r.time2)]);
      rows.push(["Drive 1 (1 → 2)", r.drive1Duration]);
      rows.push(["3. Leaves location", formatDateTimeDisplay(r.date3, r.time3)]);
      rows.push(["4. Reaches home", formatDateTimeDisplay(r.date4, r.time4)]);
      rows.push(["Drive 2 (3 → 4)", r.drive2Duration]);
    }
    if (r.kmStart !== "") {
      rows.push(["KM Start", r.kmStart]);
      rows.push(["KM End", r.kmEnd]);
      rows.push(["Total KM", `${r.totalKm} km`]);
    }

    submittedSummary.innerHTML = rows
      .map(
        ([label, value]) => `
        <div class="review-row">
          <span class="review-label">${escapeHtml(label)}</span>
          <span class="review-value">${escapeHtml(value)}</span>
        </div>`
      )
      .join("");
  }

  function renderHistory() {
    if (state.reports.length === 0) {
      historyList.innerHTML = `<div class="empty-state">No reports confirmed yet on this device.</div>`;
      return;
    }

    historyList.innerHTML = state.reports
      .map((r) => {
        const rightMeta = r.totalKm
          ? `${r.totalKm} km`
          : `${r.drive1Duration} + ${r.drive2Duration}`;
        const subLine = r.time1
          ? `Drive 1: ${r.drive1Duration} · Drive 2: ${r.drive2Duration}`
          : `KM: ${r.kmStart} → ${r.kmEnd}`;

        return `
          <article class="history-item">
            <div class="history-top">
              <span class="badge">${escapeHtml(r.typeLabel)}</span>
              <strong>#${escapeHtml(r.id)}</strong>
            </div>
            <div class="history-meta">
              <span>${escapeHtml(r.dateLabel)}</span>
              <strong>${escapeHtml(rightMeta)}</strong>
            </div>
            <div class="history-sub">${escapeHtml(subLine)}</div>
          </article>`;
      })
      .join("");
  }

  function exportReportsCsv() {
    if (state.reports.length === 0) return;
    const headers = [
      "ID", "Type",
      "Date1_LeavesHome", "Time1_LeavesHome",
      "Date2_ArrivesLocation", "Time2_ArrivesLocation", "Drive1Duration",
      "Date3_LeavesLocation", "Time3_LeavesLocation",
      "Date4_ReachesHome", "Time4_ReachesHome", "Drive2Duration",
      "KMStart", "KMEnd", "TotalKM"
    ];
    const rows = state.reports.map((r) => [
      r.id, r.typeLabel,
      r.date1, r.time1,
      r.date2, r.time2, r.drive1Duration,
      r.date3, r.time3,
      r.date4, r.time4, r.drive2Duration,
      r.kmStart, r.kmEnd, r.totalKm
    ]);

    const csv = [headers, ...rows]
      .map((cols) => cols.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `driver-reports-${getTodayDateStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetAll() {
    state.selectedType = null;
    state.stepIndex = 0;
    state.isEditingConfirm = false;
    state.draft = createEmptyDraft();
    optionCards.forEach((c) => c.setAttribute("aria-checked", "false"));
    selectError.classList.add("hidden");
    goToView("select");
  }

  function goToView(view) {
    state.view = view;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function render() {
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("active", state.view === key);
    });

    const showHeaderBack = ["timeStep", "kmOnly", "confirm4Step", "history"].includes(state.view);
    backBtn.classList.toggle("hidden", !showHeaderBack);
    historyBtn.textContent = state.view === "history" ? "Close" : `Saved (${state.reports.length})`;

    const showProgress = state.view === "timeStep" || state.view === "confirm4Step";
    progressBarWrap.classList.toggle("hidden", !showProgress);
    if (showProgress && state.selectedType) {
      progressModeLabel.textContent = REPORT_TYPES[state.selectedType].label;
      if (state.view === "timeStep") {
        progressStepLabel.textContent = `Step ${state.stepIndex + 1} of 4`;
        progressFill.style.width = `${((state.stepIndex + 1) / 5) * 100}%`;
      } else {
        progressStepLabel.textContent = "Confirmation";
        progressFill.style.width = "100%";
      }
    }

    const showFooter = ["select", "timeStep", "kmOnly", "confirm4Step"].includes(state.view);
    footerActions.classList.toggle("hidden", !showFooter);

    if (state.view === "select") {
      secondaryBtn.classList.add("hidden");
      primaryBtn.textContent = "Continue";
      primaryBtn.disabled = !state.selectedType;
    } else if (state.view === "timeStep") {
      secondaryBtn.classList.remove("hidden");
      secondaryBtn.textContent = "Back";
      primaryBtn.disabled = false;
      primaryBtn.textContent = state.stepIndex === 3 ? "Complete / Done" : "Next";
    } else if (state.view === "kmOnly") {
      secondaryBtn.classList.remove("hidden");
      secondaryBtn.textContent = "Back";
      primaryBtn.disabled = false;
      primaryBtn.textContent = "Confirm";
    } else if (state.view === "confirm4Step") {
      secondaryBtn.classList.remove("hidden");
      primaryBtn.disabled = false;
      if (state.isEditingConfirm) {
        secondaryBtn.textContent = "Cancel";
        primaryBtn.textContent = "Save Changes";
      } else {
        secondaryBtn.textContent = "Edit";
        primaryBtn.textContent = "Confirm";
      }
    }
  }

  function parseDateTimeMs(dateStr, timeStr) {
    if (!dateStr || !timeStr || !dateStr.includes("-") || !timeStr.includes(":")) return null;
    const [y, m, d] = dateStr.split("-").map(Number);
    const [hh, mm] = timeStr.split(":").map(Number);
    if (![y, m, d, hh, mm].every(Number.isFinite)) return null;
    return Date.UTC(y, m - 1, d, hh, mm);
  }

  function calcDateTimeMinutesDiff(dStart, tStart, dEnd, tEnd) {
    const startMs = parseDateTimeMs(dStart, tStart);
    const endMs = parseDateTimeMs(dEnd, tEnd);
    if (startMs === null || endMs === null) return null;
    return Math.round((endMs - startMs) / 60000);
  }

  function formatDuration(mins) {
    if (mins === null || !Number.isFinite(mins)) return "0h 00m";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${String(m).padStart(2, "0")}m`;
  }

  function formatTimeDisplay(hhmm) {
    if (!hhmm || !hhmm.includes(":")) return "—";
    const [hRaw, m] = hhmm.split(":").map(Number);
    const period = hRaw >= 12 ? "PM" : "AM";
    const h12 = hRaw % 12 || 12;
    return `${h12}:${String(m).padStart(2, "0")} ${period}`;
  }

  function formatDateDisplay(yyyyMmDd) {
    if (!yyyyMmDd || !yyyyMmDd.includes("-")) return "—";
    const [y, m, d] = yyyyMmDd.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function formatDateTimeDisplay(dateStr, timeStr) {
    if (!dateStr && !timeStr) return "—";
    return `${formatDateDisplay(dateStr)} · ${formatTimeDisplay(timeStr)}`;
  }

  function getTodayDateStr() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function getCurrentTimeStr() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function showError(el, msg) {
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function loadReports() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveReports(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
