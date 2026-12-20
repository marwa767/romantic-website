

import websiteContent from "./Content.js";

const $ = (id) => document.getElementById(id);

const pages = [

  "welcomePage",

  "envelopePage",

  "letterPage",

  "questionsPage",

  "closingPage"

];

let answers = {};

let isSubmitting = false;

// Show one page at a time

function showPage(pageId) {

  pages.forEach(id => {

    $(id).classList.toggle("hidden", id !== pageId);

  });

  window.scrollTo({ top: 0, behavior: "smooth" });

}

// Load website content

$("websiteTitle").textContent = websiteContent.title;

$("websiteSubtitle").textContent = websiteContent.subtitle;

$("openWorldButton").textContent = websiteContent.buttonText;

$("letterTitle").textContent = websiteContent.letterTitle;

$("letterContent").textContent = websiteContent.letter;

$("finalQuestion").textContent = websiteContent.finalQuestion.text;

$("writtenAnswer").placeholder =

  websiteContent.finalQuestion.placeholder;

$("closingNote").textContent = websiteContent.closingNote;

$("recipient").textContent = websiteContent.recipient;

// Welcome button

$("openWorldButton").addEventListener("click", () => {

  showPage("envelopePage");

});

// Envelope animation

function openEnvelope() {

  const envelope = $("envelope");

  if (envelope.classList.contains("open")) return;

  envelope.classList.add("open");

  setTimeout(() => {

    showPage("letterPage");

  }, 850);

}

$("envelope").addEventListener("click", openEnvelope);

$("envelope").addEventListener("keydown", event => {

  if (event.key === "Enter" || event.key === " ") {

    event.preventDefault();

    openEnvelope();

  }

});

// Continue to questions

$("continueButton").addEventListener("click", () => {

  showPage("questionsPage");

});

// Generate all questions

const questionsContainer = $("questionsContainer");

websiteContent.questions.forEach(question => {

  const card = document.createElement("div");

  card.className = "card";

  const number = document.createElement("p");

  number.className = "question-number";

  number.textContent = `QUESTION ${question.id}`;

  const text = document.createElement("p");

  text.className = "question-text";

  text.textContent = question.text;

  const buttons = document.createElement("div");

  buttons.className = "answer-buttons";

  question.options.forEach(option => {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "answer-button";

    button.textContent = option;

    button.addEventListener("click", () => {

      answers[question.id] = option;

      buttons.querySelectorAll("button").forEach(item => {

        item.classList.remove("selected");

        item.setAttribute("aria-pressed", "false");

      });

      button.classList.add("selected");

      button.setAttribute("aria-pressed", "true");

    });

    button.setAttribute("aria-pressed", "false");

    buttons.appendChild(button);

  });

  card.append(number, text, buttons);

  questionsContainer.appendChild(card);

});

// Submit answers

$("submitAnswers").addEventListener("click", async () => {

  if (isSubmitting) return;

  const message = $("submitMessage");

  const writtenAnswer = $("writtenAnswer").value.trim();

  // Check all seven questions

  const allAnswered = websiteContent.questions.every(question =>

    Boolean(answers[question.id])

  );

  if (!allAnswered) {

    message.textContent = "Please answer all seven questions first ♡";

    return;

  }

  if (!writtenAnswer) {

    message.textContent = "Please write your final answer ♡";

    $("writtenAnswer").focus();

    return;

  }

  // Database configuration will be added in the next step

  const SUPAconst SUPABASE_URL = "https://pqztjhewmcaibawwadht.supabase.co";

const SUPABASE_ANON_KEY = "YOUR_PUBLISHABLE_KEY";

  if (

    const SUPABASE_URL = "https://pqztjhewmcaibawwadht.supabase.co";

const SUPABASE_ANON_KEY = "YOUR_PUBLISHABLE_KEY";

  ) {

    message.textContent =

      "The database is not connected yet. Your answers have NOT been saved. Please try again later ♡";

    return;

  }

  isSubmitting = true;

  const submitButton = $("submitAnswers");

  submitButton.disabled = true;

  submitButton.textContent = "Submitting...";

  try {

    const { createClient } = await import(

      "https://esm.sh/@supabase/supabase-js@2"

    );

    const supabase = createClient(

      SUPABASE_URL,

      SUPABASE_ANON_KEY

    );

    const { error } = await supabase

      .from("responses")

      .insert({

        answers: answers,

        written_answer: writtenAnswer

      });

    if (error) throw error;

    message.textContent = "Your answers have been submitted ♡";

    showPage("closingPage");

  } catch (error) {

    console.error("Submission error:", error);

    message.textContent =

      "Something went wrong. Your answers were not saved. Please try again.";

  } finally {

    isSubmitting = false;

    submitButton.disabled = false;

    submitButton.textContent = websiteContent.submitButton;

  }

});