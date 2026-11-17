const QnA = require('../models/QnA');

class QnAService {
  async getAll(search = '') {
    const query = search
      ? {
          $or: [
            { keyword: { $regex: search, $options: 'i' } },
            { question: { $regex: search, $options: 'i' } },
            { answer: { $regex: search, $options: 'i' } }
          ]
        }
      : {};
    return await QnA.find(query).sort({ createdAt: -1 });
  }

  async getById(id) {
    const qna = await QnA.findById(id);
    if (!qna) {
      const err = new Error('Q&A entry not found');
      err.statusCode = 404;
      throw err;
    }
    return qna;
  }

  async create(data) {
    const { question, answer, keyword } = data;
    if (!question || !answer || !keyword) {
      const err = new Error('Question, answer and keyword are required');
      err.statusCode = 400;
      throw err;
    }
    return await QnA.create({ question, answer, keyword: keyword.toLowerCase().trim() });
  }

  async update(id, data) {
    const qna = await QnA.findById(id);
    if (!qna) {
      const err = new Error('Q&A entry not found');
      err.statusCode = 404;
      throw err;
    }
    if (data.question !== undefined) qna.question = data.question;
    if (data.answer !== undefined) qna.answer = data.answer;
    if (data.keyword !== undefined) qna.keyword = data.keyword.toLowerCase().trim();
    return await qna.save();
  }

  async delete(id) {
    const qna = await QnA.findById(id);
    if (!qna) {
      const err = new Error('Q&A entry not found');
      err.statusCode = 404;
      throw err;
    }
    await qna.deleteOne();
    return true;
  }
}

module.exports = new QnAService();

