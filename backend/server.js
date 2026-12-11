const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const uploadsDirectory = path.join(__dirname, 'uploads');
const imageExtensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/bmp': '.bmp'
};
const complaintStatuses = [
  'Pending',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected'
];

fs.mkdirSync(uploadsDirectory, { recursive: true });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDirectory));

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'false' ? undefined : { rejectUnauthorized: false }
});
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in backend/.env');
}

function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  let payload;
  try {
    payload = jwt.verify(match[1], jwtSecret);
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  const userId = Number(payload.sub);
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  db.query(
    'SELECT id,name,email,role FROM stu WHERE id=?',
    [userId],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      if (result.length === 0) {
        return res.status(401).json({ message: 'Account no longer exists' });
      }

      req.user = result[0];
      next();
    }
  );
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator access required' });
  }
  next();
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename: (req, file, callback) => {
      callback(null, `${crypto.randomBytes(16).toString('hex')}${imageExtensions[file.mimetype]}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!Object.prototype.hasOwnProperty.call(imageExtensions, file.mimetype)) {
      return callback(new Error('Only JPEG, PNG, GIF, WebP, and BMP images are allowed'));
    }
    callback(null, true);
  }
});

function respondDatabaseError(res, err) {
  console.error('Database error:', err);
  return res.status(500).json({ message: 'Database error' });
}

// REGISTER

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedName || !normalizedEmail || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  db.query(
    'SELECT id FROM stu WHERE email=?',
    [normalizedEmail],
    async (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      if (result.length > 0) {
        return res.status(400).send('User already exists');
      }

      try {
        const hash = await bcrypt.hash(password, 10);

        db.query(
          'INSERT INTO stu(name,email,password) VALUES(?,?,?)',
          [normalizedName, normalizedEmail, hash],
          (insertError) => {
            if (insertError) {
              return respondDatabaseError(res, insertError);
            }

            res.send('Registration successful');
          }
        );
      } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error' });
      }
    }
  );
});

// LOGIN

app.post('/student', (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!normalizedEmail || typeof password !== 'string' || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  db.query(
    'SELECT id,name,email,password,role FROM stu WHERE email=?',
    [normalizedEmail],
    async (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      if (result.length === 0) {
        return res.status(401).json({ message: 'Invalid Email or Password' });
      }

      try {
        const user = result[0];
        const match = await bcrypt.compare(password, user.password);

        if (match) {
          const token = jwt.sign({}, jwtSecret, {
            subject: String(user.id),
            expiresIn: '8h'
          });
          res.json({
            token,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role
            }
          });
        } else {
          res.status(401).json({ message: 'Invalid Email or Password' });
        }
      } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
      }
    }
  );
});

// CREATE COMPLAINT

app.post('/complaint', requireAuth, upload.single('image'), async (req, res) => {
  const body = req.body || {};
  const textField = (value) => typeof value === 'string' ? value.trim() : '';
  const location = textField(body.location);
  const description = textField(body.description);
  const district = textField(body.district);
  const mandal = textField(body.mandal);
  const village = textField(body.village);
  const severity = textField(body.severity) || 'Medium';
  const latitudeValue = textField(body.latitude);
  const longitudeValue = textField(body.longitude);
  const latitude = latitudeValue ? Number(latitudeValue) : null;
  const longitude = longitudeValue ? Number(longitudeValue) : null;
  const image = req.file ? req.file.filename : null;

  if (!location || !description || !district || !mandal || !village) {
    return res.status(400).json({ message: 'Road location, district, mandal, village, and description are required' });
  }
  if ((latitude === null) !== (longitude === null)
    || (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90))
    || (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180))) {
    return res.status(400).json({ message: 'Latitude and longitude must be a valid coordinate pair' });
  }
  if (!['Low', 'Medium', 'High'].includes(severity)) {
    return res.status(400).json({ message: 'Invalid complaint severity' });
  }

  let connection;
  try {
    connection = await db.promise().getConnection();
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO complaints
       (name,location,description,image,status,user_id,district,mandal,village,latitude,longitude,severity)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        req.user.name, location, description, image, 'Pending', req.user.id,
        district, mandal, village, latitude, longitude, severity
      ]
    );
    await connection.execute(
      `INSERT INTO complaint_status_history
       (complaint_id,status,remark,changed_by)
       VALUES(?,?,?,?)`,
      [result.insertId, 'Pending', 'Complaint submitted', req.user.id]
    );
    await connection.commit();

    res.json({
      message: 'Complaint Submitted Successfully',
      complaintId: result.insertId,
      status: 'Pending'
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Complaint transaction rollback failed:', rollbackError);
      }
    }
    respondDatabaseError(res, error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// GET ALL COMPLAINTS

app.get('/complaints', (req, res) => {
  db.query(
    `SELECT id,location,description,image,status,created_at,district,mandal,village,
            latitude,longitude,severity,
            (SELECT COUNT(*) FROM complaint_votes v WHERE v.complaint_id=complaints.id) AS vote_count
     FROM complaints ORDER BY id DESC`,
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      res.json(result);
    }
  );
});

app.get('/village-scorecard', (req, res) => {
  db.query(
    `SELECT
       COALESCE(NULLIF(TRIM(c.village),''),'Unspecified') AS village,
       COUNT(*) AS total_issues,
       SUM(CASE WHEN c.status='Resolved' THEN 1 ELSE 0 END) AS resolved_count,
       COALESCE(
         ROUND(
           100 * SUM(CASE WHEN c.status='Resolved' THEN 1 ELSE 0 END)
           / NULLIF(COUNT(*),0),
           1
         ),
         0
       ) AS resolution_rate,
       ROUND(
         AVG(
           CASE
             WHEN c.status='Resolved' AND resolved.resolved_at IS NOT NULL
             THEN GREATEST(TIMESTAMPDIFF(SECOND,c.created_at,resolved.resolved_at) / 86400.0,0)
           END
         ),
         1
       ) AS average_days_to_resolve
     FROM complaints c
     LEFT JOIN (
       SELECT complaint_id,MIN(created_at) AS resolved_at
       FROM complaint_status_history
       WHERE status='Resolved'
       GROUP BY complaint_id
     ) resolved ON resolved.complaint_id=c.id
     GROUP BY COALESCE(NULLIF(TRIM(c.village),''),'Unspecified')
     ORDER BY total_issues DESC,village ASC`,
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      res.json(result);
    }
  );
});

app.get('/my-complaints', requireAuth, (req, res) => {
  db.query(
    `SELECT id,location,description,image,status,created_at,district,mandal,village,
            rating,feedback,
            latitude,longitude,severity,
            (SELECT COUNT(*) FROM complaint_votes v WHERE v.complaint_id=complaints.id) AS vote_count
     FROM complaints WHERE user_id=? ORDER BY id DESC`,
    [req.user.id],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      res.json(result);
    }
  );
});

app.get('/admin/complaints', requireAuth, requireAdmin, (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const requestedStatus = typeof req.query.status === 'string' ? req.query.status : '';

  if (requestedStatus && requestedStatus !== 'All' && !complaintStatuses.includes(requestedStatus)) {
    return res.status(400).json({ message: 'Invalid complaint status filter' });
  }

  const status = requestedStatus === 'All' ? '' : requestedStatus;
  const searchPattern = `%${search}%`;
  db.query(
    `SELECT c.id,c.name AS citizen_name,u.email,c.location,c.description,c.image,
            c.status,c.created_at,c.district,c.mandal,c.village,c.latitude,c.longitude,
            c.rating,c.feedback,
            c.severity,
            (SELECT COUNT(*) FROM complaint_votes v WHERE v.complaint_id=c.id) AS vote_count,
            (CASE c.severity WHEN 'High' THEN 30 WHEN 'Medium' THEN 20 ELSE 10 END
              + (SELECT COUNT(*) FROM complaint_votes v WHERE v.complaint_id=c.id)) AS priority_score
     FROM complaints c
     LEFT JOIN stu u ON u.id=c.user_id
     WHERE (?='' OR c.status=?)
       AND (?='' OR CAST(c.id AS CHAR) LIKE ? OR c.location LIKE ?
            OR c.description LIKE ? OR c.name LIKE ? OR COALESCE(u.email,'') LIKE ?
            OR COALESCE(c.district,'') LIKE ? OR COALESCE(c.mandal,'') LIKE ?
            OR COALESCE(c.village,'') LIKE ?)
     ORDER BY c.created_at DESC,c.id DESC`,
    [
      status, status,
      search, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern,
      searchPattern, searchPattern, searchPattern
    ],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      res.json(result);
    }
  );
});

app.get('/admin/stats', requireAuth, requireAdmin, (req, res) => {
  db.query(
    `SELECT status,COUNT(*) AS count
     FROM complaints
     GROUP BY status
     ORDER BY status`,
    (statusError, statusRows) => {
      if (statusError) {
        return respondDatabaseError(res, statusError);
      }

      db.query(
        `SELECT COALESCE(NULLIF(village,''),'Unspecified') AS village,COUNT(*) AS count
         FROM complaints
         GROUP BY COALESCE(NULLIF(village,''),'Unspecified')
         ORDER BY count DESC,village`,
        (villageError, villageRows) => {
          if (villageError) {
            return respondDatabaseError(res, villageError);
          }

          res.json({ byStatus: statusRows, byVillage: villageRows });
        }
      );
    }
  );
});

app.patch('/admin/complaints/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const complaintId = Number(req.params.id);
  const { status, remark } = req.body || {};
  const normalizedRemark = typeof remark === 'string' ? remark.trim() : '';

  if (!Number.isSafeInteger(complaintId) || complaintId < 1) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }
  if (!complaintStatuses.includes(status) || !normalizedRemark) {
    return res.status(400).json({ message: 'A valid status and remark are required' });
  }

  let connection;
  try {
    connection = await db.promise().getConnection();
    await connection.beginTransaction();
    const [complaints] = await connection.execute(
      'SELECT id FROM complaints WHERE id=? FOR UPDATE',
      [complaintId]
    );
    if (complaints.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Complaint Not Found' });
    }

    await connection.execute(
      'UPDATE complaints SET status=? WHERE id=?',
      [status, complaintId]
    );
    await connection.execute(
      `INSERT INTO complaint_status_history
       (complaint_id,status,remark,changed_by)
       VALUES(?,?,?,?)`,
      [complaintId, status, normalizedRemark, req.user.id]
    );
    await connection.commit();
    res.json({ message: 'Complaint status updated', status });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Status transaction rollback failed:', rollbackError);
      }
    }
    respondDatabaseError(res, error);
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// GET SINGLE COMPLAINT

app.get('/complaint/:id', (req, res) => {
  const { id } = req.params;

  db.query(
    `SELECT complaints.id,location,description,image,status,created_at,district,mandal,
            village,latitude,longitude,severity,rating,feedback,
            (SELECT COUNT(*) FROM complaint_votes v WHERE v.complaint_id=complaints.id) AS vote_count
     FROM complaints WHERE complaints.id=?`,
    [id],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: 'Complaint Not Found'
        });
      }

      res.json(result[0]);
    }
  );
});

app.get('/complaint/:id/feedback-status', requireAuth, (req, res) => {
  const complaintId = Number(req.params.id);
  if (!Number.isSafeInteger(complaintId) || complaintId < 1) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }

  db.query(
    'SELECT user_id,status,rating FROM complaints WHERE id=?',
    [complaintId],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }
      if (result.length === 0) {
        return res.status(404).json({ message: 'Complaint Not Found' });
      }

      const complaint = result[0];
      res.json({
        canSubmit: req.user.role === 'citizen'
          && Number(complaint.user_id) === req.user.id
          && complaint.status === 'Resolved'
          && complaint.rating === null
      });
    }
  );
});

app.post('/complaint/:id/feedback', requireAuth, (req, res) => {
  const complaintId = Number(req.params.id);
  const { rating, feedback } = req.body || {};
  const normalizedFeedback = typeof feedback === 'string' ? feedback.trim() : '';

  if (!Number.isSafeInteger(complaintId) || complaintId < 1) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }
  if (req.user.role !== 'citizen') {
    return res.status(403).json({ message: 'Citizen access required' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5
    || !normalizedFeedback || normalizedFeedback.length > 500) {
    return res.status(400).json({ message: 'A rating from 1 to 5 and feedback up to 500 characters are required' });
  }

  db.query(
    `UPDATE complaints
     SET rating=?,feedback=?
     WHERE id=? AND user_id=? AND status='Resolved' AND rating IS NULL`,
    [rating, normalizedFeedback, complaintId, req.user.id],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }
      if (result.affectedRows === 1) {
        return res.status(201).json({ rating, feedback: normalizedFeedback });
      }

      db.query(
        'SELECT user_id,status,rating FROM complaints WHERE id=?',
        [complaintId],
        (lookupError, complaints) => {
          if (lookupError) {
            return respondDatabaseError(res, lookupError);
          }
          if (complaints.length === 0) {
            return res.status(404).json({ message: 'Complaint Not Found' });
          }
          if (Number(complaints[0].user_id) !== req.user.id) {
            return res.status(403).json({ message: 'Only the complaint creator can submit feedback' });
          }
          if (complaints[0].status !== 'Resolved') {
            return res.status(409).json({ message: 'Feedback is available after a complaint is resolved' });
          }
          return res.status(409).json({ message: 'Feedback has already been submitted' });
        }
      );
    }
  );
});

app.get('/complaint/:id/vote-status', requireAuth, (req, res) => {
  const complaintId = Number(req.params.id);
  if (!Number.isSafeInteger(complaintId) || complaintId < 1) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }

  db.query(
    `SELECT
       (SELECT COUNT(*) FROM complaint_votes v WHERE v.complaint_id=c.id) AS vote_count,
       EXISTS(
         SELECT 1 FROM complaint_votes v
         WHERE v.complaint_id=c.id AND v.user_id=?
       ) AS has_voted
     FROM complaints c
     WHERE c.id=?`,
    [req.user.id, complaintId],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }
      if (result.length === 0) {
        return res.status(404).json({ message: 'Complaint Not Found' });
      }

      res.json({
        voteCount: result[0].vote_count,
        hasVoted: Boolean(result[0].has_voted)
      });
    }
  );
});

app.post('/complaint/:id/vote', requireAuth, (req, res) => {
  const complaintId = Number(req.params.id);
  if (!Number.isSafeInteger(complaintId) || complaintId < 1) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }

  db.query(
    `INSERT INTO complaint_votes (complaint_id,user_id)
     SELECT id,? FROM complaints WHERE id=?`,
    [req.user.id, complaintId],
    (err, result) => {
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'You have already voted for this complaint' });
      }
      if (err) {
        return respondDatabaseError(res, err);
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Complaint Not Found' });
      }

      db.query(
        'SELECT COUNT(*) AS vote_count FROM complaint_votes WHERE complaint_id=?',
        [complaintId],
        (countError, countRows) => {
          if (countError) {
            return respondDatabaseError(res, countError);
          }
          res.json({ message: 'Vote recorded', voteCount: countRows[0].vote_count });
        }
      );
    }
  );
});

app.get('/map/complaints', (req, res) => {
  db.query(
    `SELECT id,location,district,mandal,village,latitude,longitude,status
     FROM complaints
     WHERE latitude IS NOT NULL AND longitude IS NOT NULL
     ORDER BY id DESC`,
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      res.json(result);
    }
  );
});

app.get('/complaint/:id/history', (req, res) => {
  const complaintId = Number(req.params.id);
  if (!Number.isSafeInteger(complaintId) || complaintId < 1) {
    return res.status(400).json({ message: 'Invalid complaint ID' });
  }

  db.query(
    `SELECT id,status,remark,created_at
     FROM complaint_status_history
     WHERE complaint_id=?
     ORDER BY created_at ASC,id ASC`,
    [complaintId],
    (err, result) => {
      if (err) {
        return respondDatabaseError(res, err);
      }

      res.json(result);
    }
  );
});

app.get('/', (req, res) => {
  res.send('Server Running');
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'Image must be 5 MB or smaller'
        : 'Invalid image upload'
    });
  }

  if (err) {
    return res.status(400).json({ message: err.message });
  }

  next();
});

const port = Number(process.env.PORT || process.env.SERVER_PORT || 8080);
app.listen(port, () => {
  console.log(`Backend running on port ${port}`);
});