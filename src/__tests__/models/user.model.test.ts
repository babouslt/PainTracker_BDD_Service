import mongoose from "mongoose";
import { User, Gender } from "../../models/user.model";

describe("User Model Test", () => {
  describe("User Schema Validation", () => {
    it("should create a valid user with required fields", async () => {
      const validUser = new User({
        email: "test@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        age: "25",
        gender: Gender.Male,
        height: "175",
        weight: "70",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      const savedUser = await validUser.save();
      expect(savedUser._id).toBeDefined();
      expect(savedUser.email).toBe(validUser.email);
      expect(savedUser.isAdmin).toBe(false);
      expect(savedUser.isPremium).toBe(false);
      expect(savedUser.aiUsageCount).toBe(3);
    });

    it("should create a user with minimal required fields", async () => {
      const minimalUser = new User({
        email: "minimal@example.com",
        password: "password123",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      const savedUser = await minimalUser.save();
      expect(savedUser._id).toBeDefined();
      expect(savedUser.email).toBe(minimalUser.email);
      expect(savedUser.isAdmin).toBe(false);
      expect(savedUser.isPremium).toBe(false);
      expect(savedUser.aiUsageCount).toBe(3);
    });

    it("should fail to create user without required fields", async () => {
      const userWithoutRequired = new User({});

      let err: any;
      try {
        await userWithoutRequired.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    });

    it("should fail to create user without email", async () => {
      const userWithoutEmail = new User({
        password: "password123",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      let err: any;
      try {
        await userWithoutEmail.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    });

    it("should fail to create user without password", async () => {
      const userWithoutPassword = new User({
        email: "test@example.com",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      let err: any;
      try {
        await userWithoutPassword.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    });

    it("should set default values correctly", async () => {
      const userWithDefaults = new User({
        email: "defaults@example.com",
        password: "password123",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      const savedUser = await userWithDefaults.save();
      expect(savedUser.isAdmin).toBe(false);
      expect(savedUser.isPremium).toBe(false);
      expect(savedUser.aiUsageCount).toBe(3);
      expect(savedUser.createdAt).toBeDefined();
      expect(savedUser.updatedAt).toBeDefined();
    });

    it("should handle gender enum values correctly", async () => {
      const maleUser = new User({
        email: "male@example.com",
        password: "password123",
        gender: Gender.Male,
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      const femaleUser = new User({
        email: "female@example.com",
        password: "password123",
        gender: Gender.Female,
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      const otherUser = new User({
        email: "other@example.com",
        password: "password123",
        gender: Gender.Other,
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      await expect(maleUser.save()).resolves.toBeDefined();
      await expect(femaleUser.save()).resolves.toBeDefined();
      await expect(otherUser.save()).resolves.toBeDefined();
    });

    it("should fail with invalid gender value", async () => {
      const userWithInvalidGender = new User({
        email: "invalid@example.com",
        password: "password123",
        gender: "invalid",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      let err: any;
      try {
        await userWithInvalidGender.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
    });

    it("should handle premium user correctly", async () => {
      const premiumUser = new User({
        email: "premium@example.com",
        password: "password123",
        isAdmin: false,
        isPremium: true,
        aiUsageCount: 3,
        stripeSubscriptionId: "sub_123456",
      });

      const savedUser = await premiumUser.save();
      expect(savedUser.isPremium).toBe(true);
      expect(savedUser.stripeSubscriptionId).toBe("sub_123456");
    });

    it("should handle admin user correctly", async () => {
      const adminUser = new User({
        email: "admin@example.com",
        password: "password123",
        isAdmin: true,
        isPremium: false,
        aiUsageCount: 3,
      });

      const savedUser = await adminUser.save();
      expect(savedUser.isAdmin).toBe(true);
    });
  });

  describe("User Indexes", () => {
    it("should have unique email index", async () => {
      const user1 = new User({
        email: "unique@example.com",
        password: "password123",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      const user2 = new User({
        email: "unique@example.com",
        password: "password123",
        isAdmin: false,
        isPremium: false,
        aiUsageCount: 3,
      });

      await user1.save();

      let err: any;
      try {
        await user2.save();
      } catch (error) {
        err = error;
      }
      expect(err).toBeDefined();
      expect(err.code).toBe(11000); // Duplicate key error
    });
  });
});
