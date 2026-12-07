const User = require('../models/User');
const Post = require('../models/Post');
const Discussion = require('../models/Discussion');
const Project = require('../models/Project');
const Opportunity = require('../models/Opportunity');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const Report = require('../models/Report');
const Notification = require('../models/Notification');
const { escapeRegex } = require('../utils/security');

// @desc    Get admin overview statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
exports.getStats = async (req, res) => {
  try {
    const [
      totalStudents,
      activeStudents,
      pendingStudents,
      totalPosts,
      totalDiscussions,
      totalProjects,
      totalOpportunities,
      totalEvents,
      pendingReports
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', status: 'active' }),
      User.countDocuments({ role: 'student', status: 'pending' }),
      Post.countDocuments(),
      Discussion.countDocuments(),
      Project.countDocuments(),
      Opportunity.countDocuments(),
      Event.countDocuments(),
      Report.countDocuments({ status: 'pending' })
    ]);

    // Breakdown by department
    const deptStats = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        activeStudents,
        pendingStudents,
        totalPosts,
        totalDiscussions,
        totalProjects,
        totalOpportunities,
        totalEvents,
        pendingReports,
        deptStats
      }
    });
  } catch (error) {
    console.error('getStats error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving admin statistics' });
  }
};

// @desc    Get all students with admin filters
// @route   GET /api/admin/students
// @access  Private (Admin only)
exports.getAllStudents = async (req, res) => {
  try {
    const { search, department, status, page = 1, limit = 20 } = req.query;
    let query = { role: 'student' };

    if (status && status !== 'All') {
      query.status = status;
    }

    if (department && department !== 'All') {
      query.department = department;
    }

    if (search) {
      const safeSearch = escapeRegex(search);
      query.$or = [
        { fullName: { $regex: safeSearch, $options: 'i' } },
        { usn: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);

    const students = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      students
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving students' });
  }
};

// @desc    Update student status (approve, activate, deactivate)
// @route   PUT /api/admin/students/:id/status
// @access  Private (Admin only)
exports.updateStudentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'pending', 'deactivated'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    student.status = status;
    await student.save();

    res.status(200).json({
      success: true,
      message: `Student status updated to '${status}'.`,
      student
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating student status' });
  }
};

// @desc    Delete student account
// @route   DELETE /api/admin/students/:id
// @access  Private (Admin only)
exports.deleteStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    await User.findByIdAndDelete(req.params.id);
    // Also clean up posts
    await Post.deleteMany({ author: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Student account deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting student' });
  }
};

// @desc    Create official college announcement
// @route   POST /api/admin/announcements
// @access  Private (Admin only)
exports.createAnnouncement = async (req, res) => {
  try {
    const {
      title,
      content,
      priority,
      targetDepartment,
      targetSemester,
      status,
      expiresAt
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const cleanDept = (targetDepartment || 'All').trim();
    const cleanSem = targetSemester !== undefined && targetSemester !== null && String(targetSemester).trim() !== ''
      ? String(targetSemester).trim()
      : 'All';
    const cleanStatus = status === 'draft' ? 'draft' : 'published';

    const announcement = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      priority: priority || 'Normal',
      targetDepartment: cleanDept,
      targetSemester: cleanSem,
      status: cleanStatus,
      expiresAt: expiresAt || undefined,
      postedBy: req.user._id
    });

    const populatedAnnouncement = await Announcement.findById(announcement._id).populate('postedBy', 'fullName');

    // Notify intended active students only when published
    if (cleanStatus === 'published') {
      const studentQuery = { role: 'student', status: 'active' };
      if (cleanDept && cleanDept !== 'All' && cleanDept !== 'All Students') {
        studentQuery.department = cleanDept;
      }
      if (cleanSem && cleanSem !== 'All' && cleanSem !== 'All Semesters') {
        const semNum = Number(cleanSem);
        if (!Number.isNaN(semNum)) {
          studentQuery.semester = semNum;
        }
      }

      const students = await User.find(studentQuery).select('_id');
      const uniqueStudentIds = Array.from(new Set(students.map(s => s._id.toString())));

      if (uniqueStudentIds.length > 0) {
        const link = `/announcements/${announcement._id}`;
        const notifications = uniqueStudentIds.map(studentId => ({
          recipient: studentId,
          sender: req.user._id,
          type: 'admin_announcement',
          message: `Official Announcement: ${announcement.title}`,
          link
        }));

        await Notification.insertMany(notifications);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Announcement published and broadcasted to intended students!',
      announcement: populatedAnnouncement
    });
  } catch (error) {
    console.error('createAnnouncement error:', error);
    res.status(500).json({ success: false, message: 'Error creating announcement' });
  }
};

// Build student audience visibility query for announcements
const buildStudentAnnouncementQuery = (user) => {
  const now = new Date();
  const dept = user?.department;
  const sem = user?.semester !== undefined && user?.semester !== null ? String(user.semester) : null;

  const deptConditions = [
    { targetDepartment: 'All' },
    { targetDepartment: 'All Students' },
    { targetDepartment: { $exists: false } },
    { targetDepartment: null },
    { targetDepartment: '' }
  ];
  if (dept) {
    deptConditions.push({ targetDepartment: dept });
  }

  const semConditions = [
    { targetSemester: 'All' },
    { targetSemester: 'All Semesters' },
    { targetSemester: { $exists: false } },
    { targetSemester: null },
    { targetSemester: '' }
  ];
  if (sem) {
    semConditions.push({ targetSemester: sem });
  }

  return {
    $and: [
      {
        $or: [
          { status: 'published' },
          { status: { $exists: false } },
          { status: null }
        ]
      },
      {
        $or: [
          { expiresAt: { $exists: false } },
          { expiresAt: null },
          { expiresAt: { $gt: now } }
        ]
      },
      { $or: deptConditions },
      { $or: semConditions }
    ]
  };
};

// @desc    Get announcements (all for admin, audience-filtered published circulars for students)
// @route   GET /api/admin/announcements
// @access  Private (Students & Admins)
exports.getAnnouncements = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : buildStudentAnnouncementQuery(req.user);

    const announcements = await Announcement.find(query)
      .populate('postedBy', 'fullName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements
    });
  } catch (error) {
    console.error('getAnnouncements error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving announcements' });
  }
};

// @desc    Get single announcement by ID with student audience authorization check
// @route   GET /api/admin/announcements/:id
// @access  Private (Students & Admins)
exports.getAnnouncementById = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id).populate('postedBy', 'fullName');
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    if (req.user.role !== 'admin') {
      if (announcement.status && announcement.status !== 'published') {
        return res.status(403).json({ success: false, message: 'Announcement is not published' });
      }
      if (announcement.expiresAt && new Date(announcement.expiresAt) <= new Date()) {
        return res.status(404).json({ success: false, message: 'Announcement has expired' });
      }
      const targetDept = announcement.targetDepartment || 'All';
      const deptAllowed =
        targetDept === 'All' ||
        targetDept === 'All Students' ||
        targetDept === req.user.department;
      const targetSem = announcement.targetSemester || 'All';
      const semAllowed =
        targetSem === 'All' ||
        targetSem === 'All Semesters' ||
        String(targetSem) === String(req.user.semester);

      if (!deptAllowed || !semAllowed) {
        return res.status(403).json({ success: false, message: 'You are not authorized to view this announcement' });
      }
    }

    res.status(200).json({
      success: true,
      announcement
    });
  } catch (error) {
    console.error('getAnnouncementById error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving announcement' });
  }
};

// @desc    Delete announcement
// @route   DELETE /api/admin/announcements/:id
// @access  Private (Admin only)
exports.deleteAnnouncement = async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    await Notification.deleteMany({ link: `/announcements/${req.params.id}` });
    res.status(200).json({ success: true, message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting announcement' });
  }
};

// @desc    Report content
// @route   POST /api/admin/reports
// @access  Private
exports.createReport = async (req, res) => {
  try {
    const { contentType, contentId, reason } = req.body;

    if (!contentType || !contentId || !reason) {
      return res.status(400).json({ success: false, message: 'All report fields are required' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      contentType,
      contentId,
      reason
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted for review. BITM administrators will review it promptly.',
      report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error submitting report' });
  }
};

// @desc    Get reports
// @route   GET /api/admin/reports
// @access  Private (Admin only)
exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'fullName usn email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reports
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving reports' });
  }
};

// @desc    Update report status
// @route   PUT /api/admin/reports/:id
// @access  Private (Admin only)
exports.updateReport = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const report = await Report.findById(req.params.id);

    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    if (status) report.status = status;
    if (adminNotes !== undefined) report.adminNotes = adminNotes;

    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report updated',
      report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating report' });
  }
};
