import { SolarInstallationDetail } from '../models/SolarInstallationDetail.js';
import { SolarEnergyMonitoringRecord } from '../models/SolarEnergyMonitoringRecord.js';

export async function generateSimulatedMonitoringForInstallation(installation) {
  const existing = await SolarEnergyMonitoringRecord.countDocuments({
    installationId: installation._id
  });
  if (existing > 0) return;

  const capacity = installation.panelCapacityKw || 3.0;
  const now = Date.now();
  const records = [];

  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const kwh = Number((capacity * (3.6 + ((i * 5) % 4) * 0.35)).toFixed(2));
    records.push({
      installationId: installation._id,
      farmerUserId: installation.farmerUserId,
      recordDate: d,
      periodType: 'daily',
      label,
      energyGeneratedKwh: kwh,
      estimatedSavingsInr: Math.round(kwh * 7.5),
      co2SavedKg: Number((kwh * 0.82).toFixed(1)),
      peakPowerKw: Number((capacity * 0.86).toFixed(2)),
      sunlightHours: Number((5.8 + (i % 4) * 0.4).toFixed(1)),
      efficiencyPercent: 83 + (i % 5),
      dataSource: 'simulated_prototype'
    });
  }

  const monthNames = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let m = 0; m < monthNames.length; m++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - m));
    const kwh = Number((capacity * (105 + m * 6)).toFixed(1));
    records.push({
      installationId: installation._id,
      farmerUserId: installation.farmerUserId,
      recordDate: d,
      periodType: 'monthly',
      label: monthNames[m],
      energyGeneratedKwh: kwh,
      estimatedSavingsInr: Math.round(kwh * 7.5),
      co2SavedKg: Number((kwh * 0.82).toFixed(1)),
      peakPowerKw: Number((capacity * 0.92).toFixed(2)),
      sunlightHours: 185,
      efficiencyPercent: 85,
      dataSource: 'simulated_prototype'
    });
  }

  await SolarEnergyMonitoringRecord.insertMany(records);
}

export async function getFarmerMonitoring(req, res) {
  try {
    const installations = await SolarInstallationDetail.find({
      farmerUserId: req.user._id
    }).sort({ createdAt: -1 });

    if (!installations.length) {
      return res.json({
        installations: [],
        activeInstallation: null,
        dailyRecords: [],
        monthlyRecords: [],
        summary: {
          totalCapacityKw: 0,
          dailyEnergyKwh: 0,
          monthlyEnergyKwh: 0,
          totalEnergyKwh: 0,
          estimatedSavingsInr: 0,
          totalCo2SavedKg: 0
        },
        prototypeNotice:
          'Simulated solar telemetry for prototype demonstration. Backend supports real IoT inverter ingestion via /api/monitoring/ingest.'
      });
    }

    const requestedId = req.query.installationId;
    const activeInstallation =
      installations.find((i) => i._id.toString() === requestedId) ||
      installations.find((i) => i.installationStatus === 'Completed & Active') ||
      installations[0];

    const [dailyRecords, monthlyRecords] = await Promise.all([
      SolarEnergyMonitoringRecord.find({
        installationId: activeInstallation._id,
        periodType: 'daily'
      })
        .sort({ recordDate: 1 })
        .limit(30),
      SolarEnergyMonitoringRecord.find({
        installationId: activeInstallation._id,
        periodType: 'monthly'
      })
        .sort({ recordDate: 1 })
        .limit(12)
    ]);

    const latestDaily = dailyRecords.length ? dailyRecords[dailyRecords.length - 1] : null;
    const latestMonthly = monthlyRecords.length ? monthlyRecords[monthlyRecords.length - 1] : null;
    const totalEnergyKwh = monthlyRecords.length
      ? Number(monthlyRecords.reduce((acc, r) => acc + r.energyGeneratedKwh, 0).toFixed(1))
      : Number(dailyRecords.reduce((acc, r) => acc + r.energyGeneratedKwh, 0).toFixed(1));
    const estimatedSavingsInr = monthlyRecords.length
      ? monthlyRecords.reduce((acc, r) => acc + r.estimatedSavingsInr, 0)
      : dailyRecords.reduce((acc, r) => acc + r.estimatedSavingsInr, 0);
    const totalCo2SavedKg = Number((totalEnergyKwh * 0.82).toFixed(1));

    return res.json({
      installations,
      activeInstallation,
      dailyRecords,
      monthlyRecords,
      summary: {
        totalCapacityKw: activeInstallation.panelCapacityKw,
        dailyEnergyKwh: latestDaily ? latestDaily.energyGeneratedKwh : 0,
        monthlyEnergyKwh: latestMonthly ? latestMonthly.energyGeneratedKwh : 0,
        totalEnergyKwh,
        estimatedSavingsInr,
        totalCo2SavedKg
      },
      prototypeNotice:
        'Simulated solar generation metrics shown for prototype demonstration. Structure supports real IoT solar inverters & telemetry APIs.'
    });
  } catch (err) {
    console.error('Monitoring error:', err);
    return res.status(500).json({ message: 'Failed to load solar monitoring data.' });
  }
}

/**
 * IoT-ready ingestion endpoint for future real solar inverters / telemetry gateways.
 */
export async function ingestSensorTelemetry(req, res) {
  try {
    const {
      iotDeviceId,
      energyGeneratedKwh,
      peakPowerKw,
      sunlightHours,
      efficiencyPercent
    } = req.body;

    if (!iotDeviceId || energyGeneratedKwh === undefined) {
      return res.status(400).json({ message: 'iotDeviceId and energyGeneratedKwh are required.' });
    }

    const installation = await SolarInstallationDetail.findOne({ iotDeviceId });
    if (!installation) {
      return res.status(404).json({ message: 'No solar installation paired with this IoT Device ID.' });
    }

    const now = new Date();
    const record = await SolarEnergyMonitoringRecord.create({
      installationId: installation._id,
      farmerUserId: installation.farmerUserId,
      recordDate: now,
      periodType: 'daily',
      label: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      energyGeneratedKwh: Number(energyGeneratedKwh),
      estimatedSavingsInr: Math.round(Number(energyGeneratedKwh) * 7.5),
      co2SavedKg: Number((Number(energyGeneratedKwh) * 0.82).toFixed(1)),
      peakPowerKw: Number(peakPowerKw) || installation.panelCapacityKw,
      sunlightHours: Number(sunlightHours) || 6,
      efficiencyPercent: Number(efficiencyPercent) || 88,
      dataSource: 'iot_sensor'
    });

    installation.isSimulatedData = false;
    await installation.save();

    return res.status(201).json({ message: 'IoT telemetry recorded.', record });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to ingest telemetry data.' });
  }
}
