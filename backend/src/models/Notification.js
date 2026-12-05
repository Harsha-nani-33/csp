import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipientUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    type: {
      type: String,
      required: true,
      enum: [
        'New Government Scheme',
        'Application Confirmation',
        'Document Verification Update',
        'Missing Document Alert',
        'Application Decision',
        'Solar Installation Schedule',
        'Maintenance Reminder',
        'Government Announcement'
      ]
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    relatedApplicationRef: { type: String, default: '' },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true, collection: 'notifications' }
);

export const Notification = mongoose.model('Notification', notificationSchema);
