// Site-wide facts. Only things you told me; everything else is a [PLACEHOLDER].
export const site = {
  name: 'Urfan Zeynalov',
  title: 'Urfan Zeynalov · Embedded Systems & Robotics',
  description: 'Portfolio of Urfan Zeynalov: Electrical and Electronic Engineering student at ADA University building embedded systems and robots. Pick a project on the console and play it.',
  github: 'https://github.com/urfan-zeynalov',
  linkedin: 'https://www.linkedin.com/in/urfan-zeynalov-eng',
  seeking: 'Looking for a robotics, embedded or mechatronics internship in Turin from February 2027.',
  email: 'urfan.zeynalov.eng@gmail.com',
};

// Inventory tiers. `icon` picks a pixel glyph from src/pages/icons.js.
export const skills = {
  unlocked: [
    { name: 'Arduino Uno R3', icon: 'board' },
    { name: 'SolidWorks', icon: 'cube' },
    { name: 'Soldering', icon: 'iron' },
    { name: 'Multimeter + logic analyzer', icon: 'probe' },
    { name: 'LTspice', icon: 'wave' },
    { name: 'ANSYS Fluent', icon: 'wave' },
    { name: 'C', icon: 'code' },
    { name: 'Git and GitHub', icon: 'term' },
    { name: 'Heat transfer analysis (hand calculations + CFD)', icon: 'wave' },
  ],
  leveling: [
    { name: 'STM32', icon: 'chip' },
    { name: 'Embedded C', icon: 'code' },
    { name: 'Python (NumPy, Matplotlib)', icon: 'code' },
    { name: 'Inverse kinematics', icon: 'robot' },
    { name: 'Torque and dynamics analysis', icon: 'compass' },
    { name: 'Cycloidal gearbox design', icon: 'gear' },
    { name: '3D printing (Z-Suite, PETG)', icon: 'cube' },
    { name: 'Stepper and servo drivers (A4988, ULN2003)', icon: 'pcb' },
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
