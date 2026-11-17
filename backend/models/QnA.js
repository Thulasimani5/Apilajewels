const mongoose = require('mongoose');

const QnASchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question is required'],
    trim: true
  },
  answer: {
    type: String,
    required: [true, 'Answer is required'],
    trim: true
  },
  keyword: {
    type: String,
    required: [true, 'Keyword is required'],
    trim: true,
    lowercase: true
  }
}, {
  timestamps: true
});

QnASchema.index({ keyword: 1 });
QnASchema.index({ question: 'text', keyword: 'text' });

module.exports = mongoose.model('QnA', QnASchema);

