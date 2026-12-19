const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Resume = require("../models/Resume");

const notFound = () => {
  const error = new Error("Utilisateur introuvable");
  error.statusCode = 404;
  return error;
};

const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw notFound();
  return user;
};

const updateUserProfile = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) throw notFound();

  const { firstName, lastName, email, phone, profilePicture } = data;

  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  if (phone !== undefined) user.phone = phone;
  if (profilePicture !== undefined) user.profilePicture = profilePicture;

  if (email !== undefined) {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId }
    });
    if (existing) {
      const error = new Error("Cet email est déjà utilisé");
      error.statusCode = 409;
      throw error;
    }
    user.email = normalizedEmail;
  }

  // role et password ne sont jamais modifiés ici
  await user.save();
  return user;
};

const changeUserPassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw notFound();

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) {
    const error = new Error("Mot de passe actuel incorrect");
    error.statusCode = 401;
    throw error;
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
};

const deleteUserAccount = async (userId, password) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw notFound();

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    const error = new Error("Mot de passe incorrect");
    error.statusCode = 401;
    throw error;
  }

  // Cascade : on supprime d'abord les CV du compte, puis le compte
  await Resume.deleteMany({ user: userId });
  await User.findByIdAndDelete(userId);
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
  deleteUserAccount
};