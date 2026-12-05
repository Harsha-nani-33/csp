import React from 'react';

const STATUS_STYLES = {
  Submitted: 'bg-sky-100 text-sky-800 border-sky-200',
  'Document Verification': 'bg-amber-100 text-amber-900 border-amber-300',
  'Documents Requested': 'bg-orange-100 text-orange-900 border-orange-300',
  'Under Review': 'bg-sunlight-100 text-amber-900 border-sunlight-400',
  Approved: 'bg-agri-100 text-agri-800 border-agri-300',
  Rejected: 'bg-red-100 text-red-800 border-red-300',
  'Installation Scheduled': 'bg-teal-100 text-teal-900 border-teal-300',
  'Installation Completed': 'bg-agri-700 text-white border-agri-800',
  'Completed & Active': 'bg-agri-700 text-white border-agri-800',
  Verified: 'bg-agri-100 text-agri-800 border-agri-300',
  Pending: 'bg-amber-100 text-amber-900 border-amber-300',
  'Reupload Required': 'bg-red-100 text-red-800 border-red-300'
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${cls}`}>
      {status}
    </span>
  );
}
