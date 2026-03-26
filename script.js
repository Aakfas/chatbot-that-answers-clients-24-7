const HOTEL = {
  name: "Stay Hotel",
  city: "Agadir",
  price: "400 MAD per night",
  services: ["WiFi", "breakfast", "swimming pool"],
};

const BOOKING_LINE = "Would you like to book a room?";

const chatMessages = document.getElementById("chatBody");
const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const quickActions = document.querySelectorAll(".quick-btn");
const bookingState = {
  step: "idle",
  guestName: "",
};

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  handleGuestMessage(messageInput.value);
});

quickActions.forEach((button) => {
  button.addEventListener("click", () => {
    handleGuestMessage(button.dataset.prompt || "");
  });
});

function handleGuestMessage(rawMessage) {
  const message = rawMessage.trim();

  if (!message) {
    return;
  }

  appendMessage(message, "user");
  messageInput.value = "";

  const reply = createReply(message);
  window.setTimeout(() => {
    appendMessage(reply, "bot");
  }, 180);
}

function appendMessage(text, sender) {
  const article = document.createElement("article");
  const paragraph = document.createElement("p");

  article.className = `message ${sender}`;
  paragraph.textContent = text;
  article.appendChild(paragraph);
  chatMessages.appendChild(article);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function createReply(input) {
  const normalized = input.toLowerCase();

  if (bookingState.step === "awaiting_name") {
    bookingState.guestName = input.trim();
    bookingState.step = "awaiting_dates";
    return closeReply("Thank you. Please share your check-in and check-out dates.", false);
  }

  if (bookingState.step === "awaiting_dates") {
    if (!looksLikeDates(normalized)) {
      return closeReply("Please share your check-in and check-out dates.", false);
    }

    const guestName = bookingState.guestName || "Guest";
    bookingState.step = "idle";
    bookingState.guestName = "";
    return closeReply(`Thank you, ${guestName}. Your booking request for ${input.trim()} has been noted.`, false);
  }

  if (asksForPrice(normalized)) {
    return closeReply(`A room is ${HOTEL.price}. I can also help you start a booking.`);
  }

  if (asksForServices(normalized)) {
    return closeReply(`We have ${joinServices(HOTEL.services)}.`);
  }

  if (asksForLocation(normalized)) {
    return closeReply(`We are in ${HOTEL.city}.`);
  }

  if (asksForHotelName(normalized)) {
    return closeReply(`Our hotel is ${HOTEL.name}.`);
  }

  if (greets(normalized)) {
    return closeReply(`Welcome to ${HOTEL.name} in ${HOTEL.city}. How can I help you today?`);
  }

  if (hasBookingIntent(normalized)) {
    bookingState.step = "awaiting_name";
    bookingState.guestName = "";
    return closeReply("Great! May I have your name?", false);
  }

  return closeReply("I'm here to help with hotel bookings and information.");
}

function hasBookingIntent(text) {
  return [
    "book",
    "booking",
    "reserve",
    "reservation",
    "want to stay",
    "want to book",
    "need a room",
  ].some((word) => text.includes(word));
}

function asksForPrice(text) {
  return ["price", "cost", "rate", "how much", "per night", "mad"].some((word) => text.includes(word));
}

function asksForServices(text) {
  return ["service", "services", "wifi", "breakfast", "pool", "swimming"].some((word) => text.includes(word));
}

function asksForLocation(text) {
  return [
    "location",
    "address",
    "where are you",
    "where is the hotel",
    "located",
    "agadir",
  ].some((word) => text.includes(word));
}

function asksForHotelName(text) {
  return ["hotel name", "name of hotel", "your name"].some((word) => text.includes(word));
}

function looksLikeDates(text) {
  return /\d/.test(text) || text.includes("check-in") || text.includes("check-out") || text.includes("night");
}

function greets(text) {
  return ["hello", "hi", "good morning", "good evening", "hey"].some((word) => text.includes(word));
}

function joinServices(services) {
  if (services.length === 1) {
    return services[0];
  }

  return `${services.slice(0, -1).join(", ")}, and ${services.at(-1)}`;
}

function closeReply(baseText, includeBookingLine = true) {
  const text = sanitizeSentence(baseText);
  return includeBookingLine ? `${text} ${BOOKING_LINE}` : text;
}

function sanitizeSentence(text) {
  const trimmed = text.trim();

  if (!trimmed.endsWith(".") && !trimmed.endsWith("?") && !trimmed.endsWith("!")) {
    return `${trimmed}.`;
  }

  return trimmed;
}
