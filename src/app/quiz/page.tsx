"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useArtfolio } from "@/context/ArtfolioContext";
import { BG, QS, TR, type QuizQuestion } from "@/lib/artfolio/data";

interface QuizItem {
  t: number;
  q2: QuizQuestion;
}

interface QuizResult {
  t: number;
  ok: boolean;
}

interface QuizSession {
  mode: "l" | "t";
  stage: "pick" | "run" | "end";
  list: QuizItem[];
  i: number;
  sel: number | null;
  res: QuizResult[];
  left: number;
  nb: string[];
}

function formatTimer(s: number) {
  const mins = String(Math.floor(s / 60)).padStart(2, "0");
  const secs = String(s % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function QuizPage() {
  const { badges, awardQuizBadges } = useArtfolio();
  const [quiz, setQuiz] = useState<QuizSession>({
    mode: "l",
    stage: "pick",
    list: [],
    i: 0,
    sel: null,
    res: [],
    left: 600,
    nb: [],
  });

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const finishQuiz = useCallback(
    (finalRes: QuizResult[]) => {
      clearAdvanceTimer();
      const earnedAll: string[] = [];
      const newlyEarned: string[] = [];

      TR.forEach((_, idx) => {
        const trackRes = finalRes.filter((x) => x.t === idx);
        if (
          trackRes.length === QS[idx].length &&
          trackRes.every((x) => x.ok)
        ) {
          earnedAll.push(BG[idx]);
          if (!badges.includes(BG[idx])) {
            newlyEarned.push(BG[idx]);
          }
        }
      });

      setQuiz((prev) => ({
        ...prev,
        res: finalRes,
        sel: null,
        nb: newlyEarned,
        stage: "end",
      }));

      if (earnedAll.length) {
        void awardQuizBadges(earnedAll);
      }
    },
    [awardQuizBadges, badges, clearAdvanceTimer]
  );

  // Clean up any pending 300ms option-advance timeout on unmount or stage exit
  useEffect(() => {
    return () => clearAdvanceTimer();
  }, [clearAdvanceTimer]);

  // Countdown interval in Timed Mock Test mode
  useEffect(() => {
    if (quiz.stage !== "run" || quiz.mode !== "t") return;
    const iv = setInterval(() => {
      setQuiz((prev) => {
        if (prev.stage !== "run" || prev.mode !== "t") return prev;
        if (prev.left <= 0) return prev;
        return { ...prev, left: prev.left - 1 };
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [quiz.mode, quiz.stage]);

  // Finish automatically when countdown hits 0:00
  useEffect(() => {
    if (quiz.stage === "run" && quiz.mode === "t" && quiz.left <= 0) {
      finishQuiz(quiz.res);
    }
  }, [finishQuiz, quiz.left, quiz.mode, quiz.res, quiz.stage]);

  const startTrack = (trackIndex: number) => {
    clearAdvanceTimer();
    const list: QuizItem[] = [];
    QS.forEach((trackQuestions, i) => {
      if (trackIndex < 0 || trackIndex === i) {
        trackQuestions.forEach((q2) => list.push({ t: i, q2 }));
      }
    });
    setQuiz((prev) => ({
      ...prev,
      list,
      i: 0,
      sel: null,
      res: [],
      stage: "run",
      left: 600,
      nb: [],
    }));
  };

  const answerQuestion = (choice: number) => {
    if (quiz.sel !== null || quiz.stage !== "run") return;
    const item = quiz.list[quiz.i];
    if (!item) return;

    const okI = quiz.i % 2 ? 0 : 1;
    const ok = choice === okI;
    const nextRes = [...quiz.res, { t: item.t, ok }];
    const isLast = quiz.i + 1 >= quiz.list.length;

    setQuiz((prev) => ({
      ...prev,
      res: nextRes,
      sel: choice,
    }));

    if (quiz.mode === "t") {
      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        advanceTimerRef.current = null;
        if (isLast) {
          finishQuiz(nextRes);
        } else {
          setQuiz((prev) => {
            if (prev.stage !== "run") return prev;
            return { ...prev, sel: null, i: prev.i + 1 };
          });
        }
      }, 300);
    }
  };

  const nextQuestion = () => {
    if (quiz.i + 1 >= quiz.list.length) {
      finishQuiz(quiz.res);
    } else {
      setQuiz((prev) => ({ ...prev, sel: null, i: prev.i + 1 }));
    }
  };

  if (quiz.stage === "pick") {
    return (
      <div className="w" style={{ paddingTop: 24 }}>
        <h1>UI/UX Mock Test &amp; Learning Lab</h1>
        <p className="mu">
          Pick a mode, then a track. Every question uses live mini designs.
        </p>
        <div className="chips" style={{ marginTop: 16 }}>
          <button
            type="button"
            className={`chip${quiz.mode === "l" ? " on" : ""}`}
            aria-pressed={quiz.mode === "l"}
            onClick={() => setQuiz((prev) => ({ ...prev, mode: "l" }))}
          >
            Learning Mode
          </button>
          <button
            type="button"
            className={`chip${quiz.mode === "t" ? " on" : ""}`}
            aria-pressed={quiz.mode === "t"}
            onClick={() => setQuiz((prev) => ({ ...prev, mode: "t" }))}
          >
            Timed Mock Test (10 min)
          </button>
        </div>

        <div className="grid">
          {TR.map((title, i) => (
            <div key={title} className="card pad stack">
              <span className="pill g" style={{ justifySelf: "start" }}>
                Track {i + 1}
              </span>
              <h3>{title}</h3>
              <p className="mu">
                {QS[i].length} visual questions · badge: {BG[i]}
              </p>
              <button
                type="button"
                className="btn p"
                onClick={() => startTrack(i)}
              >
                Start track
              </button>
            </div>
          ))}
          <div className="card pad stack">
            <h3>All tracks</h3>
            <p className="mu">
              Take every question in one go and get a full skill scorecard.
            </p>
            <button
              type="button"
              className="btn p"
              onClick={() => startTrack(-1)}
            >
              Start all
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (quiz.stage === "end") {
    const totalCorrect = quiz.res.filter((r) => r.ok).length;
    const byTrack = TR.map((_, i) => {
      const r = quiz.res.filter((x) => x.t === i);
      return { n: r.length, k: r.filter((x) => x.ok).length };
    });

    return (
      <div className="w" style={{ paddingTop: 24, maxWidth: 700 }}>
        <h1>UI/UX Skill Scorecard</h1>
        <p style={{ fontSize: 22 }}>
          <b>{totalCorrect}</b> of {quiz.res.length} correct
        </p>
        <div className="card pad stack">
          {byTrack.map((b, i) =>
            b.n ? (
              <div key={TR[i]}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span>{TR[i]}</span>
                  <b>
                    {b.k}/{b.n}
                  </b>
                </div>
                <div className="bar2">
                  <b style={{ width: `${(b.k / b.n) * 100}%` }} />
                </div>
              </div>
            ) : null
          )}
        </div>

        {quiz.nb.length ? (
          <>
            <h2 style={{ margin: "22px 0 10px" }}>New badges</h2>
            <div className="row">
              {quiz.nb.map((b) => (
                <span key={b} className="pill g" style={{ padding: "6px 14px" }}>
                  🏅 {b}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="mu" style={{ marginTop: 16 }}>
            Score full marks on a track to earn its badge.
          </p>
        )}

        <div className="row" style={{ marginTop: 22 }}>
          <button
            type="button"
            className="btn p"
            onClick={() =>
              setQuiz((prev) => ({ ...prev, stage: "pick", sel: null }))
            }
          >
            Try another track
          </button>
          <Link className="btn" href="/profile">
            View profile
          </Link>
        </div>
      </div>
    );
  }

  const it = quiz.list[quiz.i];
  const opts =
    quiz.i % 2 ? [it.q2.good, it.q2.bad] : [it.q2.bad, it.q2.good];
  const okI = quiz.i % 2 ? 0 : 1;
  const rev = quiz.sel !== null;

  return (
    <div className="w" style={{ paddingTop: 24, maxWidth: 820 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <span className="mu">
          Question {quiz.i + 1} of {quiz.list.length} · {TR[it.t]}
        </span>
        {quiz.mode === "t" ? (
          <b id="tm" aria-live="polite">
            ⏱ {formatTimer(quiz.left)}
          </b>
        ) : (
          <span className="pill g">Learning Mode</span>
        )}
      </div>

      <h2 style={{ margin: "12px 0 16px" }}>{it.q2.q}</h2>

      <div className="q2">
        {opts.map((html, idx) => {
          let statusClass = "";
          if (rev) {
            if (quiz.mode === "t") {
              statusClass = idx === quiz.sel ? " sel" : "";
            } else {
              statusClass = idx === okI ? " ok" : idx === quiz.sel ? " no" : "";
            }
          }
          const label = idx === 0 ? "A" : "B";
          return (
            <button
              key={idx}
              type="button"
              className={`opt${statusClass}`}
              disabled={rev}
              aria-label={`Option ${label}`}
              onClick={() => answerQuestion(idx)}
            >
              <b>Option {label}</b>
              <div
                className="mini"
                style={{ marginTop: 8, pointerEvents: "none" }}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </button>
          );
        })}
      </div>

      {rev && quiz.mode === "l" && (
        <div className="card pad" style={{ marginTop: 18 }}>
          <b>
            {quiz.sel === okI ? "Nice work!" : "Not quite."} Here is the Pro
            Version:
          </b>
          <div className="q2" style={{ marginTop: 12 }}>
            <div>
              <div className="mu">Before</div>
              <div
                className="mini"
                dangerouslySetInnerHTML={{ __html: it.q2.bad }}
              />
            </div>
            <div>
              <div className="mu">After (Pro Version)</div>
              <div
                className="mini"
                dangerouslySetInnerHTML={{ __html: it.q2.good }}
              />
            </div>
          </div>
          <h3 style={{ marginTop: 16 }}>Designer’s Principle</h3>
          <p>{it.q2.why}</p>
          <button type="button" className="btn p" onClick={nextQuestion}>
            {quiz.i + 1 < quiz.list.length ? "Next question" : "See scorecard"}
          </button>
        </div>
      )}
    </div>
  );
}
