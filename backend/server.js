require('dotenv').config(); // MUST BE LINE 1
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const morgan = require('morgan'); // ✅ Added Morgan for logging
const db = require('./config/db'); 

// 1. Import Routes
const authRoutes = require('./routes/authRoutes'); 
const dashboardRoutes = require('./user/routes/dashboardRoutes'); 
const complaintRoutes = require('./user/routes/complaintRoutes'); 
const noticesRoutes = require('./user/routes/noticesRoutes'); 
const emergencyContactsRoutes = require('./user/routes/emergencyContactsRoutes'); 
const profileRoutes = require('./user/routes/profileRoutes'); 
// ✅ FIXED PATH: Pointing to the 'user/routes' directory
const amenityRoutes = require('./user/routes/amenityRoutes'); 

// 2. Load Environment Variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();

// 3. Middleware Configuration
app.use(cors({
    origin: 'http://localhost:8080', 
    credentials: true
}));
app.use(express.json()); 

/**
 * ✅ CUSTOM LOGGING SYSTEM
 */
app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

// 4. Database Connection Test
db.getConnection()
    .then(connection => {
        console.log('✅ MySQL Database Connected Successfully');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Database Connection Failed:', err.message);
        process.exit(1); 
    });

// 5. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/user/dashboard', dashboardRoutes);
app.use('/api/notices', noticesRoutes);
app.use('/api/complaints', complaintRoutes); 
app.use('/api/emergency-contacts', emergencyContactsRoutes); 
app.use('/api/user/profile', profileRoutes); 
app.use('/api/amenities', amenityRoutes); // ✅ Registered

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Backend running on http://localhost:${PORT}`);
    console.log(`📡 Logging enabled. Watching for API requests...`);
});