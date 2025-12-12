require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

// Jitsi domain
const JITSI_DOMAIN = "https://blacksacademy.online";

// JWT config from .env
const JWT_APP_ID = process.env.JWT_APP_ID;
const JWT_SECRET = process.env.JWT_APP_SECRET;

// API to create permanent meeting links (moderator + guest)
app.post("/create-meeting", (req, res) => {
  const { roomName, moderatorName, guestName } = req.body;

  const finalRoom = roomName || "class-" + uuidv4();

  // Moderator JWT
  const moderatorToken = jwt.sign(
    {
      aud: "jitsi",
      iss: JWT_APP_ID,
      sub: JITSI_DOMAIN.replace("https://", ""),
      room: finalRoom,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
      moderator: true,
      context: {
        user: {
          name: moderatorName || "Tutor",
        },
      },
    },
    JWT_SECRET
  );

  // Guest JWT
  const guestToken = jwt.sign(
    {
      aud: "jitsi",
      iss: JWT_APP_ID,
      sub: JITSI_DOMAIN.replace("https://", ""),
      room: finalRoom,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
      moderator: false,
      context: {
        user: {
          name: guestName || "Student",
        },
      },
    },
    JWT_SECRET
  );

  const moderatorURL = `${JITSI_DOMAIN}/${finalRoom}?jwt=${moderatorToken}`;
  const guestURL = `${JITSI_DOMAIN}/${finalRoom}?jwt=${guestToken}`;

  return res.json({
    success: true,
    room: finalRoom,
    moderatorURL,
    guestURL,
  });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
