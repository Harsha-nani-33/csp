import mongoose from 'mongoose';

const solarEnergyMonitoringRecordSchema = new mongoose.Schema(
  {
    installationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SolarInstallationDetail',
      required: true,
      index: true
    },
    farmerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recordDate: { type: Date, required: true, index: true },
    periodType: { type: String, enum: ['daily', 'monthly'], default: 'daily' },
    label: { type: String, required: true },
    energyGeneratedKwh: { type: Number, required: true, min: 0 },
    estimatedSavingsInr: { type: Number, required: true, min: 0 },
    co2SavedKg: { type: Number, default: 0 },
    peakPowerKw: { type: Number, default: 0 },
    sunlightHours: { type: Number, default: 6.5 },
    efficiencyPercent: { type: Number, default: 84 },
    dataSource: {
      type: String,
      enum: ['simulated_prototype', 'iot_sensor'],
      default: 'simulated_prototype'
    }
  },
  { timestamps: true, collection: 'solar_energy_monitoring_records' }
);

export const SolarEnergyMonitoringRecord = mongoose.model(
  'SolarEnergyMonitoringRecord',
  solarEnergyMonitoringRecordSchema
);
