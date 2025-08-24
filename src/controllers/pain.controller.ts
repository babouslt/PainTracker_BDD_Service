import PainRecord from "../models/painRecord.model";

export const createPain = async (req, res) => {
  try {
    const {
      userId,
      symptomes,
      localisation,
      cause,
      dateDebut,
      intensiteDouleur,
    } = req.body;
    const pain = await PainRecord.create({
      userId,
      symptomes,
      localisation,
      cause,
      dateDebut,
      intensiteDouleur: intensiteDouleur || 5,
    });
    res.status(201).json({ success: true, data: pain });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la création de la douleur",
      error: error.message,
    });
  }
};

export const listPainByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const pains = await PainRecord.find({ userId }).sort({ dateDebut: -1 });
    res.status(200).json({ success: true, data: pains });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des douleurs",
      error: error.message,
    });
  }
};

export const getPainDetail = async (req, res) => {
  try {
    const { painId } = req.params;
    const pain = await PainRecord.findById(painId);
    if (!pain)
      return res
        .status(404)
        .json({ success: false, message: "Douleur non trouvée" });
    res.status(200).json({ success: true, data: pain });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de la douleur",
      error: error.message,
    });
  }
};

export const addPainEvolution = async (req, res) => {
  try {
    const { painId } = req.params;
    const { note, intensite, symptomes } = req.body;
    const evolution = { date: new Date(), note, intensite, symptomes };
    const pain = await PainRecord.findByIdAndUpdate(
      painId,
      { $push: { evolutions: evolution } },
      { new: true }
    );
    if (!pain)
      return res
        .status(404)
        .json({ success: false, message: "Douleur non trouvée" });
    res.status(200).json({ success: true, data: pain });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de l'ajout de l'évolution",
      error: error.message,
    });
  }
};

export const deletePain = async (req, res) => {
  try {
    const { painId } = req.params;
    const pain = await PainRecord.findByIdAndDelete(painId);
    if (!pain)
      return res
        .status(404)
        .json({ success: false, message: "Douleur non trouvée" });
    res.status(200).json({ success: true, message: "Douleur supprimée" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de la douleur",
      error: error.message,
    });
  }
};

export const closePain = async (req, res) => {
  try {
    const { painId } = req.params;
    const pain = await PainRecord.findByIdAndUpdate(
      painId,
      {
        status: "fini",
        dateFin: new Date(),
      },
      { new: true }
    );
    if (!pain)
      return res
        .status(404)
        .json({ success: false, message: "Douleur non trouvée" });
    res.status(200).json({ success: true, data: pain });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la clôture de la douleur",
      error: error.message,
    });
  }
};

export const listPainByStatus = async (req, res) => {
  try {
    const { userId, status } = req.params;
    const pains = await PainRecord.find({ userId, status }).sort({
      dateDebut: -1,
    });
    res.status(200).json({ success: true, data: pains });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des douleurs",
      error: error.message,
    });
  }
};
