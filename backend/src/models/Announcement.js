import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Scheme Update', 'Awareness Drive', 'Subsidy Deadline', 'Technical Advisory'],
      default: 'Scheme Update'
    },
    officialLink: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    publishedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true, collection: 'announcements' }
);

export const Announcement = mongoose.model('Announcement', announcementSchema);

const contactInquirySchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    inquiryType: {
      type: String,
      enum: ['General Inquiry', 'Application Help', 'Technical Support', 'Report a Problem'],
      default: 'General Inquiry'
    },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' }
  },
  { timestamps: true, collection: 'contact_inquiries' }
);

export const ContactInquiry = mongoose.model('ContactInquiry', contactInquirySchema);
