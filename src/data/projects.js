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
// To add pictures or code to a case study, add schematic / photos / code / video to its caseStudy (see Motor Switch Circuit).
// ─────────────────────────────────────────────────────────────────────────────

export const STATUS = {
  clear: { label: 'CLEAR', long: 'Clear' },
  progress: { label: 'IN PROGRESS', long: 'In progress' },
  locked: { label: 'LOCKED', long: 'Locked' },
};

const GH = 'https://github.com/urfan-zeynalov';

export const projects = [
  {
    slug: 'robotic-arm',
    name: 'Robotic Arm',
    short: 'ARM',
    class: 'Mechatronics',
    status: 'progress',
    game: 'arm',
    portrait: 'arm.png',
    components: [
      { name: 'NEMA 17 stepper', qty: 1 },
      { name: 'TMC2209 stepper driver', qty: 1 },
      { name: 'Servo (MG996R / MG90S)', qty: 5 },
      { name: 'MG90S micro servo', qty: 2 },
      { name: 'XL4016 buck converter', qty: 1 },
      { name: 'STM32F103 board', qty: 1 },
    ],
    blurb: 'A desktop robotic arm: a NEMA 17 stepper turns the base, five servos move the joints and gripper, and a tool changer swaps in a small linkage that writes in my handwriting. Run by an STM32F103.',
    repo: null, // add the repo URL here when you make one
    caseStudy: {
      problem: [
        'I wanted one project that teaches the whole of mechatronics at once: motors, kinematics, power and embedded control.',
        'The goal is an arm that picks up small parts and sorts them, then swaps its gripper for a writing tool and writes in my own handwriting.',
      ],
      approach: [
        'A NEMA 17 stepper turns the base through a TMC2209 driver. Five servos, a mix of MG996R and MG90S, drive the shoulder, elbow, wrist pitch, wrist roll and the gripper.',
        'The writing tool is a small 5-bar linkage moved by two more MG90S servos. A tool changer swaps it on in place of the gripper, so the arm makes the big moves and the linkage makes the fine strokes.',
        'An STM32F103 runs everything, and an XL4016 buck converter powers the servos.',
        'The targets are 60 cm of reach and a 1 kg payload. The SolidWorks assembly uses gear reductions instead of bigger servos, and the structure is shaped to use as little 3D-printing filament as possible.',
        'Right now the arm is being designed in SolidWorks, and the parts are on their way.',
      ],
      next: 'Assemble the arm when the parts arrive, bring up the stepper and servos on the STM32, then build the tool changer and the handwriting tool.',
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
      { name: '3 W motor-driver IC (model)', qty: 1 },
      { name: '1 oz copper layers', qty: 4 },
      { name: 'Aluminium fin shapes', qty: 4 },
    ],
    blurb: 'A CFD study in ANSYS Fluent on cooling a 3 W motor-driver chip: how many copper layers the PCB needs, which fin shape works best, and whether copper, fins or both is the best way to keep it under 85 °C.',
    repo: null,
    caseStudy: {
      problem: [
        'A small motor-driver chip, the H-bridge that drives DC motors in robots, usually has no heat sink. It pushes about 3 W through a pad into the PCB, and the board has to spread that heat and lose it to the air.',
        'Bare FR-4 conducts heat poorly, so there are two ways to help: copper layers inside the board that spread the heat, or a heat sink with fins on top of the chip. The study asks three questions:',
        '1. What is the smallest number of 1 oz copper layers that keeps the chip below 85 °C, and why does more copper eventually stop helping? 2. For the same amount of aluminium, which fin shape cools best? 3. Copper, fins, or both: what is the best overall cooling strategy?',
      ],
      approach: [
        'I build the geometry, mesh it, and solve it in ANSYS Fluent as a conjugate heat transfer problem: a 10 × 10 × 1 mm silicon chip on an 80 × 60 × 1.6 mm board, in a duct with air at 1.5 m/s and 25 °C.',
        'The board is modelled as one solid with direction-dependent conductivity: copper layers in parallel along the board, in series across it.',
        'Nine designs in total. A to D change only the copper: 0, 1, 2 and 4 layers. E to H put an aluminium heat sink on the chip with four classic fin shapes, all with the same fin volume: straight rectangular, straight triangular, cylindrical pin and conical pin. Design I combines copper and fins.',
        'Every Fluent result gets checked against hand calculations: flat-plate convection, fin efficiency for each fin shape, the board treated as a fin, and the chip-to-air thermal resistance.',
      ],
      next: 'Run all nine designs, validate them against the hand calculations, and pick the best overall cooling strategy for a motor-driver chip.',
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
      next: 'The board is up. Next it goes to work in the robotic arm: timers and PWM for the servos, I2C and the ADC, and STEP and DIR signals to the TMC2209 for the stepper.',
    },
  },
  {
    slug: 'pwm-motor-control',
    name: 'PWM Motor Control',
    short: 'PWM',
    class: 'Embedded',
    status: 'clear',
    game: 'pwm',
    portrait: 'pwm.png',
    components: [
      { name: 'Arduino Uno R3', qty: 1 },
      { name: 'F130 DC motor', qty: 1 },
      { name: 'Transistor', qty: 1 },
      { name: 'Flyback diode', qty: 1 },
      { name: 'Potentiometer', qty: 1 },
    ],
    blurb: 'Speed control for an F130 DC motor from an Arduino Uno R3: the duty cycle of a PWM signal sets the average voltage the motor sees.',
    repo: null, // add the repo URL here when you make one
    caseStudy: {
      problem: [
        'Switching a motor on and off is easy. Controlling how fast it spins is the next step, and an Arduino pin only gives 0 V or 5 V, nothing in between.',
        'PWM gets around that: switch the pin fast enough and the motor responds to the average voltage, so the duty cycle sets the speed.',
      ],
      approach: [
        'A potentiometer on an analog input sets the speed. The Arduino reads it (0 to 1023), maps it to 0 to 255, and writes that duty cycle to a PWM pin with analogWrite.',
        'The PWM pin drives a transistor that switches the F130 motor, with a flyback diode across the motor for the same reason as in my Motor Switch circuit.',
        'I simulated it in Tinkercad first, then built it on a real breadboard.',
      ],
      next: 'Port it to the STM32 and do the same speed control with its hardware timers.',
    },
  },
  {
    slug: 'motor-switch-circuit',
    name: 'Motor Switch Circuit',
    short: 'SWITCH',
    class: 'Electronics',
    status: 'clear',
    game: 'flyback',
    portrait: 'flyback.png',
    components: [
      { name: 'Arduino Uno R3', qty: 1 },
      { name: 'DC motor', qty: 1 },
      { name: '2N2222 NPN transistor', qty: 1 },
      { name: '1N4007 flyback diode', qty: 1 },
      { name: '1 kΩ resistor', qty: 1 },
      { name: '9 V battery', qty: 1 },
    ],
    blurb: 'An Arduino switching a DC motor through a transistor, with a flyback diode catching the voltage kick when the motor turns off. Built in Tinkercad.',
    repo: `${GH}/DC-Motor-Switching-Circuit`,
    caseStudy: {
      problem: [
        'A DC motor needs far more current than an Arduino pin can give. The Uno R3 tops out at 40 mA per pin, and pushing a motor straight from it risks the board.',
        'I wanted a small 5 V signal from the Arduino to switch a motor running on its own 9 V battery, and to do it safely. It was also my first time using Tinkercad.',
      ],
      approach: [
        'Pin 9 drives a 2N2222 NPN transistor through a 1 kΩ base resistor. That keeps the base current near 4.3 mA ((5 V − 0.7 V) / 1 kΩ), well inside the pin limit while still switching the transistor fully on.',
        'The motor sits between the battery and the collector, so the transistor works as a low-side switch. The Arduino ground and the battery ground are tied together, otherwise the base current has no return path.',
        'A 1N4007 diode sits across the motor, reverse-biased. When the transistor switches off, the motor coil kicks back with a voltage spike, and the diode gives it a safe path instead of the transistor.',
        'The sketch turns the motor on and off every second, which proves the Arduino is switching the higher-current circuit.',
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
      next: 'Rebuild the circuit on a real breadboard and check that it behaves the same as the simulation.',
    },
  },
  {
    slug: 'self-balancing-bot',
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

export const playable = p => p.status !== 'locked' && !!p.game;
