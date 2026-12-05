import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { AdminAccount } from '../models/AdminAccount.js';
import { GovernmentScheme } from '../models/GovernmentScheme.js';
import { SolarSchemeApplication } from '../models/SolarSchemeApplication.js';
import { UploadedDocument } from '../models/UploadedDocument.js';
import { ApplicationStatusHistory } from '../models/ApplicationStatusHistory.js';
import { Notification } from '../models/Notification.js';
import { SolarInstallationDetail } from '../models/SolarInstallationDetail.js';
import { SolarEnergyMonitoringRecord } from '../models/SolarEnergyMonitoringRecord.js';
import { Announcement } from '../models/Announcement.js';
import { hashAadhaar, maskAadhaar } from '../utils/security.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../uploads');

function ensureDemoUploadFile(filename, title, contentLines) {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const targetPath = path.join(uploadsDir, filename);
  if (!fs.existsSync(targetPath)) {
    const content = [
      'GOVERNMENT SOLAR SCHEME APPLICATION - SAMPLE DEMO DOCUMENT',
      '=========================================================',
      `Document: ${title}`,
      ...contentLines,
      `Generated on: ${new Date().toISOString()}`,
      'Note: Sample placeholder document created for prototype verification.'
    ].join('\n');
    fs.writeFileSync(targetPath, content, 'utf-8');
  }
  return fs.statSync(targetPath).size;
}

export async function seedDatabase({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    console.log('Database already contains data. Skipping automatic seed.');
    return;
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      FarmerProfile.deleteMany({}),
      AdminAccount.deleteMany({}),
      GovernmentScheme.deleteMany({}),
      SolarSchemeApplication.deleteMany({}),
      UploadedDocument.deleteMany({}),
      ApplicationStatusHistory.deleteMany({}),
      Notification.deleteMany({}),
      SolarInstallationDetail.deleteMany({}),
      SolarEnergyMonitoringRecord.deleteMany({}),
      Announcement.deleteMany({})
    ]);
  }

  console.log('Seeding Government Solar Scheme Awareness and Monitoring database...');

  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const farmerPasswordHash = await bcrypt.hash('Farmer@123', 10);

  // 1. Admin Account
  const adminUser = await User.create({
    fullName: 'Dr. Arvind Deshmukh',
    mobile: '9800112233',
    email: 'admin@solarportal.gov.in',
    passwordHash: adminPasswordHash,
    role: 'admin',
    lastLoginAt: new Date()
  });

  await AdminAccount.create({
    userId: adminUser._id,
    employeeCode: 'MNRE-NODAL-001',
    department: 'State & Central Solar Nodal Verification Cell',
    designation: 'Chief Solar Nodal Officer',
    assignedState: 'All India',
    permissions: [
      'verify_applications',
      'approve_reject',
      'schedule_installation',
      'publish_schemes',
      'send_notifications',
      'manage_monitoring'
    ]
  });

  // 2. Demo Farmers
  const farmer1 = await User.create({
    fullName: 'Ramesh Kumar Patel',
    mobile: '9876543210',
    email: 'ramesh.patel@demo.gov.in',
    passwordHash: farmerPasswordHash,
    role: 'farmer',
    lastLoginAt: new Date()
  });

  await FarmerProfile.create({
    userId: farmer1._id,
    state: 'Gujarat',
    district: 'Anand',
    village: 'Karamsad',
    address: 'Plot 14, Near Gram Panchayat Road, Karamsad',
    aadhaarMasked: maskAadhaar('451289347612'),
    aadhaarLast4: '7612',
    aadhaarHash: hashAadhaar('451289347612'),
    farmerCategory: 'Small Farmer (1 - 2 Hectare)',
    landOwnershipDetails: 'Self-Owned Agricultural Land (7/12 Extract)',
    totalLandAcres: 4.5
  });

  const farmer2 = await User.create({
    fullName: 'Lakshmi Devi Yadav',
    mobile: '9823456789',
    email: 'lakshmi.devi@demo.gov.in',
    passwordHash: farmerPasswordHash,
    role: 'farmer'
  });

  await FarmerProfile.create({
    userId: farmer2._id,
    state: 'Maharashtra',
    district: 'Nashik',
    village: 'Pimpalgaon Baswant',
    address: 'Survey Ward 3, Pimpalgaon Baswant',
    aadhaarMasked: maskAadhaar('778812349901'),
    aadhaarLast4: '9901',
    aadhaarHash: hashAadhaar('778812349901'),
    farmerCategory: 'Marginal Farmer (< 1 Hectare)',
    landOwnershipDetails: 'Joint Family Agricultural Holding',
    totalLandAcres: 2.2
  });

  // 3. Accurate Government Solar Schemes
  const schemes = await GovernmentScheme.insertMany([
    {
      code: 'PM-KUSUM',
      name: 'PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)',
      shortTitle: 'PM-KUSUM Scheme',
      level: 'Central',
      ministryOrAgency: 'Ministry of New and Renewable Energy (MNRE), Govt. of India',
      stateName: 'All India',
      category: 'Agricultural Solar Plant',
      description:
        'Flagship Central Government scheme aimed at ensuring energy security for farmers by supporting decentralized solar power plants (Component A), standalone off-grid solar agriculture pumps (Component B), and solarization of existing grid-connected agriculture pumps (Component C).',
      eligibilityCriteria: [
        'Individual farmers, group of farmers, cooperatives, Panchayats, and Farmer Producer Organizations (FPOs).',
        'Valid agricultural land ownership or lease records in the applicant state.',
        'For Component B: Farmers in off-grid areas or replacing diesel irrigation pumps (pumps up to 7.5 HP supported under standard CFA).',
        'For Component C: Farmers having an existing grid-connected agricultural electricity connection.'
      ],
      requiredDocuments: [
        'Aadhaar Card (Identity Proof)',
        'Land Ownership Record (7/12, Khatauni, or Record of Rights)',
        'Bank Account Passbook (for subsidy / DBT / loan processing)',
        'Passport-size Photograph & Mobile Number',
        'Existing Electricity Bill / Borewell Proof (for Component C)'
      ],
      subsidyInfo:
        'As per MNRE guidelines: Central Financial Assistance (CFA) of 30% of benchmark/tender cost (50% in North Eastern States, Sikkim, J&K, Ladakh, HP, Uttarakhand, Lakshadweep & A&N Islands) + minimum 30% State Government subsidy. Remaining ~40% is farmer share (with optional bank loan up to 30%).',
      benefits: [
        'Reliable daytime solar power for agricultural irrigation without diesel expenses.',
        'Freedom from erratic night-time grid power supply.',
        'Opportunity to earn additional income by selling surplus solar power to DISCOMs (Components A & C).',
        'Long system life (25-year panel performance warranty under MNRE standards).'
      ],
      applicationProcedure: [
        'Visit your State Nodal Agency (SNA) / DISCOM PM-KUSUM portal or apply through this portal.',
        'Register using Aadhaar, mobile number, and agricultural land survey details.',
        'Upload identity, land record, and bank passbook documents.',
        'After document verification and technical site survey, deposit the beneficiary share to schedule installation.'
      ],
      officialWebsiteUrl: 'https://pmkusum.mnre.gov.in/',
      publishedBy: adminUser._id
    },
    {
      code: 'PM-SURYA-GHAR',
      name: 'PM Surya Ghar: Muft Bijli Yojana',
      shortTitle: 'PM Surya Ghar: Muft Bijli Yojana',
      level: 'Central',
      ministryOrAgency: 'Ministry of New and Renewable Energy (MNRE), Govt. of India',
      stateName: 'All India',
      category: 'Rooftop Solar',
      description:
        'Central Government rooftop solar scheme providing financial subsidy to residential households, including rural and farmer homes, to install grid-connected rooftop solar panels and receive up to 300 units of free electricity every month.',
      eligibilityCriteria: [
        'Indian citizen owning a residential house with a roof suitable for installing solar panels.',
        'Valid domestic electricity connection with the local DISCOM.',
        'Applicant household must not have previously availed residential rooftop solar subsidy.'
      ],
      requiredDocuments: [
        'Aadhaar Card / Identity Proof',
        'Latest Electricity Bill (with Consumer Account Number)',
        'Proof of Roof / House Ownership',
        'Bank Account Passbook / Cancelled Cheque for DBT subsidy'
      ],
      subsidyInfo:
        'Official MNRE CFA structure: ₹30,000 per kW for up to 2 kW capacity; ₹18,000 for additional capacity up to 3 kW; total Central subsidy capped at ₹78,000 for systems above 3 kW. Subsidy is transferred directly to the consumer bank account after commissioning.',
      benefits: [
        'Up to 300 units of free electricity per month depending on system capacity.',
        'Direct Benefit Transfer (DBT) of subsidy into the beneficiary bank account.',
        'Net-metering credit for surplus solar power exported to the electricity grid.',
        'Low-interest collateral-free bank loans available for residential systems up to 3 kW.'
      ],
      applicationProcedure: [
        'Register on the National Portal (pmsuryaghar.gov.in) or initiate your application here.',
        'Select your State, Electricity Distribution Company (DISCOM), and enter Consumer Number.',
        'Wait for technical feasibility approval from the DISCOM.',
        'Get installation done through a registered vendor, submit plant details for net-metering inspection, and receive subsidy via DBT.'
      ],
      officialWebsiteUrl: 'https://pmsuryaghar.gov.in/',
      publishedBy: adminUser._id
    },
    {
      code: 'SOLAR-IRRIGATION-PUMP',
      name: 'Solar Irrigation Pump Schemes (Standalone & Feeder Solarization)',
      shortTitle: 'Solar Irrigation Pump Schemes',
      level: 'Central',
      ministryOrAgency: 'MNRE & State Agriculture / Irrigation Departments',
      stateName: 'All India',
      category: 'Solar Irrigation Pump',
      description:
        'Focused irrigation support under PM-KUSUM Components B & C enabling farmers to install 2 HP, 3 HP, 5 HP, or 7.5 HP DC/AC solar surface and submersible water pumps for reliable daytime crop irrigation.',
      eligibilityCriteria: [
        'Practicing farmers with verified cultivable agricultural land and sustainable groundwater/surface water source.',
        'Priority often given to small/marginal farmers and areas using micro-irrigation (drip/sprinkler).',
        'No existing electric pump subsidy availed for the same borewell/water source.'
      ],
      requiredDocuments: [
        'Identity Proof (Aadhaar Card)',
        'Land Record (7/12 Extract / Khasra-Khatauni)',
        'Water Source Declaration / Borewell Certificate',
        'Bank Passbook Copy',
        'Farmer Registration Certificate (if applicable)'
      ],
      subsidyInfo:
        'Central Financial Assistance of 30% (50% in North-Eastern & Hilly States/UTs) paired with at least 30% State Government subsidy as per MNRE norms. Pump capacities up to 7.5 HP are supported under standard CFA.',
      benefits: [
        'Eliminates recurring diesel fuel costs for farm irrigation.',
        'Automatic daytime operation synchronized with sunlight hours.',
        'Supports drip and sprinkler micro-irrigation systems for higher crop yield.',
        '5-year comprehensive maintenance support through empanelled vendors.'
      ],
      applicationProcedure: [
        'Select required pump capacity (e.g., 3 HP or 5 HP) based on water table depth and acreage.',
        'Submit application with land survey number and water source details.',
        'Complete joint site inspection with block agriculture/nodal engineer.',
        'Receive approval and vendor installation schedule.'
      ],
      officialWebsiteUrl: 'https://pmkusum.mnre.gov.in/',
      publishedBy: adminUser._id
    },
    {
      code: 'ROOFTOP-SOLAR-RURAL',
      name: 'Rooftop Solar Installation Schemes (Rural Homes & Farmhouses)',
      shortTitle: 'Rooftop Solar Installation Schemes',
      level: 'Central',
      ministryOrAgency: 'MNRE & State Electricity Distribution Utilities (DISCOMs)',
      stateName: 'All India',
      category: 'Rooftop Solar',
      description:
        'Grid-connected and hybrid rooftop solar installations tailored for village residences, farmhouse sheds, dairy units, and cold-storage rooms to cut monthly electricity bills and provide daytime backup.',
      eligibilityCriteria: [
        'Residential or rural household electricity consumers with shadow-free roof space (~100 sq. ft. per kW).',
        'Active electricity meter with local DISCOM.',
        'Clear ownership or legal occupancy of the building.'
      ],
      requiredDocuments: [
        'Aadhaar Card & Address Proof',
        'Recent Electricity Bill',
        'Property / House Ownership Document',
        'Bank Account Details for Subsidy Credit'
      ],
      subsidyInfo:
        'Eligible residential rooftops receive Central Financial Assistance under PM Surya Ghar: Muft Bijli Yojana (₹30,000/kW up to 2 kW; ₹18,000 for 3rd kW; maximum ₹78,000). Commercial/farm-business meters qualify for net-metering without residential CFA.',
      benefits: [
        'Reduces household and rural enterprise electricity bills substantially.',
        'Protects rural homes against voltage fluctuations and daytime outages.',
        '25+ year panel operational life with minimal cleaning maintenance.'
      ],
      applicationProcedure: [
        'Assess rooftop area and monthly unit consumption.',
        'Submit application with electricity meter and address documents.',
        'Complete DISCOM technical feasibility check and net-meter installation.'
      ],
      officialWebsiteUrl: 'https://pmsuryaghar.gov.in/',
      publishedBy: adminUser._id
    },
    {
      code: 'STATE-SOLAR-SUBSIDY',
      name: 'State-Level Solar Subsidy Schemes (State Nodal Agencies)',
      shortTitle: 'State-Level Solar Subsidy Schemes',
      level: 'State',
      ministryOrAgency: 'State Renewable Energy Nodal Agencies (MEDA, GEDA, RRECL, UPNEDA, etc.)',
      stateName: 'State-Specific (Verify State Portal)',
      category: 'State Solar Subsidy',
      description:
        'State-implemented agricultural and rural solar programs that supplement Central schemes or provide state-specific subsidies — such as Maharashtra Magel Tyala Saur Krishi Pump Yojana, Gujarat Surya Shakti Kisan Yojana (SKY), and Rajasthan State Solar Agriculture programs.',
      eligibilityCriteria: [
        'Permanent resident and farmer of the respective implementing State.',
        'Must satisfy state-specific land holding, category, and electricity connection criteria.',
        'Applications must match official State Nodal Agency / DISCOM guidelines.'
      ],
      requiredDocuments: [
        'State Domicile / Address Proof & Aadhaar Card',
        'State Land Record (7/12, Patta, Khatauni)',
        'Caste / Farmer Category Certificate (where applicable for higher state subsidy)',
        'Bank Passbook & Photograph'
      ],
      subsidyInfo:
        'State top-up subsidies vary by State, pump capacity, and farmer category (General vs. SC/ST or Small/Marginal farmers). Users must check the latest official State Nodal Agency notification (e.g., MSEDCL/MEDA Maharashtra, GEDA Gujarat, Energy Dept Rajasthan) for exact beneficiary contribution rates.',
      benefits: [
        'Additional state financial support on top of Central assistance where applicable.',
        'State-managed vendor network and local district-level grievance support.',
        'Tailored to local groundwater depth and state crop patterns.'
      ],
      applicationProcedure: [
        'Check active state-level quota and eligibility on your State Nodal Agency portal.',
        'Submit your application here with State, District, and Village details for nodal routing.',
        'Complete state-level verification and beneficiary contribution payment.'
      ],
      officialWebsiteUrl: 'https://mnre.gov.in/',
      publishedBy: adminUser._id
    }
  ]);

  const kusumScheme = schemes[0];
  const suryaGharScheme = schemes[1];
  const pumpScheme = schemes[2];

  // 4. Sample Applications for Farmer 1 (Ramesh Patel)
  // App 1: Completed & Active (with rich monitoring data!)
  const app1Ref = 'SOLAR-2026-104281';
  const app1 = await SolarSchemeApplication.create({
    applicationId: app1Ref,
    farmerUserId: farmer1._id,
    schemeId: pumpScheme._id,
    schemeName: pumpScheme.shortTitle,
    personalInfo: {
      farmerName: farmer1.fullName,
      mobile: farmer1.mobile,
      email: farmer1.email,
      address: 'Plot 14, Near Gram Panchayat Road, Karamsad',
      state: 'Gujarat',
      district: 'Anand',
      village: 'Karamsad'
    },
    agriculturalInfo: {
      landOwnershipDetails: 'Self-Owned Agricultural Land (7/12 Extract)',
      surveyNumber: 'SY-214/B',
      totalAgriculturalLand: '4.5 Acres',
      typeOfFarming: 'Wheat, Cotton & Seasonal Vegetables',
      irrigationRequirements: '5 Hours Daily Drip & Canal-Assisted Irrigation'
    },
    solarDetails: {
      systemType: 'Solar Water Pump',
      solarWaterPumpDetails: '5 HP DC Submersible Solar Pump with MPPT Controller',
      solarPanelInstallationDetails: '4.8 kWp Ground-Mounted Galvanized Structure',
      agriculturalSolarPowerRequirements: 'Daytime Borewell Irrigation (120 ft depth)',
      estimatedCapacity: '5 HP / 4.8 kW',
      installationLocation: 'East Field Borewell Point, Survey SY-214/B'
    },
    status: 'Installation Completed',
    stageIndex: 6,
    verificationRemarks: 'All land, identity, and bank documents verified. System commissioned and net-tested.',
    expectedNextStep: 'System active. Follow quarterly panel cleaning schedule and monitor daily kWh generation.',
    scheduledInstallationDate: new Date(Date.now() - 25 * 86400000),
    reviewedBy: adminUser._id,
    submittedAt: new Date(Date.now() - 48 * 86400000),
    lastUpdatedAt: new Date(Date.now() - 18 * 86400000)
  });

  // App 2: Under Review / Document Verification in progress
  const app2Ref = 'SOLAR-2026-209415';
  const app2 = await SolarSchemeApplication.create({
    applicationId: app2Ref,
    farmerUserId: farmer1._id,
    schemeId: suryaGharScheme._id,
    schemeName: suryaGharScheme.shortTitle,
    personalInfo: {
      farmerName: farmer1.fullName,
      mobile: farmer1.mobile,
      email: farmer1.email,
      address: 'Plot 14, Near Gram Panchayat Road, Karamsad',
      state: 'Gujarat',
      district: 'Anand',
      village: 'Karamsad'
    },
    agriculturalInfo: {
      landOwnershipDetails: 'Self-Owned Residential & Farmstead Property',
      surveyNumber: 'HOUSE-88/A',
      totalAgriculturalLand: '4.5 Acres (Farmhouse 1400 sq.ft Roof)',
      typeOfFarming: 'Dairy & Mixed Crop Farming',
      irrigationRequirements: 'Domestic & Dairy Chiller Power'
    },
    solarDetails: {
      systemType: 'Solar Panel Installation (Rooftop)',
      solarWaterPumpDetails: 'Not Applicable',
      solarPanelInstallationDetails: '3 kW Grid-Connected Rooftop Mono-PERC Panels',
      agriculturalSolarPowerRequirements: 'Farmhouse household appliances & fodder cutter',
      estimatedCapacity: '3 kW',
      installationLocation: 'Farmhouse Concrete Roof, Karamsad'
    },
    status: 'Under Review',
    stageIndex: 3,
    verificationRemarks: 'Identity and bank passbook verified. DISCOM technical feasibility review underway.',
    expectedNextStep: 'Nodal committee approval expected within 5 working days.',
    reviewedBy: adminUser._id,
    submittedAt: new Date(Date.now() - 9 * 86400000),
    lastUpdatedAt: new Date(Date.now() - 2 * 86400000)
  });

  // App 3: Farmer 2 (Lakshmi Devi) - Submitted
  const app3Ref = 'SOLAR-2026-318502';
  const app3 = await SolarSchemeApplication.create({
    applicationId: app3Ref,
    farmerUserId: farmer2._id,
    schemeId: kusumScheme._id,
    schemeName: kusumScheme.shortTitle,
    personalInfo: {
      farmerName: farmer2.fullName,
      mobile: farmer2.mobile,
      email: farmer2.email,
      address: 'Survey Ward 3, Pimpalgaon Baswant',
      state: 'Maharashtra',
      district: 'Nashik',
      village: 'Pimpalgaon Baswant'
    },
    agriculturalInfo: {
      landOwnershipDetails: 'Joint Family Agricultural Holding',
      surveyNumber: 'GAT-92/3',
      totalAgriculturalLand: '2.2 Acres',
      typeOfFarming: 'Onion & Grape Vineyard',
      irrigationRequirements: 'Drip Irrigation 3-4 Hours Daily'
    },
    solarDetails: {
      systemType: 'Solar Water Pump',
      solarWaterPumpDetails: '3 HP AC Surface Solar Pump',
      solarPanelInstallationDetails: '3.0 kWp Fixed Tilt Structure',
      agriculturalSolarPowerRequirements: 'Open well drip irrigation pump',
      estimatedCapacity: '3 HP / 3.0 kW',
      installationLocation: 'Well Side, Gat No 92/3'
    },
    status: 'Document Verification',
    stageIndex: 2,
    verificationRemarks: 'Application received. Land record 7/12 extract currently under block verification.',
    expectedNextStep: 'Verification completion and forwarding to District Review Committee.',
    submittedAt: new Date(Date.now() - 4 * 86400000),
    lastUpdatedAt: new Date(Date.now() - 1 * 86400000)
  });

  // Sample Uploaded Documents
  const docSpecs = [
    { app: app1, user: farmer1, type: 'identityProof', label: 'Identity Proof (Aadhaar)', file: 'demo-aadhaar-ramesh.txt', status: 'Verified' },
    { app: app1, user: farmer1, type: 'landOwnershipDocument', label: 'Land Ownership Document (7/12)', file: 'demo-land-ramesh.txt', status: 'Verified' },
    { app: app1, user: farmer1, type: 'addressProof', label: 'Address Proof', file: 'demo-address-ramesh.txt', status: 'Verified' },
    { app: app1, user: farmer1, type: 'bankPassbook', label: 'Bank Passbook Copy', file: 'demo-bank-ramesh.txt', status: 'Verified' },
    { app: app2, user: farmer1, type: 'identityProof', label: 'Identity Proof (Aadhaar)', file: 'demo-aadhaar-ramesh.txt', status: 'Verified' },
    { app: app2, user: farmer1, type: 'landOwnershipDocument', label: 'Property / Land Ownership Proof', file: 'demo-land-ramesh.txt', status: 'Verified' },
    { app: app2, user: farmer1, type: 'addressProof', label: 'Electricity Bill / Address Proof', file: 'demo-address-ramesh.txt', status: 'Verified' },
    { app: app2, user: farmer1, type: 'bankPassbook', label: 'Bank Passbook Copy', file: 'demo-bank-ramesh.txt', status: 'Verified' },
    { app: app3, user: farmer2, type: 'identityProof', label: 'Identity Proof (Aadhaar)', file: 'demo-aadhaar-lakshmi.txt', status: 'Verified' },
    { app: app3, user: farmer2, type: 'landOwnershipDocument', label: 'Land Ownership Document (7/12)', file: 'demo-land-lakshmi.txt', status: 'Pending' },
    { app: app3, user: farmer2, type: 'addressProof', label: 'Address Proof', file: 'demo-address-lakshmi.txt', status: 'Pending' },
    { app: app3, user: farmer2, type: 'bankPassbook', label: 'Bank Passbook Copy', file: 'demo-bank-lakshmi.txt', status: 'Verified' }
  ];

  for (const d of docSpecs) {
    const sizeBytes = ensureDemoUploadFile(d.file, d.label, [
      `Applicant: ${d.app.personalInfo.farmerName}`,
      `Application Reference: ${d.app.applicationId}`,
      `Village/District: ${d.app.personalInfo.village}, ${d.app.personalInfo.district}`
    ]);
    await UploadedDocument.create({
      applicationId: d.app._id,
      applicationRef: d.app.applicationId,
      farmerUserId: d.user._id,
      documentType: d.type,
      label: d.label,
      originalName: d.file,
      storedFilename: d.file,
      mimeType: 'text/plain',
      sizeBytes,
      verificationStatus: d.status
    });
  }

  // 5. Status History for App 1 (all 6 stages) and App 2 (3 stages) and App 3 (2 stages)
  const now = Date.now();
  await ApplicationStatusHistory.insertMany([
    {
      applicationId: app1._id,
      applicationRef: app1Ref,
      stageNumber: 1,
      stageTitle: 'Application Submitted',
      status: 'Submitted',
      remarks: 'Online application submitted with all 4 mandatory documents.',
      expectedNextStep: 'Initial document verification by block nodal officer.',
      updatedBy: farmer1._id,
      updatedByName: farmer1.fullName,
      updatedByRole: 'farmer',
      changedAt: new Date(now - 48 * 86400000)
    },
    {
      applicationId: app1._id,
      applicationRef: app1Ref,
      stageNumber: 2,
      stageTitle: 'Document Verification',
      status: 'Document Verification',
      remarks: 'Aadhaar, 7/12 land record, and bank passbook verified.',
      expectedNextStep: 'Technical feasibility & committee review.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 42 * 86400000)
    },
    {
      applicationId: app1._id,
      applicationRef: app1Ref,
      stageNumber: 3,
      stageTitle: 'Application Under Review',
      status: 'Under Review',
      remarks: 'Site water table & 5 HP pump feasibility confirmed by field engineer.',
      expectedNextStep: 'Final subsidy sanction approval.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 36 * 86400000)
    },
    {
      applicationId: app1._id,
      applicationRef: app1Ref,
      stageNumber: 4,
      stageTitle: 'Application Approved / Rejected',
      status: 'Approved',
      remarks: 'Approved under PM-KUSUM / Solar Irrigation Pump 5 HP category.',
      expectedNextStep: 'Empanelled vendor assignment & installation scheduling.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 30 * 86400000)
    },
    {
      applicationId: app1._id,
      applicationRef: app1Ref,
      stageNumber: 5,
      stageTitle: 'Solar Installation Scheduled',
      status: 'Installation Scheduled',
      remarks: 'Installation scheduled with GreenField Solar Tech (Anand Cluster).',
      expectedNextStep: 'On-site mounting, pump commissioning & controller testing.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 25 * 86400000)
    },
    {
      applicationId: app1._id,
      applicationRef: app1Ref,
      stageNumber: 6,
      stageTitle: 'Solar Panel Installation Completed',
      status: 'Installation Completed',
      remarks: '5 HP / 4.8 kW solar water pump commissioned. Live prototype telemetry enabled.',
      expectedNextStep: 'Monitor daily energy generation and perform quarterly cleaning.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 18 * 86400000)
    },
    // App 2 History
    {
      applicationId: app2._id,
      applicationRef: app2Ref,
      stageNumber: 1,
      stageTitle: 'Application Submitted',
      status: 'Submitted',
      remarks: 'Rooftop solar 3 kW application submitted.',
      expectedNextStep: 'Document verification.',
      updatedBy: farmer1._id,
      updatedByName: farmer1.fullName,
      updatedByRole: 'farmer',
      changedAt: new Date(now - 9 * 86400000)
    },
    {
      applicationId: app2._id,
      applicationRef: app2Ref,
      stageNumber: 2,
      stageTitle: 'Document Verification',
      status: 'Document Verification',
      remarks: 'Uploaded Aadhaar, property proof, and electricity bill verified.',
      expectedNextStep: 'DISCOM technical feasibility review.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 5 * 86400000)
    },
    {
      applicationId: app2._id,
      applicationRef: app2Ref,
      stageNumber: 3,
      stageTitle: 'Application Under Review',
      status: 'Under Review',
      remarks: 'Under review for PM Surya Ghar 3 kW residential subsidy sanction.',
      expectedNextStep: 'Approval decision within 5 working days.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 2 * 86400000)
    },
    // App 3 History
    {
      applicationId: app3._id,
      applicationRef: app3Ref,
      stageNumber: 1,
      stageTitle: 'Application Submitted',
      status: 'Submitted',
      remarks: 'PM-KUSUM 3 HP solar pump application received.',
      expectedNextStep: 'Document verification by district cell.',
      updatedBy: farmer2._id,
      updatedByName: farmer2.fullName,
      updatedByRole: 'farmer',
      changedAt: new Date(now - 4 * 86400000)
    },
    {
      applicationId: app3._id,
      applicationRef: app3Ref,
      stageNumber: 2,
      stageTitle: 'Document Verification',
      status: 'Document Verification',
      remarks: 'Aadhaar & bank details verified; 7/12 land record under check.',
      expectedNextStep: 'Forwarding to technical review.',
      updatedBy: adminUser._id,
      updatedByName: adminUser.fullName,
      updatedByRole: 'admin',
      changedAt: new Date(now - 1 * 86400000)
    }
  ]);

  // 6. Solar Installation Details & Simulated Monitoring Records
  const inst1 = await SolarInstallationDetail.create({
    applicationId: app1._id,
    applicationRef: app1Ref,
    farmerUserId: farmer1._id,
    schemeName: pumpScheme.shortTitle,
    systemType: 'Solar Water Pump',
    panelCapacityKw: 4.8,
    pumpCapacityHp: 5,
    installationStatus: 'Completed & Active',
    completionPercentage: 100,
    scheduledDate: new Date(now - 25 * 86400000),
    completedDate: new Date(now - 18 * 86400000),
    installerAgency: 'SuryaKrishi Empanelled Solar Engineers (Anand)',
    inverterModel: 'MPPT Solar Pump Controller 5HP-DC',
    iotDeviceId: 'IOT-SIM-GUJ-4801',
    maintenanceStatus: 'Optimal Performance',
    lastMaintenanceDate: new Date(now - 10 * 86400000),
    nextMaintenanceDate: new Date(now + 80 * 86400000),
    isSimulatedData: true
  });

  await SolarInstallationDetail.create({
    applicationId: app2._id,
    applicationRef: app2Ref,
    farmerUserId: farmer1._id,
    schemeName: suryaGharScheme.shortTitle,
    systemType: 'Solar Panel Installation (Rooftop)',
    panelCapacityKw: 3.0,
    pumpCapacityHp: 0,
    installationStatus: 'Site Survey Scheduled',
    completionPercentage: 40,
    installerAgency: 'Pending Vendor Selection',
    inverterModel: '3kW On-Grid Smart Inverter',
    iotDeviceId: '',
    maintenanceStatus: 'Pending Commissioning',
    isSimulatedData: true
  });

  // Generate 14 days of daily + 6 months of monthly simulated records for inst1
  const monitoringDocs = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const kwh = Number((18.5 + ((i * 7) % 6) * 0.9 + Math.sin(i) * 1.4).toFixed(2));
    const savings = Math.round(kwh * 7.5);
    monitoringDocs.push({
      installationId: inst1._id,
      farmerUserId: farmer1._id,
      recordDate: d,
      periodType: 'daily',
      label,
      energyGeneratedKwh: kwh,
      estimatedSavingsInr: savings,
      co2SavedKg: Number((kwh * 0.82).toFixed(1)),
      peakPowerKw: Number((4.1 + (i % 3) * 0.2).toFixed(2)),
      sunlightHours: Number((6.2 + (i % 4) * 0.4).toFixed(1)),
      efficiencyPercent: 84 + (i % 5),
      dataSource: 'simulated_prototype'
    });
  }

  const monthNames = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthKwh = [495, 470, 530, 585, 610, 592];
  for (let m = 0; m < monthNames.length; m++) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - m));
    const kwh = monthKwh[m];
    monitoringDocs.push({
      installationId: inst1._id,
      farmerUserId: farmer1._id,
      recordDate: d,
      periodType: 'monthly',
      label: monthNames[m],
      energyGeneratedKwh: kwh,
      estimatedSavingsInr: Math.round(kwh * 7.5),
      co2SavedKg: Number((kwh * 0.82).toFixed(1)),
      peakPowerKw: 4.6,
      sunlightHours: 195,
      efficiencyPercent: 86,
      dataSource: 'simulated_prototype'
    });
  }
  await SolarEnergyMonitoringRecord.insertMany(monitoringDocs);

  // 7. Notifications
  await Notification.insertMany([
    {
      recipientUserId: farmer1._id,
      type: 'Solar Installation Schedule',
      title: '5 HP Solar Pump Installation Completed',
      message: `Your solar water pump under application ${app1Ref} is now 100% commissioned and generating clean daytime power.`,
      relatedApplicationRef: app1Ref,
      isRead: false,
      createdBy: adminUser._id
    },
    {
      recipientUserId: farmer1._id,
      type: 'Document Verification Update',
      title: `Application ${app2Ref} Moved to Under Review`,
      message: 'Your rooftop solar documents were verified. DISCOM technical feasibility review is currently in progress.',
      relatedApplicationRef: app2Ref,
      isRead: false,
      createdBy: adminUser._id
    },
    {
      recipientUserId: farmer1._id,
      type: 'Maintenance Reminder',
      title: 'Quarterly Solar Panel Cleaning Reminder',
      message: 'Wash solar panels gently with clean water early morning once every 15 days to maintain peak irrigation efficiency.',
      relatedApplicationRef: app1Ref,
      isRead: true,
      readAt: new Date(now - 3 * 86400000),
      createdBy: adminUser._id
    },
    {
      recipientUserId: farmer1._id,
      type: 'New Government Scheme',
      title: 'PM Surya Ghar: Muft Bijli Yojana Subsidy Guide',
      message: 'Rural households can avail up to ₹78,000 central subsidy for 3 kW+ grid-connected rooftop solar installations.',
      isRead: false,
      createdBy: adminUser._id
    },
    {
      recipientUserId: farmer2._id,
      type: 'Application Confirmation',
      title: `Application ${app3Ref} Received`,
      message: 'Your PM-KUSUM 3 HP solar pump application is currently under Document Verification.',
      relatedApplicationRef: app3Ref,
      isRead: false,
      createdBy: adminUser._id
    }
  ]);

  // 8. Announcements
  await Announcement.insertMany([
    {
      title: 'PM-KUSUM Standalone Solar Pump Applications Open for 2026-27 Cycle',
      summary:
        'Farmers can apply online for 3 HP to 7.5 HP standalone solar irrigation pumps with Central Financial Assistance of 30% (50% in NE & hilly states) plus applicable State subsidy.',
      category: 'Scheme Update',
      officialLink: 'https://pmkusum.mnre.gov.in/',
      createdBy: adminUser._id
    },
    {
      title: 'PM Surya Ghar: Direct Benefit Transfer (DBT) Subsidy for Rural Rooftop Solar',
      summary:
        'Grid-connected rural homes installing 1 kW to 3 kW+ rooftop solar receive ₹30,000/kW up to 2 kW and ₹18,000 for the 3rd kW (capped at ₹78,000) directly into their bank account.',
      category: 'Subsidy Deadline',
      officialLink: 'https://pmsuryaghar.gov.in/',
      createdBy: adminUser._id
    },
    {
      title: 'Village Solar Awareness & Maintenance Camp Advisory',
      summary:
        'Clean dust and bird droppings from solar panels during cool early-morning hours using soft water. Never step on panels or touch DC junction boxes with wet hands.',
      category: 'Technical Advisory',
      officialLink: 'https://mnre.gov.in/',
      createdBy: adminUser._id
    }
  ]);

  console.log('Seed complete! Demo accounts ready.');
}

// Allow running directly via `node src/seed/seedData.js`
if (process.argv[1] && process.argv[1].endsWith('seedData.js')) {
  connectDB()
    .then(() => seedDatabase({ force: true }))
    .then(() => {
      console.log('Standalone seed finished successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
