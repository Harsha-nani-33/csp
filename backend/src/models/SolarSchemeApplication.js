import mongoose from 'mongoose';

export const APPLICATION_STAGES = [
  'Application Submitted',
  'Document Verification',
  'Application Under Review',
  'Application Approved / Rejected',
  'Solar Installation Scheduled',
  'Solar Panel Installation Completed'
];

export const APPLICATION_STATUSES = [
  'Submitted',
  'Document Verification',
  'Under Review',
  'Documents Requested',
  'Approved',
  'Rejected',
  'Installation Scheduled',
  'Installation Completed'
];

const solarSchemeApplicationSchema = new mongoose.Schema(
  {
    applicationId: { type: String, required: true, unique: true, index: true },
    farmerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    schemeId: { type: mongoose.Schema.Types.ObjectId, ref: 'GovernmentScheme' },
    schemeName: { type: String, required: true, trim: true },

    personalInfo: {
      farmerName: { type: String, required: true, trim: true },
      mobile: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      district: { type: String, required: true, trim: true },
      village: { type: String, required: true, trim: true }
    },

    agriculturalInfo: {
      landOwnershipDetails: { type: String, required: true, trim: true },
      surveyNumber: { type: String, required: true, trim: true },
      totalAgriculturalLand: { type: String, required: true, trim: true },
      typeOfFarming: { type: String, required: true, trim: true },
      irrigationRequirements: { type: String, required: true, trim: true }
    },

    solarDetails: {
      systemType: {
        type: String,
        required: true,
        enum: [
          'Solar Water Pump',
          'Solar Panel Installation (Rooftop)',
          'Agricultural Solar Power Plant',
          'Hybrid Solar System'
        ]
      },
      solarWaterPumpDetails: { type: String, default: '' },
      solarPanelInstallationDetails: { type: String, default: '' },
      agriculturalSolarPowerRequirements: { type: String, required: true, trim: true },
      estimatedCapacity: { type: String, required: true, trim: true },
      installationLocation: { type: String, required: true, trim: true }
    },

    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Submitted',
      index: true
    },
    stageIndex: { type: Number, min: 1, max: 6, default: 1 },
    verificationRemarks: {
      type: String,
      default: 'Application received successfully. Queued for initial document verification.'
    },
    rejectionReason: { type: String, default: '' },
    requestedDocuments: [{ type: String }],
    expectedNextStep: {
      type: String,
      default: 'Block/District nodal officer will verify uploaded identity and land documents.'
    },
    scheduledInstallationDate: { type: Date },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date, default: Date.now },
    lastUpdatedAt: { type: Date, default: Date.now }
  },
  { timestamps: true, collection: 'solar_scheme_applications' }
);

export const SolarSchemeApplication = mongoose.model(
  'SolarSchemeApplication',
  solarSchemeApplicationSchema
);
