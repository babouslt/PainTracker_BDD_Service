import MedicalAnalysis from "../models/medicalAnalysis.model";

export const getMedicalHistoryByUserId = async (req, res) => {
  const { userId } = req.params;
  try {
    const analyses = await MedicalAnalysis.find({ userId }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, data: { analyses } });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Erreur lors de la récupération de l'historique médical",
        error: error.message,
      });
  }
};
