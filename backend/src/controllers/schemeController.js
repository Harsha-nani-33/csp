import { GovernmentScheme } from '../models/GovernmentScheme.js';
import { Announcement } from '../models/Announcement.js';

export async function listSchemes(req, res) {
  try {
    const { level, category, search } = req.query;
    const filter = { isActive: true };

    if (level && level !== 'All') filter.level = level;
    if (category && category !== 'All') filter.category = category;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortTitle: regex },
        { description: regex },
        { ministryOrAgency: regex },
        { stateName: regex }
      ];
    }

    const schemes = await GovernmentScheme.find(filter).sort({ level: 1, createdAt: 1 });
    return res.json({ schemes });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch government solar schemes.' });
  }
}

export async function getSchemeById(req, res) {
  try {
    const { id } = req.params;
    const scheme =
      (await GovernmentScheme.findById(id).catch(() => null)) ||
      (await GovernmentScheme.findOne({ code: id }));

    if (!scheme) {
      return res.status(404).json({ message: 'Government solar scheme not found.' });
    }
    return res.json({ scheme });
  } catch (err) {
    return res.status(500).json({ message: 'Error loading scheme details.' });
  }
}

export async function listAnnouncements(_req, res) {
  try {
    const announcements = await Announcement.find({ isActive: true })
      .sort({ publishedAt: -1 })
      .limit(12);
    return res.json({ announcements });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load government announcements.' });
  }
}
