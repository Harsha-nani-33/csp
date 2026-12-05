import mongoose from 'mongoose';

const uploadedDocumentSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SolarSchemeApplication',
      required: true,
      index: true
    },
    applicationRef: { type: String, required: true, index: true },
    farmerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    documentType: {
      type: String,
      required: true,
      enum: [
        'identityProof',
        'landOwnershipDocument',
        'addressProof',
        'bankPassbook',
        'farmerRegistrationCertificate',
        'additionalDocument'
      ]
    },
    label: { type: String, required: true },
    originalName: { type: String, required: true },
    storedFilename: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Reupload Required'],
      default: 'Pending'
    },
    remarks: { type: String, default: '' }
  },
  { timestamps: true, collection: 'uploaded_documents' }
);

export const UploadedDocument = mongoose.model('UploadedDocument', uploadedDocumentSchema);
