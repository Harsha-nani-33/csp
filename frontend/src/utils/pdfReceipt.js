import { jsPDF } from 'jspdf';

export function downloadApplicationReceiptPDF(application) {
  if (!application) return;
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(21, 128, 61);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('GOVERNMENT SOLAR SCHEME AWARENESS & MONITORING', 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Official Application Acknowledgement Receipt', 14, 23);

  // Reference Box
  doc.setFillColor(254, 249, 195);
  doc.rect(14, 38, 182, 22, 'F');
  doc.setTextColor(20, 83, 45);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Application ID: ${application.applicationId}`, 18, 47);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Submitted Date: ${new Date(application.submittedAt).toLocaleString('en-IN')}`,
    18,
    55
  );
  doc.text(`Current Status: ${application.status}`, 125, 47);

  let y = 72;
  const addSectionTitle = (title) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(21, 128, 61);
    doc.text(title, 14, y);
    y += 2;
    doc.setDrawColor(187, 247, 208);
    doc.line(14, y, 196, y);
    y += 6;
  };

  const addRow = (label, value) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`${label}:`, 16, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const wrapped = doc.splitTextToSize(String(value || '-'), 120);
    doc.text(wrapped, 74, y);
    y += wrapped.length * 5 + 2;
  };

  addSectionTitle('1. Scheme & Applicant Information');
  addRow('Selected Scheme', application.schemeName);
  addRow('Farmer Name', application.personalInfo?.farmerName);
  addRow('Mobile Number', application.personalInfo?.mobile);
  addRow('Email Address', application.personalInfo?.email);
  addRow(
    'Location',
    `${application.personalInfo?.village}, ${application.personalInfo?.district}, ${application.personalInfo?.state}`
  );
  addRow('Address', application.personalInfo?.address);

  y += 3;
  addSectionTitle('2. Agricultural Land Details');
  addRow('Land Ownership', application.agriculturalInfo?.landOwnershipDetails);
  addRow('Survey Number', application.agriculturalInfo?.surveyNumber);
  addRow('Total Land Area', application.agriculturalInfo?.totalAgriculturalLand);
  addRow('Type of Farming', application.agriculturalInfo?.typeOfFarming);
  addRow('Irrigation Needs', application.agriculturalInfo?.irrigationRequirements);

  y += 3;
  addSectionTitle('3. Solar Installation Requirements');
  addRow('System Type', application.solarDetails?.systemType);
  addRow('Estimated Capacity', application.solarDetails?.estimatedCapacity);
  addRow('Installation Location', application.solarDetails?.installationLocation);
  addRow('Power Requirements', application.solarDetails?.agriculturalSolarPowerRequirements);
  if (application.solarDetails?.solarWaterPumpDetails) {
    addRow('Pump Details', application.solarDetails.solarWaterPumpDetails);
  }

  y += 4;
  addSectionTitle('4. Verification & Next Steps');
  addRow('Verification Remarks', application.verificationRemarks);
  addRow('Expected Next Step', application.expectedNextStep);

  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'This is a computer-generated receipt from the Government Solar Scheme Awareness & Monitoring Application.',
    14,
    284
  );

  doc.save(`${application.applicationId}-Receipt.pdf`);
}
