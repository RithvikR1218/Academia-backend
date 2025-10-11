const mongoose = require('mongoose');

const UserProfSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'GoogleUser',
    required: true,
  },
  professorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Professor',
    required: true,
  },
  contacted: {
    type: Boolean,
    required: true,
    default: false,
  },
  responded: {
    type: Boolean,
    required: true,
    default: false,
  },
  order: {
    type: Number,
    required: true,
  },
});
// UserProfSchema.index({ userId: 1, order: 1 }, { unique: true });
UserProfSchema.index({ userId: 1, professorId: 1 }, { unique: true });

module.exports = mongoose.model('UserProfTable', UserProfSchema);
