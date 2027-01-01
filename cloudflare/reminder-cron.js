/**
 * The Worker "kaaatest-eskertiw": Pages Functions have no timer, so this one wakes the bot every
 * hour (cron "0 5-13 * * *", 10:00-18:00 in Tashkent). It holds no logic and no secret:
 * functions/api/telegram-remind.ts decides who is due. Uploaded by hand, not from GitHub.
 */
export default {
  async scheduled() {
    // Each call reminds a limited number of teachers and says whether more are waiting.
    for (let i = 0; i < 10; i += 1) {
      const res = await fetch('https://kaaatest.pages.dev/api/telegram-remind', { method: 'POST' });
      if (!res.ok) throw new Error(`Reminders: ${res.status}`);
      if (!(await res.json()).more) return;
    }
  },
};
