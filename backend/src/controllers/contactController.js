import crypto from 'crypto';
import { ContactInquiry } from '../models/Announcement.js';

export async function submitInquiry(req, res) {
  try {
    const { name, mobile, email, inquiryType, subject, message } = req.body;
    if (!name || !mobile || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please complete all required contact fields.' });
    }

    const ticketNumber = `TKT-${crypto.randomInt(100000, 999999)}`;
    const inquiry = await ContactInquiry.create({
      ticketNumber,
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      inquiryType: inquiryType || 'General Inquiry',
      subject: subject.trim(),
      message: message.trim()
    });

    return res.status(201).json({
      message: `Your message has been submitted. Reference Ticket: ${ticketNumber}`,
      inquiry
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to submit inquiry.' });
  }
}
