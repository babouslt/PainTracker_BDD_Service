import { User, IUser } from "../models/user.model";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

async function getAllUsers(): Promise<IUser[]> {
  try {
    const users = await User.find().exec();
    return users;
  } catch (error: any) {
    throw new Error(
      "Error while getting all users: " + (error as Error).message
    );
  }
}

async function getUserById(id: string): Promise<IUser> {
  try {
    const userId = new mongoose.Types.ObjectId(id);

    const user = await User.findById(userId).exec();
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  } catch (error: any) {
    throw new Error(
      "Error while getting user by id: " + (error as Error).message
    );
  }
}

async function updateUserById(
  id: string,
  userData: Partial<IUser>
): Promise<IUser> {
  try {
    const user = await User.findById(id).exec();
    if (!user) {
      throw new Error("User not found");
    }
    const updatedUser = await User.findByIdAndUpdate(id, userData, {
      new: true,
    }).exec();
    if (!updatedUser) {
      throw new Error("Error while updating user");
    }
    return updatedUser;
  } catch (error: any) {
    throw new Error(
      "Error while updating user by id: " + (error as Error).message
    );
  }
}

async function updatePassword(
  id: string,
  currentPassword: string,
  newPassword: string
): Promise<IUser> {
  try {
    const user = await User.findById(id).exec();
    if (!user) {
      throw new Error("User not found");
    }

    // Vérifier l'ancien mot de passe
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isCurrentPasswordValid) {
      throw new Error("Current password is incorrect");
    }

    // Hasher le nouveau mot de passe
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Mettre à jour le mot de passe
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { password: hashedNewPassword },
      { new: true }
    ).exec();

    if (!updatedUser) {
      throw new Error("Error while updating password");
    }

    return updatedUser;
  } catch (error: any) {
    throw new Error(
      "Error while updating password: " + (error as Error).message
    );
  }
}

async function deleteUserById(id: string): Promise<IUser> {
  try {
    const user = await User.findById(id).exec();
    if (!user) {
      throw new Error("User not found");
    }
    await User.findByIdAndDelete(id).exec();
    return user;
  } catch (error: any) {
    throw new Error(
      "Error while deleting user by id: " + (error as Error).message
    );
  }
}

async function decrementAiUsage(id: string): Promise<IUser> {
  try {
    const user = await User.findById(id).exec();
    if (!user) {
      throw new Error("User not found");
    }

    if (user.isPremium) {
      return user;
    }

    if (user.aiUsageCount <= 0) {
      throw new Error("No AI credits remaining");
    }
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $inc: { aiUsageCount: -1 } },
      { new: true }
    ).exec();

    if (!updatedUser) {
      throw new Error("Error while updating AI usage count");
    }

    return updatedUser;
  } catch (error: any) {
    throw new Error(
      "Error while decrementing AI usage: " + (error as Error).message
    );
  }
}

export {
  getAllUsers,
  getUserById,
  updateUserById,
  updatePassword,
  deleteUserById,
  decrementAiUsage,
};
