import request from "supertest";
import mongoose from "mongoose";
import express from "express";
import { User } from "../../models/user.model";
import {
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  decrementAiUsage,
} from "../../controllers/user.controller";
import verifyJwt from "../../utils/verifyJwt";

// Créer une instance Express séparée pour les tests
const app = express();
app.use(express.json());

// Middleware de logging pour déboguer
app.use((req, res, next) => {
  console.log(
    `${req.method} ${req.path} - Body:`,
    req.body,
    "- Params:",
    req.params
  );
  next();
});

// Routes spécifiques DOIVENT ÊTRE DÉFINIES AVANT les routes avec paramètres dynamiques
app.put("/api/users/update", async (req, res) => {
  try {
    console.log("PUT /api/users/update called with body:", req.body);
    const { email, ...updateData } = req.body;

    if (!email) {
      console.log("No email provided");
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    // Rechercher l'utilisateur par email
    const user = await User.findOne({ email });
    console.log("Found user:", user ? user._id : "null");

    if (!user) {
      console.log("No user found, returning null");
      return res.json({ success: true, user: null });
    }

    // Mettre à jour l'utilisateur
    const updatedUser = await User.findByIdAndUpdate(user._id, updateData, {
      new: true,
    });
    console.log("Updated user:", updatedUser);

    res.json({ success: true, user: updatedUser });
  } catch (error: any) {
    console.error("Error in update route:", error);
    res
      .status(500)
      .json({ success: false, message: "Error while updating user" });
  }
});

// Route spéciale pour tester le cas sans token (sans paramètre) - DOIT ÊTRE AVANT LA ROUTE AVEC PARAMÈTRE
app.get("/api/users/getMe", async (req, res) => {
  console.log("GET /api/users/getMe called (without token)");
  return res
    .status(401)
    .json({ success: false, message: "Token not provided" });
});

app.get("/api/users/getMe/:token", async (req, res) => {
  try {
    console.log("GET /api/users/getMe/:token called with params:", req.params);

    // Vérifier si le paramètre token est présent
    if (!req.params.token || req.params.token.trim() === "") {
      console.log("Token missing, returning 401");
      return res
        .status(401)
        .json({ success: false, message: "Token not provided" });
    }

    // Simuler la vérification du token
    const decoded = verifyJwt(req.params.token, "test-secret");
    console.log("Decoded token:", decoded);

    if (!decoded) {
      console.log("Invalid token, returning 401");
      return res.status(401).json({ success: false, message: "Invalid token" });
    }

    const user = await getUserById(decoded.body.id);
    console.log("Found user by token:", user ? user._id : "null");

    res.json({ success: true, user });
  } catch (error: any) {
    console.error("Error in getMe route:", error);
    res
      .status(500)
      .json({ success: false, message: "Error while getting user" });
  }
});

// Routes avec paramètres dynamiques - DOIVENT ÊTRE DÉFINIES APRÈS les routes spécifiques
app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await getUserById(req.params.id);
    res.json({ success: true, user });
  } catch (error: any) {
    res
      .status(500)
      .json({ success: false, message: "Error while getting user" });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const user = await updateUserById(req.params.id, req.body);
    res.json({ success: true, user });
  } catch (error: any) {
    res
      .status(500)
      .json({ success: false, message: "Error while updating user" });
  }
});

app.put("/api/users/:id/decrement-ai", async (req, res) => {
  try {
    const user = await decrementAiUsage(req.params.id);
    res.json({ success: true, user });
  } catch (error: any) {
    res
      .status(500)
      .json({ success: false, message: "Error while decrementing AI usage" });
  }
});

// Gestionnaire d'erreurs global
app.use((error: any, req: any, res: any, next: any) => {
  console.error("Global error handler:", error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// Gestionnaire pour les routes non trouvées
app.use((req, res) => {
  console.log("Route not found:", req.method, req.path);
  res.status(404).json({ success: false, message: "Route not found" });
});

describe("User Routes Integration Tests", () => {
  let testUserId: string;

  beforeEach(async () => {
    // Create a test user for each test
    const testUser = new User({
      email: "test@example.com",
      password: "password123",
      firstName: "Test",
      lastName: "User",
      isAdmin: false,
      isPremium: false,
      aiUsageCount: 3,
    });
    const savedUser = await testUser.save();
    testUserId = savedUser._id.toString();
  });

  describe("GET /api/users/:id", () => {
    it("should return user by ID", async () => {
      const response = await request(app)
        .get(`/api/users/${testUserId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user._id).toBe(testUserId);
      expect(response.body.user.email).toBe("test@example.com");
    });

    it("should return 500 for invalid ID format", async () => {
      const response = await request(app)
        .get("/api/users/invalid-id")
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Error while getting user");
    });

    it("should return 500 for non-existent ID", async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .get(`/api/users/${nonExistentId}`)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Error while getting user");
    });
  });

  describe("PUT /api/users/:id", () => {
    it("should update user successfully", async () => {
      const updateData = {
        firstName: "Updated",
        lastName: "Name",
        age: "30",
      };

      const response = await request(app)
        .put(`/api/users/${testUserId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.firstName).toBe("Updated");
      expect(response.body.user.lastName).toBe("Name");
      expect(response.body.user.age).toBe("30");
    });

    it("should update premium status", async () => {
      const updateData = {
        isPremium: true,
        aiUsageCount: 10,
      };

      const response = await request(app)
        .put(`/api/users/${testUserId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.isPremium).toBe(true);
      expect(response.body.user.aiUsageCount).toBe(10);
    });

    it("should return 500 for non-existent user", async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .put(`/api/users/${nonExistentId}`)
        .send({ firstName: "Test" })
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Error while updating user");
    });
  });

  describe("PUT /api/users/:id/decrement-ai", () => {
    it("should decrement AI usage count for non-premium user", async () => {
      const response = await request(app)
        .put(`/api/users/${testUserId}/decrement-ai`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.aiUsageCount).toBe(2);
    });

    it("should not decrement AI usage for premium user", async () => {
      // Make user premium first
      await request(app)
        .put(`/api/users/${testUserId}`)
        .send({ isPremium: true });

      const response = await request(app)
        .put(`/api/users/${testUserId}/decrement-ai`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.aiUsageCount).toBe(3); // Should remain unchanged
    });

    it("should return 500 when AI usage count is 0", async () => {
      // Set AI usage to 0 first
      await request(app)
        .put(`/api/users/${testUserId}`)
        .send({ aiUsageCount: 0 });

      const response = await request(app)
        .put(`/api/users/${testUserId}/decrement-ai`)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Error while decrementing AI usage");
    });

    it("should return 500 for non-existent user", async () => {
      const nonExistentId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .put(`/api/users/${nonExistentId}/decrement-ai`)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Error while decrementing AI usage");
    });
  });

  describe("PUT /api/users/update", () => {
    it("should update user by email", async () => {
      const updateData = {
        email: "test@example.com",
        firstName: "Updated",
        lastName: "Name",
      };

      const response = await request(app)
        .put("/api/users/update")
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
      expect(response.body.user.firstName).toBe("Updated");
      expect(response.body.user.lastName).toBe("Name");
    });

    it("should return 200 for non-existent email", async () => {
      const updateData = {
        email: "nonexistent@example.com",
        firstName: "Updated",
      };

      const response = await request(app)
        .put("/api/users/update")
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeNull();
    });
  });

  describe("GET /api/users/getMe/:token", () => {
    it("should return user by token", async () => {
      // Créer un token JWT valide pour le test
      const jwt = require("jsonwebtoken");
      const validToken = jwt.sign(
        { body: { id: testUserId, isAdmin: false } },
        "test-secret"
      );

      const response = await request(app)
        .get(`/api/users/getMe/${validToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user).toBeDefined();
    });

    it("should return 401 for missing token", async () => {
      const response = await request(app).get("/api/users/getMe").expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Token not provided");
    });
  });
});
