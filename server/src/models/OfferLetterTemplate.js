import mongoose from 'mongoose';

const offerLetterTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Template name is required.'],
      unique: true,
      trim: true,
    },
    // The body will store the HTML content of the offer letter template
    body: {
      type: String,
      required: [true, 'Template body is required.'],
    },
    createdBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'Employee',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const OfferLetterTemplate = mongoose.model('OfferLetterTemplate', offerLetterTemplateSchema);

export default OfferLetterTemplate;
