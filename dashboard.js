const express = require('express');
const router = express.Router();
const BmiRecord = require('../models/BmiRecord');
const WorkoutProgress = require('../models/WorkoutProgress');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, async (req, res) => {
  try {
    const [latestBmi, bmiHistory, allWorkouts] = await Promise.all([
      BmiRecord.findOne({ user: req.user._id }).sort({ recordedAt: -1 }),
      BmiRecord.find({ user: req.user._id }).sort({ recordedAt: -1 }).limit(7),
      WorkoutProgress.find({ user: req.user._id }).sort({ createdAt: -1 })
    ]);

    const completed = allWorkouts.filter(w => w.completed);

    // ── Streak calculation ──
    const today = new Date(); today.setHours(0,0,0,0);
    const uniqueDates = [...new Set(
      completed
        .filter(w => w.completedAt)
        .map(w => { const d = new Date(w.completedAt); d.setHours(0,0,0,0); return d.getTime(); })
    )].sort((a,b) => b-a);
    let streak = 0, checkDate = today.getTime();
    for (const d of uniqueDates) {
      if (d === checkDate || d === checkDate - 86400000) { streak++; checkDate = d - 86400000; }
      else break;
    }

    // ── Workout dates set for calendar (ISO date strings) ──
    const workoutDates = [...new Set(
      completed.filter(w => w.completedAt).map(w => {
        const d = new Date(w.completedAt);
        return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
      })
    )];

    // ── Last 30 days duration + calories per day ──
    const last30 = [];
    for (let i = 29; i >= 0; i--) {
      const day = new Date(); day.setHours(0,0,0,0); day.setDate(day.getDate() - i);
      const dayStr = `${day.getFullYear()}-${day.getMonth()+1}-${day.getDate()}`;
      const dayWorkouts = completed.filter(w => {
        if (!w.completedAt) return false;
        const d = new Date(w.completedAt);
        return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}` === dayStr;
      });
      last30.push({
        date: dayStr,
        duration: dayWorkouts.reduce((s,w) => s + (w.durationMin||0), 0),
        calories: dayWorkouts.reduce((s,w) => s + (w.caloriesBurned||0), 0)
      });
    }

    // ── Workout type distribution ──
    const typeCounts = {};
    completed.forEach(w => { typeCounts[w.workoutType||'Strength'] = (typeCounts[w.workoutType||'Strength']||0) + 1; });

    // ── This month stats ──
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
    const thisMonthWorkouts = completed.filter(w => w.completedAt && new Date(w.completedAt) >= monthStart);
    const totalDurationMin = thisMonthWorkouts.reduce((s,w) => s + (w.durationMin||0), 0);
    const totalCalories = thisMonthWorkouts.reduce((s,w) => s + (w.caloriesBurned||0), 0);
    const avgRest = thisMonthWorkouts.length
      ? Math.round(thisMonthWorkouts.filter(w=>w.restSecAvg>0).reduce((s,w)=>s+(w.restSecAvg||0),0) / Math.max(1,thisMonthWorkouts.filter(w=>w.restSecAvg>0).length))
      : 0;

    res.json({
      success: true,
      user: { firstName: req.user.firstName, lastName: req.user.lastName, email: req.user.email, subscription: req.user.subscription },
      stats: {
        streak,
        sessionsThisMonth: thisMonthWorkouts.length,
        totalSessions: completed.length,
        totalDurationMin,
        totalCalories,
        avgRestSec: avgRest,
        latestBmi: latestBmi ? { bmi: latestBmi.bmi, category: latestBmi.category, date: latestBmi.recordedAt } : null,
        bmiHistory: bmiHistory.map(r => ({ bmi: r.bmi, date: r.recordedAt }))
      },
      chartData: {
        last30,
        typeCounts
      },
      workoutDates
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
  }
});

module.exports = router;
