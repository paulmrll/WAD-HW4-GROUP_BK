const express = require('express');
const pool = require('./database');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const port = process.env.PORT || 3000;
const app = express();
const SECRET_KEY = 'ta_cle_secrete_super_securisee'; // À mettre idéalement dans .env

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Génération du token JWT
const generateJWT = (id) => {
  return jwt.sign({ id }, SECRET_KEY, { expiresIn: '1h' });
};

// Middleware d'authentification
const authenticateToken = (req, res, next) => {
  const token = req.cookies.jwt || req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Accès refusé : non authentifié' });

  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Token invalide ou expiré' });
    req.userId = decoded.id;
    next();
  });
};

app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'This user already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const bcryptPassword = await bcrypt.hash(password, salt);

    const newUser = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
      [email, bcryptPassword]
    );

    const token = generateJWT(newUser.rows[0].id);
    console.log("og");
    res
      .status(201)
      .cookie('jwt', token, { httpOnly: true, maxAge: 3600000 })
      .json({ user_id: newUser.rows[0].id, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/auth/login', async(req, res) =>{
  const email = req.body.email;
  const password = req.body.password;
  const user = await pool.query("SELECT * FROM users where email = $1", [email]);
  if (user.rows.length === 0) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const validPassword = await bcrypt.compare(password, user.rows[0].password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Mot de passe incorrect' });
    }
  const token = generateJWT(user.rows[0].id);
    res
      .status(200)
      .cookie('jwt', token, { httpOnly: true, maxAge: 3600000 })
      .json({ user_id: user.rows[0].id, token });
});

app.get('/auth/session', authenticateToken, (req, res) => {
  res.sendStatus(204);
});

app.post('/auth/logout', (req, res) => {
  res.clearCookie('jwt', { path: '/' });
  res.sendStatus(204);
});

app.get('/posts', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, body, date FROM posts ORDER BY date DESC, id DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Could not load posts:', error);
    res.status(500).json({ error: 'Could not load posts.' });
  }
});

app.get('/posts/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid post ID.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, body, date FROM posts WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Could not load post:', error);
    return res.status(500).json({ error: 'Could not load the post.' });
  }
});

app.put('/posts/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);
  const body = req.body?.body;

  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid post ID.' });
  }

  if (typeof body !== 'string' || body.trim() === '') {
    return res.status(400).json({ error: 'Post body cannot be empty.' });
  }

  try {
    const result = await pool.query(
      'UPDATE posts SET body = $1 WHERE id = $2 RETURNING id, body, date',
      [body.trim(), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Could not update post:', error);
    return res.status(500).json({ error: 'Could not update the post.' });
  }
});

app.delete('/posts/:id', authenticateToken, async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid post ID.' });
  }

  try {
    const result = await pool.query('DELETE FROM posts WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    return res.sendStatus(204);
  } catch (error) {
    console.error('Could not delete post:', error);
    return res.status(500).json({ error: 'Could not delete the post.' });
  }
});

app.delete('/posts', authenticateToken, async (req, res) => {
  try {
    await pool.query('DELETE FROM posts');
    res.sendStatus(204);
  } catch (error) {
    console.error('Could not delete posts:', error);
    res.status(500).json({ error: 'Could not delete posts.' });
  }
});

app.post('/posts', authenticateToken, async (req, res) => {
  try {
    const {body} = req.body

    if(!body || !body.trim()) {
      return res.status(400).json({
        message: 'Post body cannot be empty'
      });
    }

    const result = await pool.query(
      'INSERT INTO posts (body) VALUES ($1) RETURNING *',
      [body.trim()]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {

    console.error('Error creating post: ', error);

    res.status(500).json({
      message: 'Could not add post'
    });
  }
});

app.listen(port, () => {
  console.log(`Serveur démarré sur le port ${port}`);
});