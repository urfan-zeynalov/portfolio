// ─────────────────────────────────────────────────────────────────────────────
// portfolio project data. ONE file drives the character select screen,
// the mini-game loader and every case-study page.
//
// To add a project + game later:
//   1. Drop a module in src/games/<id>.js (copy the shape of src/games/pwm.js).
//   2. Add an entry below with game: '<id>' and status 'clear' or 'progress'.
//   3. (Optional) Put a 64×64 portrait in public/assets/portraits/<id>.png.
// That's it: the select screen, the loader and the case-study page pick it up.
//
// status: 'clear' | 'progress' | 'locked'
// hidden: true keeps a project out of the production build.
// To add pictures or code to a case study, add schematic / photos / code / video to its caseStudy (see DC Motor Switching).
// ─────────────────────────────────────────────────────────────────────────────

export const STATUS = {
  clear: { label: 'CLEAR', long: 'Clear' },
  progress: { label: 'IN PROGRESS', long: 'In progress' },
  locked: { label: 'LOCKED', long: 'Locked' },
};

const GH = 'https://github.com/urfan-zeynalov';

const all = [
  {
    slug: 'robotic-arm',
    name: '5-DOF desktop robot arm',
    short: 'ARM',
    class: 'Mechatronics',
    status: 'progress',
    game: 'arm',
    portrait: 'arm.png',
    components: [
      { name: 'NEMA 17 stepper (17HS4401S)', qty: 2 },
      { name: 'Printed 30:1 cycloidal gearbox', qty: 2 },
      { name: 'A4988 stepper driver', qty: 2 },
      { name: '28BYJ-48 stepper + ULN2003', qty: 1 },
      { name: 'MG996R servo', qty: 1 },
      { name: 'MG90S servo (180°)', qty: 1 },
      { name: 'STM32F103C8T6 (Blue Pill)', qty: 1 },
      { name: 'AS5600 magnetic encoder', qty: 4 },
      { name: 'TCA9548A I2C multiplexer', qty: 1 },
      { name: 'Limit switch', qty: 3 },
      { name: 'Emergency stop', qty: 1 },
      { name: 'SSD1306 OLED', qty: 1 },
      { name: 'XL4016 buck converter', qty: 3 },
      { name: '12 V 5 A supply', qty: 1 },
    ],
    blurb: 'A 5-DOF arm with a gripper: NEMA 17 shoulder and elbow through printed 30:1 cycloidal gearboxes, a geared 28BYJ-48 base and a servo wrist, run by an STM32. I simulated it before printing: it reaches 66.5 cm, and the shoulder and base turned out to be the weak points.',
    repo: `${GH}/robotic-gripper-arm`,
    caseStudy: {
      sections: [
        {
          title: 'What it is',
          paras: 'A desktop articulated arm (30 cm upper arm, 25 cm forearm) with five joints plus a gripper. The first goal is handwriting; it should also pick up things like a drinks can.',
        },
        {
          title: 'Hardware',
          points: [
            'Base: 28BYJ-48 stepper + ULN2003 board, driving the base through about 3:1 printed gears on a lazy Susan bearing. It is designed so a NEMA 17 can replace the 28BYJ-48 later.',
            'Shoulder and elbow: NEMA 17 (17HS4401S) + printed 30:1 cycloidal gearboxes. The elbow motor sits at the shoulder and drives the elbow\'s gearbox through a GT2 belt. The gearbox sits at the elbow, not at the shoulder, so the belt only carries motor torque (13 N instead of 293 N).',
            'Wrist pitch: MG996R, direct drive. Wrist roll: MG90S (180°).',
            'Gripper: the actuator is still being chosen.',
            'Control: STM32F103C8T6 (Blue Pill), with the first motion tests on an Arduino Uno, and 2× A4988 drivers.',
            'Sensing and safety: 4× AS5600 magnetic encoders on a TCA9548A I2C multiplexer, 3 limit switches for homing, and an emergency stop and an SSD1306 OLED on the front of the base.',
            'Power: a 12 V 5 A supply and XL4016 bucks (6 V for the servos, 5 V for the 28BYJ-48 and the logic).',
            'Structure: printed in PETG on Zortrax M200 printers. The upper arm and forearm are each split in the middle with a sleeve joint (M3 bolts into heat-set inserts) so they fit the printer bed.',
          ],
          link: { text: 'Gearbox design: 30:1 reduction cycloidal drive for NEMA 17 by Lev Hovhera (Printables, CC BY 4.0)', href: 'https://www.printables.com/model/1582476-301-reduction-cycloidal-drive-for-nema-17-stepper' },
        },
        {
          title: 'Simulation first',
          paras: 'Before printing, I modelled the arm in Python, with every parameter in one config file. It checks every joint\'s torque against a real torque-speed curve with a 1.5× safety margin. It found real problems, which is the point of simulating first.',
          points: [
            'Reach: 66.5 cm with the gripper (the target is 60 cm). It picks straight down from 15 to 55 cm from the base.',
            'Elbow, wrist pitch and wrist roll pass every case (the elbow at 2.1× or better).',
            'Shoulder: the weakest joint. Holding 500 g at 30 cm works (1.68×). Moving at 40°/s it lifts 0.39 kg at 30 cm and 0.09 kg at 45 cm, so the 1 kg goal needs changes.',
            'Base: the 28BYJ-48 is too slow and has too much play. With 500 g at 45 cm it keeps its margin only up to about 11°/s, and its play causes about 3 mm of error on 7 mm letters.',
            'Elbow belt: with the gearbox at the shoulder, the belt would carry 293 N, and a 6 mm GT2 is rated for 26 N. With the gearbox at the elbow it carries 13 N.',
          ],
          wide: [
            { src: 'workspace.webp', w: 1466, h: 669, alt: 'Side and top view of the arm\'s reach: 66.5 cm with the gripper, and the area where it can pick straight down from the table.', caption: 'Reach: 66.5 cm, above the 60 cm target.' },
            { src: 'payload_map_30to1.webp', w: 1537, h: 1192, alt: 'Four heat maps of the largest payload at every gripper position, holding still and moving at 40°/s, with the gripper pointing down or level. Lines mark where 500 g and 1 kg are still possible.', caption: 'Max payload at every position. The shoulder sets the limit, which is why I\'m testing a counterbalance spring.' },
            { src: 'torque_vs_speed.webp', w: 1945, h: 1036, alt: 'Available torque against joint speed for every joint, compared with the torque needed to move 500 g at 30 cm with a 1.5× margin.', caption: 'Torque against speed for every joint. The 28BYJ-48 base runs out of torque below 30°/s; the NEMA 17 option doesn\'t.' },
            { src: 'handwriting_error_30to1.webp', w: 1592, h: 646, alt: 'Pen tip error for 7 mm letters: which joint\'s backlash matters, and the error for each base option.', caption: 'Handwriting: the base\'s play is the main source of error. An encoder loop on the base cuts it from 2.97 mm to 0.90 mm.' },
          ],
        },
        {
          title: 'Options I\'m testing',
          paras: 'Nothing here is decided yet.',
          points: [
            'A shoulder counterbalance spring: 0.85 kg at 30 cm while moving.',
            'The A4988s at 1.7 A with a fan, plus gentler acceleration: with the spring, 1.07 kg at 30 cm.',
            'The spare NEMA 17 back on the base: 40°/s with 500 g at 30 cm.',
            'Closing the base loop on its AS5600 encoder: handwriting error from 2.97 mm to 0.90 mm.',
          ],
        },
        {
          title: 'What the simulation changed in the design',
          points: [
            'The elbow gearbox moved from the shoulder to the elbow, because of the belt tension.',
            'Wrist pitch is now direct drive, which gives ±90° instead of ±45°.',
            'Base speed is limited to 10°/s in firmware for the 28BYJ-48.',
          ],
          after: 'The 30:1 gearboxes give more torque than my earlier 25:1 plan, and the design only needs 608 bearings and M3 hardware I already had.',
        },
        // Firmware: turn this section back on once the inverse kinematics C code is in the arm repo.
        // {
        //   title: 'Firmware',
        //   paras: 'Inverse kinematics in C for the STM32, tested against the Python version: they match within 0.001° on 3,000 random targets. A command line (switch to pen, write HELLO, pick, place) runs the same C code on a PC.',
        //   wide: [{ src: 'c_firmware_hello.webp', w: 0, h: 0, alt: 'The word HELLO drawn by the arm\'s C firmware running on a PC.', caption: 'HELLO written by the actual firmware code, running on a PC.' }],
        // },
        {
          title: 'Status',
          points: [
            'Design and simulation done.',
            'SolidWorks parts and the first STL files are in the repo.',
            'Next: print the first cycloidal gearbox and test its fit, then get the shoulder and elbow moving.',
            'Later: a magnetic tool changer with pogo pins. Handwriting comes first.',
          ],
        },
      ],
    },
  },
  {
    slug: 'pcb-copper-cooling',
    name: 'PCB Copper & Fin Cooling',
    short: 'CFD',
    class: 'Thermal / CFD',
    status: 'progress',
    game: 'pcb',
    portrait: 'pcb.png',
    components: [
      { name: 'ANSYS Fluent', qty: 1 },
      { name: 'SpaceClaim / DesignModeler', qty: 1 },
      { name: '3 W motor-driver chip (model)', qty: 1 },
      { name: '1 oz copper layers', qty: 4 },
      { name: 'Aluminium fin shapes', qty: 4 },
    ],
    blurb: 'Ten ANSYS Fluent designs for cooling a 3 W motor-driver chip through its PCB. Best answer: a cheap 1-layer copper board with a small aluminium pin-fin heat sink holds the chip at 70.8 °C, 14 °C under the limit.',
    repo: `${GH}/pcb-thermal-design`,
    caseStudy: {
      problem: [
        'A small motor-driver chip, the H-bridge that drives DC motors in robots, usually has no heat sink. It pushes about 3 W into the printed circuit board, and the board has to spread that heat and lose it to an air stream on both faces.',
        'Bare FR-4 conducts heat poorly, so there are two ways to help: copper layers inside the board that spread the heat, or a heat sink with fins right on the chip. I set out to answer three questions:',
        '1. What is the fewest 1 oz copper layers that keeps the chip below 85 °C, and why does adding more copper eventually stop helping? 2. For the same volume of fin material, which fin shape removes the most heat? 3. Copper, fins or both: what is the cheapest design that passes?',
      ],
      approach: [
        'Geometry: a 10 × 10 × 1 mm silicon chip (3 W) on an 80 × 60 × 1.6 mm board, in a 250 × 100 × 50 mm air duct, modelled as a half model with a symmetry plane.',
        'CFD: ANSYS Fluent, 3D, steady, laminar, conjugate heat transfer, with air at 1.5 m/s and 25 °C. Every run converged with an energy-balance error below 0.03%.',
        'The 35 µm copper layers are too thin to mesh, so I smeared them into one board with direction-dependent conductivity: layers in parallel along the board, in series across it.',
        'The fins sit on a 10 × 10 × 1 mm aluminium base on the chip, are 10 mm tall, and all four shapes use the same total fin volume, about 212 mm³.',
        'Every Fluent result is checked against hand calculations from the textbook: layer conductivities, laminar flat-plate h, board and fin efficiency, and the chip-to-air thermal resistance.',
      ],
      sections: [
        {
          title: 'The ten designs',
          table: {
            head: ['Design', 'Change', 'Details'],
            rows: [
              ['A', '0 copper layers', 'Bare FR-4'],
              ['B', '1 copper layer', 'Copper pour on the chip side'],
              ['C', '2 copper layers', 'Pours on both faces'],
              ['D', '4 copper layers', 'Two inner planes'],
              ['E', 'Straight rectangular fins', '3 fins, 0.71 mm thick, on bare FR-4'],
              ['F', 'Straight triangular fins', '3 fins, 1.41 mm at the base, on bare FR-4'],
              ['G', 'Cylindrical pin fins', '9 pins, 1.73 mm diameter, on bare FR-4'],
              ['H', 'Conical pin fins', '9 blunt cones, 2.9 mm base, 0.2 mm tip, on bare FR-4'],
              ['I', 'Copper + fins (best performance)', '4 copper layers + pin fins (G)'],
              ['J', 'Copper + fins (best cost)', '1 copper layer + pin fins (G)'],
            ],
          },
        },
        {
          title: 'Part 1: copper layers',
          table: {
            head: ['Design', 'Copper layers', 'Max chip temp', 'Drop', '85 °C limit', 'Heat through board'],
            rows: [
              ['A', '0', '285.4 °C', '', 'Fails', ''],
              ['B', '1', '116.3 °C', '−169.1 °C', 'Fails (+31.3 °C)', '85%'],
              ['C', '2', '98.0 °C', '−18.3 °C', 'Fails (+13.0 °C)', '88%'],
              { hl: true, cells: ['D', '4', '84.9 °C', '−13.1 °C', 'Meets by 0.09 °C', '90%'] },
            ],
          },
          figs: [
            { src: 'design-a.webp', w: 1100, h: 560, alt: "Board temperature contour for Design A, bare FR-4: the heat stays trapped around the chip.", caption: "Design A · bare FR-4 · 285.4 °C" },
            { src: 'design-b.webp', w: 1100, h: 560, alt: "Board temperature contour for Design B, one copper layer: heat spreads further from the chip.", caption: "Design B · 1 copper layer · 116.3 °C" },
            { src: 'design-c.webp', w: 1100, h: 560, alt: "Board temperature contour for Design C, two copper layers.", caption: "Design C · 2 copper layers · 98.0 °C" },
            { src: 'design-d.webp', w: 1100, h: 560, alt: "Board temperature contour for Design D, four copper layers: the whole board warms evenly.", caption: "Design D · 4 copper layers · 84.9 °C" },
          ],
          points: [
            'At least 4 copper layers are needed to keep the chip at or below 85 °C, and even then there is no safety margin.',
            'Strong diminishing returns: the first layer removes 169 °C, the next three together only 31 °C. Once the board spreads heat well, convection to the air becomes the limit.',
            'Copper alone only just reaches the limit, which is why I added the fin study.',
          ],
        },
        {
          title: 'Part 2: fin shape',
          paras: 'All four heat sinks sit on a bare FR-4 board and hold the same volume of aluminium.',
          table: {
            head: ['Design', 'Fin shape', 'Max chip temp', '85 °C limit', 'Heat into heat sink'],
            rows: [
              { hl: true, cells: ['G', 'Cylindrical pins', '94.1 °C', 'Fails (+9.1 °C)', '82%'] },
              ['E', 'Straight rectangular', '94.9 °C', 'Fails (+9.9 °C)', '82%'],
              ['F', 'Straight triangular', '96.5 °C', 'Fails (+11.5 °C)', '82%'],
              ['H', 'Conical pins', '111.3 °C', 'Fails (+26.3 °C)', '77%'],
            ],
          },
          figs: [
            { src: 'design-g.webp', w: 1100, h: 560, alt: "Temperature contour for Design G, cylindrical pin fins on a bare board.", caption: "Design G · cylindrical pins · 94.1 °C" },
            { src: 'design-e.webp', w: 1100, h: 560, alt: "Temperature contour for Design E, straight rectangular fins on a bare board.", caption: "Design E · rectangular fins · 94.9 °C" },
            { src: 'design-f.webp', w: 1100, h: 560, alt: "Temperature contour for Design F, straight triangular fins on a bare board.", caption: "Design F · triangular fins · 96.5 °C" },
            { src: 'design-h.webp', w: 1100, h: 560, alt: "Temperature contour for Design H, conical pin fins on a bare board.", caption: "Design H · conical pins · 111.3 °C" },
          ],
          points: [
            'A 10 mm aluminium heat sink on a bare board (E, 94.9 °C) beats a 2-layer copper board without fins (C, 98.0 °C). 82% of the heat goes straight from the chip into the fins, so the poor board barely matters.',
            'Pin fins (G) perform best: air flows around every side of each pin, and the boundary layer restarts on each one.',
            'Tapered fins lose here. The short aluminium fins are almost evenly hot, so tapering mostly just removes surface (F). The wide cone bases leave gaps of only about 0.4 mm, so the hottest part of each cone sits in nearly still air (H).',
            'No fin shape alone gets under 85 °C, which leads to the combined designs.',
          ],
        },
        {
          title: 'Part 3: copper and fins together',
          table: {
            head: ['Design', 'Configuration', 'Max chip temp', 'Margin to 85 °C', 'Heat sink / board'],
            rows: [
              ['I (best performance)', '4 copper layers + pin fins', '61.1 °C', '23.9 °C', '43% / 56%'],
              { hl: true, cells: ['J (best cost)', '1 copper layer + pin fins', '70.8 °C', '14.2 °C', '54% / 44%'] },
            ],
          },
          figs: [
            { src: 'design-i.webp', w: 1100, h: 560, alt: "Temperature contour for Design I, four copper layers plus pin fins: the board is evenly warm and the chip is coolest.", caption: "Design I · 4 layers + pins · 61.1 °C" },
            { src: 'design-j.webp', w: 1100, h: 560, alt: "Temperature contour for Design J, one copper layer plus pin fins.", caption: "Design J · 1 layer + pins · 70.8 °C" },
          ],
          points: [
            'Copper alone (D) only just reaches the limit and fins alone (G) miss it. Together they give a real safety margin.',
            'Copper and fins work through two separate heat paths: sideways through the board, and up through the heat sink. The heat follows the easier path: with 4 layers the board carries most of it, with 1 layer the heat sink does.',
            'The answer: a small aluminium pin-fin heat sink lets a cheap 1-layer board replace a 4-layer one and still keep a 14 °C margin. The extra three copper layers buy only about 10 °C more.',
          ],
        },
        {
          title: 'Checking against hand calculations',
          paras: 'Every design is also solved by hand with textbook relations: the board as an annular fin of equal area, laminar flat-plate h for the board, chip and fins, and fin efficiency for each fin shape.',
          table: {
            head: ['Design', 'Hand calculation', 'Fluent', 'Error'],
            rows: [
              ['A', '266.2 °C', '285.4 °C', '−6.7%'],
              ['B', '72.0 °C', '116.3 °C', '−38.1%'],
              ['C', '61.0 °C', '98.0 °C', '−37.8%'],
              ['D', '56.8 °C', '84.9 °C', '−33.1%'],
              ['E', '96.4 °C', '94.9 °C', '+1.6%'],
              ['F', '100.8 °C', '96.5 °C', '+4.5%'],
              ['G', '73.5 °C', '94.1 °C', '−21.9%'],
              ['H', '78.9 °C', '111.3 °C', '−29.1%'],
              ['I', '45.9 °C', '61.1 °C', '−24.9%'],
              ['J', '51.5 °C', '70.8 °C', '−27.3%'],
            ],
          },
          after: 'The hand calculations get every trend right, and land within 7% where the textbook shape matches the real one (A, E, F). The circular-fin board model overstates how far copper can spread heat on the real rectangular board (B to D), and the isolated-pin model misses the air that bypasses the dense pin array (G, H).',
        },
      ],
      next: 'Finish the full write-up and poster with all ten designs.',
    },
  },
  {
    slug: 'stm32-bring-up',
    name: 'STM32 Bring-up',
    short: 'STM32',
    class: 'Embedded',
    status: 'clear',
    game: 'stm32',
    portrait: 'stm32.png',
    components: [
      { name: 'STM32F103C6T6 board', qty: 1 },
      { name: 'ST-Link V2', qty: 1 },
      { name: 'USB logic analyzer 24 MHz', qty: 1 },
    ],
    blurb: 'A hand-soldered STM32F103C6T6 board, brought up from scratch in STM32CubeIDE: flashed over an ST-Link, with the clock, GPIO, UART and interrupts verified on a 24 MHz logic analyzer.',
    repo: null, // add the repo URL here when you make one
    caseStudy: {
      problem: [
        'Arduino hides most of what a microcontroller is doing. I wanted to learn the layer underneath: clocks, pins, flashing and debugging on a real ARM chip.',
        'The STM32F103 is also the brain of my robotic arm, so learning this board first means the arm starts on solid ground.',
      ],
      approach: [
        'I hand-soldered the bare STM32F103C6T6 board, wrote the firmware in STM32CubeIDE, and flashed it over SWD with an ST-Link V2.',
        'Then I brought it up one piece at a time: the clock and GPIO first, with the classic blinking LED, then UART and interrupts.',
        'Every step went on a 24 MHz USB logic analyzer, so I could check the real timing and the serial frames instead of trusting my eyes.',
      ],
      code: [
        { file: 'main.c', code: "#include \"main.h\"\n#include <stdio.h>\n\nUART_HandleTypeDef huart1;\nTIM_HandleTypeDef htim2;\n\nstatic uint8_t rx_byte;\nstatic volatile uint8_t echo_byte;\nstatic volatile uint8_t echo_flag;\nstatic volatile uint8_t button_flag;\nstatic volatile uint32_t press_count;\n\nvoid SystemClock_Config(void);\nstatic void GPIO_Init(void);\nstatic void USART1_Init(void);\nstatic void TIM2_Init(void);\n\nint main(void)\n{\n  HAL_Init();\n  SystemClock_Config();\n  GPIO_Init();\n  USART1_Init();\n  TIM2_Init();\n\n  const char hello[] = \"STM32F103 up at 72 MHz\\r\\n\";\n  HAL_UART_Transmit(&huart1, (uint8_t *)hello, sizeof(hello) - 1, HAL_MAX_DELAY);\n  HAL_UART_Receive_IT(&huart1, &rx_byte, 1);\n  HAL_TIM_Base_Start_IT(&htim2);\n\n  uint32_t last_blink = HAL_GetTick();\n  char msg[32];\n\n  while (1)\n  {\n    if (HAL_GetTick() - last_blink >= 500)\n    {\n      last_blink += 500;\n      HAL_GPIO_TogglePin(GPIOC, GPIO_PIN_13);\n    }\n\n    if (echo_flag)\n    {\n      uint8_t b = echo_byte;\n      echo_flag = 0;\n      HAL_UART_Transmit(&huart1, &b, 1, HAL_MAX_DELAY);\n    }\n\n    if (huart1.RxState == HAL_UART_STATE_READY)\n    {\n      HAL_UART_Receive_IT(&huart1, &rx_byte, 1);\n    }\n\n    if (button_flag)\n    {\n      button_flag = 0;\n      int n = snprintf(msg, sizeof(msg), \"button %lu\\r\\n\", (unsigned long)press_count);\n      HAL_UART_Transmit(&huart1, (uint8_t *)msg, (uint16_t)n, HAL_MAX_DELAY);\n    }\n  }\n}\n\nvoid SystemClock_Config(void)\n{\n  RCC_OscInitTypeDef osc = {0};\n  RCC_ClkInitTypeDef clk = {0};\n\n  osc.OscillatorType = RCC_OSCILLATORTYPE_HSE;\n  osc.HSEState = RCC_HSE_ON;\n  osc.HSEPredivValue = RCC_HSE_PREDIV_DIV1;\n  osc.PLL.PLLState = RCC_PLL_ON;\n  osc.PLL.PLLSource = RCC_PLLSOURCE_HSE;\n  osc.PLL.PLLMUL = RCC_PLL_MUL9;\n  if (HAL_RCC_OscConfig(&osc) != HAL_OK)\n  {\n    Error_Handler();\n  }\n\n  clk.ClockType = RCC_CLOCKTYPE_HCLK | RCC_CLOCKTYPE_SYSCLK | RCC_CLOCKTYPE_PCLK1 | RCC_CLOCKTYPE_PCLK2;\n  clk.SYSCLKSource = RCC_SYSCLKSOURCE_PLLCLK;\n  clk.AHBCLKDivider = RCC_SYSCLK_DIV1;\n  clk.APB1CLKDivider = RCC_HCLK_DIV2;\n  clk.APB2CLKDivider = RCC_HCLK_DIV1;\n  if (HAL_RCC_ClockConfig(&clk, FLASH_LATENCY_2) != HAL_OK)\n  {\n    Error_Handler();\n  }\n}\n\nstatic void GPIO_Init(void)\n{\n  GPIO_InitTypeDef g = {0};\n\n  __HAL_RCC_GPIOA_CLK_ENABLE();\n  __HAL_RCC_GPIOC_CLK_ENABLE();\n  __HAL_RCC_GPIOD_CLK_ENABLE();\n\n  HAL_GPIO_WritePin(GPIOC, GPIO_PIN_13, GPIO_PIN_SET);\n  HAL_GPIO_WritePin(GPIOA, GPIO_PIN_1, GPIO_PIN_RESET);\n\n  g.Pin = GPIO_PIN_13;\n  g.Mode = GPIO_MODE_OUTPUT_PP;\n  g.Pull = GPIO_NOPULL;\n  g.Speed = GPIO_SPEED_FREQ_LOW;\n  HAL_GPIO_Init(GPIOC, &g);\n\n  g.Pin = GPIO_PIN_1;\n  g.Speed = GPIO_SPEED_FREQ_HIGH;\n  HAL_GPIO_Init(GPIOA, &g);\n\n  g.Pin = GPIO_PIN_0;\n  g.Mode = GPIO_MODE_IT_FALLING;\n  g.Pull = GPIO_PULLUP;\n  HAL_GPIO_Init(GPIOA, &g);\n\n  HAL_NVIC_SetPriority(EXTI0_IRQn, 2, 0);\n  HAL_NVIC_EnableIRQ(EXTI0_IRQn);\n}\n\nstatic void USART1_Init(void)\n{\n  huart1.Instance = USART1;\n  huart1.Init.BaudRate = 115200;\n  huart1.Init.WordLength = UART_WORDLENGTH_8B;\n  huart1.Init.StopBits = UART_STOPBITS_1;\n  huart1.Init.Parity = UART_PARITY_NONE;\n  huart1.Init.Mode = UART_MODE_TX_RX;\n  huart1.Init.HwFlowCtl = UART_HWCONTROL_NONE;\n  huart1.Init.OverSampling = UART_OVERSAMPLING_16;\n  if (HAL_UART_Init(&huart1) != HAL_OK)\n  {\n    Error_Handler();\n  }\n}\n\nstatic void TIM2_Init(void)\n{\n  htim2.Instance = TIM2;\n  htim2.Init.Prescaler = 7199;\n  htim2.Init.CounterMode = TIM_COUNTERMODE_UP;\n  htim2.Init.Period = 9;\n  htim2.Init.ClockDivision = TIM_CLOCKDIVISION_DIV1;\n  htim2.Init.AutoReloadPreload = TIM_AUTORELOAD_PRELOAD_DISABLE;\n  if (HAL_TIM_Base_Init(&htim2) != HAL_OK)\n  {\n    Error_Handler();\n  }\n}\n\nvoid HAL_UART_MspInit(UART_HandleTypeDef *huart)\n{\n  GPIO_InitTypeDef g = {0};\n\n  if (huart->Instance == USART1)\n  {\n    __HAL_RCC_USART1_CLK_ENABLE();\n    __HAL_RCC_GPIOA_CLK_ENABLE();\n\n    g.Pin = GPIO_PIN_9;\n    g.Mode = GPIO_MODE_AF_PP;\n    g.Speed = GPIO_SPEED_FREQ_HIGH;\n    HAL_GPIO_Init(GPIOA, &g);\n\n    g.Pin = GPIO_PIN_10;\n    g.Mode = GPIO_MODE_INPUT;\n    g.Pull = GPIO_NOPULL;\n    HAL_GPIO_Init(GPIOA, &g);\n\n    HAL_NVIC_SetPriority(USART1_IRQn, 0, 0);\n    HAL_NVIC_EnableIRQ(USART1_IRQn);\n  }\n}\n\nvoid HAL_TIM_Base_MspInit(TIM_HandleTypeDef *htim)\n{\n  if (htim->Instance == TIM2)\n  {\n    __HAL_RCC_TIM2_CLK_ENABLE();\n    HAL_NVIC_SetPriority(TIM2_IRQn, 1, 0);\n    HAL_NVIC_EnableIRQ(TIM2_IRQn);\n  }\n}\n\nvoid HAL_TIM_PeriodElapsedCallback(TIM_HandleTypeDef *htim)\n{\n  if (htim->Instance == TIM2)\n  {\n    HAL_GPIO_TogglePin(GPIOA, GPIO_PIN_1);\n  }\n}\n\nvoid HAL_GPIO_EXTI_Callback(uint16_t GPIO_Pin)\n{\n  if (GPIO_Pin == GPIO_PIN_0)\n  {\n    press_count++;\n    button_flag = 1;\n  }\n}\n\nvoid HAL_UART_RxCpltCallback(UART_HandleTypeDef *huart)\n{\n  if (huart->Instance == USART1)\n  {\n    echo_byte = rx_byte;\n    echo_flag = 1;\n  }\n}\n\nvoid Error_Handler(void)\n{\n  __disable_irq();\n  while (1)\n  {\n  }\n}" },
        { file: 'stm32f1xx_it.c', code: "#include \"main.h\"\n\nextern UART_HandleTypeDef huart1;\nextern TIM_HandleTypeDef htim2;\n\nvoid SysTick_Handler(void)\n{\n  HAL_IncTick();\n}\n\nvoid EXTI0_IRQHandler(void)\n{\n  HAL_GPIO_EXTI_IRQHandler(GPIO_PIN_0);\n}\n\nvoid TIM2_IRQHandler(void)\n{\n  HAL_TIM_IRQHandler(&htim2);\n}\n\nvoid USART1_IRQHandler(void)\n{\n  HAL_UART_IRQHandler(&huart1);\n}" },
      ],
      codeNote: 'Bring-up firmware for STM32CubeIDE (HAL): 72 MHz from the 8 MHz crystal, the PC13 LED blinking every 500 ms, USART1 at 115200 baud echoing what it receives, a button on PA0 as an external interrupt, and TIM2 toggling PA1 at 500 Hz as a clock check on the logic analyzer.',
      next: 'The board is up. Next it goes to work in the robotic arm: timers and PWM for the servos, I2C and the ADC, and STEP and DIR signals to the A4988 for the stepper.',
    },
  },
  {
    slug: 'motor-switch-circuit',
    aliases: ['pwm-motor-control'], // old slugs that redirect here
    name: 'DC Motor Switching and PWM Speed Control',
    short: 'MOTOR',
    class: 'Electronics',
    status: 'clear',
    game: 'motor',
    portrait: 'pwm.png',
    components: [
      { name: 'Arduino Uno R3', qty: 1 },
      { name: 'DC motor (F130 for PWM)', qty: 1 },
      { name: '2N2222 NPN transistor', qty: 1 },
      { name: '1N4007 flyback diode', qty: 1 },
      { name: '1 kΩ resistor', qty: 1 },
      { name: 'Potentiometer', qty: 1 },
      { name: '9 V battery', qty: 1 },
    ],
    blurb: 'An Arduino switching a DC motor through a transistor, with a flyback diode catching the voltage kick when the motor turns off. Then speed control: the duty cycle of a PWM signal sets the average voltage the motor sees.',
    repo: `${GH}/DC-Motor-Switching-Circuit`,
    caseStudy: {
      problem: [
        'A DC motor needs far more current than an Arduino pin can give. The Uno R3 tops out at 40 mA per pin, and pushing a motor straight from it risks the board.',
        'I wanted a small 5 V signal from the Arduino to switch a motor running on its own 9 V battery, and to do it safely. It was also my first time using Tinkercad.',
        'Switching a motor on and off is easy. Controlling how fast it spins is the next step, and an Arduino pin only gives 0 V or 5 V, nothing in between.',
        'PWM gets around that: switch the pin fast enough and the motor responds to the average voltage, so the duty cycle sets the speed.',
      ],
      sections: [
        {
          title: 'Part 1: the transistor switch',
          paras: [
            'Pin 9 drives a 2N2222 NPN transistor through a 1 kΩ base resistor. That keeps the base current near 4.3 mA ((5 V − 0.7 V) / 1 kΩ), well inside the pin limit while still switching the transistor fully on.',
            'The motor sits between the battery and the collector, so the transistor works as a low-side switch. The Arduino ground and the battery ground are tied together, otherwise the base current has no return path.',
            'A 1N4007 diode sits across the motor, reverse-biased. When the transistor switches off, the motor coil kicks back with a voltage spike, and the diode gives it a safe path instead of the transistor.',
            'The sketch turns the motor on and off every second, which proves the Arduino is switching the higher-current circuit.',
          ],
        },
        {
          title: 'Part 2: PWM speed control',
          paras: [
            'A potentiometer on an analog input sets the speed. The Arduino reads it (0 to 1023), maps it to 0 to 255, and writes that duty cycle to a PWM pin with analogWrite.',
            'The PWM pin drives a transistor that switches the F130 motor, with a flyback diode across the motor for the same reason as in Part 1.',
            'I simulated it in Tinkercad first, then built it on a real breadboard.',
          ],
        },
      ],
      schematic: { src: 'schematic.png', alt: 'Schematic: Arduino Uno pin 9 through a 1 kΩ resistor to an NPN transistor base; the motor between the 9 V battery and the collector, with a diode across the motor.', w: 1240, h: 610, caption: 'Schematic exported from Tinkercad.' },
      code: `// DC Motor Switching Circuit
// Turns a DC motor on and off every second using an NPN transistor (2N2222)
// as a low-side switch. Pin 9 drives the transistor base through a 1 kΩ resistor.

const int MOTOR_PIN = 9;   // Arduino pin connected to the transistor base

void setup() {
  pinMode(MOTOR_PIN, OUTPUT);
}

void loop() {
  digitalWrite(MOTOR_PIN, HIGH);  // Transistor on  → motor runs
  delay(1000);                    // Wait 1 second
  digitalWrite(MOTOR_PIN, LOW);   // Transistor off → motor stops
  delay(1000);                    // Wait 1 second
}`,
      codeNote: 'motor_switching.ino, also in the repo.',
      photos: [
        { src: 'tinkercad-circuit.webp', alt: 'Tinkercad breadboard view: Arduino Uno, NPN transistor, resistor, diode, DC motor and 9 V battery wired together.', w: 800, h: 808, caption: 'The circuit in Tinkercad.' },
        { src: 'tinkercad-sim.webp', alt: 'Tinkercad simulation with the circuit on the left and the Arduino code on the right.', w: 1400, h: 619, caption: 'Circuit and code side by side in the simulator.' },
      ],
      next: [
        'Rebuild the switch circuit on a real breadboard and check that it behaves the same as the simulation.',
        'Port the speed control to the STM32 and do the same with its hardware timers.',
      ],
    },
  },
  {
    slug: 'self-balancing-bot',
    hidden: true,
    name: 'Self-Balancing Bot',
    short: '???',
    class: 'Robotics',
    status: 'locked',
    game: null,
    portrait: null,
    components: [],
    blurb: 'Coming soon. Unlocks in Torino.',
    repo: null,
    caseStudy: null,
  },
  {
    slug: 'autonomous-mapping-rover',
    hidden: true,
    name: 'Autonomous Mapping Rover',
    short: '???',
    class: 'Robotics',
    status: 'locked',
    game: null,
    portrait: null,
    components: [],
    blurb: 'Coming soon. Unlocks in Torino.',
    repo: null,
    caseStudy: null,
  },
];

// `npm run build` passes --prod to the page generator; `npm run dev` doesn't, so hidden projects still show there.
export const projects = process.argv.includes('--prod') ? all.filter(p => !p.hidden) : all;

export const playable = p => p.status !== 'locked' && !!p.game;
