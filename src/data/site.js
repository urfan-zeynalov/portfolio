// Site-wide facts. Only things you told me; everything else is a [PLACEHOLDER].
export const site = {
  name: 'Urfan Zeynalov',
  title: 'Urfan Zeynalov · Embedded Systems & Robotics',
  description: 'Portfolio of Urfan Zeynalov: EEE student at ADA University building embedded systems and robots. Pick a project on the console and play it.',
  github: 'https://github.com/urfan-zeynalov',
  linkedin: 'https://www.linkedin.com/in/urfan-zeynalov',
  email: 'urfan.zeynalov.eng@gmail.com',
};

// Inventory tiers. `icon` picks a pixel glyph from src/pages/icons.js.
export const skills = {
  unlocked: [
    { name: 'Arduino Uno R3', icon: 'board' },
    { name: 'SolidWorks', icon: 'cube' },
    { name: 'Soldering', icon: 'iron' },
    { name: 'Tinkercad', icon: 'breadboard' },
    { name: 'Multimeter + logic analyzer', icon: 'probe' },
    { name: 'Circuit theory', icon: 'circuit' },
    { name: 'LTspice', icon: 'wave' },
    { name: 'ANSYS Fluent', icon: 'wave' },
    { name: 'C', icon: 'code' },
  ],
  leveling: [
    { name: 'STM32', icon: 'chip' },
    { name: 'Embedded C', icon: 'code' },
    { name: 'Python (NumPy, Matplotlib)', icon: 'code' },
    { name: 'Inverse kinematics', icon: 'robot' },
    { name: 'Torque and dynamics analysis', icon: 'compass' },
    { name: 'Cycloidal gearbox design', icon: 'gear' },
  ],
  locked: [
    { name: 'KiCad', icon: 'pcb' },
    { name: 'Motor control', icon: 'gear' },
    { name: 'RTOS', icon: 'clock' },
    { name: 'ROS', icon: 'robot' },
    { name: 'Sensor fusion', icon: 'compass' },
    { name: 'Embedded Linux', icon: 'term' },
  ],
};
