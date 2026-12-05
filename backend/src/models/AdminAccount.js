import mongoose from 'mongoose';

const adminAccountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeCode: { type: String, required: true, unique: true, trim: true },
    department: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    assignedState: { type: String, default: 'All India' },
    permissions: [{ type: String }]
  },
  { timestamps: true, collection: 'admin_accounts' }
);

export const AdminAccount = mongoose.model('AdminAccount', adminAccountSchema);
