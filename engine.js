/**
 * ========================================================================
 * Document: engine.js
 * Description: Core application logic for the Space Theme Spin Wheel & Give Group.
 * Handles wheel calculations, canvas rendering, animation loops, DOM transitions,
 * group distribution logic with max-individual constraints, and internationalization (i18n).
 * ========================================================================
 */

/**
 * WheelEngine Class
 * Manages raw item inputs, slice calculation percentages, and binary indexing for the wheel.
 */
class WheelEngine {
  constructor() {
    this.rawText = "";
    this.customPercentages = {};
  }

  // Sets raw input string from the textarea
  setRawText(text) {
    this.rawText = text;
  }

  // Converts slice number to binary representation
  toBinary(n) {
    return (n >>> 0).toString(2);
  }

  // Splits raw text into valid non-empty item lines
  getLines() {
    return this.rawText
      .split("\n")
      .map(l => l.trim())
      .filter(l => l.length > 0);
  }

  // Calculates slice angles, weights, colors, and properties for canvas drawing
  getSlices() {
    const lines = this.getLines();
    const total = lines.length;
    const slices = [];

    if (total === 0) {
      slices.push({
        text: "",
        binary: "1",
        bg_color: "#ffffff",
        text_color: "#000000",
        start_angle: 0,
        end_angle: 2 * Math.PI,
        weight: 100
      });
    } else {
      const weights = lines.map(line => {
        const val = this.customPercentages[line];
        return (val !== undefined && !isNaN(val) && val >= 0) ? Number(val) : (100 / total);
      });

      const totalWeight = weights.reduce((sum, w) => sum + w, 0);
      let currentAngle = -Math.PI / 2;

      for (let i = 0; i < total; i++) {
        const weight = weights[i];
        const sliceFraction = totalWeight > 0 ? (weight / totalWeight) : (1 / total);
        const sliceAngle = sliceFraction * 2 * Math.PI;

        const startAngle = currentAngle;
        const endAngle = currentAngle + sliceAngle;
        currentAngle = endAngle;

        // 3-color wheel: white, black, grey rgb(127.5)
        let bgColor, textColor;
        if (total === 1) {
          bgColor = "#ffffff";
          textColor = "#000000";
        } else {
          const mod = i % 3;
          if (mod === 0) {
            bgColor = "#ffffff";
            textColor = "#000000";
          } else if (mod === 1) {
            bgColor = "#000000";
            textColor = "#ffffff";
          } else {
            bgColor = "rgb(127.5, 127.5, 127.5)";
            textColor = "#000000";
          }
        }
        const binaryCode = this.toBinary(i + 1);

        slices.push({
          text: lines[i],
          binary: binaryCode,
          bg_color: bgColor,
          text_color: textColor,
          start_angle: startAngle,
          end_angle: endAngle,
          weight: Math.round(sliceFraction * 100)
        });
      }
    }

    return slices;
  }
}

// Event listener triggered when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  const engine = new WheelEngine();

  // Localization Dictionary for English (en) and Indonesian (id)
  const translations = {
    id: {
      "app-title": "SPIN WHEEL",
      "nav-home": "Home",
      "nav-main": "main",
      "nav-setting": "setting",
      "welcome-title": "Selamat Datang",
      "welcome-desc": "Selamat datang di https://spinwheel-spc.netlify.app/. Silakan jelajahi setiap sudut antarmuka ini dengan santai dan nikmati pengalaman eksplorasi interaktif yang telah kami siapkan khusus untuk Anda.",
      "feature-title": "Fitur Unggulan",
      "feature-desc": "Aplikasi ini dilengkapi dengan dua fitur utama yang sangat interaktif: Spin Wheel untuk melakukan undian atau gacha acak dengan roda berputar yang dapat disesuaikan persentasenya, serta Give Group untuk membagikan dan mengacak daftar item ke dalam berbagai card grup secara otomatis dan merata.",
      "btn-start-wheel": "Mulai Spin Wheel",
      "mode-select-label": "MODE SPIN WHEEL",
      "opt-spin": "spin wheel",
      "opt-group": "give group",
      "opt-dice": "text dice",
      "spinning-text": "SPINNING...",
      "placeholder-wheel-label": "judul spin wheel",
      "placeholder-wheel-items": "test 1\ntest 2",
      "btn-spin-action": "SPIN WHEEL",
      "btn-dice-start": "START ROLL",
      "dice-setting-title": "PENGATURAN DICE",
      "dice-use-numbers-label": "Gunakan Angka",
      "dice-use-numbers-desc": "Jika aktif, dadu memakai angka 1 sampai max. Jika tidak aktif, dadu memakai alfabet lengkap A-Z (26 huruf).",
      "dice-max-label": "ANGKA MAKSIMUM",
      "dice-max-desc": "1 sampai max, contoh 20 = 1-20. Hanya untuk mode angka.",
      "dice-blacklist-label": "Blacklist nilai yang sudah keluar",
      "dice-blacklist-desc": "Jika aktif, nilai yang sudah keluar tidak akan keluar lagi",
      "dice-blacklist-output-label": "Nilai yang di Blacklist:",
      "dice-blacklist-empty": "Tidak ada",
      "dice-blacklist-output-label-full": "Nilai yang di Blacklist",
      "dice-all-blacklisted": "Semua nilai sudah di blacklist! Hapus blacklist.",
      "group-input-title": "GIVE GROUP INPUT",
      "trigger-label": "NAMA JUDUL",
      "placeholder-trigger": "Masukkan nama judul...",
      "items-label": "DAFTAR DATA ISI",
      "placeholder-group-items": "test 1\ntest 2\ntest 3",
      "btn-group-action": "GIVE GROUP",
      "setting-title": "System Configuration",
      "setting-star-label": "Aktifkan Bintang Jatuh",
      "setting-music-label": "Aktifkan Music",
      "setting-lang-label": "BAHASA / LANGUAGE",
      "github-card-title": "Open Source Project",
      "github-card-desc": "Proyek ini bersifat open source. Anda dapat melihat, mempelajari, atau berkontribusi pada kode sumber melalui repositori GitHub kami di bawah ini:",
      "github-btn": "Kunjungi GitHub Repository",
      "result-title": "Hasil Terpilih",
      "btn-save": "SAVE",
      "btn-close": "CLOSE",
      "wheel-setting-title": "WHEEL SETTINGS",
      "hide-roll-label": "Hide Roll Cover Wheel",
      "group-setting-title": "GROUP SETTINGS",
      "card-count-label": "JUMLAH CARD OUTPUT",
      "max-individu-label": "MAX INDIVIDU PER CARD",
      "btn-apply-close": "APPLY & CLOSE",
      "percentage-setting-title": "WHEEL PERCENTAGE SETTINGS",
      "percentage-desc": "Masukkan persentase (0 - 100). Nilai lain akan otomatis disesuaikan agar pas 100%.",
      "btn-apply": "APPLY",
      "btn-reset": "RESET",
      "btn-clear-title": "HAPUS JUDUL",
      "btn-clear-items": "HAPUS ITEM",
      "spin-power-label": "KEKUATAN SPIN (1-10)",
      "spin-power-desc": "1=x1, 2=x1.5, 3=x2, dst (kali 0.5)",
      "placeholder-empty": "",
      "placeholder-empty-short": ""
    },
    en: {
      "app-title": "SPIN WHEEL",
      "nav-home": "Home",
      "nav-main": "main",
      "nav-setting": "setting",
      "welcome-title": "Welcome",
      "welcome-desc": "Welcome to https://spinwheel-spc.vercel.app/. Please explore every corner of this interface smoothly and enjoy the interactive exploration experience we have prepared for you.",
      "feature-title": "Core Features",
      "feature-desc": "This app features two highly interactive tools: Spin Wheel for random gacha draws with adjustable slice percentages, and Give Group to shuffle and distribute item lists evenly across multiple group cards automatically.",
      "btn-start-wheel": "Start Spin Wheel",
      "mode-select-label": "SPIN WHEEL MODE",
      "opt-spin": "spin wheel",
      "opt-group": "give group",
      "opt-dice": "text dice",
      "spinning-text": "SPINNING...",
      "placeholder-wheel-label": "spin wheel title",
      "placeholder-wheel-items": "test 1\ntest 2",
      "btn-spin-action": "SPIN WHEEL",
      "btn-dice-start": "START ROLL",
      "dice-setting-title": "DICE SETTINGS",
      "dice-use-numbers-label": "Use Numbers",
      "dice-use-numbers-desc": "If active, dice uses numbers 1 to max. If inactive, dice uses full alphabet A-Z (26 letters).",
      "dice-max-label": "MAX NUMBER",
      "dice-max-desc": "1 to max, e.g. 20 = 1-20. Only for number mode.",
      "dice-blacklist-label": "Blacklist rolled values",
      "dice-blacklist-desc": "If active, rolled values won't appear again",
      "dice-blacklist-output-label": "Blacklisted Values:",
      "dice-blacklist-empty": "None",
      "dice-blacklist-output-label-full": "Blacklisted Values",
      "dice-all-blacklisted": "All values blacklisted! Clear blacklist.",
      "group-input-title": "GIVE GROUP INPUT",
      "trigger-label": "TITLE NAME",
      "placeholder-trigger": "Enter title name...",
      "items-label": "ITEMS DATA LIST",
      "placeholder-group-items": "test 1\ntest 2\ntest 3",
      "btn-group-action": "GIVE GROUP",
      "setting-title": "System Configuration",
      "setting-star-label": "Enable Shooting Stars",
      "setting-music-label": "Enable Music",
      "setting-lang-label": "LANGUAGE / BAHASA",
      "github-card-title": "Open Source Project",
      "github-card-desc": "This project is open source. You can view, learn from, or contribute to the source code through our GitHub repository below:",
      "github-btn": "Visit GitHub Repository",
      "result-title": "Selected Result",
      "btn-save": "SAVE",
      "btn-close": "CLOSE",
      "wheel-setting-title": "WHEEL SETTINGS",
      "hide-roll-label": "Hide Roll Cover Wheel",
      "group-setting-title": "GROUP SETTINGS",
      "card-count-label": "OUTPUT CARD COUNT",
      "max-individu-label": "MAX INDIVIDUALS PER CARD",
      "btn-apply-close": "APPLY & CLOSE",
      "percentage-setting-title": "WHEEL PERCENTAGE SETTINGS",
      "percentage-desc": "Enter percentage (0 - 100). Other values will automatically adjust to total 100%.",
      "btn-apply": "APPLY",
      "btn-reset": "RESET",
      "btn-clear-title": "CLEAR TITLE",
      "btn-clear-items": "CLEAR ITEMS",
      "spin-power-label": "SPIN POWER (1-10)",
      "spin-power-desc": "1=x1, 2=x1.5, 3=x2, etc (x0.5 multiplier)",
      "placeholder-empty": "",
      "placeholder-empty-short": ""
    }
  };

  let currentLang = "en"; // Default language set to English

  // Function to apply translation dictionary to DOM elements
  function applyLanguage(lang) {
    currentLang = lang;
    const dict = translations[lang] || translations["en"];

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) {
        el.setAttribute("placeholder", dict[key]);
      }
    });
  }

  // Language selector event listener (native + custom dropdown)
  const languageSelect = document.getElementById("language-select");
  if (languageSelect) {
    languageSelect.value = currentLang;
    languageSelect.addEventListener("change", (e) => {
      applyLanguage(e.target.value);
      // Sync custom lang dropdown trigger text
      const customLangTriggerText = document.getElementById('custom-lang-trigger-text');
      const customLangOptions = document.querySelectorAll('#custom-lang-options .custom-dropdown-option');
      customLangOptions.forEach(opt => {
        opt.classList.remove('active');
        if (opt.getAttribute('data-value') === e.target.value) {
          opt.classList.add('active');
          if (customLangTriggerText) customLangTriggerText.textContent = opt.textContent;
        }
      });
    });
  }

  applyLanguage(currentLang);

  // ========================================================================
  // Custom Language Dropdown - Same style as mode dropdown (white corner, no smooth stroke)
  // ========================================================================
  function setupCustomLangDropdown() {
    const customDropdown = document.getElementById('custom-lang-dropdown');
    const customTrigger = document.getElementById('custom-lang-trigger');
    const customTriggerText = document.getElementById('custom-lang-trigger-text');
    const customOptionsContainer = document.getElementById('custom-lang-options');
    // Scoped query to prevent leaking to other dropdowns
    const customOptions = customOptionsContainer ? customOptionsContainer.querySelectorAll('.custom-dropdown-option') : document.querySelectorAll('#custom-lang-options .custom-dropdown-option');

    if (!customDropdown || !customTrigger || !customOptionsContainer || customOptions.length === 0) return;

    let focusedIndex = 0;
    customOptions.forEach((opt, idx) => {
      if (opt.classList.contains('active')) focusedIndex = idx;
    });

    const isDesktop = window.matchMedia('(pointer: fine)').matches && 
                      window.matchMedia('(hover: hover)').matches &&
                      !('ontouchstart' in window);

    function selectLangOption(index) {
      customOptions.forEach(o => o.classList.remove('active', 'focused'));
      const selected = customOptions[index];
      if (!selected) return;
      selected.classList.add('active');
      focusedIndex = index;

      const value = selected.getAttribute('data-value');
      if (customTriggerText) customTriggerText.textContent = selected.textContent;

      // Sync native select and trigger change (applies language)
      if (languageSelect) {
        languageSelect.value = value;
        languageSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }

      customDropdown.classList.remove('open');
    }

    customTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpening = !customDropdown.classList.contains('open');
      if (isOpening) {
        closeAllCustomDropdowns(customDropdown);
      }
      customDropdown.classList.toggle('open');
      if (customDropdown.classList.contains('open')) {
        customOptions.forEach((o, idx) => {
          o.classList.remove('focused');
          if (o.classList.contains('active')) focusedIndex = idx;
        });
      }
    });

    customOptions.forEach((opt, idx) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        selectLangOption(idx);
      });
    });

    document.addEventListener('click', (e) => {
      if (!customDropdown.contains(e.target)) {
        customDropdown.classList.remove('open');
      }
    });

    // PC/Laptop Arrow navigation for language dropdown
    if (isDesktop) {
      customTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!customDropdown.classList.contains('open')) {
            customDropdown.classList.add('open');
          }
          if (e.key === 'ArrowDown') {
            focusedIndex = (focusedIndex + 1) % customOptions.length;
          } else {
            focusedIndex = (focusedIndex - 1 + customOptions.length) % customOptions.length;
          }
          customOptions.forEach(o => o.classList.remove('focused'));
          customOptions[focusedIndex].classList.add('focused');
          customOptions[focusedIndex].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter') {
          if (customDropdown.classList.contains('open')) {
            e.preventDefault();
            selectLangOption(focusedIndex);
          } else {
            customDropdown.classList.add('open');
          }
        } else if (e.key === 'Escape') {
          customDropdown.classList.remove('open');
        }
      });
    }

    if (isDesktop) {
      customOptionsContainer.setAttribute('tabindex', '0');
    }
  }

  setupCustomLangDropdown();

  // Shooting star animation toggle control
  const checkboxShootingStar = document.getElementById("checkbox-shooting-star");
  const shootingStars = document.querySelectorAll("[data-star]");
  if (checkboxShootingStar) {
    checkboxShootingStar.addEventListener("change", (e) => {
      const isChecked = e.target.checked;
      shootingStars.forEach(star => {
        star.style.display = isChecked ? "block" : "none";
      });
    });
  }

  // DOM Elements Selection for Navigation and Tabs
  const hamburger = document.getElementById("hamburger");
  const dropdown = document.getElementById("dropdown");
  const tabLinks = document.querySelectorAll(".tab-link");
  const goToMainBtn = document.getElementById("go-to-main");

  // Mode Selector Elements
  const modeSelect = document.getElementById("mode-select");
  const modeCardSpin = document.getElementById("mode-card-spin");
  const modeCardGroupContainer = document.getElementById("mode-card-group-container");
  const modeCardDice = document.getElementById("mode-card-text-dice");

  // Text Dice Elements
  const diceBox = document.getElementById("dice-box");
  const diceNumberDisplay = document.getElementById("dice-number-display");
  const btnDiceRoll = document.getElementById("btn-dice-roll");
  const btnDiceGear = document.getElementById("btn-dice-gear");
  const diceSettingModal = document.getElementById("dice-setting-modal");
  const btnDiceSettingClose = document.getElementById("btn-dice-setting-close");
  const inputDiceMax = document.getElementById("input-dice-max");
  const diceMaxRow = document.getElementById("dice-max-row");
  const checkboxDiceUseNumbers = document.getElementById("checkbox-dice-use-numbers");
  const checkboxDiceBlacklist = document.getElementById("checkbox-dice-blacklist");
  const btnResetDice = document.getElementById("btn-reset-dice");
  const diceBlacklistOutput = document.getElementById("dice-blacklist-output");
  const diceBlacklistList = document.getElementById("dice-blacklist-list");

  // Text Dice State - Numbers (MAX 20) or Alphabet (Full A-Z, 26 letters) + Blacklist
  // diceUseNumbers = false means alphabet mode (full A-Z, cannot be reduced)
  // diceUseNumbers = true means number mode (1 to diceMax)
  let diceMax = 6;
  let diceUseNumbers = false;
  let diceCurrent = "A";
  let diceIdleInterval = null;
  let diceFastInterval = null;
  let diceIsRolling = false;
  let diceBlacklist = new Set();
  let diceBlacklistEnabled = false;

  // Spin Wheel Canvas & Input Elements
  const canvas = document.getElementById("wheel-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const wheelTextarea = document.getElementById("wheel-item-input");
  const startSpinBtn = document.getElementById("btn-start-spin");
  const resetWheelBtn = document.getElementById("btn-reset-wheel");

  const wheelCardTitleInput = document.getElementById("wheel-card-title-input");
  const wheelDynamicHeader = document.getElementById("wheel-dynamic-header");
  const wheelDynamicLabelText = document.getElementById("wheel-dynamic-label-text");
  const wheelWrapper = document.querySelector(".wheel-wrapper");

  // Give Group Elements
  const groupMasterContainer = document.getElementById("group-master-container");
  const groupTriggerInput = document.getElementById("group-trigger-input");
  const groupItemInput = document.getElementById("group-item-input");
  const giveGroupActionBtn = document.getElementById("btn-give-group-action");

  // Give Group Settings Modal Elements
  const groupGearBtn = document.getElementById("btn-group-gear");
  const groupSettingModal = document.getElementById("group-setting-modal");
  const groupSettingCloseBtn = document.getElementById("btn-group-setting-close");
  const inputGroupCardCount = document.getElementById("input-group-card-count");
  const inputMaxIndividu = document.getElementById("input-max-individu");

  // Spin Wheel Settings Modal Elements
  const spinGearBtn = document.getElementById("btn-spin-gear");
  const settingModal = document.getElementById("setting-modal");
  const settingCloseBtn = document.getElementById("btn-setting-close");
  const hideRollCheckbox = document.getElementById("checkbox-hide-roll");
  const hideRollOverlay = document.getElementById("hide-roll-overlay");

  // Percentage Modal Elements
  const percentageModal = document.getElementById("percentage-modal");
  const percentageCloseBtn = document.getElementById("btn-percentage-close");
  const percentageSaveBtn = document.getElementById("btn-percentage-save");
  const percentageResetBtn = document.getElementById("btn-percentage-reset");
  const percentageListContainer = document.getElementById("percentage-list-container");

  // Result Modal Elements
  const resultModal = document.getElementById("result-modal");
  const resultTextDisplay = document.getElementById("result-text-display");
  const saveBtn = document.getElementById("btn-result-save");
  const closeBtn = document.getElementById("btn-result-close");

  // Audio click effect for wheel rotation ticks
  const clickAudio = new Audio("https://cdn.freesound.org/previews/608/608617_11861866-lq.mp3");
  clickAudio.volume = 1.0;

  // Hamburger Menu Toggle Handler
  if (hamburger && dropdown) {
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("open");
      dropdown.classList.toggle("open");
    });
  }

  let isAnimating = false;

  // Resets scroll bounds for active panes
  function updateScrollBounds() {
    const activePane = document.querySelector(".tab-pane.active");
    if (!activePane) return;
    activePane.scrollTop = 0;
  }

  // Smooth Tab Switching Animation with Fade Overlay
  function switchTab(targetId, targetLink) {
    if (isAnimating) return;
    const currentPane = document.querySelector(".tab-pane.active");
    const targetPane = document.getElementById(targetId);

    if (!currentPane || !targetPane || currentPane === targetPane) return;

    isAnimating = true;

    tabLinks.forEach(l => l.classList.remove("active"));
    if (targetLink) {
      targetLink.classList.add("active");
    } else {
      const matchingLink = document.querySelector(`.tab-link[data-target="${targetId}"]`);
      if (matchingLink) matchingLink.classList.add("active");
    }

    const overlay = document.createElement("div");
    overlay.className = "fade-overlay";
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add("solid");
    });

    setTimeout(() => {
      currentPane.classList.remove("active");
      targetPane.classList.add("active");

      overlay.classList.remove("solid");
      updateScrollBounds();

      setTimeout(() => {
        overlay.remove();
        isAnimating = false;
      }, 300);
    }, 300);
  }

  tabLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("data-target");
      if (targetId) {
        switchTab(targetId, link);
      }
      if (hamburger && dropdown) {
        hamburger.classList.remove("open");
        dropdown.classList.remove("open");
      }
    });
  });

  if (goToMainBtn) {
    goToMainBtn.addEventListener("click", () => {
      const mainLink = document.querySelector('.tab-link[data-target="content-main"]');
      switchTab("content-main", mainLink);
    });
  }

  // Mode Selector Change Handler (Spin Wheel vs Give Group)
  if (modeSelect && modeCardSpin && modeCardGroupContainer) {
    modeSelect.addEventListener("change", (e) => {
      const target = e.target;
      const modeCardDice = document.getElementById("mode-card-text-dice");
      if (target.value === "spin-wheel") {
        modeCardSpin.style.display = "block";
        modeCardGroupContainer.style.display = "none";
        if (modeCardDice) modeCardDice.style.display = "none";
        stopDiceIdle();
        const saveBtn = document.getElementById("btn-result-save");
        if (saveBtn) saveBtn.style.display = "block";
      } else if (target.value === "give-group") {
        modeCardSpin.style.display = "none";
        modeCardGroupContainer.style.display = "flex";
        if (modeCardDice) modeCardDice.style.display = "none";
        stopDiceIdle();
        const saveBtn = document.getElementById("btn-result-save");
        if (saveBtn) saveBtn.style.display = "block";
      } else if (target.value === "text-dice") {
        modeCardSpin.style.display = "none";
        modeCardGroupContainer.style.display = "none";
        if (modeCardDice) modeCardDice.style.display = "block";
        startDiceIdle();
        const saveBtn = document.getElementById("btn-result-save");
        if (saveBtn) saveBtn.style.display = "none";
      }
      updateScrollBounds();
    });
  }


  // ========================================================================
  // Helper: Close all custom dropdowns to prevent leaking to other dropdowns
  // ========================================================================
  function closeAllCustomDropdowns(except = null) {
    document.querySelectorAll('.custom-dropdown.open').forEach(dd => {
      if (dd !== except) dd.classList.remove('open');
    });
  }

  // ========================================================================
  // Custom Dropdown - Mode Spin Wheel / Give Group (Not Browser Native)
  // White corner, no smooth stroke (border-radius 0), sharp white border
  // PC/Laptop Arrow ↑↓ navigates options
  // ========================================================================
  function setupCustomModeDropdown() {
    const customDropdown = document.getElementById('custom-mode-dropdown');
    const customTrigger = document.getElementById('custom-mode-trigger');
    const customTriggerText = document.getElementById('custom-mode-trigger-text');
    const customOptionsContainer = document.getElementById('custom-mode-options');
    // Scoped query to prevent leaking to other dropdowns
    const customOptions = customOptionsContainer ? customOptionsContainer.querySelectorAll('.custom-dropdown-option') : document.querySelectorAll('#custom-mode-options .custom-dropdown-option');

    if (!customDropdown || !customTrigger || !customOptionsContainer || customOptions.length === 0) return;

    let focusedIndex = 0;
    // Find current active index
    customOptions.forEach((opt, idx) => {
      if (opt.classList.contains('active')) focusedIndex = idx;
    });

    // Detect PC/Laptop for arrow navigation (no mobile conflict)
    const isDesktop = window.matchMedia('(pointer: fine)').matches && 
                      window.matchMedia('(hover: hover)').matches &&
                      !('ontouchstart' in window);

    function selectOption(index) {
      customOptions.forEach(o => o.classList.remove('active', 'focused'));
      const selected = customOptions[index];
      if (!selected) return;
      selected.classList.add('active');
      focusedIndex = index;

      // Update trigger text with translation support
      const value = selected.getAttribute('data-value');
      const key = selected.getAttribute('data-i18n');
      // Use current language dict for text if available
      if (key) {
        const dict = translations[currentLang] || translations['en'];
        if (dict[key]) {
          customTriggerText.textContent = dict[key];
        } else {
          customTriggerText.textContent = selected.textContent;
        }
      } else {
        customTriggerText.textContent = selected.textContent;
      }

      // Sync native select and trigger change
      if (modeSelect) {
        modeSelect.value = value;
        modeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }

      customDropdown.classList.remove('open');
    }

    // Trigger click toggles dropdown - close others to prevent leaking
    customTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpening = !customDropdown.classList.contains('open');
      if (isOpening) {
        closeAllCustomDropdowns(customDropdown);
      }
      customDropdown.classList.toggle('open');
      if (customDropdown.classList.contains('open')) {
        // Reset focused to active when opened
        customOptions.forEach((o, idx) => {
          o.classList.remove('focused');
          if (o.classList.contains('active')) focusedIndex = idx;
        });
      }
    });

    // Option clicks
    customOptions.forEach((opt, idx) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        selectOption(idx);
      });
    });

    // Click outside closes
    document.addEventListener('click', (e) => {
      if (!customDropdown.contains(e.target)) {
        customDropdown.classList.remove('open');
      }
    });

    // PC/Laptop Arrow ↑↓ navigation for dropdown options
    if (isDesktop) {
      customTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (!customDropdown.classList.contains('open')) {
            customDropdown.classList.add('open');
          }
          // Move focus
          if (e.key === 'ArrowDown') {
            focusedIndex = (focusedIndex + 1) % customOptions.length;
          } else {
            focusedIndex = (focusedIndex - 1 + customOptions.length) % customOptions.length;
          }
          customOptions.forEach(o => o.classList.remove('focused'));
          customOptions[focusedIndex].classList.add('focused');
          customOptions[focusedIndex].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter') {
          if (customDropdown.classList.contains('open')) {
            e.preventDefault();
            selectOption(focusedIndex);
          } else {
            customDropdown.classList.add('open');
          }
        } else if (e.key === 'Escape') {
          customDropdown.classList.remove('open');
        }
      });

      // Also allow arrow navigation when options container focused
      customOptionsContainer.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          if (e.key === 'ArrowDown') {
            focusedIndex = (focusedIndex + 1) % customOptions.length;
          } else {
            focusedIndex = (focusedIndex - 1 + customOptions.length) % customOptions.length;
          }
          customOptions.forEach(o => o.classList.remove('focused'));
          customOptions[focusedIndex].classList.add('focused');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          selectOption(focusedIndex);
        }
      });
    }

    // Make options container focusable for keyboard on PC
    if (isDesktop) {
      customOptionsContainer.setAttribute('tabindex', '0');
    }

    // Sync initial trigger text with active option and current language
    const activeOpt = document.querySelector('.custom-dropdown-option.active');
    if (activeOpt && customTriggerText) {
      const key = activeOpt.getAttribute('data-i18n');
      if (key) {
        const dict = translations[currentLang] || translations['en'];
        if (dict[key]) customTriggerText.textContent = dict[key];
      }
    }

    // Update trigger text on language change - hook into applyLanguage
    const originalApplyLanguage = applyLanguage;
    // We will wrap applyLanguage to also update custom dropdown texts
    window._customDropdownUpdate = function(lang) {
      const dict = translations[lang] || translations['en'];
      // Update all custom options that have data-i18n
      customOptions.forEach(opt => {
        const k = opt.getAttribute('data-i18n');
        if (k && dict[k]) {
          // Preserve active trigger text sync
          if (opt.classList.contains('active') && customTriggerText) {
            customTriggerText.textContent = dict[k];
          }
        }
      });
    };
  }

  setupCustomModeDropdown();

  // Wrap applyLanguage to also update custom dropdown after original
  const _origApplyLanguage = applyLanguage;
  applyLanguage = function(lang) {
    _origApplyLanguage(lang);
    // Update custom dropdown texts
    const customDropdown = document.getElementById('custom-mode-dropdown');
    if (customDropdown && window._customDropdownUpdate) {
      window._customDropdownUpdate(lang);
    }
  };


  // Dynamic Wheel Title Header Input Handler
  if (wheelCardTitleInput && wheelDynamicHeader && wheelDynamicLabelText && modeCardSpin && wheelWrapper) {
    wheelCardTitleInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      if (val !== "") {
        wheelDynamicLabelText.textContent = val;
        wheelDynamicHeader.classList.add("show");
        modeCardSpin.classList.add("has-active-title");
        wheelWrapper.classList.add("has-title");
      } else {
        wheelDynamicHeader.classList.remove("show");
        modeCardSpin.classList.remove("has-active-title");
        wheelWrapper.classList.remove("has-title");
      }
      updateScrollBounds();
    });
  }

  // Renders dynamic group output cards based on configured count
  function renderGroupCards(count) {
    if (!groupMasterContainer) return;
    groupMasterContainer.innerHTML = "";

    const triggerVal = groupTriggerInput ? groupTriggerInput.value.trim() : "";
    const dict = translations[currentLang] || translations["en"];
    const placeholderText = dict["placeholder-empty"] || "";

    for (let i = 1; i <= count; i++) {
      const card = document.createElement("div");
      card.className = "group-output-card";

      const header = document.createElement("div");
      header.className = "group-output-header";

      const numSpan = document.createElement("span");
      numSpan.className = "group-box-number";
      numSpan.textContent = i;

      const triggerSpan = document.createElement("span");
      triggerSpan.className = "group-box-trigger-label output-trigger-label";
      triggerSpan.textContent = triggerVal;

      header.appendChild(numSpan);
      header.appendChild(triggerSpan);

      const content = document.createElement("div");
      content.className = "group-output-content";
      content.id = `group-output-${i}`;
      content.innerHTML = `<span class="group-placeholder-text" data-i18n="placeholder-empty">${placeholderText}</span>`;

      card.appendChild(header);
      card.appendChild(content);

      groupMasterContainer.appendChild(card);
    }
  }

  renderGroupCards(2);

  // Updates trigger labels across output cards in real-time
  if (groupTriggerInput) {
    groupTriggerInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      const triggerLabels = document.querySelectorAll(".output-trigger-label");
      triggerLabels.forEach(lbl => {
        lbl.textContent = val;
      });
    });
  }

  if (groupGearBtn && groupSettingModal) {
    groupGearBtn.addEventListener("click", () => {
      groupSettingModal.classList.add("show");
    });
  }

  if (groupSettingCloseBtn && groupSettingModal && inputGroupCardCount) {
    groupSettingCloseBtn.addEventListener("click", () => {
      let count = parseInt(inputGroupCardCount.value, 10);
      if (isNaN(count) || count < 1) count = 1;
      if (count > 20) count = 20;
      inputGroupCardCount.value = count;

      renderGroupCards(count);
      groupSettingModal.classList.remove("show");
      updateScrollBounds();
    });
  }

  // Give Group Action Handler: Enforces min items per card before proceeding, distributes excess randomly
  if (giveGroupActionBtn && groupItemInput) {
    giveGroupActionBtn.addEventListener("click", (e) => {
      e.preventDefault();

      const raw = groupItemInput.value;
      const lines = raw.split("\n").map(l => l.trim()).filter(l => l.length > 0);

      const outputContainers = document.querySelectorAll(".group-output-content");
      const cardCount = outputContainers.length;

      if (cardCount === 0) {
        alert("Tidak ada card output yang aktif!");
        return;
      }

      if (lines.length === 0) {
        alert("Masukkan daftar item terlebih dahulu!");
        return;
      }

      let maxIndividu = inputMaxIndividu ? parseInt(inputMaxIndividu.value, 10) : 3;
      if (isNaN(maxIndividu) || maxIndividu < 1) maxIndividu = 3;

      // Fisher-Yates Shuffle algorithm for randomness
      for (let i = lines.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lines[i], lines[j]] = [lines[j], lines[i]];
      }

      const groupedItems = Array.from({ length: cardCount }, () => []);
      let itemIndex = 0;

      // Rule 1: Fill each card up to maxIndividu capacity sequentially
      for (let c = 0; c < cardCount; c++) {
        while (groupedItems[c].length < maxIndividu && itemIndex < lines.length) {
          groupedItems[c].push(lines[itemIndex]);
          itemIndex++;
        }
      }

      // Rule 2: Distribute remaining excess items randomly across full cards
      while (itemIndex < lines.length) {
        const randomCardIdx = Math.floor(Math.random() * cardCount);
        groupedItems[randomCardIdx].push(lines[itemIndex]);
        itemIndex++;
      }

      const dict = translations[currentLang] || translations["en"];
      const emptyText = dict["placeholder-empty-short"] || "";

      outputContainers.forEach((container, idx) => {
        container.innerHTML = "";
        const items = groupedItems[idx];

        if (!items || items.length === 0) {
          container.innerHTML = `<span class="group-placeholder-text" data-i18n="placeholder-empty-short">${emptyText}</span>`;
        } else {
          items.forEach(item => {
            const div = document.createElement("div");
            div.className = "group-output-item";
            div.textContent = item;
            container.appendChild(div);
          });
        }
      });

      updateScrollBounds();
    });
  }

  if (spinGearBtn && settingModal) {
    spinGearBtn.addEventListener("click", () => {
      settingModal.classList.add("show");
    });
  }

  if (settingCloseBtn && settingModal) {
    settingCloseBtn.addEventListener("click", () => {
      settingModal.classList.remove("show");
    });
  }

  if (canvas && percentageModal) {
    canvas.addEventListener("click", () => {
      if (isSpinning) return;
      const lines = engine.getLines();
      if (lines.length === 0) return;

      populatePercentageModal();
      percentageModal.classList.add("show");
    });
  }

  // Populates percentage adjustment modal list
  function populatePercentageModal() {
    percentageListContainer.innerHTML = "";
    const currentSlices = engine.getSlices();

    currentSlices.forEach(slice => {
      if (!slice.text) return;
      const row = document.createElement("div");
      row.className = "percentage-row";

      const nameSpan = document.createElement("span");
      nameSpan.className = "percentage-item-name";
      nameSpan.textContent = slice.text;

      const input = document.createElement("input");
      input.type = "text";
      input.className = "percentage-input";
      input.value = engine.customPercentages[slice.text] !== undefined ? engine.customPercentages[slice.text] : slice.weight;
      input.setAttribute("data-item", slice.text);

      input.addEventListener("input", (e) => {
        let val = e.target.value.replace(/,/g, '.').replace(/[^0-9.]/g, "");
        const parts = val.split('.');
        if (parts.length > 2) {
          val = parts[0] + '.' + parts.slice(1).join('');
        }

        if (val !== "" && val !== ".") {
          let num = parseFloat(val);
          if (num > 100) num = 100;
          if (num < 0) num = 0;
          val = num.toString();
        }
        e.target.value = val;

        autoBalancePercentages(input);
      });

      row.appendChild(nameSpan);
      row.appendChild(input);
      percentageListContainer.appendChild(row);
    });
  }

  // Auto-balances percentage weights to total 100%
  function autoBalancePercentages(changedInput) {
    const inputs = percentageListContainer.querySelectorAll(".percentage-input");
    if (inputs.length <= 1) return;

    let changedVal = parseFloat(changedInput.value);
    if (isNaN(changedVal)) changedVal = 0;
    if (changedVal > 100) changedVal = 100;
    if (changedVal < 0) changedVal = 0;

    let remainingSum = 100 - changedVal;
    if (remainingSum < 0) remainingSum = 0;

    const otherInputs = Array.from(inputs).filter(inp => inp !== changedInput);

    let currentOthersSum = otherInputs.reduce((sum, inp) => {
      let v = parseFloat(inp.value);
      return sum + (isNaN(v) ? 0 : v);
    }, 0);

    otherInputs.forEach(inp => {
      let v = parseFloat(inp.value);
      if (isNaN(v)) v = 0;
      let newVal = 0;
      if (currentOthersSum > 0) {
        newVal = (v / currentOthersSum) * remainingSum;
      } else {
        newVal = remainingSum / otherInputs.length;
      }
      inp.value = Number(newVal.toFixed(2));
    });
  }

  if (percentageCloseBtn && percentageModal) {
    percentageCloseBtn.addEventListener("click", () => {
      percentageModal.classList.remove("show");
    });
  }

  if (percentageResetBtn) {
    percentageResetBtn.addEventListener("click", () => {
      engine.customPercentages = {};
      populatePercentageModal();
    });
  }

  if (percentageSaveBtn && percentageModal) {
    percentageSaveBtn.addEventListener("click", () => {
      const inputs = percentageListContainer.querySelectorAll(".percentage-input");
      inputs.forEach(input => {
        const item = input.getAttribute("data-item");
        let val = parseFloat(input.value.replace(/,/g, '.'));
        if (isNaN(val) || val < 0) val = 0;
        if (val > 100) val = 100;
        engine.customPercentages[item] = val;
      });

      percentageModal.classList.remove("show");
      renderWheel(currentRotation);
    });
  }

  let currentRotation = 0;
  let isSpinning = false;
  let currentSliceIndex = -1;
  let lastWinningText = "";

  // Renders the interactive wheel onto the HTML5 Canvas
  function renderWheel(rotationAngle = 0) {
    if (!ctx || !canvas) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const fullRadius = width / 2 - 2;
    const innerOffset = 5;
    const drawRadius = fullRadius - innerOffset;

    ctx.clearRect(0, 0, width, height);

    const slices = engine.getSlices();
    const totalSlices = slices.length;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(rotationAngle);
    ctx.translate(-centerX, -centerY);

    slices.forEach((slice, i) => {
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, drawRadius, slice.start_angle, slice.end_angle);
      ctx.closePath();

      ctx.fillStyle = slice.bg_color;
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      const nextSlice = slices[(i + 1) % totalSlices];
      if (totalSlices > 1 && nextSlice.bg_color === slice.bg_color) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        const lineX = centerX + drawRadius * Math.cos(slice.end_angle);
        const lineY = centerY + drawRadius * Math.sin(slice.end_angle);
        ctx.lineTo(lineX, lineY);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      if (slice.text) {
        const midAngle = (slice.start_angle + slice.end_angle) / 2;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(midAngle);

        let maxAllowedWidth = drawRadius - 35;
        let fontSize = 14;
        ctx.font = `bold ${fontSize}px 'Space Grotesk', sans-serif`;
        let textWidth = ctx.measureText(slice.text).width;

        if (textWidth > maxAllowedWidth) {
          fontSize = Math.max(8, Math.floor(14 * (maxAllowedWidth / textWidth)));
          ctx.font = `bold ${fontSize}px 'Space Grotesk', sans-serif`;
        }

        ctx.textAlign = "right";
        ctx.fillStyle = slice.text_color;
        ctx.fillText(slice.text, drawRadius - 15, 4);
        ctx.restore();
      }
    });

    const dotRadius = 18;
    ctx.beginPath();
    ctx.arc(centerX, centerY, dotRadius, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.restore();

    if (totalSlices > 0) {
      const normalizedAngle = ((-rotationAngle) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

      let activeIdx = 0;
      for (let i = 0; i < totalSlices; i++) {
        const s = slices[i];
        let sa = (s.start_angle + Math.PI/2) % (2*Math.PI);
        if (sa < 0) sa += 2*Math.PI;
        let ea = (s.end_angle + Math.PI/2) % (2*Math.PI);
        if (ea < 0) ea += 2*Math.PI;

        if (sa > ea) {
          if (normalizedAngle >= sa || normalizedAngle < ea) {
            activeIdx = i;
            break;
          }
        } else {
          if (normalizedAngle >= sa && normalizedAngle < ea) {
            activeIdx = i;
            break;
          }
        }
      }

      if (activeIdx !== currentSliceIndex) {
        if (currentSliceIndex !== -1 && isSpinning) {
          clickAudio.currentTime = 0;
          clickAudio.play().catch(() => {});
        }
        currentSliceIndex = activeIdx;
      }
    }
  }

  function updateEngineText() {
    if (wheelTextarea) {
      const val = wheelTextarea.value;
      engine.setRawText(val);
      renderWheel(currentRotation);
      updateScrollBounds();
    }
  }

  if (wheelTextarea) {
    wheelTextarea.addEventListener("input", updateEngineText);
  }

  updateEngineText();

  if (resetWheelBtn) {
    resetWheelBtn.addEventListener("click", () => {
      if (isSpinning) return;
      // Clear items
      if (wheelTextarea) {
        wheelTextarea.value = "";
      }
      // Clear title as requested
      const titleInput = document.getElementById('wheel-card-title-input');
      if (titleInput) {
        titleInput.value = "";
      }
      const dynamicLabel = document.getElementById('wheel-dynamic-label-text');
      if (dynamicLabel) {
        dynamicLabel.textContent = "";
      }
      engine.customPercentages = {};
      currentRotation = 0;
      currentSliceIndex = -1;
      updateEngineText();
    });
  }

  // Spin Wheel Action Handler with physics animation and deceleration
  if (startSpinBtn) {
    startSpinBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (isSpinning) return;
      const slices = engine.getSlices();
      if (slices.length === 0 || (slices.length === 1 && !slices[0].text)) return;

      isSpinning = true;
      currentSliceIndex = -1;

      const hideRollActive = hideRollCheckbox && hideRollCheckbox.checked;
      if (hideRollActive && hideRollOverlay) {
        hideRollOverlay.classList.add("show");
      }

      const powerMult = getSpinPowerMultiplier();
      let speed = (1.6 + Math.random() * 0.9) * powerMult;
      const deceleration = 0.985;
      const minSpeed = 0.0005;

      function animateSpin() {
        if (speed > minSpeed) {
          currentRotation += speed;
          speed *= deceleration;
          renderWheel(currentRotation);
          requestAnimationFrame(animateSpin);
        } else {
          isSpinning = false;
          const slicesArr = engine.getSlices();
          const totalSlices = slicesArr.length;

          const normalizedAngle = ((-currentRotation) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

          let winningIdx = 0;
          for (let i = 0; i < totalSlices; i++) {
            const s = slicesArr[i];
            let sa = (s.start_angle + Math.PI/2) % (2*Math.PI);
            if (sa < 0) sa += 2*Math.PI;
            let ea = (s.end_angle + Math.PI/2) % (2*Math.PI);
            if (ea < 0) ea += 2*Math.PI;

            if (sa > ea) {
              if (normalizedAngle >= sa || normalizedAngle < ea) {
                winningIdx = i;
                break;
              }
            } else {
              if (normalizedAngle >= sa && normalizedAngle < ea) {
                winningIdx = i;
                break;
              }
            }
          }

          const winningSlice = slicesArr[winningIdx];
          lastWinningText = winningSlice ? winningSlice.text : "Kosong";

          if (hideRollActive && hideRollOverlay) {
            hideRollOverlay.classList.remove("show");
          }

          if (resultTextDisplay && resultModal) {
            resultTextDisplay.textContent = lastWinningText;
            resultModal.classList.add("show");
          }
        }
      }

      animateSpin();
    });
  }

  function handleCloseResult() {
    if (resultModal) {
      resultModal.classList.remove("show");
    }
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", handleCloseResult);
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      handleCloseResult();
      if (wheelTextarea && lastWinningText) {
        const lines = wheelTextarea.value.split("\n").map(l => l.trim()).filter(l => l.length > 0);
        const filteredLines = lines.filter(item => item !== lastWinningText);
        wheelTextarea.value = filteredLines.join("\n");
        updateEngineText();
      }
    });
  }


  // ========================================================================
  // PC/Laptop Scroll System - Fixed for Popup Scroll (Not Nyasar to Main)
  // - When popup with scroll open, ↑↓ and mouse wheel scroll popup, not main
  // - When no popup, scroll active tab pane
  // - Mouse wheel support for PC/laptop
  // ========================================================================
  function getActiveScrollableContainer() {
    // If any modal is open with scrollable content, return its scrollable element
    const openModal = document.querySelector('.result-modal.show');
    if (openModal) {
      // Priority: percentage list, group output, result card scroll, modal itself
      const scrollableSelectors = [
        '.percentage-list-container',
        '.group-output-content',
        '.result-card',
        '.tab-pane.active'
      ];
      for (const sel of scrollableSelectors) {
        const el = openModal.querySelector(sel);
        if (el && el.scrollHeight > el.clientHeight) {
          return el;
        }
      }
      // Fallback to modal card
      const card = openModal.querySelector('.result-card');
      if (card) return card;
      return openModal;
    }
    // No modal: return active tab pane
    const activePane = document.querySelector('.tab-pane.active');
    return activePane || document.querySelector('.main-content') || document.documentElement;
  }

  function setupArrowKeyScroll() {
    const isDesktop = window.matchMedia('(pointer: fine)').matches && 
                      window.matchMedia('(hover: hover)').matches &&
                      !('ontouchstart' in window);

    if (!isDesktop) return;

    const inputs = document.querySelectorAll('input, textarea');

    inputs.forEach(inputEl => {
      inputEl.addEventListener('keydown', (e) => {
        const arrowKeys = ['ArrowUp', 'ArrowDown'];
        if (!arrowKeys.includes(e.key)) return;

        e.preventDefault();
        inputEl.blur();

        const scrollAmount = 120;
        const target = getActiveScrollableContainer();
        if (!target) return;

        if (target === document.documentElement || target === window) {
          window.scrollBy({ top: e.key === 'ArrowUp' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
        } else {
          target.scrollBy({ top: e.key === 'ArrowUp' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
        }
      });
    });

    // Also handle arrow keys when not in input but popup scroll exists (PC only)
    document.addEventListener('keydown', (e) => {
      // Skip if already handled by input or custom dropdown
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const customDropdownOpen = document.querySelector('.custom-dropdown.open');
      if (customDropdownOpen) return; // Let dropdown handle its own arrows

      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        const openModal = document.querySelector('.result-modal.show');
        if (openModal) {
          const target = getActiveScrollableContainer();
          if (target && target !== document.documentElement) {
            e.preventDefault();
            const scrollAmount = 80;
            target.scrollBy({ top: e.key === 'ArrowUp' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
          }
        }
      }
    });
  }

  setupArrowKeyScroll();

  // ========================================================================
  // Mouse Wheel Scroll System for PC/Laptop - Uses Mouse Wheel
  // ========================================================================
  function setupPCMouseWheelScroll() {
    const isDesktop = window.matchMedia('(pointer: fine)').matches && 
                      window.matchMedia('(hover: hover)').matches &&
                      !('ontouchstart' in window);

    if (!isDesktop) return;

    // Handle wheel on popups - scroll popup, not main
    document.addEventListener('wheel', (e) => {
      const openModal = document.querySelector('.result-modal.show');
      if (openModal) {
        const target = getActiveScrollableContainer();
        if (target && target !== document.documentElement) {
          // Check if target can scroll in wheel direction
          const canScrollUp = target.scrollTop > 0;
          const canScrollDown = target.scrollTop + target.clientHeight < target.scrollHeight;

          if ((e.deltaY < 0 && canScrollUp) || (e.deltaY > 0 && canScrollDown)) {
            // Scroll the popup container
            e.preventDefault();
            target.scrollBy({ top: e.deltaY, behavior: 'auto' });
          }
        }
      }
    }, { passive: false });

    // Enhance main tab pane wheel scrolling for PC
    const tabPanes = document.querySelectorAll('.tab-pane');
    tabPanes.forEach(pane => {
      pane.addEventListener('wheel', (e) => {
        // Allow native scroll but ensure smooth
        // No preventDefault needed for main content
      }, { passive: true });
    });
  }

  setupPCMouseWheelScroll();



  // ========================================================================
  // Clear Title & Clear Items Buttons - Shared 50/50 above title input
  // ========================================================================
  const clearTitleBtn = document.getElementById('btn-clear-title');
  const clearItemsBtn = document.getElementById('btn-clear-items');
  const titleInput = document.getElementById('wheel-card-title-input');

  if (clearTitleBtn) {
    clearTitleBtn.addEventListener('click', () => {
      if (isSpinning) return;
      if (titleInput) titleInput.value = '';
      const dynamicLabel = document.getElementById('wheel-dynamic-label-text');
      if (dynamicLabel) dynamicLabel.textContent = '';
    });
  }

  if (clearItemsBtn) {
    clearItemsBtn.addEventListener('click', () => {
      if (isSpinning) return;
      if (wheelTextarea) {
        wheelTextarea.value = '';
        updateEngineText();
      }
    });
  }

  // ========================================================================
  // Idle Auto Rotation - Slow forever when not spinning, continues from current rotation
  // ========================================================================
  let idleRotationActive = true;
  let idleSpeed = 0.002; // very slow
  let idleAnimationId = null;

  function startIdleRotation() {
    function idleLoop() {
      if (!isSpinning && idleRotationActive) {
        currentRotation += idleSpeed;
        renderWheel(currentRotation);
      }
      idleAnimationId = requestAnimationFrame(idleLoop);
    }
    if (!idleAnimationId) {
      idleLoop();
    }
  }

  // Start idle rotation initially
  startIdleRotation();

  // ========================================================================
  // Spin Power Multiplier - Input in wheel settings
  // Formula: 1=x1, 2=x1.5, 3=x2, etc => multiplier = 0.5*power + 0.5
  // ========================================================================
  const spinPowerInput = document.getElementById('input-spin-power');
  let spinPowerMultiplier = 1;

  function getSpinPowerMultiplier() {
    if (!spinPowerInput) return 1;
    const val = parseInt(spinPowerInput.value, 10);
    if (isNaN(val) || val < 1) return 1;
    // 1=>1, 2=>1.5, 3=>2, 4=>2.5 etc
    return 0.5 * val + 0.5;
  }

  if (spinPowerInput) {
    spinPowerInput.addEventListener('input', () => {
      spinPowerMultiplier = getSpinPowerMultiplier();
    });
    // Initialize
    spinPowerMultiplier = getSpinPowerMultiplier();
  }

  // ========================================================================
  // Popup Auto Close on Click Outside UI
  // ========================================================================
  function setupModalOutsideClose() {
    const modals = document.querySelectorAll('.result-modal');
    modals.forEach(modal => {
      modal.addEventListener('click', (e) => {
        // If click target is the modal overlay itself (outside card), close it
        if (e.target === modal) {
          modal.classList.remove('show');
        }
      });
    });
  }


  setupModalOutsideClose();


  // ========================================================================
  // === EDITABLE MUSIC TOGGLE - PLACED AT THE VERY BOTTOM FOR EASY EDITING ===
  // ========================================================================
  // MUSIC FILES ARE LOCATED INSIDE AUDIO FOLDER
  // audio/music.mp3 = background music (AUTO EXECUTE FIXED)
  // audio/click.wav = sound for every button/checkbox click (FIXED SINGLE SOUND)
  // FIX: muted autoplay to bypass browser block, then unmute
  // ========================================================================
  const MUSIC_CONFIG = {
    src: "audio/music.mp3",
    volume: 0.5,
    loop: true
  };

  const CLICK_CONFIG = {
    src: "audio/click.wav",
    volume: 0.7
  };

  let bgMusic = null;
  let fadeInterval = null;
  let lastClickTime = 0;

  function initBackgroundMusic() {
    if (bgMusic) return bgMusic;
    bgMusic = new Audio(MUSIC_CONFIG.src);
    bgMusic.loop = MUSIC_CONFIG.loop;
    bgMusic.volume = MUSIC_CONFIG.volume;
    bgMusic.preload = "auto";
    bgMusic.muted = false;
    return bgMusic;
  }

  function playClickSound() {
    const now = Date.now();
    if (now - lastClickTime < 80) return;
    lastClickTime = now;
    try {
      const audio = new Audio(CLICK_CONFIG.src);
      audio.volume = CLICK_CONFIG.volume;
      audio.play().catch(()=>{});
    } catch(e) {}
  }

  function fadeOutAndPause(audio, duration = 800) {
    if (!audio) return;
    clearInterval(fadeInterval);
    const steps = 20;
    const stepTime = duration / steps;
    const volumeStep = audio.volume / steps;
    fadeInterval = setInterval(() => {
      if (audio.volume > volumeStep) {
        audio.volume = Math.max(0, audio.volume - volumeStep);
      } else {
        audio.volume = 0;
        audio.pause();
        clearInterval(fadeInterval);
        audio.volume = MUSIC_CONFIG.volume;
      }
    }, stepTime);
  }

  function fadeInAndPlay(audio, duration = 500) {
    if (!audio) return;
    clearInterval(fadeInterval);
    audio.volume = 0;
    audio.play().catch(()=>{}).then(() => {
      const steps = 20;
      const stepTime = duration / steps;
      const targetVol = MUSIC_CONFIG.volume;
      const volumeStep = targetVol / steps;
      let currentStep = 0;
      fadeInterval = setInterval(() => {
        currentStep++;
        if (currentStep >= steps) {
          audio.volume = targetVol;
          clearInterval(fadeInterval);
        } else {
          audio.volume = Math.min(targetVol, audio.volume + volumeStep);
        }
      }, stepTime);
    }).catch(()=>{});
  }

  // === FIXED AUTO EXECUTE music.mp3 - MUTED AUTOPLAY TRICK ===
  const checkboxMusic = document.getElementById("checkbox-music");
  
  function autoPlayMusic() {
    const m = initBackgroundMusic();
    if (checkboxMusic && checkboxMusic.checked) {
      m.muted = false;
      m.volume = MUSIC_CONFIG.volume;
      const p = m.play();
      if (p !== undefined) {
        p.then(() => {
          console.log("Music auto-play success");
        }).catch(() => {
          console.log("Autoplay blocked, trying muted autoplay");
          // Try muted autoplay then unmute on interaction
          m.muted = true;
          m.play().then(() => {
            console.log("Muted autoplay success, waiting for interaction to unmute");
            const unmuteOnInteraction = () => {
              m.muted = false;
              m.volume = MUSIC_CONFIG.volume;
              document.removeEventListener("click", unmuteOnInteraction);
              document.removeEventListener("keydown", unmuteOnInteraction);
              document.removeEventListener("touchstart", unmuteOnInteraction);
            };
            document.addEventListener("click", unmuteOnInteraction);
            document.addEventListener("keydown", unmuteOnInteraction);
            document.addEventListener("touchstart", unmuteOnInteraction);
          }).catch(()=>{});
        });
      }
    }
  }

  // Attempt immediate
  autoPlayMusic();
  setTimeout(autoPlayMusic, 300);
  setTimeout(autoPlayMusic, 1000);
  window.addEventListener("load", () => {
    setTimeout(autoPlayMusic, 200);
    setTimeout(autoPlayMusic, 800);
  });
  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(autoPlayMusic, 100);
  });

  const firstInteractionPlay = () => {
    if (checkboxMusic && checkboxMusic.checked && bgMusic) {
      if (bgMusic.paused) {
        bgMusic.muted = false;
        bgMusic.volume = MUSIC_CONFIG.volume;
        bgMusic.play().catch(()=>{});
      } else if (bgMusic.muted) {
        bgMusic.muted = false;
        bgMusic.volume = MUSIC_CONFIG.volume;
      }
    }
  };
  document.addEventListener("click", firstInteractionPlay);
  document.addEventListener("keydown", firstInteractionPlay);
  document.addEventListener("touchstart", firstInteractionPlay);
  document.addEventListener("mousemove", () => {
    firstInteractionPlay();
  }, { once: true });

  if (checkboxMusic) {
    checkboxMusic.addEventListener("change", (e) => {
      const isChecked = e.target.checked;
      const music = initBackgroundMusic();
      clearInterval(fadeInterval);
      if (isChecked) {
        music.muted = false;
        if (music.paused) {
          music.volume = 0;
          music.play().catch(()=>{}).then(() => {
            fadeInAndPlay(music, 600);
          });
        } else {
          fadeInAndPlay(music, 400);
        }
      } else {
        if (!music.paused) {
          fadeOutAndPause(music, 800);
        }
      }
    });
  }

  let clickSoundSetupDone = false;
  function setupClickSoundsFixed() {
    if (clickSoundSetupDone) return;
    clickSoundSetupDone = true;
    document.addEventListener("click", (e) => {
      const isButton = e.target.closest("button");
      const isCheckbox = e.target.closest('input[type="checkbox"]');
      const isLabel = e.target.closest(".checkbox-container");
      const isOption = e.target.closest(".custom-dropdown-option");
      if (isButton || isCheckbox || isLabel || isOption) {
        playClickSound();
      }
    }, true);
  }
  setupClickSoundsFixed();

  document.addEventListener("visibilitychange", () => {
    if (!checkboxMusic || !bgMusic) return;
    if (document.hidden) {
      if (!bgMusic.paused) bgMusic.pause();
    } else {
      if (checkboxMusic.checked && bgMusic.paused) {
        bgMusic.muted = false;
        bgMusic.volume = MUSIC_CONFIG.volume;
        bgMusic.play().catch(()=>{});
      }
    }
  });
  // === END EDITABLE MUSIC TOGGLE ===

  // ========================================================================
  // === TEXT DICE SYSTEM ===
  // ========================================================================
  // Pool: alphabet mode = full A-Z (26 letters, cannot be reduced)
  //       number mode = 1 to diceMax (MAX 20)
  // Idle: cycle through pool with 0.5 second per value
  // Roll: cycle through pool with 0.05 second per value (very fast), then stop on a random available value
  // Blacklist: works for both alphabet and numbers - rolled values are excluded until blacklist is cleared
  // ========================================================================

  // Update the dice box display with the current value (letter or number)
  function updateDiceDisplay(value) {
    if (diceNumberDisplay) {
      diceNumberDisplay.textContent = value;
    }
  }

  // Get the full dice pool for the current mode
  function getDicePool() {
    // Alphabet mode always returns the full 26 letters, it cannot be reduced
    if (!diceUseNumbers) {
      return Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
    }
    // Number mode returns 1 to diceMax
    return Array.from({ length: diceMax }, (_, i) => i + 1);
  }

  // Get available values (pool minus blacklisted values when blacklist is enabled)
  function getAvailableDice() {
    const pool = getDicePool();
    return pool.filter((value) => !diceBlacklistEnabled || !diceBlacklist.has(value));
  }

  // Get the next value in the pool, skipping blacklisted values
  function getNextDiceValue(current) {
    const pool = getDicePool();
    let index = pool.indexOf(current);
    // If current is not in the pool (e.g. after mode switch), start from the beginning
    if (index === -1) index = -1;
    for (let attempts = 0; attempts < pool.length; attempts++) {
      index = (index + 1) % pool.length;
      const next = pool[index];
      if (!diceBlacklistEnabled || !diceBlacklist.has(next)) {
        return next;
      }
    }
    // All values are blacklisted
    return null;
  }

  // Show or hide the Max Number row - only number mode uses Max Number
  function updateDiceMaxRowVisibility() {
    if (!diceMaxRow) return;
    diceMaxRow.style.display = diceUseNumbers ? "block" : "none";
  }

  // Idle animation: keep cycling through available values until the user rolls
  function startDiceIdle() {
    stopDiceIdle();
    if (!diceNumberDisplay) return;
    if (diceIsRolling) return;
    const available = getAvailableDice();
    if (available.length === 0) {
      diceCurrent = diceUseNumbers ? 1 : "A";
      updateDiceDisplay("-");
      return;
    }
    diceCurrent = available[0];
    updateDiceDisplay(diceCurrent);
    diceIdleInterval = setInterval(() => {
      const next = getNextDiceValue(diceCurrent);
      if (next === null) {
        clearInterval(diceIdleInterval);
        diceIdleInterval = null;
        updateDiceDisplay("-");
        return;
      }
      diceCurrent = next;
      updateDiceDisplay(diceCurrent);
    }, 500);
  }

  function stopDiceIdle() {
    if (diceIdleInterval) {
      clearInterval(diceIdleInterval);
      diceIdleInterval = null;
    }
  }

  function updateDiceRefreshButton() {
    if (!btnResetDice) return;
    if (diceBlacklistEnabled && diceBlacklist.size > 0) {
      btnResetDice.style.display = "flex";
    } else if (diceBlacklistEnabled) {
      btnResetDice.style.display = "flex";
    } else {
      btnResetDice.style.display = "none";
    }
    updateDiceBlacklistDisplay();
    if (typeof lucide !== "undefined" && lucide.createIcons) {
      lucide.createIcons();
    }
  }

  function updateDiceBlacklistDisplay() {
    if (!diceBlacklistList || !diceBlacklistOutput) return;
    const dict = translations[currentLang] || translations['en'];
    if (!diceBlacklistEnabled) {
      diceBlacklistOutput.style.display = "none";
      return;
    }
    diceBlacklistOutput.style.display = "block";
    if (diceBlacklist.size === 0) {
      diceBlacklistList.textContent = dict['dice-blacklist-empty'] || "None";
      diceBlacklistList.className = "dice-blacklist-list empty";
    } else {
      // Sort numerically in number mode, alphabetically in alphabet mode
      const sorted = Array.from(diceBlacklist).sort((a, b) => diceUseNumbers ? a - b : String(a).localeCompare(String(b)));
      diceBlacklistList.textContent = sorted.join(", ");
      diceBlacklistList.className = "dice-blacklist-list has-data";
    }
  }

  // Fast roll: cycle quickly through the pool, then stop on a random available value
  function startDiceFastRoll() {
    if (diceIsRolling) return;
    if (!diceNumberDisplay || !diceBox || !btnDiceRoll) return;

    const available = getAvailableDice();
    if (available.length === 0) {
      if (resultTextDisplay && resultModal) {
        const dict = translations[currentLang] || translations['en'];
        resultTextDisplay.textContent = dict['dice-all-blacklisted'] || "All values blacklisted! Clear blacklist.";
        resultModal.classList.add("show");
      }
      return;
    }
    
    diceIsRolling = true;
    stopDiceIdle();
    btnDiceRoll.disabled = true;
    btnDiceRoll.textContent = "ROLLING...";
    diceBox.classList.add("rolling");
    diceBox.classList.remove("result-flash");

    let fastCurrent = diceCurrent;

    // Fast cycle: move to the next available value every 50ms
    diceFastInterval = setInterval(() => {
      const next = getNextDiceValue(fastCurrent);
      if (next !== null) {
        fastCurrent = next;
        updateDiceDisplay(fastCurrent);
        diceCurrent = fastCurrent;
      }
    }, 50);

    const rollDuration = 2000 + Math.random() * 1000;

    setTimeout(() => {
      clearInterval(diceFastInterval);
      diceFastInterval = null;
      
      // Pick a random value from the available pool (alphabet or numbers)
      const availableFinal = getAvailableDice();
      let finalValue;
      if (availableFinal.length === 0) {
        finalValue = diceCurrent;
      } else {
        finalValue = availableFinal[Math.floor(Math.random() * availableFinal.length)];
      }

      diceCurrent = finalValue;
      updateDiceDisplay(finalValue);

      // Blacklist the rolled value so it won't appear again while blacklist is enabled
      if (diceBlacklistEnabled) {
        diceBlacklist.add(finalValue);
        updateDiceRefreshButton();
      }
      
      diceBox.classList.remove("rolling");
      diceBox.classList.add("result-flash");
      
      setTimeout(() => {
        diceBox.classList.remove("result-flash");
      }, 500);

      diceIsRolling = false;
      btnDiceRoll.disabled = false;
      const dict = translations[currentLang] || translations['en'];
      btnDiceRoll.textContent = dict['btn-dice-start'] || "START ROLL";

      if (resultTextDisplay && resultModal) {
        resultTextDisplay.textContent = finalValue.toString();
        resultModal.classList.add("show");
        // Hide the save button for Text Dice mode (result is not saved to the wheel)
        const saveBtn = document.getElementById("btn-result-save");
        if (saveBtn) saveBtn.style.display = "none";
      }

      setTimeout(() => {
        if (getAvailableDice().length > 0) {
          startDiceIdle();
        }
      }, 2500);
    }, rollDuration);
  }

  function setupDiceEvents() {
    if (btnDiceRoll) {
      btnDiceRoll.addEventListener("click", () => {
        if (!diceIsRolling) {
          startDiceFastRoll();
        }
      });
    }

    // Reset button: clear the blacklist and restart idle from the first available value
    if (btnResetDice) {
      btnResetDice.addEventListener("click", () => {
        diceBlacklist.clear();
        updateDiceRefreshButton();
        if (modeCardDice && modeCardDice.style.display !== "none") {
          stopDiceIdle();
          const available = getAvailableDice();
          diceCurrent = available.length > 0 ? available[0] : (diceUseNumbers ? 1 : "A");
          updateDiceDisplay(diceCurrent);
          startDiceIdle();
        }
      });
    }

    // Blacklist checkbox (in settings modal): enable / disable blacklist for both modes
    if (checkboxDiceBlacklist) {
      checkboxDiceBlacklist.addEventListener("change", (e) => {
        diceBlacklistEnabled = e.target.checked;
        updateDiceRefreshButton();
        if (modeCardDice && modeCardDice.style.display !== "none") {
          stopDiceIdle();
          startDiceIdle();
        }
      });
    }

    // Use Numbers checkbox (in settings modal): switch between alphabet (full A-Z) and numbers (1 to Max)
    if (checkboxDiceUseNumbers) {
      checkboxDiceUseNumbers.addEventListener("change", (e) => {
        diceUseNumbers = e.target.checked;
        // Clear blacklist on mode switch because numbers and letters use different pools
        diceBlacklist.clear();
        diceCurrent = diceUseNumbers ? 1 : "A";
        updateDiceDisplay(diceCurrent);
        updateDiceMaxRowVisibility();
        updateDiceRefreshButton();
        if (modeCardDice && modeCardDice.style.display !== "none") {
          stopDiceIdle();
          startDiceIdle();
        }
      });
    }

    // Gear button: sync settings modal inputs with current Text Dice state, then open the modal
    if (btnDiceGear && diceSettingModal) {
      btnDiceGear.addEventListener("click", () => {
        if (inputDiceMax) inputDiceMax.value = diceMax;
        if (checkboxDiceUseNumbers) checkboxDiceUseNumbers.checked = diceUseNumbers;
        if (checkboxDiceBlacklist) checkboxDiceBlacklist.checked = diceBlacklistEnabled;
        updateDiceMaxRowVisibility();
        diceSettingModal.classList.add("show");
      });
    }

    // Apply & Close: apply mode, Max Number (number mode only), and blacklist, then close the modal
    if (btnDiceSettingClose && diceSettingModal) {
      btnDiceSettingClose.addEventListener("click", () => {
        // Apply mode first - if the mode changed, clear the blacklist (different pools)
        if (checkboxDiceUseNumbers) {
          const newUseNumbers = checkboxDiceUseNumbers.checked;
          if (newUseNumbers !== diceUseNumbers) {
            diceUseNumbers = newUseNumbers;
            diceBlacklist.clear();
            diceCurrent = diceUseNumbers ? 1 : "A";
            updateDiceDisplay(diceCurrent);
          }
        }
        // Apply Max Number - only used in number mode, alphabet mode always stays full A-Z
        if (diceUseNumbers && inputDiceMax) {
          const val = parseInt(inputDiceMax.value);
          if (!isNaN(val) && val >= 2 && val <= 20) {
            diceMax = val;
            if (diceBlacklist.size > 0) {
              // Drop blacklisted numbers above the new max
              const newBlacklist = new Set();
              diceBlacklist.forEach(num => {
                if (typeof num === "number" && num <= diceMax) newBlacklist.add(num);
              });
              diceBlacklist = newBlacklist;
            }
            const available = getAvailableDice();
            diceCurrent = available.length > 0 ? available[0] : 1;
            updateDiceDisplay(diceCurrent);
          }
        }
        if (checkboxDiceBlacklist) {
          diceBlacklistEnabled = checkboxDiceBlacklist.checked;
        }
        updateDiceMaxRowVisibility();
        updateDiceRefreshButton();
        stopDiceIdle();
        if (modeCardDice && modeCardDice.style.display !== "none") {
          startDiceIdle();
        }
        diceSettingModal.classList.remove("show");
      });
    }

    if (diceSettingModal) {
      diceSettingModal.addEventListener("click", (e) => {
        if (e.target === diceSettingModal) {
          diceSettingModal.classList.remove("show");
        }
      });
    }

    // Start idle if Text Dice mode is active on load, otherwise show the first value
    const diceCard = document.getElementById("mode-card-text-dice");
    updateDiceMaxRowVisibility();
    if (diceCard && diceCard.style.display !== "none" && diceCard.style.display !== "") {
      startDiceIdle();
    } else {
      updateDiceDisplay(diceUseNumbers ? 1 : "A");
    }
    updateDiceRefreshButton();
  }

  // Call after DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupDiceEvents);
  } else {
    setupDiceEvents();
  }

  // Extend setupModalOutsideClose to also close dice modal
  const originalSetupModalOutsideClose = setupModalOutsideClose;
  const extendedSetupModalOutsideClose = function() {
    originalSetupModalOutsideClose();
    const modals = [diceSettingModal];
    modals.forEach(modal => {
      if (modal) {
        modal.addEventListener("click", (e) => {
          if (e.target === modal) modal.classList.remove("show");
        });
      }
    });
  };
  // Replace call
  setupModalOutsideClose = extendedSetupModalOutsideClose;





  // Initialize Lucide icons
  if (typeof lucide !== "undefined" && lucide.createIcons) {
    lucide.createIcons();
  }
});
