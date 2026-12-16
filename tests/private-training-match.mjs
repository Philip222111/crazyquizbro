import assert from "node:assert/strict";

// Read-only oracle on the isolated schema. Every player command goes through the UI.
export async function playTraining(page, db, mode, count) {
  await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
  const matchId = page.url().split("/").at(-1);
  const match = await db.match.findUniqueOrThrow({
    where: { id: matchId },
    select: { gameConfig: true, ranked: true },
  });
  assert.equal(match.ranked, false);
  assert.equal(match.gameConfig.trainingMode, mode);
  assert.equal(match.gameConfig.questionCount, count);
  const bots = mode === "BOT_ARENA" ? 2 : mode === "BOT_DUEL" ? 1 : 0;
  assert.equal(await page.locator(".match-player").count(), bots + 1);
  const questions = await db.matchQuestion.findMany({
    where: { matchId },
    orderBy: { round: { number: "asc" } },
    include: {
      question: {
        select: {
          contentKey: true,
          publishedVersion: true,
          category: { select: { parent: { select: { slug: true } } } },
        },
      },
    },
  });
  assert.equal(new Set(questions.map((q) => q.questionId)).size, count);
  for (const q of questions) {
    assert.ok(q.question.contentKey);
    assert.equal(q.questionVersion, q.question.publishedVersion);
    if (mode === "CATEGORY_TRAINING")
      assert.equal(q.question.category.parent.slug, "mathematik");
    if (mode === "DIFFICULTY_TRAINING") assert.equal(q.difficulty, "HARD");
  }
  await page.getByRole("button", { name: "Bereit melden" }).click();
  await page.getByRole("button", { name: "Match starten" }).click();
  let correct = 0,
    timeout = 0,
    longest = 0,
    combo = 0;
  for (const [i, q] of questions.entries()) {
    const progress = page
      .locator(".match-progress strong")
      .filter({ hasText: new RegExp("^" + (i + 1) + " / " + count + "$") });
    await progress.waitFor({ timeout: 45000 });
    const open = page.locator('.match-answer[aria-disabled="false"]');
    await open.first().waitFor();
    await page.getByRole("timer").waitFor();
    assert.equal(
      await page.locator('.match-answer[data-state="correct"]').count(),
      0,
    );
    if (i === 0 && mode === "SOLO_STANDARD") {
      await page.reload();
      await progress.waitFor();
      await open.first().waitFor();
      const seconds = Number.parseInt(
        await page.getByRole("timer").textContent(),
        10,
      );
      assert.ok(seconds > 1);
      await page.waitForFunction(
        (initial) => {
          const timer = document.querySelector('[role="timer"]');
          return timer && Number.parseInt(timer.textContent, 10) < initial;
        },
        seconds,
        { timeout: 4000 },
      );
    }
    if (bots && i === 0) {
      assert.equal(
        await page
          .locator(".match-player")
          .filter({ hasText: /Überlegt|Antwort abgegeben/ })
          .count(),
        bots,
      );
    }
    const omit = mode === "CATEGORY_TRAINING" && i === 4;
    const right = i !== 3 && !omit;
    if (!omit) {
      const choice = q.snapshot.options.find((o) => o.isCorrect === right);
      await open
        .and(page.getByRole("button", { name: choice.text, exact: true }))
        .click();
      if (i === 0 && mode === "SOLO_STANDARD") {
        // Solo can already be resolved when the client receives the acknowledgement.
        // Both states must survive a reload without reopening the answer controls.
        const acknowledged = page
          .getByText("Antwort gespeichert. Warte auf die Auflösung.")
          .or(page.locator('.match-question[data-resolution="CORRECT"]'));
        await acknowledged.waitFor();
        const answers = () =>
          db.playerAnswer.count({ where: { matchQuestionId: q.id } });
        assert.equal(await answers(), 1);
        await page.reload();
        await progress.waitFor();
        await acknowledged.waitFor();
        assert.equal(await answers(), 1);
        assert.equal(await open.count(), 0);
      }
    }
    if (right) correct++;
    if (omit) timeout++;
    combo = right ? combo + 1 : 0;
    longest = Math.max(combo, longest);
    const outcome = omit ? "TIMEOUT" : right ? "CORRECT" : "INCORRECT";
    await page
      .locator('.match-question[data-resolution="' + outcome + '"]')
      .waitFor({ timeout: 40000 });
    await page.getByRole("region", { name: "Punkteaufschlüsselung" }).waitFor();
    if (combo === 2 && mode !== "SOLO_RELAXED")
      await page
        .locator(".match-combo")
        .filter({ hasText: "Combo ×2" })
        .waitFor();
  }
  await page.getByRole("heading", { name: "Match abgeschlossen" }).waitFor();
  await page.getByText(new RegExp("Längste Combo " + longest + "$")).waitFor();
  const incorrect = count - correct - timeout;
  assert.deepEqual(
    await page.locator(".match-finish .match-rules dd").allTextContents(),
    [correct, incorrect, timeout].map(String),
  );
  const members = await db.matchParticipant.findMany({
    where: { matchId },
    include: { answers: true, results: true },
  });
  assert.equal(members.length, bots + 1);
  const human = members.find((p) => p.kind === "HUMAN");
  assert.deepEqual(
    [
      human.correctCount,
      human.wrongCount,
      human.timeoutCount,
      human.longestCombo,
    ],
    [correct, incorrect, timeout, longest],
  );
  let botAnswers = 0;
  for (const member of members) {
    assert.equal(member.answers.length, count);
    assert.equal(member.results.length, 1);
    assert.equal(member.results[0].scoreSummary.total, member.score);
    assert.ok(
      member.answers.every(
        (a) =>
          a.scoreBreakdown.total === a.points &&
          (a.gameOutcome === "CORRECT" ? a.points > 0 : a.points === 0),
      ),
    );
    if (member.kind === "BOT")
      botAnswers += member.answers.filter(
        (a) => a.gameOutcome !== "TIMEOUT",
      ).length;
  }
  assert.equal(
    human.score,
    human.answers.reduce((s, a) => s + a.points, 0),
  );
  assert.equal(
    Number(
      (await page.locator(".match-final-total").textContent()).replace(
        /\D/g,
        "",
      ),
    ),
    human.score,
  );
  if (bots) {
    assert.ok(botAnswers > 0);
    assert.equal(await page.locator(".match-rank li").count(), bots + 1);
  }
  return {
    matchId,
    rounds: count,
    correct,
    incorrect,
    timeout,
    points: human.score,
    longestCombo: longest,
    bots,
    botAnswers,
  };
}
