import { User } from '../models/User.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { SolarSchemeApplication } from '../models/SolarSchemeApplication.js';
import { UploadedDocument } from '../models/UploadedDocument.js';
import { ApplicationStatusHistory } from '../models/ApplicationStatusHistory.js';
import { Notification } from '../models/Notification.js';
import { SolarInstallationDetail } from '../models/SolarInstallationDetail.js';
import { GovernmentScheme } from '../models/GovernmentScheme.js';
import { Announcement, ContactInquiry } from '../models/Announcement.js';
import { generateSimulatedMonitoringForInstallation } from './monitoringController.js';

const STATUS_TO_STAGE = {
  Submitted: { stageIndex: 1, stageTitle: 'Application Submitted' },
  'Document Verification': { stageIndex: 2, stageTitle: 'Document Verification' },
  'Documents Requested': { stageIndex: 2, stageTitle: 'Document Verification' },
  'Under Review': { stageIndex: 3, stageTitle: 'Application Under Review' },
  Approved: { stageIndex: 4, stageTitle: 'Application Approved / Rejected' },
  Rejected: { stageIndex: 4, stageTitle: 'Application Approved / Rejected' },
  'Installation Scheduled': { stageIndex: 5, stageTitle: 'Solar Installation Scheduled' },
  'Installation Completed': { stageIndex: 6, stageTitle: 'Solar Panel Installation Completed' }
};

export async function getAdminStats(_req, res) {
  try {
    const [
      totalFarmers,
      applications,
      installations,
      totalSchemes,
      openInquiries
    ] = await Promise.all([
      User.countDocuments({ role: 'farmer' }),
      SolarSchemeApplication.find().lean(),
      SolarInstallationDetail.find().lean(),
      GovernmentScheme.countDocuments({ isActive: true }),
      ContactInquiry.countDocuments({ status: 'Open' })
    ]);

    const statusCounts = {
      total: applications.length,
      submitted: applications.filter((a) => a.status === 'Submitted').length,
      verification: applications.filter((a) =>
        ['Document Verification', 'Documents Requested'].includes(a.status)
      ).length,
      underReview: applications.filter((a) => a.status === 'Under Review').length,
      approved: applications.filter((a) => a.status === 'Approved').length,
      rejected: applications.filter((a) => a.status === 'Rejected').length,
      scheduled: applications.filter((a) => a.status === 'Installation Scheduled').length,
      completed: applications.filter((a) => a.status === 'Installation Completed').length
    };

    const totalInstalledCapacityKw = installations
      .filter((i) => i.installationStatus === 'Completed & Active')
      .reduce((sum, i) => sum + (i.panelCapacityKw || 0), 0);

    const byDistrictMap = {};
    for (const app of applications) {
      const dist = app.personalInfo?.district || 'Other';
      byDistrictMap[dist] = (byDistrictMap[dist] || 0) + 1;
    }
    const districtChart = Object.entries(byDistrictMap).map(([district, count]) => ({
      district,
      applications: count
    }));

    const statusChart = [
      { name: 'Submitted', value: statusCounts.submitted },
      { name: 'Verification', value: statusCounts.verification },
      { name: 'Under Review', value: statusCounts.underReview },
      { name: 'Approved', value: statusCounts.approved },
      { name: 'Scheduled', value: statusCounts.scheduled },
      { name: 'Completed', value: statusCounts.completed },
      { name: 'Rejected', value: statusCounts.rejected }
    ];

    return res.json({
      stats: {
        totalFarmers,
        totalSchemes,
        openInquiries,
        totalInstalledCapacityKw: Number(totalInstalledCapacityKw.toFixed(1)),
        ...statusCounts
      },
      districtChart,
      statusChart
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load admin statistics.' });
  }
}

export async function listFarmers(_req, res) {
  try {
    const farmers = await User.find({ role: 'farmer' })
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .lean();

    const profiles = await FarmerProfile.find().lean();
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    const appCounts = await SolarSchemeApplication.aggregate([
      { $group: { _id: '$farmerUserId', count: { $sum: 1 } } }
    ]);
    const countMap = new Map(appCounts.map((c) => [c._id.toString(), c.count]));

    const result = farmers.map((f) => ({
      ...f,
      profile: profileMap.get(f._id.toString()) || null,
      applicationCount: countMap.get(f._id.toString()) || 0
    }));

    return res.json({ farmers: result });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load registered farmers.' });
  }
}

export async function listAllApplications(req, res) {
  try {
    const { search, status, scheme } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (scheme && scheme !== 'All') {
      filter.schemeName = scheme;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { applicationId: regex },
        { 'personalInfo.farmerName': regex },
        { 'personalInfo.district': regex },
        { 'personalInfo.village': regex },
        { 'personalInfo.state': regex }
      ];
    }

    const applications = await SolarSchemeApplication.find(filter)
      .sort({ lastUpdatedAt: -1 })
      .lean();

    const installations = await SolarInstallationDetail.find().lean();
    const instMap = new Map(installations.map((i) => [i.applicationId.toString(), i]));

    const enriched = applications.map((app) => ({
      ...app,
      installation: instMap.get(app._id.toString()) || null
    }));

    return res.json({ applications: enriched });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to search applications.' });
  }
}

export async function updateApplicationStatus(req, res) {
  try {
    const { id } = req.params;
    const {
      status,
      verificationRemarks,
      rejectionReason,
      requestedDocuments,
      expectedNextStep,
      scheduledInstallationDate
    } = req.body;

    const application = await SolarSchemeApplication.findById(id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const stageMeta = STATUS_TO_STAGE[status];
    if (!stageMeta) {
      return res.status(400).json({ message: 'Invalid application status value.' });
    }

    const now = new Date();
    application.status = status;
    application.stageIndex = stageMeta.stageIndex;
    application.reviewedBy = req.user._id;
    application.lastUpdatedAt = now;

    if (verificationRemarks !== undefined) {
      application.verificationRemarks = verificationRemarks.trim();
    }
    if (rejectionReason !== undefined) {
      application.rejectionReason = rejectionReason.trim();
    }
    if (Array.isArray(requestedDocuments)) {
      application.requestedDocuments = requestedDocuments;
    }
    if (expectedNextStep !== undefined) {
      application.expectedNextStep = expectedNextStep.trim();
    }
    if (scheduledInstallationDate) {
      application.scheduledInstallationDate = new Date(scheduledInstallationDate);
    }

    await application.save();

    // Append immutable status history record
    await ApplicationStatusHistory.create({
      applicationId: application._id,
      applicationRef: application.applicationId,
      stageNumber: stageMeta.stageIndex,
      stageTitle: stageMeta.stageTitle,
      status,
      remarks:
        status === 'Rejected' && rejectionReason
          ? `Rejected: ${rejectionReason}`
          : verificationRemarks || `Status updated to ${status}`,
      expectedNextStep: application.expectedNextStep,
      updatedBy: req.user._id,
      updatedByName: req.user.fullName,
      updatedByRole: 'admin',
      changedAt: now
    });

    // Synchronize SolarInstallationDetail progress
    const inst = await SolarInstallationDetail.findOne({ applicationId: application._id });
    if (inst) {
      if (status === 'Document Verification') {
        inst.completionPercentage = 25;
      } else if (status === 'Under Review') {
        inst.completionPercentage = 40;
        inst.installationStatus = 'Site Survey Scheduled';
      } else if (status === 'Approved') {
        inst.completionPercentage = 55;
        inst.installationStatus = 'Site Survey Scheduled';
      } else if (status === 'Installation Scheduled') {
        inst.completionPercentage = 75;
        inst.installationStatus = 'Installation Scheduled';
        if (scheduledInstallationDate) inst.scheduledDate = new Date(scheduledInstallationDate);
      } else if (status === 'Installation Completed') {
        inst.completionPercentage = 100;
        inst.installationStatus = 'Completed & Active';
        inst.completedDate = now;
        inst.maintenanceStatus = 'Optimal Performance';
        if (!inst.iotDeviceId) {
          inst.iotDeviceId = `IOT-SIM-${Math.floor(1000 + Math.random() * 9000)}`;
        }
        await inst.save();
        await generateSimulatedMonitoringForInstallation(inst);
      }
      await inst.save();
    }

    // Create Notification for Farmer
    let notifType = 'Document Verification Update';
    let notifTitle = `Application ${application.applicationId}: ${status}`;
    let notifMessage =
      verificationRemarks || `Your application status has been updated to "${status}".`;

    if (status === 'Documents Requested') {
      notifType = 'Missing Document Alert';
      notifTitle = `Additional Documents Requested (${application.applicationId})`;
      notifMessage = `Action required: ${(requestedDocuments || []).join(', ') || 'Please check remarks'}. ${verificationRemarks || ''}`;
    } else if (status === 'Approved' || status === 'Rejected') {
      notifType = 'Application Decision';
      notifTitle = `Application ${application.applicationId} ${status}`;
      notifMessage =
        status === 'Rejected'
          ? `Your application was rejected. Reason: ${rejectionReason || verificationRemarks}`
          : `Congratulations! Your solar scheme application has been approved. ${verificationRemarks || ''}`;
    } else if (status === 'Installation Scheduled' || status === 'Installation Completed') {
      notifType = 'Solar Installation Schedule';
    }

    await Notification.create({
      recipientUserId: application.farmerUserId,
      type: notifType,
      title: notifTitle,
      message: notifMessage,
      relatedApplicationRef: application.applicationId,
      isRead: false,
      createdBy: req.user._id
    });

    return res.json({ message: 'Application status updated successfully.', application });
  } catch (err) {
    console.error('Update application status error:', err);
    return res.status(500).json({ message: 'Failed to update application status.' });
  }
}

export async function verifyDocument(req, res) {
  try {
    const { docId } = req.params;
    const { verificationStatus, remarks } = req.body;
    const doc = await UploadedDocument.findByIdAndUpdate(
      docId,
      { verificationStatus, remarks: remarks || '' },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: 'Document not found.' });
    return res.json({ message: 'Document verification status updated.', document: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update document status.' });
  }
}

export async function updateInstallationProgress(req, res) {
  try {
    const { installationId } = req.params;
    const {
      installationStatus,
      completionPercentage,
      panelCapacityKw,
      pumpCapacityHp,
      scheduledDate,
      installerAgency,
      maintenanceStatus,
      iotDeviceId
    } = req.body;

    const inst = await SolarInstallationDetail.findById(installationId);
    if (!inst) return res.status(404).json({ message: 'Installation record not found.' });

    if (installationStatus) inst.installationStatus = installationStatus;
    if (completionPercentage !== undefined) inst.completionPercentage = Number(completionPercentage);
    if (panelCapacityKw !== undefined) inst.panelCapacityKw = Number(panelCapacityKw);
    if (pumpCapacityHp !== undefined) inst.pumpCapacityHp = Number(pumpCapacityHp);
    if (scheduledDate) inst.scheduledDate = new Date(scheduledDate);
    if (installerAgency) inst.installerAgency = installerAgency;
    if (maintenanceStatus) inst.maintenanceStatus = maintenanceStatus;
    if (iotDeviceId !== undefined) inst.iotDeviceId = iotDeviceId;

    if (inst.installationStatus === 'Completed & Active' || inst.completionPercentage === 100) {
      inst.installationStatus = 'Completed & Active';
      inst.completionPercentage = 100;
      inst.completedDate = inst.completedDate || new Date();
      if (inst.maintenanceStatus === 'Pending Commissioning') {
        inst.maintenanceStatus = 'Optimal Performance';
      }
      await inst.save();
      await generateSimulatedMonitoringForInstallation(inst);

      // Sync parent application to Stage 6 if not already completed
      await SolarSchemeApplication.findByIdAndUpdate(inst.applicationId, {
        status: 'Installation Completed',
        stageIndex: 6,
        lastUpdatedAt: new Date(),
        verificationRemarks: 'Solar installation completed and live monitoring activated.'
      });
    } else {
      await inst.save();
    }

    await Notification.create({
      recipientUserId: inst.farmerUserId,
      type: 'Solar Installation Schedule',
      title: `Installation Progress Updated (${inst.applicationRef})`,
      message: `Solar installation status: ${inst.installationStatus} (${inst.completionPercentage}% complete).`,
      relatedApplicationRef: inst.applicationRef,
      createdBy: req.user._id
    });

    return res.json({ message: 'Installation details updated.', installation: inst });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update solar installation.' });
  }
}

export async function createScheme(req, res) {
  try {
    const data = req.body;
    if (!data.name || !data.shortTitle || !data.level || !data.category || !data.description || !data.subsidyInfo) {
      return res.status(400).json({ message: 'Please provide all required scheme details.' });
    }

    const code =
      data.code ||
      data.shortTitle
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const scheme = await GovernmentScheme.create({
      ...data,
      code,
      publishedBy: req.user._id
    });

    // Notify all farmers about the newly published scheme
    const farmers = await User.find({ role: 'farmer' }).select('_id');
    if (farmers.length) {
      await Notification.insertMany(
        farmers.map((f) => ({
          recipientUserId: f._id,
          type: 'New Government Scheme',
          title: `New Solar Scheme Published: ${scheme.shortTitle}`,
          message: `${scheme.level} Government scheme under ${scheme.ministryOrAgency}. Check eligibility and apply online.`,
          isRead: false,
          createdBy: req.user._id
        }))
      );
    }

    return res.status(201).json({ message: 'Government solar scheme published.', scheme });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Failed to publish scheme.' });
  }
}

export async function createAnnouncement(req, res) {
  try {
    const { title, summary, category, officialLink, notifyFarmers } = req.body;
    if (!title || !summary) {
      return res.status(400).json({ message: 'Announcement title and summary are required.' });
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      summary: summary.trim(),
      category: category || 'Awareness Drive',
      officialLink: officialLink || '',
      createdBy: req.user._id
    });

    if (notifyFarmers) {
      const farmers = await User.find({ role: 'farmer' }).select('_id');
      if (farmers.length) {
        await Notification.insertMany(
          farmers.map((f) => ({
            recipientUserId: f._id,
            type: 'Government Announcement',
            title: title.trim(),
            message: summary.trim(),
            isRead: false,
            createdBy: req.user._id
          }))
        );
      }
    }

    return res.status(201).json({ message: 'Announcement published.', announcement });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to create announcement.' });
  }
}

export async function sendNotification(req, res) {
  try {
    const { recipientUserId, type, title, message, relatedApplicationRef } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Notification title and message are required.' });
    }

    if (recipientUserId === 'ALL') {
      const farmers = await User.find({ role: 'farmer' }).select('_id');
      await Notification.insertMany(
        farmers.map((f) => ({
          recipientUserId: f._id,
          type: type || 'Government Announcement',
          title: title.trim(),
          message: message.trim(),
          relatedApplicationRef: relatedApplicationRef || '',
          isRead: false,
          createdBy: req.user._id
        }))
      );
      return res.status(201).json({
        message: `Broadcast notification sent to ${farmers.length} farmers.`
      });
    }

    const notif = await Notification.create({
      recipientUserId,
      type: type || 'Government Announcement',
      title: title.trim(),
      message: message.trim(),
      relatedApplicationRef: relatedApplicationRef || '',
      isRead: false,
      createdBy: req.user._id
    });

    return res.status(201).json({ message: 'Notification sent to farmer.', notification: notif });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to send notification.' });
  }
}

export async function listContactInquiries(_req, res) {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).limit(100);
    return res.json({ inquiries });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load inquiries.' });
  }
}
