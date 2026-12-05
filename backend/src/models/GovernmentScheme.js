import mongoose from 'mongoose';

const governmentSchemeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortTitle: { type: String, required: true, trim: true },
    level: { type: String, enum: ['Central', 'State'], required: true },
    ministryOrAgency: { type: String, required: true, trim: true },
    stateName: { type: String, default: 'All India', trim: true },
    category: {
      type: String,
      enum: [
        'Solar Irrigation Pump',
        'Rooftop Solar',
        'Agricultural Solar Plant',
        'State Solar Subsidy'
      ],
      required: true
    },
    description: { type: String, required: true },
    eligibilityCriteria: [{ type: String }],
    requiredDocuments: [{ type: String }],
    subsidyInfo: { type: String, required: true },
    benefits: [{ type: String }],
    applicationProcedure: [{ type: String }],
    officialWebsiteUrl: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true, collection: 'government_schemes' }
);

export const GovernmentScheme = mongoose.model('GovernmentScheme', governmentSchemeSchema);
