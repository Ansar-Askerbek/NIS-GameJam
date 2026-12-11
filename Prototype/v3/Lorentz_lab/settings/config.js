// Глобальный массив уровней (заполняется файлами из папки js/levels/)
window.GAME_LEVELS = [];

// === ПУЛЬТ УПРАВЛЕНИЯ ГРАФИКОЙ И ФИЗИКОЙ ===
window.GAME_CONFIG = {
  THEME: {
    gridDot: "#1e293b",                 // Точки фоновой сетки
    fieldArrowRGB: "56, 189, 248",      // Цвет стрелок поля (формат R, G, B)
    chargePlus: "#fb7185",              // Цвет положительного заряда (+q)
    chargeMinus: "#38bdf8",             // Цвет отрицательного заряда (-q)
    fixedStroke: "#facc15",             // Обводка неподвижных объектов уровня
    magnetFill: "rgba(168, 85, 247, 0.12)",
    magnetStroke: "#c084fc",
    gravityFill: "#f59e0b",             // Цвет гравитационной массы (M)
    wallScreenFill: "#1e1b2e",          // Заливка глухой стены
    wallScreenStroke: "#f43f5e",        // Неон глухой стены
    dielectricFill: "rgba(56, 189, 248, 0.16)", // Заливка диэлектрика
    dielectricStroke: "#38bdf8",        // Неон диэлектрика
    dragFill: "rgba(234, 179, 8, 0.10)",
    dragStroke: "#eab308",
    emitter: "#22c55e",                 // Цвет пушки (старт)
    targetStroke: "#4ade80",            // Цвет портала (финиш)
    targetFill: "rgba(74, 222, 128, 0.15)",
    particleCore: "#ffffff",            // Цвет самой частицы
    particleTrail: "#38bdf8",           // Цвет светящегося шлейфа
    previewLine: "rgba(56, 189, 248, 0.38)",
    eraseHighlight: "#fb7185"           // Цвет выделения при наведении ластика
  },

  SIZES: {
    particleRadius: 6,
    chargeRadius: 14,
    gravityRadius: 15,
    magnetDefaultRadius: 95,
    gridStep: 48,                       // Шаг сетки стрелок поля (меньше = гуще сетка)
    trailLength: 180,                   // Длина шлейфа за частицей
    previewSteps: 70                    // Длина пунктирного прогноза
  },

  PHYSICS: {
    K_COULOMB: 3800000,                 // Константа Кулона
    G_GRAVITY: 4200000,                 // Гравитационная постоянная
    SOFTENING_SQ: 450,                  // Смягчение вблизи центра (защита от деления на 0)
    SUB_STEPS: 4                        // Точность расчёта на каждый кадр
  }
};