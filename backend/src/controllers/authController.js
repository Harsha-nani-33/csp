import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { AdminAccount } from '../models/AdminAccount.js';
import { Notification } from '../models/Notification.js';
import { signToken } from '../middleware/auth.js';
import { hashAadhaar, maskAadhaar } from '../utils/security.js';

export async function registerFarmer(req, res) {
  try {
    const {
      fullName,
      mobile,
      email,
      password,
      state,
      district,
      village,
      address,
      aadhaarNumber,
      farmerCategory,
      landOwnershipDetails,
      totalLandAcres
    } = req.body;

    if (
      !fullName ||
      !mobile ||
      !email ||
      !password ||
      !state ||
      !district ||
      !village ||
      !aadhaarNumber ||
      !farmerCategory ||
      !landOwnershipDetails
    ) {
      return res.status(400).json({ message: 'Please fill in all required registration fields.' });
    }

    const cleanMobile = String(mobile).replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit Indian mobile number.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    if (String(password).length < 6 || !/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long and contain both letters and numbers.'
      });
    }

    const cleanAadhaar = String(aadhaarNumber).replace(/\D/g, '');
    if (cleanAadhaar.length !== 12) {
      return res.status(400).json({ message: 'Aadhaar number must be exactly 12 digits.' });
    }

    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this email address already exists.' });
    }

    const existingMobile = await User.findOne({ mobile: cleanMobile });
    if (existingMobile) {
      return res.status(409).json({ message: 'An account with this mobile number already exists.' });
    }

    const aadhaarDigest = hashAadhaar(cleanAadhaar);
    const existingAadhaar = await FarmerProfile.findOne({ aadhaarHash: aadhaarDigest });
    if (existingAadhaar) {
      return res.status(409).json({
        message: 'A farmer profile with this Aadhaar number is already registered.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName: fullName.trim(),
      mobile: cleanMobile,
      email: cleanEmail,
      passwordHash,
      role: 'farmer',
      lastLoginAt: new Date()
    });

    const profile = await FarmerProfile.create({
      userId: user._id,
      state: state.trim(),
      district: district.trim(),
      village: village.trim(),
      address: address?.trim() || `${village.trim()}, ${district.trim()}, ${state.trim()}`,
      aadhaarMasked: maskAadhaar(cleanAadhaar),
      aadhaarLast4: cleanAadhaar.slice(-4),
      aadhaarHash: aadhaarDigest,
      farmerCategory,
      landOwnershipDetails: landOwnershipDetails.trim(),
      totalLandAcres: Number(totalLandAcres) || 2
    });

    await Notification.create({
      recipientUserId: user._id,
      type: 'Government Announcement',
      title: 'Welcome to the Government Solar Scheme Portal',
      message: `Namaste ${user.fullName}! Your farmer account is active. You can now explore eligible Central & State solar schemes and submit your subsidy application online.`,
      isRead: false
    });

    const token = signToken(user);

    return res.status(201).json({
      message: 'Farmer registration successful!',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        mobile: user.mobile,
        email: user.email,
        role: user.role
      },
      profile: {
        state: profile.state,
        district: profile.district,
        village: profile.village,
        address: profile.address,
        aadhaarMasked: profile.aadhaarMasked,
        farmerCategory: profile.farmerCategory,
        landOwnershipDetails: profile.landOwnershipDetails,
        totalLandAcres: profile.totalLandAcres
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error during registration. Please try again.' });
  }
}

export async function loginUser(req, res) {
  try {
    const { identifier, email, mobile, password, expectedRole } = req.body;
    const loginId = (identifier || email || mobile || '').trim();

    if (!loginId || !password) {
      return res.status(400).json({ message: 'Email/Mobile number and password are required.' });
    }

    const isEmail = loginId.includes('@');
    const query = isEmail
      ? { email: loginId.toLowerCase() }
      : { mobile: loginId.replace(/\D/g, '') };

    const user = await User.findOne(query);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. Account not found.' });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        message:
          expectedRole === 'admin'
            ? 'This portal is restricted to authorized Government Nodal Admins.'
            : 'Please use the Admin Login portal for administrator accounts.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    let profile = null;
    let adminAccount = null;

    if (user.role === 'farmer') {
      profile = await FarmerProfile.findOne({ userId: user._id });
    } else if (user.role === 'admin') {
      adminAccount = await AdminAccount.findOne({ userId: user._id });
    }

    const token = signToken(user);

    return res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        mobile: user.mobile,
        email: user.email,
        role: user.role,
        lastLoginAt: user.lastLoginAt
      },
      profile,
      adminAccount
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
}

export async function getMe(req, res) {
  try {
    const user = req.user;
    let profile = null;
    let adminAccount = null;

    if (user.role === 'farmer') {
      profile = await FarmerProfile.findOne({ userId: user._id });
    } else {
      adminAccount = await AdminAccount.findOne({ userId: user._id });
    }

    return res.json({
      user: {
        id: user._id,
        fullName: user.fullName,
        mobile: user.mobile,
        email: user.email,
        role: user.role,
        lastLoginAt: user.lastLoginAt
      },
      profile,
      adminAccount
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load user profile.' });
  }
}

export async function updateProfile(req, res) {
  try {
    const {
      fullName,
      mobile,
      state,
      district,
      village,
      address,
      farmerCategory,
      landOwnershipDetails,
      totalLandAcres
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (fullName) user.fullName = fullName.trim();
    if (mobile) {
      const cleanMobile = String(mobile).replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
        return res.status(400).json({ message: 'Enter a valid 10-digit mobile number.' });
      }
      user.mobile = cleanMobile;
    }
    await user.save();

    let profile = await FarmerProfile.findOne({ userId: user._id });
    if (profile) {
      if (state) profile.state = state.trim();
      if (district) profile.district = district.trim();
      if (village) profile.village = village.trim();
      if (address !== undefined) profile.address = address.trim();
      if (farmerCategory) profile.farmerCategory = farmerCategory;
      if (landOwnershipDetails) profile.landOwnershipDetails = landOwnershipDetails.trim();
      if (totalLandAcres !== undefined) profile.totalLandAcres = Number(totalLandAcres) || 0;
      await profile.save();
    }

    return res.json({
      message: 'Profile updated successfully.',
      user: {
        id: user._id,
        fullName: user.fullName,
        mobile: user.mobile,
        email: user.email,
        role: user.role
      },
      profile
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update profile.' });
  }
}

export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required.' });
    }
    if (newPassword.length < 6 || !/(?=.*[A-Za-z])(?=.*\d)/.test(newPassword)) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters and include letters and numbers.'
      });
    }

    const user = await User.findById(req.user._id);
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to change password.' });
  }
}
