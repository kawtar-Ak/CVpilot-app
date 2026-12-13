const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const createToken = (userId) =>
  jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });

// On ne renvoie jamais le mot de passe
const formatUser = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  profilePicture: user.profilePicture,
  role: user.role,
  createdAt: user.createdAt
});

const registerUser = async ({ firstName, lastName, email, password, phone }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    const error = new Error("Cet email est déjà utilisé");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // Le rôle n'est jamais pris depuis la requête : il vaut "user" par défaut
  const user = await User.create({
    firstName,
    lastName,
    email: normalizedEmail,
    password: hashedPassword,
    phone: phone || ""
  });

  return { user: formatUser(user), token: createToken(user._id) };
};

const loginUser = async (email, password) => {
  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select("+password");

  // Même message dans les deux cas, pour ne pas révéler quels emails existent
  const invalid = () => {
    const error = new Error("Email ou mot de passe incorrect");
    error.statusCode = 401;
    return error;
  };

  if (!user) throw invalid();

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw invalid();

  return { user: formatUser(user), token: createToken(user._id) };
};

module.exports = { registerUser, loginUser };