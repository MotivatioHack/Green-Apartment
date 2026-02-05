const db = require('../../config/db');

exports.raiseComplaint = async (req, res) => {
    const { title, category, description, location, priority } = req.body;
    const userId = req.user.id;

    try {
        const query = `
            INSERT INTO complaints (user_id, title, category, description, location, priority) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        const [result] = await db.execute(query, [userId, title, category, description, location, priority]);
        console.log(`✅ SUCCESS: Complaint ID ${result.insertId} registered for User ID: ${userId}`);

        return res.status(201).json({ 
            message: "Complaint submitted successfully!", 
            id: result.insertId 
        });
    } catch (error) {
        console.error("\n❌ --- FAILED TO RAISE COMPLAINT --- ❌");
        return res.status(500).json({ message: "FAILED TO RAISE", details: error.sqlMessage });
    }
};

exports.getUserComplaints = async (req, res) => {
    const userId = req.user.id;
    try {
        const query = `
            SELECT id, title, category, description, status, priority, admin_remark, created_at 
            FROM complaints 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        `;
        const [rows] = await db.execute(query, [userId]);
        return res.status(200).json(rows || []);
    } catch (error) {
        console.error("\n❌ --- FAILED TO FETCH USER COMPLAINTS --- ❌");
        return res.status(500).json({ message: "Error fetching your complaints", details: error.sqlMessage });
    }
};
// Removed module.exports = router; (This was causing the crash)