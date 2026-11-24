export function getAccumulatedTime(p) {
  const startedAt = p.racing_started_at?.seconds || 0;
  const finishedAt =
    p.racing_finished_at?.seconds || p.racing_last_correct_at?.seconds || 0;
  return startedAt > 0 && finishedAt > 0 ? finishedAt - startedAt : 999999;
}

const ONE_HOUR_MS = 3600 * 1000;

export function getEffectiveBossTime(p, mode) {
  if (mode === "BOSS_RHYTHM") {
    if (p.rhythm_total_time && p.rhythm_total_time > 0) {
      return p.rhythm_total_time;
    }
    return ONE_HOUR_MS;
  }
  const acc = getAccumulatedTime(p);
  return acc > 0 && acc < 999999 ? acc * 1000 : ONE_HOUR_MS;
}

export function checkHasFinished(
  p,
  isBoss,
  isDictado,
  isRacing,
  totalQuestions,
) {
  if (isBoss) {
    return totalQuestions > 0 && (p.racing_progress || 0) >= totalQuestions;
  }
  if (isDictado) return true;
  if (isRacing) {
    return (p.racing_progress || 0) >= totalQuestions;
  }
  return true;
}

export function getRPGPoints(p, isRacing, isBoss, isDictado) {
  let int = 0,
    vel = 0,
    prec = 0,
    str = 0;
  if (isDictado) {
    int = (p.dictado_total_score || 0) * 2;
  } else if (!isRacing && !isBoss) {
    int = 10;
    vel = Math.max(0, 30 - Math.floor((p.rhythm_total_time || 0) / 10));
    prec = Math.max(0, 50 - (p.rhythm_total_attempts || 0) * 5);
  } else if (isBoss) {
    str = (p.racing_progress || 0) * 5;
    prec = (p.racing_progress || 0) > 0 ? 10 : 0;
  } else {
    int = (p.racing_progress || 0) * 5;
    const time = getAccumulatedTime(p);
    vel = time < 999999 ? Math.max(0, 50 - Math.floor(time / 5)) : 0;
    const attempts = p.racing_total_attempts || 1;
    const progress = p.racing_progress || 0;
    prec = attempts > 0 ? Math.floor((progress / attempts) * 20) : 0;
  }
  return { int, vel, prec, str };
}

export function sortFinishedPlayers(
  players,
  { isBoss, isDictado, isRacing, sortMode, totalQuestions, mode },
) {
  const list = [...players];
  list.sort((a, b) => {
    const aFin = checkHasFinished(
      a,
      isBoss,
      isDictado,
      isRacing,
      totalQuestions,
    );
    const bFin = checkHasFinished(
      b,
      isBoss,
      isDictado,
      isRacing,
      totalQuestions,
    );
    if (aFin && !bFin) return -1;
    if (!aFin && bFin) return 1;

    if (isBoss) {
      if (sortMode === "ALPHA") {
        return a.nickname.localeCompare(b.nickname);
      }
      const isBossRhythm = mode === "BOSS_RHYTHM";
      const getAttempts = (p) =>
        isBossRhythm
          ? p.rhythm_total_attempts || 0
          : p.racing_total_attempts || p.rhythm_total_attempts || 0;

      if (sortMode === "ATTEMPTS") {
        const progA = a.racing_progress || 0;
        const progB = b.racing_progress || 0;

        // Jugadores sin respuestas van al final
        if (progA > 0 && progB === 0) return -1;
        if (progA === 0 && progB > 0) return 1;
        if (progA === 0 && progB === 0) return 0;

        // Quienes completaron la meta van primero
        const aCompleted = totalQuestions > 0 && progA >= totalQuestions;
        const bCompleted = totalQuestions > 0 && progB >= totalQuestions;
        if (aCompleted && !bCompleted) return -1;
        if (!aCompleted && bCompleted) return 1;

        // Ordenar de menor a mayor cantidad de intentos
        const attA = getAttempts(a);
        const attB = getAttempts(b);
        if (attA !== attB) return attA - attB;

        // Desempate 1: Mayor progreso / daño
        if (progB !== progA) return progB - progA;

        // Desempate 2: Menor tiempo acumulado
        const timeA = getEffectiveBossTime(a, mode);
        const timeB = getEffectiveBossTime(b, mode);
        return timeA - timeB;
      }
      if (sortMode === "TIME") {
        const timeA = getEffectiveBossTime(a, mode);
        const timeB = getEffectiveBossTime(b, mode);
        if (timeA !== timeB) return timeA - timeB;
        return (b.racing_progress || 0) - (a.racing_progress || 0);
      }

      // 1. Mayor daño causado
      const dmgA = a.racing_progress || 0;
      const dmgB = b.racing_progress || 0;
      if (dmgB !== dmgA) return dmgB - dmgA;

      // 2. Menor cantidad de intentos (desempate 1)
      const attA = getAttempts(a) || 999999;
      const attB = getAttempts(b) || 999999;
      if (attA !== attB) return attA - attB;

      // 3. Menor tiempo acumulado en acertar (desempate 2)
      const timeA = getEffectiveBossTime(a, mode);
      const timeB = getEffectiveBossTime(b, mode);
      return timeA - timeB;
    }

    if (isDictado) {
      return (b.dictado_total_score || 0) - (a.dictado_total_score || 0);
    }

    if (sortMode === "ALPHA") {
      return a.nickname.localeCompare(b.nickname);
    } else if (sortMode === "ATTEMPTS") {
      if (!isRacing) {
        const diff =
          (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0);
        if (diff !== 0) return diff;
        return (a.rhythm_total_time || 0) - (b.rhythm_total_time || 0);
      } else {
        const diff =
          (a.racing_total_attempts || 0) - (b.racing_total_attempts || 0);
        if (diff !== 0) return diff;
        return getAccumulatedTime(a) - getAccumulatedTime(b);
      }
    } else if (sortMode === "TIME") {
      if (!isRacing) {
        return (a.rhythm_total_time || 0) - (b.rhythm_total_time || 0);
      } else {
        return getAccumulatedTime(a) - getAccumulatedTime(b);
      }
    } else {
      // DEFAULT
      if (isRacing) {
        const pA = a.racing_progress || 0;
        const pB = b.racing_progress || 0;
        if (pA !== pB) return pB - pA;
        return getAccumulatedTime(a) - getAccumulatedTime(b);
      } else {
        if ((a.rhythm_total_attempts || 0) !== (b.rhythm_total_attempts || 0)) {
          return (
            (a.rhythm_total_attempts || 0) - (b.rhythm_total_attempts || 0)
          );
        }
        return (a.rhythm_total_time || 0) - (b.rhythm_total_time || 0);
      }
    }
  });
  return list;
}
