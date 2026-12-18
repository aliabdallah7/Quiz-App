/**
 * ============================================
 * QUIZ CLASS
 * ============================================
 * 
 * This class manages the entire quiz game state.
 * 
 * PROPERTIES TO CREATE:
 * - category (string) - The selected category ID
 * - difficulty (string) - easy, medium, or hard
 * - numberOfQuestions (number) - How many questions
 * - playerName (string) - The player's name
 * - score (number) - Current score, starts at 0
 * - questions (array) - Questions from API, starts empty
 * - currentQuestionIndex (number) - Which question we're on, starts at 0
 * 
 * METHODS TO IMPLEMENT:
 * - constructor(category, difficulty, numberOfQuestions, playerName)
 * - async getQuestions() - Fetch questions from API
 * - buildApiUrl() - Create the API URL with parameters
 * - incrementScore() - Add 1 to score
 * - getCurrentQuestion() - Get the current question object
 * - nextQuestion() - Move to next question, return true/false
 * - isComplete() - Check if quiz is finished
 * - getScorePercentage() - Calculate percentage (0-100)
 * - saveHighScore() - Save to localStorage
 * - getHighScores() - Load from localStorage
 * - isHighScore() - Check if current score qualifies
 * - endQuiz() - Generate results screen HTML
 * 
 */

export default class Quiz {
  // TODO: Create constructor
  // Initialize all properties mentioned above

  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName;
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }

  // TODO: Create buildApiUrl() method
  // Use URLSearchParams to build query string
  // Example result: "https://opentdb.com/api.php?amount=10&difficulty=easy"

  buildApiUrl() {
    const params = new URLSearchParams({
      amount: this.numberOfQuestions,
      difficulty: this.difficulty,
    });

    // random category = empty string, so we just don't send it
    if (this.category) {
      params.append("category", this.category);
    }

    return `https://opentdb.com/api.php?${params}`;
  }

  // TODO: Create async getQuestions() method
  // 1. Build the API URL using buildApiUrl()
  // 2. Use fetch() to get data
  // 3. Check if response.ok, throw error if not
  // 4. Parse JSON: const data = await response.json()
  // 5. Check if data.response_code === 0 (success)
  // 6. Store data.results in this.questions
  // 7. Return this.questions

  async getQuestions() {
    const response = await fetch(this.buildApiUrl());

    if (!response.ok) {
      throw new Error("Couldn't reach the server, check your internet.");
    }

    const data = await response.json();

    // 0 = ok, 1 = not enough questions, 5 = too many requests
    if (data.response_code === 1) {
      throw new Error("Not enough questions for these options, try a smaller number.");
    }
    if (data.response_code === 5) {
      throw new Error("Too many requests, wait a few seconds and try again.");
    }
    if (data.response_code !== 0) {
      throw new Error("Something went wrong with the API.");
    }

    this.questions = data.results;
    return this.questions;
  }

  // TODO: Create incrementScore() method
  // Simply add 1 to this.score

  incrementScore() {
    this.score++;
  }

  // TODO: Create getCurrentQuestion() method
  // Return this.questions[this.currentQuestionIndex]
  // Return null if index is out of bounds

  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex] || null;
  }

  // TODO: Create nextQuestion() method
  // Increment currentQuestionIndex
  // Return true if there are more questions
  // Return false if quiz is complete

  nextQuestion() {
    this.currentQuestionIndex++;
    return this.currentQuestionIndex < this.questions.length;
  }

  // TODO: Create isComplete() method
  // Return true if currentQuestionIndex >= questions.length

  isComplete() {
    return this.currentQuestionIndex >= this.questions.length;
  }

  // TODO: Create getScorePercentage() method
  // Calculate: (score / numberOfQuestions) * 100
  // Round to whole number using Math.round()

  getScorePercentage() {
    return Math.round((this.score / this.questions.length) * 100);
  }

  // TODO: Create getHighScores() method
  // 1. Get from localStorage using 'quizHighScores' key
  // 2. Parse JSON
  // 3. Return array (or empty array if nothing saved)
  // Wrap in try/catch for safety

  getHighScores() {
    try {
      return JSON.parse(localStorage.getItem("quizHighScores")) || [];
    } catch (error) {
      return [];
    }
  }

  // TODO: Create saveHighScore() method
  // 1. Get existing high scores using getHighScores()
  // 2. Create new score object: { name, score, total, percentage, difficulty, date }
  // 3. Push to array
  // 4. Sort by percentage (highest first)
  // 5. Keep only top 10
  // 6. Save to localStorage using JSON.stringify()

  saveHighScore() {
    const scores = this.getHighScores();

    scores.push({
      name: this.playerName,
      score: this.score,
      total: this.questions.length,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString(),
    });

    // best first, keep only the top 10
    scores.sort((a, b) => b.percentage - a.percentage);
    const top10 = scores.slice(0, 10);

    localStorage.setItem("quizHighScores", JSON.stringify(top10));
  }

  // TODO: Create isHighScore() method
  // Return true if:
  // - Less than 10 saved, OR
  // - Current percentage beats the lowest saved score

  isHighScore() {
    const scores = this.getHighScores();

    if (scores.length < 10) return true;

    const lowest = scores[scores.length - 1].percentage;
    return this.getScorePercentage() > lowest;
  }

  // TODO: Create endQuiz() method
  // 1. Calculate percentage
  // 2. Check if it's a high score
  // 3. If yes, save it (BEFORE getting high scores for display)
  // 4. Get high scores (AFTER saving)
  // 5. Return HTML string for results screen
  //    (See index.html for the HTML structure to use)

  endQuiz() {
    const percentage = this.getScorePercentage();
    const newRecord = this.isHighScore();

    // save first, then read, otherwise the new score won't show up
    if (newRecord) {
      this.saveHighScore();
    }
    const highScores = this.getHighScores();

    // gold / silver / bronze classes are already in the css
    const medals = ["gold", "silver", "bronze"];
    let listItems = "";

    highScores.slice(0, 3).forEach((item, i) => {
      // the name is typed by the user so I put it with textContent first
      // (so someone can't type html in the name box)
      const nameEl = document.createElement("span");
      nameEl.textContent = item.name;

      listItems += `
        <li class="leaderboard-item ${medals[i]}">
          <span class="leaderboard-rank">#${i + 1}</span>
          <span class="leaderboard-name">${nameEl.innerHTML}</span>
          <span class="leaderboard-score">${item.percentage}%</span>
        </li>`;
    });

    return `
      <div class="game-card results-card">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${this.questions.length}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>

        ${newRecord ? '<div class="new-record-badge"><i class="fa-solid fa-star"></i> New High Score!</div>' : ""}

        <div class="leaderboard">
          <h4 class="leaderboard-title"><i class="fa-solid fa-trophy"></i> Leaderboard</h4>
          <ul class="leaderboard-list">${listItems}</ul>
        </div>

        <div class="action-buttons">
          <button class="btn-restart">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>`;
  }
}
