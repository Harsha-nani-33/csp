import mongoose from 'mongoose';

const applicationStatusHistorySchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SolarSchemeApplication',
      required: true,
      index: true
    },
    applicationRef: { type: String, required: true, index: true },
    stageNumber: { type: Number, min: 1, max: 6, required: true },
    stageTitle: { type: String, required: true },
    status: { type: String, required: true },
    remarks: { type: String, default: '' },
    expectedNextStep: { type: String, default: '' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedByName: { type: String, default: 'System' },
    updatedByRole: { type: String, enum: ['farmer', 'admin', 'system'], default: 'system' },
    changedAt: { type: Date, default: Date.now }
  },
  { timestamps: true, collection: 'application_status_histories' }
);

export const ApplicationStatusHistory = mongoose.model(
  'ApplicationStatusHistory',
  applicationStatusHistorySchema
);
