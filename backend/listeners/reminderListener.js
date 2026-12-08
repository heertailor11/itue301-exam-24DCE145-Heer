const events = require('../events/appointmentEvents');
const delay = (ms) => new Promise(r => setTimeout(r, ms));

events.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} -> ${appointmentNo} Dr.${doctorName} ${date} ${timeSlot}`);
    await delay(2000); // simulate SMS
    console.log(`[REMINDER] done ${new Date().toISOString()} -> ${appointmentNo}`);
  } catch (e) {
    console.error('[REMINDER] error:', e.message);
  }
});
