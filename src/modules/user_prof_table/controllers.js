const userProfService = require('./services');
const logger = require('../../config/logger');

exports.getAllUserProfEntries = async (req, res) => {
  try {
    const entries = await userProfService.getAllUserProfEntries();
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch entries' });
  }
};

exports.createUserProfEntry = async (req, res) => {
  try {
    const userId = req.user.id;
    const order = await userProfService.countUserEntries(userId);
    const entryData = { ...req.body, userId, order };

    const newEntry = await userProfService.createUserProfEntry(entryData);
    res.status(201).json(newEntry);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'This professor has already been added.' });
    }
    res.status(500).json({ error: err });
  }
};

exports.getUserProfEntryById = async (req, res) => {
  try {
    const entry = await userProfService.getUserProfEntryById(req.params.id);
    if (!entry) return res.status(404).json({ error: 'Entry not found' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch entry' });
  }
};

exports.getUserProfEntriesByUserId = async (req, res) => {
  try {
    const entries = await userProfService.getUserProfEntriesByUserId(req.user.id);
    if (!entries || entries.length === 0)
      return res.status(404).json({ error: 'Entries not found' });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user entries' });
  }
};

exports.getUserProfEntriesByProfessorId = async (req, res) => {
  try {
    const entries = await userProfService.getUserProfEntriesByProfessorId(req.params.professorId);
    if (!entries || entries.length === 0)
      return res.status(404).json({ error: 'Entries not found' });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch professor entries' });
  }
};

exports.updateUserProfEntry = async (req, res) => {
  try {
    const updated = await userProfService.updateUserProfEntry(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Entry not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update entry' });
  }
};

exports.deleteUserProfEntry = async (req, res) => {
  try {
    const deleted = await userProfService.deleteUserProfEntry(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Entry not found' });
    res.json({ message: 'Entry deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete entry' });
  }
};

exports.insertBatchEntry = async (req, res) => {
  try {
    const userId = req.user.id;
    const professorIdsToInsert = req.body;
    const entries = await userProfService.getUserProfEntriesByUserId(userId);
    const existingProfIds = new Set(entries.map((entry) => entry.professorId.toString()));
    const startingOrder = entries.length;

    const newEntries = professorIdsToInsert
      .filter((profId) => !existingProfIds.has(profId.toString()))
      .map((profId, index) => ({
        userId: userId,
        professorId: profId,
        order: startingOrder + index,
      }));

    if (newEntries.length > 0) {
      const inserted = await userProfService.batchInsertUserProfEntries(newEntries);
      res.status(201).json(inserted);
    } else {
      res.status(200).json({ message: 'No new entries to insert.' });
    }
  } catch (err) {
    logger.error('Failed to insert batch entry', err);
    res.status(500).json({ error: 'Failed to insert batch entries' });
  }
};

exports.reorderUserProfEntries = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds must be an array.' });
    }

    const operations = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id, userId: userId },
        update: { $set: { order: index } },
      },
    }));

    const result = await userProfService.reorderEntries(operations);

    res.status(200).json({
      message: 'Entries reordered successfully.',
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    logger.error('Failed to reorder entries', err);
    res.status(500).json({ error: 'Failed to reorder entries.' });
  }
};
