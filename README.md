Lorentz Lab - a half-professional lab for students and indibiduals who likes physics. 
Structure of the project

<p>
lorentz-lab/
├── index.html                  ← Только скелет страницы и подключение скриптов
├── styles/
│   └── style.css               ← Внешний вид интерфейса (кнопки, панели, шрифты)
└── settings/
    ├── config.js               ← ПУЛЬТ УПРАВЛЕНИЯ: все цвета графики, размеры и константы
    ├── audio.js                ← Синтезатор звуков
    ├── render.js               ← Отрисовка на Canvas (берёт цвета из config.js)
    ├── input.js                ← Мышь, клавиатура, перетаскивание и ластик
    ├── main.js                 ← Главный цикл игры, кнопки и фильтрация разделов
    ├── physics/
    │   ├── electrostatics.js   ← Закон Кулона + экранирование и диэлектрики
    │   ├── magnetism.js        ← Сила Лоренца (магнитные поля)
    │   ├── gravity.js          ← Гравитация и вязкое трение
    │   └── engine.js           ← Сборка всех сил, метод RK4 и столкновения
    └── levels/
        ├── electrostatics.js   ← Уровни раздела «Электростатика»
        ├── magnetism.js        ← Уровни раздела «Магнетизм»
        ├── gravity.js          ← Уровни раздела «Гравитация»
        └── mixed.js            ← Уровни «Мультифизика» и «Песочница»
</p>

We used simple JS machine without any additional libraries to fully control memory, and make all the labs more presice and accurate

This is the project of the team <i>Burgundi</i>
