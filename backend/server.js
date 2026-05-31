const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'student'
});

db.connect((err) => {
  if (err) {
    console.log('❌ Database connection failed:', err);
  } else {
    console.log('✅ Database connected');
  }
});

// REGISTER

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    db.query(
      'SELECT * FROM stu WHERE email=?',
      [email],
      async (err, result) => {
        if (result.length > 0) {
          return res.status(400).send('User already exists');
        }

        const hash = await bcrypt.hash(password, 10);

        db.query(
          'INSERT INTO stu(name,email,password) VALUES(?,?,?)',
          [name, email, hash],
          (err2) => {
            if (err2) {
              return res.status(500).send('Database error');
            }

            res.send('Registration successful');
          }
        );
      }
    );
  } catch {
    res.status(500).send('Server error');
  }
});

// LOGIN

app.post('/student', (req, res) => {
  const { email, password } = req.body;

  db.query(
    'SELECT * FROM stu WHERE email=?',
    [email],
    async (err, result) => {
      if (result.length === 0) {
        return res.status(401).send('Invalid Email or Password');
      }

      const user = result[0];

      const match = await bcrypt.compare(
        password,
        user.password
      );

      if (match) {
        res.send('Login successful');
      } else {
        res.status(401).send('Invalid Email or Password');
      }
    }
  );
});

// CREATE COMPLAINT

app.post('/complaint', (req, res) => {
  const { name, location, description, image } = req.body;

  db.query(
    `INSERT INTO complaints
     (name,location,description,image,status)
     VALUES(?,?,?,?,?)`,
    [
      name,
      location,
      description,
      image,
      'Pending'
    ],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({
          message: 'Database Error'
        });
      }

      res.json({
        message: 'Complaint Submitted Successfully',
        complaintId: result.insertId,
        status: 'Pending'
      });
    }
  );
});

// GET ALL COMPLAINTS

app.get('/complaints', (req, res) => {
  db.query(
    'SELECT * FROM complaints ORDER BY id DESC',
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Database Error'
        });
      }

      res.json(result);
    }
  );
});

// GET SINGLE COMPLAINT

app.get('/complaint/:id', (req, res) => {
  const { id } = req.params;

  db.query(
    'SELECT * FROM complaints WHERE id=?',
    [id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Database Error'
        });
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

app.get('/', (req, res) => {
  res.send('Server Running');
});

app.listen(8080, () => {
  console.log('Backend running on port 8080');
});