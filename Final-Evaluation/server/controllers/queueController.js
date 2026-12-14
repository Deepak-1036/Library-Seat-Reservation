const Queue = require("../models/Queue");
const Resource = require("../models/Resource");

const isValidDateStr = (dateStr) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr || "");
const isValidTimeStr = (timeStr) => /^\d{2}:\d{2}$/.test(timeStr || "");

// @desc    Get queue requests
// @route   GET /api/queue
// @access  Private (JWT protected)
exports.getQueue = async (req, res, next) => {
    try {
        const { resourceId, mine, status } = req.query;
        let query = {};

        if (status && status !== "all") {
            query.status = status;
        }

        if (mine === "true") {
            query.userId = { $in: [req.user._id, String(req.user._id)] };
        }

        if (resourceId && String(resourceId).trim() !== "") {
            const idVariants = [resourceId, String(resourceId)];
            if (!isNaN(resourceId)) idVariants.push(Number(resourceId));
            query.resourceId = { $in: idVariants };
        }

        const queueList = await Queue.find(queueListQueryFix(query)).sort({ status: 1, priority: -1, createdAt: 1 });

        // Fetch all active waiting items so priority positions are accurate even when ?mine=true is used
        const allWaiting = await Queue.find({ status: "waiting" }).sort({ priority: -1, createdAt: 1 });

        const isAdmin = req.user.role === "admin";
        const currentUserId = String(req.user._id);

        const data = queueList.map((doc) => {
            const obj = doc.toObject();
            obj.id = doc._id;

            if (doc.status === "waiting") {
                const ahead = allWaiting.filter((other) => {
                    if (String(other.resourceId) !== String(doc.resourceId)) return false;
                    if (doc.date && other.date && other.date !== doc.date) return false;
                    if (other.priority > doc.priority) return true;
                    if (other.priority === doc.priority) {
                        return new Date(other.createdAt) < new Date(doc.createdAt);
                    }
                    return false;
                }).length;
                obj.position = ahead + 1;
            }

            // Strip other users' PII for non-admin callers
            if (!isAdmin && String(doc.userId) !== currentUserId) {
                delete obj.userEmail;
                delete obj.studentId;
            }

            return obj;
        });

        res.json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        next(error);
    }
};

function queueListQueryFix(query) {
    return query;
}

// @desc    Join the waiting queue with preferred date & time slot
// @route   POST /api/queue
// @access  Private (JWT protected)
exports.joinQueue = async (req, res, next) => {
    try {
        const { resourceId, date, time, duration, reason, priority } = req.body;

        if (!resourceId || String(resourceId).trim() === "") {
            return res.status(400).json({ success: false, message: "resourceId is required." });
        }

        // Find resource details
        let resource;
        if (!isNaN(resourceId) && String(resourceId).trim() !== "") {
            resource = await Resource.findOne({ legacyId: Number(resourceId) });
        }
        if (!resource) {
            resource = await Resource.findById(resourceId).catch(() => null);
        }

        if (!resource) {
            return res.status(404).json({ success: false, message: "Selected resource not found." });
        }

        if (resource.status === "Maintenance") {
            return res.status(400).json({ success: false, message: "This resource is currently under maintenance." });
        }

        const normalizedResId = resource.legacyId || resource._id;
        const resourceName = resource.name;

        // Today's date fallback if not supplied
        let targetDate = date;
        if (!targetDate) {
            const now = new Date();
            const y = now.getFullYear();
            const m = String(now.getMonth() + 1).padStart(2, "0");
            const d = String(now.getDate()).padStart(2, "0");
            targetDate = `${y}-${m}-${d}`;
        } else if (!isValidDateStr(targetDate)) {
            return res.status(400).json({ success: false, message: "Please provide a valid date (YYYY-MM-DD)." });
        }

        let targetTime = time || "10:00";
        if (time && !isValidTimeStr(targetTime)) {
            return res.status(400).json({ success: false, message: "Please provide a valid time (HH:MM)." });
        }

        // Reject past date/time waitlist entries when date/time were explicitly given
        if (date) {
            const [y, m, d] = targetDate.split("-").map(Number);
            const [hh, mm] = targetTime.split(":").map(Number);
            const slotDt = new Date(y, m - 1, d, hh, mm, 0);
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            if (time ? slotDt < new Date(Date.now() - 60 * 1000) : slotDt < todayStart) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot join the waiting list for a past date or time."
                });
            }
        }

        // Check if user already waiting for this resource on this date
        const resIdCandidates = [normalizedResId, String(normalizedResId), resource._id, String(resource._id)];
        if (!isNaN(normalizedResId)) resIdCandidates.push(Number(normalizedResId));

        const existingWaiting = await Queue.findOne({
            userId: { $in: [req.user._id, String(req.user._id)] },
            resourceId: { $in: resIdCandidates },
            date: targetDate,
            status: "waiting"
        });

        if (existingWaiting) {
            return res.status(409).json({
                success: false,
                message: `You are already on the waiting list for ${resourceName} on ${targetDate}.`
            });
        }

        // Compute priority: faculty defaults to 3, students capped at 2
        let calcPriority = Math.min(3, Math.max(1, Number(priority) || 1));
        if (req.user.role === "faculty" && calcPriority < 3) {
            calcPriority = 3;
        } else if (req.user.role === "student" && calcPriority > 2) {
            calcPriority = 2;
        }

        const targetDuration = Number(duration) || 1;

        const newQueueItem = await Queue.create({
            userId: req.user._id,
            userName: req.user.name,
            userEmail: req.user.email,
            studentId: req.user.studentId || "",
            resourceId: normalizedResId,
            resourceName,
            date: targetDate,
            time: targetTime,
            duration: targetDuration,
            reason: reason || "Auto-waitlist from reservation conflict",
            priority: calcPriority,
            status: "waiting"
        });

        // Calculate queue position for this resource & date
        const aheadCount = await Queue.countDocuments({
            resourceId: { $in: resIdCandidates },
            date: targetDate,
            status: "waiting",
            $or: [
                { priority: { $gt: calcPriority } },
                { priority: calcPriority, createdAt: { $lt: newQueueItem.createdAt } }
            ]
        });

        const queuePosition = aheadCount + 1;

        res.status(201).json({
            success: true,
            message: `Successfully joined waitlist for ${resourceName} on ${targetDate} at ${targetTime}! You are #${queuePosition} in line.`,
            position: queuePosition,
            data: newQueueItem
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Cancel / Leave queue
// @route   DELETE /api/queue/:id
// @access  Private (JWT protected)
exports.cancelQueue = async (req, res, next) => {
    try {
        const { id } = req.params;
        const queueItem = await Queue.findById(id);

        if (!queueItem) {
            return res.status(404).json({ success: false, message: "Queue entry not found." });
        }

        const isOwner = String(queueItem.userId) === String(req.user._id);
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({ success: false, message: "Not authorized to cancel this queue request." });
        }

        if (queueItem.status !== "waiting") {
            return res.status(400).json({
                success: false,
                message: `Cannot leave a queue entry that is already ${queueItem.status}.`
            });
        }

        queueItem.status = "cancelled";
        await queueItem.save();

        res.json({
            success: true,
            message: "Removed from waiting list successfully."
        });
    } catch (error) {
        next(error);
    }
};
