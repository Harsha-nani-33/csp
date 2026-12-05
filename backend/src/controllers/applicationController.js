import fs from 'fs';
import path from 'path';
import { SolarSchemeApplication } from '../models/SolarSchemeApplication.js';
import { UploadedDocument } from '../models/UploadedDocument.js';
import { ApplicationStatusHistory } from '../models/ApplicationStatusHistory.js';
import { Notification } from '../models/Notification.js';
import { SolarInstallationDetail } from '../models/SolarInstallationDetail.js';
import { GovernmentScheme } from '../models/GovernmentScheme.js';
import { generateApplicationRef } from '../utils/security.js';
import { uploadsRoot } from '../middleware/upload.js';

const DOCUMENT_LABELS = {
  identityProof: 'Identity Proof (Aadhaar / Voter ID)',
  landOwnershipDocument: 'Land Ownership Document (7/12 / Khatauni)',
  addressProof: 'Address Proof',
  bankPassbook: 'Bank Passbook Copy',
  farmerRegistrationCertificate: 'Farmer Registration Certificate',
  additionalDocument: 'Additional Requested Document'
};

export async function submitApplication(req, res) {
  try {
    const body = req.body;
    const files = req.files || {};

    // Parse JSON fields if sent as strings via FormData
    const personalInfo =
      typeof body.personalInfo === 'string' ? JSON.parse(body.personalInfo) : body.personalInfo;
    const agriculturalInfo =
      typeof body.agriculturalInfo === 'string'
        ? JSON.parse(body.agriculturalInfo)
        : body.agriculturalInfo;
    const solarDetails =
      typeof body.solarDetails === 'string' ? JSON.parse(body.solarDetails) : body.solarDetails;

    if (!personalInfo || !agriculturalInfo || !solarDetails || !body.schemeName) {
      return res.status(400).json({
        message: 'Complete personal, agricultural, solar system, and scheme information is required.'
      });
    }

    // Validate required personal fields
    const requiredPersonal = ['farmerName', 'mobile', 'email', 'address', 'state', 'district', 'village'];
    for (const key of requiredPersonal) {
      if (!personalInfo[key] || !String(personalInfo[key]).trim()) {
        return res.status(400).json({ message: `Personal information field "${key}" is required.` });
      }
    }

    // Validate required agricultural fields
    const requiredAgri = [
      'landOwnershipDetails',
      'surveyNumber',
      'totalAgriculturalLand',
      'typeOfFarming',
      'irrigationRequirements'
    ];
    for (const key of requiredAgri) {
      if (!agriculturalInfo[key] || !String(agriculturalInfo[key]).trim()) {
        return res.status(400).json({ message: `Agricultural field "${key}" is required.` });
      }
    }

    // Validate required solar fields
    const requiredSolar = [
      'systemType',
      'agriculturalSolarPowerRequirements',
      'estimatedCapacity',
      'installationLocation'
    ];
    for (const key of requiredSolar) {
      if (!solarDetails[key] || !String(solarDetails[key]).trim()) {
        return res.status(400).json({ message: `Solar installation field "${key}" is required.` });
      }
    }

    // Validate mandatory 4 documents
    const requiredDocKeys = ['identityProof', 'landOwnershipDocument', 'addressProof', 'bankPassbook'];
    for (const docKey of requiredDocKeys) {
      if (!files[docKey] || files[docKey].length === 0) {
        return res.status(400).json({
          message: `Please upload the required document: ${DOCUMENT_LABELS[docKey]}.`
        });
      }
    }

    // Generate unique application reference ID
    let applicationRef = generateApplicationRef();
    while (await SolarSchemeApplication.findOne({ applicationId: applicationRef })) {
      applicationRef = generateApplicationRef();
    }

    let schemeDoc = null;
    if (body.schemeId) {
      schemeDoc = await GovernmentScheme.findById(body.schemeId).catch(() => null);
    }

    const now = new Date();
    const application = await SolarSchemeApplication.create({
      applicationId: applicationRef,
      farmerUserId: req.user._id,
      schemeId: schemeDoc ? schemeDoc._id : undefined,
      schemeName: body.schemeName.trim(),
      personalInfo,
      agriculturalInfo,
      solarDetails,
      status: 'Submitted',
      stageIndex: 1,
      verificationRemarks:
        'Application submitted online with mandatory documents. Pending initial nodal verification.',
      expectedNextStep: 'Block/District nodal officer will verify uploaded identity, land, and bank documents.',
      submittedAt: now,
      lastUpdatedAt: now
    });

    // Save uploaded documents metadata
    const savedDocs = [];
    for (const docKey of Object.keys(files)) {
      const fileArr = files[docKey];
      if (!fileArr || !fileArr.length) continue;
      const f = fileArr[0];
      const docRecord = await UploadedDocument.create({
        applicationId: application._id,
        applicationRef,
        farmerUserId: req.user._id,
        documentType: docKey,
        label: DOCUMENT_LABELS[docKey] || docKey,
        originalName: f.originalname,
        storedFilename: f.filename,
        mimeType: f.mimetype,
        sizeBytes: f.size,
        verificationStatus: 'Pending'
      });
      savedDocs.push(docRecord);
    }

    // Initial Status History
    await ApplicationStatusHistory.create({
      applicationId: application._id,
      applicationRef,
      stageNumber: 1,
      stageTitle: 'Application Submitted',
      status: 'Submitted',
      remarks: `Application submitted under ${application.schemeName} with ${savedDocs.length} attached documents.`,
      expectedNextStep: 'Document verification by district nodal cell.',
      updatedBy: req.user._id,
      updatedByName: req.user.fullName,
      updatedByRole: 'farmer',
      changedAt: now
    });

    // Parse estimated kW / HP for installation tracking placeholder
    const capText = String(solarDetails.estimatedCapacity || '3');
    const numericMatch = capText.match(/[\d.]+/);
    const parsedCapacity = numericMatch ? parseFloat(numericMatch[0]) : 3;
    const isPump = solarDetails.systemType === 'Solar Water Pump';

    await SolarInstallationDetail.create({
      applicationId: application._id,
      applicationRef,
      farmerUserId: req.user._id,
      schemeName: application.schemeName,
      systemType: solarDetails.systemType,
      panelCapacityKw: isPump ? Number((parsedCapacity * 0.95).toFixed(1)) : parsedCapacity,
      pumpCapacityHp: isPump ? parsedCapacity : 0,
      installationStatus: 'Pending Approval',
      completionPercentage: 15,
      maintenanceStatus: 'Pending Commissioning',
      isSimulatedData: true
    });

    // Farmer Confirmation Notification
    await Notification.create({
      recipientUserId: req.user._id,
      type: 'Application Confirmation',
      title: `Application ${applicationRef} Submitted Successfully`,
      message: `Your application for ${application.schemeName} (${solarDetails.systemType}) has been received on ${now.toLocaleDateString('en-IN')}. Track progress anytime using ID ${applicationRef}.`,
      relatedApplicationRef: applicationRef,
      isRead: false
    });

    return res.status(201).json({
      message: 'Your Solar Scheme Application Has Been Submitted Successfully!',
      application,
      documents: savedDocs
    });
  } catch (err) {
    console.error('Application submission error:', err);
    return res.status(500).json({
      message: err.message || 'Failed to submit solar scheme application.'
    });
  }
}

export async function getMyApplications(req, res) {
  try {
    const applications = await SolarSchemeApplication.find({ farmerUserId: req.user._id })
      .sort({ submittedAt: -1 })
      .lean();

    const stats = {
      total: applications.length,
      pending: applications.filter((a) =>
        ['Submitted', 'Document Verification', 'Under Review', 'Documents Requested'].includes(a.status)
      ).length,
      approved: applications.filter((a) =>
        ['Approved', 'Installation Scheduled', 'Installation Completed'].includes(a.status)
      ).length,
      rejected: applications.filter((a) => a.status === 'Rejected').length,
      completed: applications.filter((a) => a.status === 'Installation Completed').length
    };

    return res.json({ applications, stats });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load farmer applications.' });
  }
}

export async function getApplicationDetails(req, res) {
  try {
    const { id } = req.params;
    const application =
      (await SolarSchemeApplication.findById(id).catch(() => null)) ||
      (await SolarSchemeApplication.findOne({ applicationId: id.toUpperCase() }));

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (
      req.user.role !== 'admin' &&
      application.farmerUserId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You are not authorized to view this application.' });
    }

    const [documents, history, installation] = await Promise.all([
      UploadedDocument.find({ applicationId: application._id }).sort({ createdAt: 1 }),
      ApplicationStatusHistory.find({ applicationId: application._id }).sort({ changedAt: 1 }),
      SolarInstallationDetail.findOne({ applicationId: application._id })
    ]);

    return res.json({ application, documents, history, installation });
  } catch (err) {
    return res.status(500).json({ message: 'Error loading application details.' });
  }
}

export async function trackApplicationPublic(req, res) {
  try {
    const refId = String(req.params.applicationId || '').trim().toUpperCase();
    if (!refId) {
      return res.status(400).json({ message: 'Please enter a valid Application Reference ID.' });
    }

    const application = await SolarSchemeApplication.findOne({ applicationId: refId }).lean();
    if (!application) {
      return res.status(404).json({
        message: `No solar application found with Reference ID "${refId}". Please check the ID and try again.`
      });
    }

    const [history, installation] = await Promise.all([
      ApplicationStatusHistory.find({ applicationId: application._id })
        .sort({ changedAt: 1 })
        .select('stageNumber stageTitle status remarks expectedNextStep updatedByName updatedByRole changedAt')
        .lean(),
      SolarInstallationDetail.findOne({ applicationId: application._id })
        .select('installationStatus completionPercentage panelCapacityKw pumpCapacityHp scheduledDate completedDate installerAgency')
        .lean()
    ]);

    return res.json({
      tracking: {
        applicationId: application.applicationId,
        applicantName: application.personalInfo.farmerName,
        village: application.personalInfo.village,
        district: application.personalInfo.district,
        state: application.personalInfo.state,
        schemeName: application.schemeName,
        systemType: application.solarDetails.systemType,
        estimatedCapacity: application.solarDetails.estimatedCapacity,
        submittedAt: application.submittedAt,
        lastUpdatedAt: application.lastUpdatedAt,
        currentStatus: application.status,
        stageIndex: application.stageIndex,
        verificationRemarks: application.verificationRemarks,
        rejectionReason: application.rejectionReason,
        requestedDocuments: application.requestedDocuments || [],
        expectedNextStep: application.expectedNextStep,
        scheduledInstallationDate: application.scheduledInstallationDate,
        history,
        installation
      }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to track application status.' });
  }
}

export async function uploadAdditionalDocument(req, res) {
  try {
    const { id } = req.params;
    const application = await SolarSchemeApplication.findById(id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    if (application.farmerUserId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please attach a document file.' });
    }

    const doc = await UploadedDocument.create({
      applicationId: application._id,
      applicationRef: application.applicationId,
      farmerUserId: req.user._id,
      documentType: 'additionalDocument',
      label: req.body.label || 'Additional Requested Document',
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      verificationStatus: 'Pending'
    });

    application.status = 'Document Verification';
    application.stageIndex = 2;
    application.verificationRemarks = `Farmer uploaded additional document (${doc.originalName}). Ready for re-verification.`;
    application.expectedNextStep = 'Nodal officer will re-verify the newly uploaded document.';
    application.lastUpdatedAt = new Date();
    await application.save();

    await ApplicationStatusHistory.create({
      applicationId: application._id,
      applicationRef: application.applicationId,
      stageNumber: 2,
      stageTitle: 'Document Verification',
      status: 'Document Verification',
      remarks: `Farmer uploaded additional document: ${doc.originalName}`,
      expectedNextStep: application.expectedNextStep,
      updatedBy: req.user._id,
      updatedByName: req.user.fullName,
      updatedByRole: 'farmer'
    });

    return res.json({ message: 'Additional document uploaded successfully.', document: doc, application });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to upload additional document.' });
  }
}

export async function downloadDocument(req, res) {
  try {
    const { docId } = req.params;
    const doc = await UploadedDocument.findById(docId);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    if (req.user.role !== 'admin' && doc.farmerUserId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied to this document.' });
    }

    const filePath = path.join(uploadsRoot, doc.storedFilename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File no longer exists on server storage.' });
    }

    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${doc.originalName}"`);
    return fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    return res.status(500).json({ message: 'Error streaming uploaded document.' });
  }
}
