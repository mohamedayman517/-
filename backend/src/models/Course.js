const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  _id: { 
    type: mongoose.Schema.Types.ObjectId,
    auto: true,
    required: true 
  },
  title: { 
    type: String, 
    required: [true, 'عنوان الدورة مطلوب'],
    trim: true
  },
  description: { 
    type: String,
    trim: true
  },
  content: [{ 
    type: String,
    trim: true
  }],
  imageUrl: { 
    type: String, 
    default: '',
    trim: true
  },
  level: { 
    type: String, 
    enum: {
      values: ['مبتدئ', 'متوسط', 'متقدم'],
      message: 'المستوى يجب أن يكون: مبتدئ، متوسط، أو متقدم'
    }, 
    default: 'مبتدئ' 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  students: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

module.exports = mongoose.model('Course', courseSchema);
