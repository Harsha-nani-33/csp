import mongoose from 'mongoose';

const solarInstallationDetailSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SolarSchemeApplication',
      required: true,
      unique: true
    },
    applicationRef: { type: String, required: true, index: true },
    farmerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    schemeName: { type: String, required: true },
    systemType: { type: String, required: true },
    panelCapacityKw: { type: Number, default: 3.0 },
    pumpCapacityHp: { type: Number, default: 0 },
    installationStatus: {
      type: String,
      enum: [
        'Pending Approval',
        'Site Survey Scheduled',
        'Installation Scheduled',
        'Installation In Progress',
        'Completed & Active'
      ],
      default: 'Pending Approval'
    },
    completionPercentage: { type: Number, min: 0, max: 100, default: 10 },
    scheduledDate: { type: Date },
    completedDate: { type: Date },
    installerAgency: { type: String, default: 'State Nodal Empanelled Solar Vendor' },
    inverterModel: { type: String, default: 'Smart Hybrid Solar Inverter 5kVA' },
    iotDeviceId: { type: String, default: '' },
    maintenanceStatus: {
      type: String,
      enum: ['Optimal Performance', 'Panel Cleaning Recommended', 'Scheduled Inspection', 'Pending Commissioning'],
      default: 'Pending Commissioning'
    },
    lastMaintenanceDate: { type: Date },
    nextMaintenanceDate: { type: Date },
    isSimulatedData: { type: Boolean, default: true }
  },
  { timestamps: true, collection: 'solar_installation_details' }
);

export const SolarInstallationDetail = mongoose.model(
  'SolarInstallationDetail',
  solarInstallationDetailSchema
);
