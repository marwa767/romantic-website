JavaScript 


import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
alert("JavaScript is working!");
// SUPABASE CONNECTION
const SUPABASE_URL = "https://pqztjhewmcaibawwadht.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_btWwSpuifGsLtdeA-S1PKw_9pj8to5z";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// WEBSITE ELEMENTS
const welcomePage = document.getElementById("welcomePage");
const envelopePage = document.getElementById("envelopePage");
const letterPage = document.getElementById("letterPage");
const questionsPage = document.getElementById("questionsPage");
const closingPage = document.getElementById("closingPage");

const websiteTitle = document.getElementById("websiteTitle");
const websiteSubtitle = document.getElementById("websiteSubtitle");
const openWorldButton = document.getElementById("openWorldButton");
const envelope = document.getElementById("envelope");

const letterTitle = document.getElementById("letterTitle");
const letterContent = document.getElementById("letterContent");
const continueButton = document.getElementById("continueButton");

const questionsContainer = document.getElementById("questionsContainer");
const finalQuestion = document.getElementById("finalQuestion");
const writtenAnswer = document.getElementById("writtenAnswer");
const submitAnswers = document.getElementById("submitAnswers");
const submitMessage = document.getElementById("submitMessage");

const closingNote = document.getElementById("closingNote");
const recipient = document.getElementById("recipient");

let questions = [];
let selectedAnswers = {};

// PAGE NAVIGATION
function showPage(pageToShow) {
  const pages = [
    welcomePage,
    envelopePage,
    letterPage,
    questionsPage,
    closingPage
  ];

  pages.forEach(page => {
    if (page) page.classList.add("hidden");
  });

  if (pageToShow) {
    pageToShow.classList.remove("hidden");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ERROR MESSAGE
function showError(message) {
  console.error(message);

  if (websiteSubtitle) {
    websiteSubtitle.textContent = message;
  }
}

// LOAD WEBSITE CONTENT
async function loadWebsite() {
  showPage(welcomePage);

  try {
    const { data: letters, error: lettersError } =
      await supabase
        .from("letters")
        .select("*")
        .order("id", { ascending: true });

    if (lettersError) throw lettersError;

    const { data: questionRows, error: questionsError } =
      await supabase
        .from("questions")
        .select("*")
        .order("id", { ascending: true });

    if (questionsError) throw questionsError;

    const mainLetter = letters.find(
      letter => letter.title === "A Little Letter"
    );

    const finalNote = letters.find(
      letter => letter.title === "Final Note"
    );

    if (!mainLetter) {
      throw new Error('The letter "A Little Letter" was not found.');
    }

    if (!finalNote) {
      throw new Error('The letter "Final Note" was not found.');
    }

    questions = questionRows || [];

    if (websiteTitle) {
      websiteTitle.textContent = "Welcome to Our Little World";
    }

    if (websiteSubtitle) {
      websiteSubtitle.textContent =
        "A little place filled with memories, letters and questions.";
    }

    if (letterTitle) {
      letterTitle.textContent = mainLetter.title;
    }

    if (letterContent) {
      letterContent.textContent = mainLetter.message;
    }

    if (closingNote) {
      closingNote.textContent = finalNote.message;
    }

    if (recipient) {
      recipient.textContent = "To: yahya";
    }

    renderQuestions();

  } catch (error) {
    showError(
      "Website loading error: " + error.message
    );
  }
}

// DISPLAY QUESTIONS
function renderQuestions() {
  if (!questionsContainer) return;

  questionsContainer.innerHTML = "";
  selectedAnswers = {};

  questions.forEach(question => {

    if (question.question_type === "text") {
      if (finalQuestion) {
        finalQuestion.textContent = question.question;
      }
      return;
    }

    const card = document.createElement("div");
    card.className = "question-card";

    const title = document.createElement("h3");
    title.textContent = question.question;
    card.appendChild(title);

    let options = question.options || [];

    if (typeof options === "string") {
      try {
        options = JSON.parse(options);
      } catch {
        options = [];
      }
    }

    options.forEach(option => {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = option;
      button.className = "answer-button";

      button.addEventListener("click", () => {
        selectedAnswers[question.id] = option;

        card.querySelectorAll("button").forEach(item => {
          item.classList.remove("selected");
        });

        button.classList.add("selected");
      });

      card.appendChild(button);
    });

    questionsContainer.appendChild(card);
  });
}

// NAVIGATION BUTTONS
if (openWorldButton) {
  openWorldButton.addEventListener("click", () => {
    showPage(envelopePage);
  });
}

if (envelope) {
  envelope.addEventListener("click", () => {
    showPage(letterPage);
  });
}

if (continueButton) {
  continueButton.addEventListener("click", () => {
    showPage(questionsPage);
  });
}

// SAVE ANSWERS
if (submitAnswers) {
  submitAnswers.addEventListener("click", async () => {

    const choiceQuestions = questions.filter(
      question => question.question_type !== "text"
    );

    const allAnswered = choiceQuestions.every(
      question => selectedAnswers[question.id]
    );

    const writtenText = writtenAnswer
      ? writtenAnswer.value.trim()
      : "";

    if (!allAnswered) {
      if (submitMessage) {
        submitMessage.textContent =
          "Please answer all the questions first.";
      }
      return;
    }

    if (!writtenText) {
      if (submitMessage) {
        submitMessage.textContent =
          "Please write your answer to the final question.";
      }
      return;
    }

    submitAnswers.disabled = true;
    submitAnswers.textContent = "Sending...";

    try {
      const { error } = await supabase
        .from("responses")
        .insert([{
          answers: selectedAnswers,
          written_answer: writtenText
        }]);

      if (error) throw error;

      if (submitMessage) {
        submitMessage.textContent =
          "Your answers have been saved.";
      }

      showPage(closingPage);

    } catch (error) {
      console.error("Submission error:", error);

      if (submitMessage) {
        submitMessage.textContent =
          "Your answers could not be saved. Please try again.";
      }

    } finally {
      submitAnswers.disabled = false;
      submitAnswers.textContent = "Submit Answers";
    }
  });
}

// START WEBSITE
loadWebsite();
