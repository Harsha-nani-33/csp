import mongoose from 'mongoose';

const farmerProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    state: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    village: { type: String, required: true, trim: true },
    address: { type: String, trim: true, default: '' },
    aadhaarMasked: { type: String, required: true },
    aadhaarLast4: { type: String, required: true },
    aadhaarHash: { type: String, required: true, select: false },
    farmerCategory: {
      type: String,
      required: true,
      enum: [
        'Marginal Farmer (< 1 Hectare)',
        'Small Farmer (1 - 2 Hectare)',
        'Medium Farmer (2 - 4 Hectare)',
        'Large Farmer (> 4 Hectare)',
        'Tenant / Sharecropper',
        'Farmer Producer Organization (FPO)'
      ]
    },
    landOwnershipDetails: { type: String, required: true, trim: true },
    totalLandAcres: { type: Number, min: 0, default: 2 }
  },
  { timestamps: true, collection: 'farmer_profiles' }
);

export const FarmerProfile = mongoose.model('FarmerProfile', farmerProfileSchema);
