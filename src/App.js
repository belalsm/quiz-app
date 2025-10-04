import React, { useState, useEffect } from "react";
import Confetti from "react-confetti";
import "./App.css";
import { questions } from "./data/questions";

function App() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [answeredQuestions, setAnsweredQuestions] = useState([]);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [theme, setTheme] = useState("light"); // Light/Dark theme

  // Update window size for confetti
  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Timer
  useEffect(() => {
    if (showScore) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    if (timeLeft === 0) handleNextQuestion();

    return () => clearInterval(timer);
  }, [timeLeft, showScore]);

  const handleAnswer = () => {
    const correct = questions[currentQuestion].answerOptions.find(
      (ans) => ans.answerText === selectedAnswer
    )?.isCorrect;

    if (correct) {
      setScore(score + 1);
    }

    const answered = [...answeredQuestions];
    answered[currentQuestion] = selectedAnswer;
    setAnsweredQuestions(answered);

    handleNextQuestion();
  };

  const handleNextQuestion = () => {
    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
      setTimeLeft(10);
      setSelectedAnswer(answeredQuestions[nextQuestion] || "");
    } else {
      setShowScore(true);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestion === 0) return;
    const prevQuestion = currentQuestion - 1;
    setCurrentQuestion(prevQuestion);
    setSelectedAnswer(answeredQuestions[prevQuestion] || "");
    setTimeLeft(10);
  };

  const handleSkip = () => {
    const answered = [...answeredQuestions];
    answered[currentQuestion] = null; // skipped
    setAnsweredQuestions(answered);
    handleNextQuestion();
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setTimeLeft(10);
    setSelectedAnswer("");
    setAnsweredQuestions([]);
  };

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light"); // Toggle theme

  // Progress and timer bars
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const timerProgress = (timeLeft / 10) * 100;

  // Calculate percentage and grade
  const percentage = ((score / questions.length) * 100).toFixed(0);
  let grade = "";
  if (percentage >= 90) grade = "A+";
  else if (percentage >= 80) grade = "A";
  else if (percentage >= 70) grade = "B";
  else if (percentage >= 60) grade = "C";
  else if (percentage >= 50) grade = "D";
  else grade = "F";

  return (
    <div className={`app ${theme}`}>
      <div className="theme-toggle">
        <button className="btn" onClick={toggleTheme}>
          Switch to {theme === "light" ? "Dark" : "Light"} Mode
        </button>
      </div>

      <h1 className="title">React Quiz App</h1>

      {showScore && <Confetti width={windowSize.width} height={windowSize.height} />}

      {showScore ? (
        <div className="score-section">
          <h2>🎉 You scored {score} out of {questions.length}!</h2>
          <h3>Percentage: {percentage}%</h3>
          <h3>Grade: {grade}</h3>

          <h3>Correct Answers:</h3>
          <div className="answers-list">
            {questions.map((q, index) => {
              const userAnswer = answeredQuestions[index];
              const correctAnswer = q.answerOptions.find(a => a.isCorrect).answerText;
              return (
                <div key={index} className="answer-item">
                  <p><strong>Q{index + 1}:</strong> {q.questionText}</p>
                  <p>
                    <strong>Your Answer:</strong>{" "}
                    <span className={userAnswer === correctAnswer ? "correct" : "wrong"}>
                      {userAnswer || "Skipped"}
                    </span>
                  </p>
                  <p><strong>Correct Answer:</strong> {correctAnswer}</p>
                </div>
              );
            })}
          </div>
          <button onClick={restartQuiz} className="btn">Play Again</button>
        </div>
      ) : (
        <div className="question-section card">

          {/* Progress bar */}
          <div className="progress-bar">
            <div className="progress" style={{ width: `${progress}%` }}></div>
          </div>

          {/* Timer bar */}
          <div className="timer-bar-container">
            <div className="timer-bar" style={{ width: `${timerProgress}%` }}></div>
          </div>

          <div className="question-count">
            Question {currentQuestion + 1}/{questions.length}
          </div>
          <div className="question-text">{questions[currentQuestion].questionText}</div>

          <div className="answer-section">
            {questions[currentQuestion].answerOptions.map((answer, index) => {
              const correctAnswer = questions[currentQuestion].answerOptions.find(a => a.isCorrect).answerText;
              const isSelected = selectedAnswer === answer.answerText;
              const isAnswered = answeredQuestions[currentQuestion] != null;

              return (
                <label
                  key={index}
                  className={`radio-label 
                    ${isAnswered && answer.answerText === correctAnswer ? "correct" : ""} 
                    ${isAnswered && isSelected && answer.answerText !== correctAnswer ? "wrong" : ""}`}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={answer.answerText}
                    checked={selectedAnswer === answer.answerText}
                    onChange={(e) => setSelectedAnswer(e.target.value)}
                    disabled={isAnswered}
                  />
                  {answer.answerText}
                </label>
              );
            })}
          </div>

          <div className="buttons">
            <button onClick={handlePrevQuestion} className="btn" disabled={currentQuestion === 0}>
              Preview
            </button>
            <button onClick={handleSkip} className="btn">
              Skip
            </button>
            <button onClick={handleAnswer} disabled={!selectedAnswer} className="btn">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
